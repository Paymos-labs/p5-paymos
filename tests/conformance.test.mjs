import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, it } from "node:test";
import * as core from "../src/p5.paymos.mjs";

const contract = JSON.parse(
  fs.readFileSync(new URL("./fixtures/contract.json", import.meta.url), "utf8"),
);

function readNestedPath(obj, pathSegments) {
  let cursor = obj;
  for (const segment of pathSegments) {
    if (cursor === null || typeof cursor !== "object") return undefined;
    cursor = cursor[segment];
  }
  return cursor;
}

describe("Paymos SDK conformance — 3/3 canonical HMAC-SHA256 request signing vectors", () => {
  it("vector 1/20: post_signing (Web Crypto and pure-JS parity)", async () => {
    const vec = contract.vectors.post_signing;

    for (const cryptoBackend of ["webcrypto", "purejs"]) {
      const result = await core.PaymosCrypto.signPaymosRequest({
        apiKey: vec.api_key,
        apiSecret: vec.api_secret,
        timestamp: vec.timestamp,
        method: vec.method,
        path: vec.path,
        query: vec.query,
        body: vec.body,
        cryptoBackend,
      });

      assert.equal(
        result.bodyHash,
        "e9eb495accbce2a0e95bbe079b9f9e42ccae20371c1516e3ed3036d2a787cf53",
      );
      assert.equal(result.bodyHash, vec.body_sha256);
      assert.equal(result.signature, "AS+pbf8GlSGee9Oh5XhpasBpXB488AGEoqjDMx+dwak=");
      assert.equal(result.signature, vec.signature);
      assert.equal(
        result.authorization,
        "HMAC-SHA256 pk_test_key:AS+pbf8GlSGee9Oh5XhpasBpXB488AGEoqjDMx+dwak=",
      );
      assert.equal(result.authorization, vec.authorization);
      assert.deepEqual(result.headers, {
        Authorization: vec.authorization,
        [core.PAYMOS_TIMESTAMP_HEADER]: vec.timestamp,
      });
    }
  });

  it("vector 2/20: post_empty_body_signing (empty body signs '', never sha256('')) + cancel builder parity", async () => {
    const vec = contract.vectors.post_empty_body_signing;
    assert.equal(await core.computeBodyHash(""), "");
    assert.equal(await core.computeBodyHash(undefined), "");
    assert.equal(await core.computeBodyHash(null), "");
    assert.equal(await core.computeBodyHash(new Uint8Array(0)), "");

    for (const cryptoBackend of ["webcrypto", "purejs"]) {
      const result = await core.signPaymosRequest({
        apiKey: vec.api_key,
        apiSecret: vec.api_secret,
        timestamp: Number(vec.timestamp),
        method: vec.method,
        path: vec.path,
        query: vec.query,
        body: vec.body,
        cryptoBackend,
      });

      assert.equal(result.bodyHash, "");
      assert.equal(result.signature, "3vOr/bIyVDPQWapX33E1H5tdzAseP+orHIX0q/HNuR8=");
      assert.equal(result.signature, vec.signature);
      assert.equal(
        result.authorization,
        "HMAC-SHA256 pk_test_key:3vOr/bIyVDPQWapX33E1H5tdzAseP+orHIX0q/HNuR8=",
      );
      assert.equal(result.authorization, vec.authorization);
    }

    // [H-1] Canonical POST /v1/invoices/{id}/cancel requires non-empty reason (1..500 chars)
    for (const badReason of [undefined, null, "", "   ", "a".repeat(501)]) {
      assert.throws(
        () => core.buildCancelInvoiceRequest("inv_74BPZFhr9qy9Uz2fbRkdJX", badReason),
        TypeError,
      );
      await assert.rejects(
        () =>
          core.buildSignedCancelInvoiceRequest({
            apiKey: vec.api_key,
            apiSecret: vec.api_secret,
            timestamp: vec.timestamp,
            invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
            reason: badReason,
          }),
        TypeError,
      );
    }

    // Exact 500-char boundary passes cleanly (matches Invoice.MaxCancelReasonLength = 500)
    const maxReasonReq = core.buildCancelInvoiceRequest("inv_74BPZFhr9qy9Uz2fbRkdJX", "r".repeat(500));
    assert.equal(JSON.parse(maxReasonReq.body).reason.length, 500);
    assert.equal(maxReasonReq.headers["Content-Type"], "application/json; charset=utf-8");

    // Canonical cancel builder with reason produces exact {"reason":"..."} JSON body and matching HMAC
    const withReason = await core.buildSignedCancelInvoiceRequest({
      apiKey: vec.api_key,
      apiSecret: vec.api_secret,
      timestamp: vec.timestamp,
      invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
      reason: "customer_requested",
      cryptoBackend: "purejs",
    });
    assert.equal(withReason.method, "POST");
    assert.equal(withReason.path, "/v1/invoices/inv_74BPZFhr9qy9Uz2fbRkdJX/cancel");
    assert.equal(withReason.body, '{"reason":"customer_requested"}');
    assert.equal(withReason.headers["Content-Type"], "application/json; charset=utf-8");
    assert.equal(withReason.bodyHash, await core.sha256Hex('{"reason":"customer_requested"}'));

    const verifySign = await core.signPaymosRequest({
      apiKey: vec.api_key,
      apiSecret: vec.api_secret,
      timestamp: vec.timestamp,
      method: "POST",
      path: "/v1/invoices/inv_74BPZFhr9qy9Uz2fbRkdJX/cancel",
      body: '{"reason":"customer_requested"}',
      cryptoBackend: "webcrypto",
    });
    assert.equal(withReason.signature, verifySign.signature);
    assert.equal(withReason.authorization, verifySign.authorization);
  });

  it("vector 3/20: get_query_signing with RFC 3986 encode-before-sort query", async () => {
    const vec = contract.vectors.get_query_signing;
    const canonicalQuery = core.buildCanonicalQuery({
      status: ["paid_over", "paid"],
      project_id: "prj/a",
      limit: 50,
    });
    assert.equal(canonicalQuery, "?limit=50&project_id=prj%2Fa&status=paid&status=paid_over");
    assert.equal(canonicalQuery, vec.query);

    for (const cryptoBackend of ["webcrypto", "purejs"]) {
      const result = await core.signPaymosRequest({
        apiKey: vec.api_key,
        apiSecret: vec.api_secret,
        timestamp: vec.timestamp,
        method: vec.method,
        path: vec.path,
        query: canonicalQuery,
        body: vec.body,
        cryptoBackend,
      });

      assert.equal(result.signature, "O8M5GGSzzJAgj5w1jDViIWS4njJvohvnZi7+twuG+e0=");
      assert.equal(result.signature, vec.signature);
    }
  });
});

describe("Paymos SDK conformance — 17/17 canonical webhook vectors (total 20/20)", () => {
  it("vector 4/20: dual-v1 canonical webhook rotation vector + tampered-body rejection", async () => {
    const vec = contract.vectors.webhook;
    const expectedSig = "8f62822925c2d12af1b822edcc1e9392ce064c20d003cbbc11f131485348005b";
    assert.equal(vec.signature, expectedSig);

    for (const cryptoBackend of ["webcrypto", "purejs"]) {
      const signed = await core.signWebhook({
        secret: vec.secret,
        timestamp: vec.timestamp,
        rawBody: vec.raw_body,
        cryptoBackend,
      });
      assert.equal(signed.signature, expectedSig);

      const verified = await core.verifyWebhookSignature({
        secret: vec.secret,
        signatureHeader: vec.header,
        rawBody: vec.raw_body,
        nowSeconds: vec.now,
        toleranceSeconds: vec.tolerance_seconds,
        cryptoBackend,
      });
      assert.equal(verified.valid, true);
      assert.equal(verified.matchedSignature, expectedSig);
      assert.equal(verified.matchedIndex, 1);
      assert.equal(verified.matchedSecret, "primary");
      assert.equal(verified.signatureCount, 2);
      assert.equal(verified.evaluatedPairs, 2);
      assert.equal(verified.skewSeconds, 0);

      const inspected = await core.verifyAndInspectWebhook({
        secret: vec.secret,
        signatureHeader: vec.header,
        rawBody: vec.raw_body,
        nowSeconds: vec.now,
        toleranceSeconds: vec.tolerance_seconds,
        cryptoBackend,
      });
      assert.equal(inspected.ok, true);
      assert.equal(inspected.eventId, "evt_123");
      assert.equal(inspected.eventType, "invoice.paid");
      assert.equal(inspected.knownEventType, true);
      assert.equal(inspected.version, 1);

      // Tampered body must fail closed with signature_mismatch
      const tampered = await core.verifyWebhookSignature({
        secret: vec.secret,
        signatureHeader: vec.header,
        rawBody: `${vec.raw_body} `,
        nowSeconds: vec.now,
        toleranceSeconds: vec.tolerance_seconds,
        cryptoBackend,
      });
      assert.equal(tampered.valid, false);
      assert.equal(tampered.reason, "signature_mismatch");
    }
  });

  const tonGroup = contract.vectors.ton_webhooks;
  assert.equal(tonGroup.vectors.length, 16);

  tonGroup.vectors.forEach((vec, idx) => {
    it(`vector ${idx + 5}/20: TON webhook ${vec.name} + tampered-body rejection`, async () => {
      const cryptoBackend = idx % 2 === 0 ? "webcrypto" : "purejs";

      const result = await core.verifyAndInspectWebhook({
        secret: tonGroup.secret,
        signatureHeader: vec.header,
        rawBody: vec.raw_body,
        nowSeconds: tonGroup.now,
        toleranceSeconds: 300,
        cryptoBackend,
      });

      assert.equal(result.ok, true);
      assert.equal(result.eventId, vec.event_id);
      assert.equal(result.eventType, vec.event_type);
      assert.equal(result.version, vec.version);
      assert.equal(result.knownEventType, true);

      for (const expectation of vec.expect) {
        assert.equal(readNestedPath(result.data, expectation.path), expectation.value);
      }

      // Tampered payload byte must be rejected with signature_mismatch
      const tamperedBody = vec.raw_body.replace('"10.50"', '"10.51"');
      assert.notEqual(tamperedBody, vec.raw_body);
      const tampered = await core.verifyWebhookSignature({
        secret: tonGroup.secret,
        signatureHeader: vec.header,
        rawBody: tamperedBody,
        nowSeconds: tonGroup.now,
        toleranceSeconds: 300,
        cryptoBackend,
      });
      assert.equal(tampered.valid, false);
      assert.equal(tampered.reason, "signature_mismatch");
    });
  });
});

describe("Paymos SDK conformance — Invoice products & RFC 9457 ProblemDetails fixtures", () => {
  it("parses canonical flat and multi-error ProblemDetails fixtures verbatim", () => {
    const flat = core.parseProblemDetails(JSON.stringify(contract.vectors.problem_details.flat));
    assert.deepEqual(flat, contract.vectors.problem_details.flat);

    const multi = core.parseProblemDetails(JSON.stringify(contract.vectors.problem_details.multi));
    assert.deepEqual(multi, contract.vectors.problem_details.multi);
  });

  it("matches contract error category mapping and single-origin base_url", () => {
    assert.equal(contract.base_url, core.PAYMOS_API_ORIGIN);
    for (const [statusKey, category] of Object.entries(contract.errors)) {
      assert.equal(core.getHttpErrorCategory(Number(statusKey)), category);
    }
  });

  it("builds canonical POST /v1/invoices payloads aligned with live schema (project_id, external_order_id, network, fee, client_id, products[])", () => {
    const multiVec = contract.vectors.invoices.create_multi_product;
    const req = core.buildCreateInvoiceRequest(multiVec.body);
    assert.equal(req.method, "POST");
    assert.equal(req.url, "https://api.paymos.io/v1/invoices");
    const parsed = JSON.parse(req.body);
    assert.equal(parsed.project_id, "prj_1");
    assert.equal(parsed.external_order_id, "order-product-multi");
    assert.equal(parsed.amount, "59.00");
    assert.equal(parsed.currency, "USD");
    assert.equal(parsed.products.length, 2);
    assert.equal("description" in parsed.products[1], false);

    // Null products omitted cleanly
    const nullProdReq = core.buildCreateInvoiceRequest(contract.vectors.invoices.null_products.body);
    assert.equal("products" in JSON.parse(nullProdReq.body), false);

    // Optional crypto network, customer_fee_percent, client_id, zero/sub-minor unit_amount
    const richReq = core.buildCreateInvoiceRequest({
      project_id: "prj_1",
      external_order_id: "ord-123",
      amount: "10.50",
      currency: "USDT",
      network: "TRC20",
      customer_fee_percent: 50,
      client_id: "cust_42",
      products: [
        { title: "Free Bonus", quantity: 1, unit_amount: "0.00" },
        { title: "Micro Unit", quantity: 1000, unit_amount: "0.005", description: "Sub-cent pricing" },
      ],
    });
    const richBody = JSON.parse(richReq.body);
    assert.equal(richBody.network, "TRC20");
    assert.equal(richBody.customer_fee_percent, 50);
    assert.equal(richBody.client_id, "cust_42");
    assert.equal(richBody.products[0].unit_amount, "0.00");
    assert.equal(richBody.products[1].unit_amount, "0.005");

    // Live schema rejections: missing project_id / external_order_id, wgt_ prefix, fiat+network, bad asset+network, bad fee/client_id/qty/title/desc
    assert.throws(() => core.buildCreateInvoiceRequest({ amount: "10.00", currency: "USD", external_order_id: "ord-1" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "bad_id", amount: "10.00", currency: "USD", external_order_id: "ord-1" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "wgt_reserved" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "o".repeat(129) }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", network: "TRC20" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "0.012500", currency: "XAUT", external_order_id: "ord-1", network: "TRC20" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", customer_fee_percent: 101 }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", customer_fee_percent: 12.5 }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", client_id: "c\u00001" }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", client_id: "c".repeat(201) }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", products: [{ title: "x", quantity: 2147483648, unit_amount: "1.00" }] }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", products: [{ title: "t".repeat(201), quantity: 1, unit_amount: "1.00" }] }), TypeError);
    assert.throws(() => core.buildCreateInvoiceRequest({ project_id: "prj_1", amount: "10.00", currency: "USD", external_order_id: "ord-1", products: [{ title: "ok", quantity: 1, unit_amount: "1.00", description: "d".repeat(2001) }] }), TypeError);

    // Checkout URLs from contract fixtures validate cleanly
    assert.equal(core.isSafePaymosCheckoutUrl(multiVec.response.payment_url), true);
  });
});
