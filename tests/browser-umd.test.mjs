import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { describe, it } from "node:test";
import { buildUmdFromSource } from "../scripts/build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const srcSource = fs.readFileSync(path.join(repoRoot, "src", "p5.paymos.mjs"), "utf8");
const distSource = fs.readFileSync(path.join(repoRoot, "dist", "p5.paymos.js"), "utf8");
const dtsSource = fs.readFileSync(path.join(repoRoot, "types", "p5.paymos.d.ts"), "utf8");
const pkgJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"));
const exampleHtml = fs.readFileSync(
  path.join(repoRoot, "examples", "checkout-card", "index.html"),
  "utf8",
);
const contract = JSON.parse(
  fs.readFileSync(new URL("./fixtures/contract.json", import.meta.url), "utf8"),
);

function createMockP5Constructor({ mode = "v1" } = {}) {
  const registeredAddons = [];

  function MockP5(sketchFn) {
    this.calls = [];
    this.mouseX = 0;
    this.mouseY = 0;
    this.LEFT = "left";
    this.CENTER = "center";
    if (typeof sketchFn === "function") {
      sketchFn(this);
    }
  }

  MockP5.prototype.push = function push() { this.calls.push(["push"]); };
  MockP5.prototype.pop = function pop() { this.calls.push(["pop"]); };
  MockP5.prototype.stroke = function stroke(...a) { this.calls.push(["stroke", ...a]); };
  MockP5.prototype.strokeWeight = function strokeWeight(w) { this.calls.push(["strokeWeight", w]); };
  MockP5.prototype.noStroke = function noStroke() { this.calls.push(["noStroke"]); };
  MockP5.prototype.fill = function fill(...a) { this.calls.push(["fill", ...a]); };
  MockP5.prototype.rect = function rect(...a) { this.calls.push(["rect", ...a]); };
  MockP5.prototype.circle = function circle(...a) { this.calls.push(["circle", ...a]); };
  MockP5.prototype.text = function text(...a) { this.calls.push(["text", ...a]); };
  MockP5.prototype.textSize = function textSize(s) { this.calls.push(["textSize", s]); };
  MockP5.prototype.textAlign = function textAlign(...a) { this.calls.push(["textAlign", ...a]); };

  if (mode === "v2") {
    MockP5.registerAddon = function registerAddon(addonFn) {
      registeredAddons.push(addonFn);
      addonFn(MockP5, MockP5.prototype, {});
    };
  }

  MockP5._registeredAddons = registeredAddons;
  return MockP5;
}

function loadUmdInBrowserSandbox({
  p5Mode = "v1",
  stripWebApis = false,
} = {}) {
  const openedUrls = [];
  const MockP5 = createMockP5Constructor({ mode: p5Mode });

  const sandbox = {
    console,
    p5: MockP5,
    document: { createElement: () => ({}) },
    open(url, target, features) {
      openedUrls.push({ url, target, features });
    },
  };

  if (stripWebApis) {
    sandbox.URL = undefined;
    sandbox.URLSearchParams = undefined;
    sandbox.crypto = undefined;
    sandbox.TextEncoder = undefined;
    sandbox.TextDecoder = undefined;
    sandbox.Headers = undefined;
  }

  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  vm.runInContext(distSource, ctx, { filename: "dist/p5.paymos.js" });

  return { sandbox, MockP5, PaymosP5: sandbox.PaymosP5, openedUrls };
}

describe("dist/p5.paymos.js UMD browser bundle parity & p5.js 1.x / 2.x sandbox tests", () => {
  it("dist/p5.paymos.js matches src/p5.paymos.mjs byte-for-byte, package exports/SRI are valid, and types/p5.paymos.d.ts declares 100% of ESM exports", async () => {
    const rebuilt = buildUmdFromSource(srcSource);
    assert.equal(distSource.replace(/\r\n/g, "\n"), rebuilt);

    // [M-3] Nested browser exports for Vite/Webpack/esbuild ESM resolution
    assert.equal(pkgJson.exports["."].browser.import, "./src/p5.paymos.mjs");
    assert.equal(pkgJson.exports["."].browser.require, "./dist/p5.paymos.js");
    assert.equal(pkgJson.exports["."].browser.default, "./dist/p5.paymos.js");

    // [M-4] Verified SRI + referrerpolicy on CDN p5.js script in example
    assert.equal(
      exampleHtml.includes(
        'integrity="sha384-6FJh+LJ4p/43R8LpkZjM6iDKaXx59crdjiBG6n2sioNPNXc+c2iNpBvO2bQ25nSH"',
      ),
      true,
    );
    assert.equal(exampleHtml.includes('referrerpolicy="no-referrer"'), true);

    // [L-1] Every single ESM export in src/p5.paymos.mjs is declared in types/p5.paymos.d.ts
    const esmMod = await import("../src/p5.paymos.mjs");
    const exportNames = Object.keys(esmMod).filter((k) => k !== "default");
    for (const name of exportNames) {
      const declRe = new RegExp(`export\\s+(?:const|function|class)\\s+${name}\\b`);
      assert.equal(
        declRe.test(dtsSource),
        true,
        `Missing declaration in types/p5.paymos.d.ts for export: ${name}`,
      );
    }
    assert.equal(dtsSource.includes("export interface PaymosP5Module"), true);
    assert.equal(dtsSource.includes("export interface PaymosP5InstanceMethods"), true);
    assert.equal(dtsSource.includes("export const PaymosP5: Readonly<PaymosP5Module>;"), true);
  });

  it("assets/p5-paymos-featured.png is a valid PNG with exact 1500x1000 dimensions", () => {
    const pngPath = path.join(repoRoot, "assets", "p5-paymos-featured.png");
    const buf = fs.readFileSync(pngPath);
    // PNG signature: 89 50 4E 47 0D 0A 1A 0A
    assert.deepEqual([...buf.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR");
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    assert.equal(width, 1500);
    assert.equal(height, 1000);
  });

  for (const p5Mode of ["v1", "v2"]) {
    it(`registers cleanly on mock p5.js (${p5Mode}) in both global mode and instance mode`, () => {
      const { MockP5, PaymosP5, openedUrls } = loadUmdInBrowserSandbox({ p5Mode });

      assert.ok(PaymosP5);
      assert.equal(MockP5.PaymosCheckoutCard, PaymosP5.PaymosCheckoutCard);
      assert.equal(MockP5.PaymosCrypto, PaymosP5.PaymosCrypto);
      if (p5Mode === "v2") {
        assert.equal(MockP5._registeredAddons.length, 1);
      }

      // Instance mode: new p5((p) => { ... })
      let instanceCard;
      let instanceBadge;
      const sketch = new MockP5((p) => {
        instanceBadge = p.paymosCheckoutBadge(10, 10, {
          amount: "12.5",
          currency: "KWD",
          status: "paid",
          network: "NEAR",
        });
        instanceCard = p.createPaymosCheckoutCard({
          x: 20,
          y: 80,
          invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
          amount: "47.00",
          currency: "USD",
          asset: "USDT",
          network: "TRC20",
        });
        instanceCard.draw();
        p.paymosDrawQr("https://pay.paymos.io/i/inv_prod_1", 10, 320, 100);
      });

      assert.equal(instanceBadge.formattedAmount.display, "12.500 KWD");
      assert.equal(instanceBadge.withdrawalsSupported, false);
      // [L-3] paymosNetworkLabel returns string label; paymosNetworkMeta returns full metadata object
      assert.equal(sketch.paymosNetworkLabel("NEAR"), "NEAR (deposits only)");
      assert.equal(sketch.paymosNetworkMeta("NEAR").withdrawalsSupported, false);
      assert.equal(instanceCard.getCheckoutUrl(), "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX");
      assert.ok(sketch.calls.some((c) => c[0] === "text" && c[1] === "47.00 USD"));

      // Global mode simulation: p5 binds prototype functions onto global instance
      const globalP5 = new MockP5();
      const globalPaymosBadge = MockP5.prototype.paymosCheckoutBadge.bind(globalP5);
      const globalCardFactory = MockP5.prototype.createPaymosCheckoutCard.bind(globalP5);

      const gBadge = globalPaymosBadge(0, 0, {
        amount: "0.0125",
        currency: "XAUT",
        status: "confirming",
        network: "ERC20",
      });
      assert.equal(gBadge.formattedAmount.display, "0.012500 XAUT");

      const gCard = globalCardFactory({
        x: 0,
        y: 60,
        checkoutUrl: "https://pay.paymos.io/i/inv_prod_1",
        amount: "10.50",
        currency: "USDT",
      });
      const btn = gCard.getButtonBounds();
      globalP5.mouseX = btn.x + 8;
      globalP5.mouseY = btn.y + 8;
      const clickRes = gCard.handleClick();
      assert.equal(clickRes.hit, true);
      assert.equal(clickRes.opened, true);
      assert.equal(openedUrls.length, 1);
      assert.equal(openedUrls[0].url, "https://pay.paymos.io/i/inv_prod_1");
      assert.equal(openedUrls[0].features, "noopener,noreferrer");
    });
  }

  it("enforces browser live-key hygiene (blocks pk_live_* / rk_live_* in browser DOM) while passing all 20/20 conformance vectors in restricted pure-JS sandbox", async () => {
    const { sandbox, PaymosP5 } = loadUmdInBrowserSandbox({
      p5Mode: "v2",
      stripWebApis: true,
    });

    // Confirm Web Crypto / URL / TextEncoder are stripped in this sandbox
    assert.equal(sandbox.crypto, undefined);
    assert.equal(sandbox.URL, undefined);
    assert.equal(sandbox.TextEncoder, undefined);
    assert.equal(sandbox.TextDecoder, undefined);
    assert.equal(PaymosP5.isBrowserRuntime(), true);

    // [H-5] Live keys & live secrets MUST be blocked monotonically in browser DOM runtimes (cannot bypass via browserRuntime: false)
    for (const liveKey of ["pk_live_demo1", "rk_live_demo1"]) {
      await assert.rejects(
        () =>
          PaymosP5.PaymosCrypto.signPaymosRequest({
            apiKey: liveKey,
            apiSecret: "sk_test_not_live",
            timestamp: "1700000000",
            method: "GET",
            path: "/v1/time",
            browserRuntime: false,
          }),
        (err) => err && err.name === "PaymosConfigurationError",
      );
    }
    await assert.rejects(
      () =>
        PaymosP5.PaymosCrypto.signPaymosRequest({
          apiKey: "pk_test_demo1",
          apiSecret: "sk_live_demo",
          timestamp: "1700000000",
          method: "GET",
          path: "/v1/time",
          browserRuntime: false,
        }),
      (err) => err && err.name === "PaymosConfigurationError",
    );

    // [H-5] Web Worker runtime (importScripts + self, no window/document) also blocks live keys & secrets
    const workerSandbox = {
      console,
      importScripts() {},
    };
    workerSandbox.self = workerSandbox;
    workerSandbox.globalThis = workerSandbox;
    const workerCtx = vm.createContext(workerSandbox);
    vm.runInContext(distSource, workerCtx, { filename: "dist/p5.paymos.js" });
    assert.equal(workerSandbox.PaymosP5.isBrowserRuntime(), true);
    await assert.rejects(
      () =>
        workerSandbox.PaymosP5.signPaymosRequest({
          apiKey: "pk_live_demo1",
          apiSecret: "sk_test_demo",
          timestamp: "1700000000",
          method: "GET",
          path: "/v1/time",
          browserRuntime: false,
        }),
      (err) => err && err.name === "PaymosConfigurationError",
    );

    // All 20/20 conformance vectors pass in pure-JS browser sandbox
    const v1 = contract.vectors.post_signing;
    const s1 = await PaymosP5.signPaymosRequest({
      apiKey: v1.api_key,
      apiSecret: v1.api_secret,
      timestamp: v1.timestamp,
      method: v1.method,
      path: v1.path,
      query: v1.query,
      body: v1.body,
    });
    assert.equal(s1.bodyHash, v1.body_sha256);
    assert.equal(s1.signature, v1.signature);
    assert.equal(s1.authorization, v1.authorization);

    const v2 = contract.vectors.post_empty_body_signing;
    const s2 = await PaymosP5.signPaymosRequest({
      apiKey: v2.api_key,
      apiSecret: v2.api_secret,
      timestamp: v2.timestamp,
      method: v2.method,
      path: v2.path,
      query: v2.query,
      body: v2.body,
    });
    assert.equal(s2.bodyHash, "");
    assert.equal(s2.signature, v2.signature);

    const v3 = contract.vectors.get_query_signing;
    const q3 = PaymosP5.buildCanonicalQuery({
      status: ["paid_over", "paid"],
      project_id: "prj/a",
      limit: 50,
    });
    assert.equal(q3, v3.query);
    const s3 = await PaymosP5.signPaymosRequest({
      apiKey: v3.api_key,
      apiSecret: v3.api_secret,
      timestamp: v3.timestamp,
      method: v3.method,
      path: v3.path,
      query: q3,
      body: v3.body,
    });
    assert.equal(s3.signature, v3.signature);

    const v4 = contract.vectors.webhook;
    const r4 = await PaymosP5.verifyAndInspectWebhook({
      secret: v4.secret,
      signatureHeader: v4.header,
      rawBody: v4.raw_body,
      nowSeconds: v4.now,
      toleranceSeconds: v4.tolerance_seconds,
    });
    assert.equal(r4.ok, true);
    assert.equal(r4.eventId, "evt_123");

    const tonGroup = contract.vectors.ton_webhooks;
    assert.equal(tonGroup.vectors.length, 16);
    for (const vec of tonGroup.vectors) {
      const ok = await PaymosP5.verifyAndInspectWebhook({
        secret: tonGroup.secret,
        signatureHeader: vec.header,
        rawBody: vec.raw_body,
        nowSeconds: tonGroup.now,
        toleranceSeconds: 300,
      });
      assert.equal(ok.ok, true, `Browser UMD TON vector failed: ${vec.name}`);
      assert.equal(ok.eventId, vec.event_id);

      const bad = await PaymosP5.verifyWebhookSignature({
        secret: tonGroup.secret,
        signatureHeader: vec.header,
        rawBody: vec.raw_body.replace('"10.50"', '"10.51"'),
        nowSeconds: tonGroup.now,
        toleranceSeconds: 300,
      });
      assert.equal(bad.valid, false);
      assert.equal(bad.reason, "signature_mismatch");
    }
  });
});
