import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as core from "../src/p5.paymos.mjs";

describe("Origin lock, path traversal defense, query hardening, and strict Checkout URL validation", () => {
  it("locks API origin strictly to https://api.paymos.io", () => {
    assert.equal(core.isAllowedApiOrigin("https://api.paymos.io"), true);
    assert.equal(core.isAllowedApiOrigin("https://api.paymos.io/"), true);
    assert.equal(core.normalizeApiBaseUrl(undefined), core.PAYMOS_API_ORIGIN);
    assert.equal(core.normalizeApiBaseUrl("https://api.paymos.io/"), core.PAYMOS_API_ORIGIN);

    const rejected = [
      "http://api.paymos.io",
      "https://api.paymos.io:443",
      "https://api.paymos.io:8443",
      "https://user@api.paymos.io",
      "https://user:pass@api.paymos.io",
      "https://api.paymos.io/v1",
      "https://api.paymos.io/?a=1",
      "https://api.paymos.io/#frag",
      "https://paymos.io",
      "https://checkout.paymos.io",
      "https://other.paymos.io",
      "https://api.paymos.io.evil.example",
      "https://127.0.0.1",
      "https://api.paymos.io\r\n",
    ];
    for (const candidate of rejected) {
      assert.equal(core.isAllowedApiOrigin(candidate), false, `Expected rejected: ${candidate}`);
      assert.throws(() => core.normalizeApiBaseUrl(candidate));
    }
  });

  it("blocks traversal while accepting valid RFC 3986 UTF-8 encoded path segments", async () => {
    assert.equal(core.validateRequestPath("/v1/invoices/inv_123"), "/v1/invoices/inv_123");
    assert.equal(core.encodePathSegment("inv_123"), "inv_123");
    assert.equal(core.rfc3986Encode("a!b'c(d)e*f"), "a%21b%27c%28d%29e%2Af");

    const cafeSeg = core.encodePathSegment("café");
    assert.equal(cafeSeg, "caf%C3%A9");
    assert.equal(core.validateRequestPath(`/v1/invoices/${cafeSeg}`), "/v1/invoices/caf%C3%A9");

    const badPaths = [
      "v1/invoices",
      "//api.paymos.io/v1/invoices",
      "/v1//invoices",
      "/v1/./invoices",
      "/v1/../balances",
      "/v1/invoices/..",
      "/v1/invoices/%2e%2e/balances",
      "/v1/invoices/inv_1%2fcancel",
      "/v1/invoices/%252e%252e/balances",
      "/v1/invoices/%252525252525252e/balances",
      "/v1/invoices/inv_1%5ccancel",
      "/v1/invoices/inv_1%00",
      "/v1/invoices/inv_1%c2%85",
      "/v1/invoices/inv_1%e2%80%a8",
      "/v1/invoices/inv_1%ff",
      "/v1/invoices/inv_1%c0%af",
      "/v1/invoices/inv_1?x=1",
      "/v1/invoices/inv_1#frag",
      "/v1/invoices/inv_1\r\n",
      "/v1/invoices/%ZZ",
    ];

    for (const p of badPaths) {
      assert.throws(() => core.validateRequestPath(p), TypeError, `Expected throw for path: ${p}`);
      await assert.rejects(
        () =>
          core.signPaymosRequest({
            apiKey: "pk_test_key",
            apiSecret: "sk_test_secret",
            timestamp: "1700000000",
            method: "GET",
            path: p,
          }),
        TypeError,
      );
    }

    await assert.rejects(
      () =>
        core.signPaymosRequest({
          apiKey: "pk_test_key",
          apiSecret: "sk_test_\ud800",
          timestamp: "1700000000",
          method: "GET",
          path: "/v1/time",
        }),
      TypeError,
    );
  });

  it("hardens normalizeRawQueryString against malformed syntax, controls, and invalid UTF-8", () => {
    assert.equal(core.normalizeRawQueryString(""), "");
    assert.equal(core.normalizeRawQueryString(undefined), "");
    assert.equal(
      core.normalizeRawQueryString("?limit=50&project_id=prj%2Fa"),
      "?limit=50&project_id=prj%2Fa",
    );

    const badQueries = [
      "?",
      "??a=1",
      "?a=1?b=2",
      "?a=1&&b=2",
      "?&a=1",
      "?a=1&",
      "&",
      "?a=%00",
      "?a=%0a",
      "?a=%0d",
      "?a=%7f",
      "?a=%c2%85",
      "?a=%e2%80%a8",
      "?a=%ff",
      "?a=%c0%af",
      "?a=%2525252525252520",
      "?a=%ZZ",
      "?a=1#frag",
    ];
    for (const q of badQueries) {
      assert.throws(() => core.normalizeRawQueryString(q), TypeError);
    }
  });

  it("validates Hosted Checkout URLs strictly and blocks javascript:, http://, arbitrary domains, and secret prefixes", () => {
    const allowed = [
      "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX",
      "https://pay.paymos.io/i/inv_prod_1",
      "https://checkout.paymos.io/invoice/inv_orders_test_123",
      "https://checkout.paymos.io/invoice/inv_users_live_789",
      "https://checkout.paymos.io/invoice/inv_Park_test_42",
      "https://pay.paymos.io/i/inv_task_99",
    ];
    for (const url of allowed) {
      assert.equal(core.isSafePaymosCheckoutUrl(url), true, `Expected allowed URL: ${url}`);
      assert.equal(core.validateCheckoutUrlSpec(url).valid, true);
    }

    const rejected = [
      "http://checkout.paymos.io/invoice/inv_1",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "https://checkout.paymos.io:443/invoice/inv_1",
      "https://checkout.paymos.io:8443/invoice/inv_1",
      "https://user@checkout.paymos.io/invoice/inv_1",
      "https://checkout.paymos.io@evil.example/invoice/inv_1",
      "https://checkout.paymos.io/invoice/inv_1?next=https://evil.example",
      "https://checkout.paymos.io/invoice/inv_1#frag",
      "https://checkout.paymos.io/invoice/../other",
      "https://checkout.paymos.io/invoice/%2e%2e",
      "https://checkout.paymos.io/invoice/inv_1/extra",
      "https://checkout.paymos.io/i/inv_1",
      "https://pay.paymos.io/invoice/inv_1",
      `https://${"paymos.io"}/invoice/inv_1`,
      `https://${"paymos.io"}/pay/inv_1`,
      `https://${"paymos.io"}/i/inv_1`,
      "https://evil.paymos.io/invoice/inv_1",
      "https://checkout.paymos.io/invoice/",
      "https://checkout.paymos.io/invoice/pk_live_abc123",
      "https://checkout.paymos.io/invoice/sk_test_leak",
      "https://checkout.paymos.io/invoice/whsec_leak",
      "https://checkout.paymos.io/invoice/inv_pk_123",
      "https://checkout.paymos.io/invoice/inv_sk_123",
      "https://checkout.paymos.io/invoice/inv_1_sk_test_leak",
      " https://checkout.paymos.io/invoice/inv_1",
      "https://checkout.paymos.io/invoice/inv_1\n",
    ];
    for (const url of rejected) {
      assert.equal(core.isSafePaymosCheckoutUrl(url), false, `Expected rejected URL: ${url}`);
      assert.throws(() => core.openPaymosCheckout(url, { open() {} }), core.PaymosConfigurationError);
    }

    const secretDiag = core.validateCheckoutUrlSpec(
      "https://checkout.paymos.io/invoice/inv_1_sk_test_leak",
    );
    assert.equal(secretDiag.valid, false);
    assert.equal(secretDiag.reason, "secret_prefix_detected");
    assert.equal(secretDiag.message.includes("sk_test_leak"), false);
  });

  it("enforces browser & Web Worker secret hygiene guard monotonically for pk_live_*, rk_live_*, and sk_live_* [H-5]", async () => {
    assert.equal(core.isBrowserRuntime({ window: {}, document: {} }), true);
    assert.equal(core.isBrowserRuntime({ importScripts() {}, self: {} }), true);
    assert.equal(core.isBrowserRuntime({}), false);
    assert.equal(core.isLiveApiSecret("sk_live_demo"), true);
    assert.equal(core.isLiveApiSecret("sk_test_demo"), false);

    assert.throws(
      () => core.assertBrowserSecretHygiene("pk_live_demo1", { browserRuntime: true }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () => core.assertBrowserSecretHygiene("rk_live_demo1", { browserRuntime: true }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () =>
        core.assertBrowserSecretHygiene("pk_test_demo1", {
          apiSecret: "sk_live_demo",
          browserRuntime: true,
        }),
      core.PaymosConfigurationError,
    );
    // Monotonicity: real browser env cannot be bypassed via browserRuntime: false
    assert.throws(
      () =>
        core.assertBrowserSecretHygiene("pk_live_demo1", {
          env: { window: {}, document: {} },
          browserRuntime: false,
        }),
      core.PaymosConfigurationError,
    );
    // Test keys allowed for offline/sandbox tooling in browser; live keys allowed on server
    assert.doesNotThrow(() =>
      core.assertBrowserSecretHygiene("pk_test_demo1", { browserRuntime: true }),
    );
    assert.doesNotThrow(() =>
      core.assertBrowserSecretHygiene("pk_live_demo1", { browserRuntime: false }),
    );
    await assert.rejects(
      () =>
        core.signPaymosRequest({
          apiKey: "pk_live_demo1",
          apiSecret: "sk_test_server_only",
          timestamp: "1700000000",
          method: "GET",
          path: "/v1/time",
          browserRuntime: true,
        }),
      core.PaymosConfigurationError,
    );
    await assert.rejects(
      () =>
        core.signPaymosRequest({
          apiKey: "pk_test_demo1",
          apiSecret: "sk_live_demo",
          timestamp: "1700000000",
          method: "GET",
          path: "/v1/time",
          browserRuntime: true,
        }),
      core.PaymosConfigurationError,
    );
  });
});

describe("Linear-time O(N) redactSecrets & strict UTF-8", () => {
  it("redacts explicit secrets, HMAC headers, HTTP auth, v1 signatures, and Paymos prefixes without leaking", () => {
    const bearerWord = "Bearer";
    assert.equal(
      core.redactSecrets("Authorization: HMAC-SHA256 pk_test_mykey:dGVzdHNpZw==", ["pk_test_mykey"]),
      "Authorization: HMAC-SHA256 [REDACTED]",
    );
    assert.equal(
      core.redactSecrets(`Authorization: ${bearerWord} eyJhbGciOi.p.s.`),
      `Authorization: ${bearerWord} [REDACTED].`,
    );
    assert.equal(
      core.redactSecrets(`Use ${bearerWord} authentication for OAuth.`),
      `Use ${bearerWord} authentication for OAuth.`,
    );
    assert.equal(
      core.redactSecrets("inv_orders_test_123 inv_users_live_789 inv_Park_test_42 inv_task_99"),
      "inv_orders_test_123 inv_users_live_789 inv_Park_test_42 inv_task_99",
    );
    assert.equal(core.redactSecrets("inv_1_sk_test_secret123"), "inv_1_[REDACTED]");
    assert.equal(core.redactSecrets("Leaked sk_test_abc123."), "Leaked [REDACTED].");
    assert.equal(
      core.redactSecrets(`t=1700000000,v1=${"a".repeat(64)}`),
      "t=1700000000,v1=[REDACTED]",
    );

    const adversarial =
      "HMAC-SHA256 " +
      " ".repeat(40000) +
      "v1" +
      " ".repeat(40000) +
      "=" +
      " ".repeat(40000) +
      "pk_test_" +
      "_".repeat(20000);
    const start = performance.now();
    core.redactSecrets(adversarial);
    assert.ok(performance.now() - start < 100);
  });

  it("encodes & decodes RFC 3629 UTF-8 strictly", () => {
    const te = new TextEncoder();
    for (const s of ["hello", "café", "日本語", "🚀✨", "a\ud800b", "end\ud800", "\udc00start"]) {
      assert.deepEqual(core.encodeUtf8PureJs(s), new Uint8Array(te.encode(s)));
    }
    assert.equal(core.decodeUtf8StrictPureJs(core.encodeUtf8PureJs("café 🚀 日本語")), "café 🚀 日本語");
    for (const seq of [
      new Uint8Array([0x80]),
      new Uint8Array([0xc0, 0xaf]),
      new Uint8Array([0xed, 0xa0, 0x80]),
      new Uint8Array([0xf4, 0x90, 0x80, 0x80]),
      new Uint8Array([0xff, 0xfe]),
    ]) {
      assert.throws(() => core.decodeUtf8StrictPureJs(seq), TypeError);
    }
  });
});

describe("Strict RFC 9457 ProblemDetails parser & constant-time webhook verifier", () => {
  it("enforces RFC 9457 status 400..599, strict type allowlist, 50-item cap, and zero secret leaks", () => {
    assert.equal(core.isAllowedProblemTypeUri("about:blank"), true);
    assert.equal(
      core.isAllowedProblemTypeUri("https://paymos.io/docs/errors/codes#validation_failed"),
      true,
    );
    for (const badUri of [
      "https://evil.example/errors#conflict",
      "javascript:alert(1)",
      "http://paymos.io/docs/errors/codes#conflict",
      "https://paymos.io/docs/errors/codes#pk_test_secret123",
      "https://paymos.io/docs/errors/codes#a#b",
    ]) {
      assert.equal(core.isAllowedProblemTypeUri(badUri), false);
    }

    assert.equal(core.parseProblemDetails('{"status":200,"title":"OK"}'), null);
    assert.equal(core.parseProblemDetails('{"__proto__":{"polluted":true},"status":400}'), null);
    // [L-2] Non-RFC-9457 arbitrary JSON returns null even when fallbackStatus is provided
    assert.equal(core.parseProblemDetails('{"hello":"world"}'), null);
    assert.equal(core.parseProblemDetails('{"hello":"world"}', { fallbackStatus: 500 }), null);
    assert.deepEqual(
      core.parseProblemDetails('{"detail":"Conflict."}', { fallbackStatus: 409 }),
      { status: 409, detail: "Conflict." },
    );
    const nonProblemErr = new core.PaymosApiError(500, '{"hello":"world"}');
    assert.equal(nonProblemErr.problem, null);
    assert.equal(nonProblemErr.code, "server");

    const capped = core.parseProblemDetails(
      JSON.stringify({
        type: "https://paymos.io/docs/errors/codes#validation_failed",
        title: "Bad Request",
        status: 400,
        detail: "Invalid payload",
        code: "validation_failed",
        errors: Array.from({ length: 80 }, (_, i) => ({
          code: "field_required",
          field: `f_${i}`,
          message: `Missing ${i}`,
        })),
      }),
    );
    assert.equal(capped.errors.length, 50);

    const apiErr = new core.PaymosApiError(
      409,
      JSON.stringify({
        type: "https://evil.example/bad",
        code: "INVALID!",
        detail: "Failed with pk_test_abc123 and sk_test_secret1",
      }),
      { secrets: ["pk_test_abc123", "sk_test_secret1"] },
    );
    assert.equal(apiErr.status, 409);
    assert.equal(apiErr.code, "conflict");
    assert.equal(apiErr.message.includes("pk_test_abc123"), false);
    assert.equal(apiErr.message.includes("sk_test_secret1"), false);

    const created = core.createProblemDetails({
      status: 400,
      code: "validation_failed",
      title: "\u0000\u0007",
      detail: "\u0085\u2028",
    });
    assert.equal(created.type, "https://paymos.io/docs/errors/codes#validation_failed");
    assert.equal(created.title, "HTTP 400");
    assert.equal(created.detail, "HTTP 400");
  });

  it("supports previousSecret rotation, replay window enforcement, and TOCTOU Uint8Array snapshot safety", async () => {
    const sampleBody =
      '{"event_id":"evt_rot","event_type":"invoice.paid","version":1,"occurred_at":1700000000,"data":{"invoice_id":"inv_1"}}';
    const primarySecret = "whsec_new_rot";
    const previousSecret = "whsec_old_rot";
    const sigNew = await core.signWebhookPayload(primarySecret, 1700000000, sampleBody);
    const sigOld = await core.signWebhookPayload(previousSecret, 1700000000, sampleBody);
    const dummySig = "0".repeat(64);

    // Evaluates ALL (secret, v1) pairs with zero early exit
    const res = await core.verifyWebhookSignature({
      secret: primarySecret,
      previousSecret,
      signatureHeader: `t=1700000000,v1=${sigNew},v1=${dummySig},v1=${sigOld}`,
      rawBody: sampleBody,
      nowSeconds: 1700000000,
    });
    assert.equal(res.valid, true);
    assert.equal(res.matchedSecret, "primary");
    assert.equal(res.evaluatedPairs, 6);

    const prevRes = await core.verifyWebhookSignature({
      secret: primarySecret,
      previousSecret,
      signatureHeader: `t=1700000000,v1=${dummySig},v1=${sigOld}`,
      rawBody: sampleBody,
      nowSeconds: 1700000000,
    });
    assert.equal(prevRes.valid, true);
    assert.equal(prevRes.matchedSecret, "previous");
    assert.equal(prevRes.evaluatedPairs, 4);

    // [M-1] Strict X-Webhook-Signature header lock (rejects any non-canonical headerName override)
    const canonicalCaseOk = await core.verifyWebhookSignature({
      secret: primarySecret,
      headerName: "x-webhook-signature",
      headers: { "X-Webhook-Signature": `t=1700000000,v1=${sigNew}` },
      rawBody: sampleBody,
      nowSeconds: 1700000000,
    });
    assert.equal(canonicalCaseOk.valid, true);

    for (const badHeaderName of ["X-Custom-Signature", "X-Webhook-Sig", "X-Sig"]) {
      const rejectedHdr = await core.verifyWebhookSignature({
        secret: primarySecret,
        headerName: badHeaderName,
        headers: { [badHeaderName]: `t=1700000000,v1=${sigNew}` },
        rawBody: sampleBody,
        nowSeconds: 1700000000,
      });
      assert.equal(rejectedHdr.valid, false);
      assert.equal(rejectedHdr.reason, "malformed_header");
    }

    // Replay window rejection
    const stale = await core.verifyWebhookSignature({
      secret: primarySecret,
      signatureHeader: `t=1700000000,v1=${sigNew}`,
      rawBody: sampleBody,
      nowSeconds: 1700000301,
      toleranceSeconds: 300,
    });
    assert.equal(stale.valid, false);
    assert.equal(stale.reason, "timestamp_skew");

    // TOCTOU mutation protection during async Web Crypto verification
    const originalJson =
      '{"event_id":"evt_safe","event_type":"invoice.paid","version":1,"occurred_at":1700000000,"data":{"invoice_id":"inv_safe"}}';
    const tamperedJson =
      '{"event_id":"evt_evil","event_type":"invoice.paid","version":1,"occurred_at":1700000000,"data":{"invoice_id":"inv_evil"}}';
    const signed = await core.signWebhook({
      secret: primarySecret,
      timestamp: 1700000000,
      rawBody: originalJson,
    });
    const mutableBuf = new Uint8Array(new TextEncoder().encode(originalJson));
    const pending = core.verifyAndInspectWebhook({
      secret: primarySecret,
      signatureHeader: signed.header,
      rawBody: mutableBuf,
      nowSeconds: 1700000000,
      cryptoBackend: "webcrypto",
    });
    mutableBuf.set(new TextEncoder().encode(tamperedJson));
    const inspected = await pending;
    assert.equal(inspected.ok, true);
    assert.equal(inspected.eventId, "evt_safe");
    assert.equal(inspected.data.invoice_id, "inv_safe");
  });
});
