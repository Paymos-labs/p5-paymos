# p5.paymos

Official zero-dependency **p5.js** addon library for rendering Paymos crypto checkout cards, payment status badges, and scannable ISO/IEC 18004 Hosted Checkout QR codes directly on p5.js canvases — alongside canonical currency/network catalogs and pure-JS Paymos Merchant API v1 cryptographic utilities.

Compatible with **p5.js 1.x** (`p5.prototype`) and **p5.js 2.x** (`p5.registerAddon`), in both **global mode** and **instance mode** (`new p5(...)`), with zero external runtime dependencies.

> **Browser Security Warning:** Never ship `apiSecret`, live Paymos API keys (`pk_live_*`, `rk_live_*`), live secrets (`sk_live_*`), or webhook signing secrets (`whsec_*`) inside public client-side p5.js sketches or Web Workers. Create invoices and verify webhooks on your merchant backend proxy, and pass only the public Hosted Checkout URL (`https://checkout.paymos.io/invoice/{id}` or `https://pay.paymos.io/i/{id}`) to your sketch. `p5.paymos` enforces this monotonically at runtime by rejecting credential fields in canvas widgets and blocking live API keys/secrets inside browser DOM runtimes and Web Workers.

## Features

1. **Canvas Hosted Checkout Card & Status Badges (`PaymosCheckoutCard` / `paymosCheckoutBadge`)**
   - Renders Paymos checkout cards and compact status badges in Paymos `dark` or `cream` palettes across all **9 canonical `InvoiceStatus` states** (`awaiting_client`, `awaiting_payment`, `confirming`, `underpaid_waiting`, `paid`, `paid_over`, `underpaid`, `expired`, `cancelled`).
   - Formats amounts to exact Paymos minor-unit precision across **45 ISO 4217 fiat currencies** (`0` decimals for `JPY`, `KRW`, `VND`, `CLP`; `3` decimals for `BHD`, `KWD`; `2` decimals for the remaining 39), **4 stablecoins** (`USDT`, `USDC`, `USD1`, `DAI`; `2` decimals), and **gold-backed `XAUT`** (`6` decimals, `ERC20`).
   - Displays canonical labels for all **13 mainnet deposit networks** (`TRC20`, `ERC20`, `BEP20`, `POLYGON`, `ARBITRUM`, `OPTIMISM`, `BASE`, `TON`, `AVAX`, `SOL`, `NEAR`, `SUI`, `PLASMA`), explicitly annotating **`NEAR`** and **`SUI`** as **deposit-only** (**11 withdrawal networks**).
   - Interactive CTA hit-testing (`hitTest`, `handleClick`) opens **only** allowlisted HTTPS Paymos Hosted Checkout URLs (`https://checkout.paymos.io/invoice/{safeId}` and `https://pay.paymos.io/i/{safeId}`) with `noopener,noreferrer`.
2. **Zero-Dependency ISO/IEC 18004 QR Code Canvas Renderer (`paymosDrawQr` / `encodePaymosQrMatrix`)**
   - Pure-JS Byte-mode QR Code generator (ECC Level M, Versions 1–9 up to 180 bytes) with Reed-Solomon GF(256) error correction and optimal mask selection.
   - Strictly allowlists Paymos Hosted Checkout URLs before generating checkout QR codes.
3. **Zero-Dependency `PaymosCrypto` Conformance Module (ESM + UMD)**
   - Pure-JS FIPS 180-4 SHA-256 and RFC 2104 HMAC-SHA256 fallback alongside Web Crypto (`crypto.subtle`) — works in Node.js 20+, modern browsers, and restricted sandboxes.
   - Canonical Merchant API v1 request signing (`Authorization: HMAC-SHA256 {api_key}:{base64}`, `X-Request-Timestamp: {unix_seconds}`, empty body hash `""`, RFC 3986 encode-before-sort query) locked exclusively to `https://api.paymos.io`.
   - Canonical `POST /v1/invoices/{id}/cancel` builder (requiring a non-empty `reason` of `1..500` characters, emitting `{"reason": "..."}`) and `POST /v1/invoices` builder (`project_id`, `external_order_id`, optional crypto `network`, `customer_fee_percent`, `client_id`, and `products[]` wire validation).
   - Fail-closed constant-time `X-Webhook-Signature` verifier (`t={unix},v1={64-lower-hex}`) with replay-window protection and multi-`v1` / `previousSecret` rotation across all `(secret, v1)` pairs with zero early exit.
   - Strict RFC 9457 `ProblemDetails` parser and linear-time `O(N)` secret redactor.
   - Passes **20/20** canonical Paymos SDK conformance vectors.

## Quick Start (Browser `<script>`)

Include `dist/p5.paymos.js` after `p5.js` (works with both p5.js 1.x and p5.js 2.x):

```html
<script src="https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/p5.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/p5-paymos@1.0.0/dist/p5.paymos.js"></script>
```

### Global Mode Sketch

```js
let checkoutCard;

function setup() {
  createCanvas(520, 300);

  // Use a public Hosted Checkout URL returned by your merchant backend proxy
  checkoutCard = createPaymosCheckoutCard({
    x: 40,
    y: 32,
    width: 440,
    height: 236,
    title: "Generative Edition #042",
    invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
    amount: "47.00",
    currency: "USD",
    asset: "USDT",
    network: "TRC20",
    status: "awaiting_payment",
    theme: "dark",
  });
}

function draw() {
  background("#0E1217");
  checkoutCard.draw();
}

function mousePressed() {
  checkoutCard.handleClick(mouseX, mouseY);
}
```

### Instance Mode & ES Modules (`import`)

```js
import p5 from "p5";
import { registerPaymosAddon } from "p5-paymos";

// Registers via p5.registerAddon() on p5.js 2.x or p5.prototype on p5.js 1.x
registerPaymosAddon(p5);

new p5((p) => {
  let card;

  p.setup = () => {
    p.createCanvas(520, 300);
    card = p.createPaymosCheckoutCard({
      x: 40,
      y: 32,
      checkoutUrl: "https://pay.paymos.io/i/inv_prod_1",
      amount: "0.012500",
      currency: "XAUT",
      asset: "XAUT",
      network: "ERC20",
      status: "confirming",
      theme: "cream",
    });
  };

  p.draw = () => {
    p.background("#F7F4EC");
    card.draw();
  };

  p.mousePressed = () => {
    card.handleClick();
  };
});
```

### Compact Status Badges & Standalone QR Codes

```js
// Render a compact status & amount badge (works in global or instance mode)
paymosCheckoutBadge(24, 24, {
  amount: "1500",
  currency: "JPY",
  status: "paid",
  network: "TON",
  theme: "dark",
});

// Render a scannable Hosted Checkout QR code directly onto the canvas (ISO/IEC 18004 >= 4-module quiet zone)
paymosDrawQr("https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX", 24, 96, 140, {
  theme: "dark",
});

// Format network labels (string) or inspect full network metadata (deposit-only flags, supported assets)
const label = paymosNetworkLabel("NEAR"); // "NEAR (deposits only)"
const meta = paymosNetworkMeta("NEAR");   // { code: "NEAR", label: "NEAR (deposits only)", withdrawalsSupported: false, assets: ["USDT", "USDC"] }
```

## Backend / Offline Crypto Utilities (`PaymosCrypto`)

Use `PaymosCrypto` on your **Node.js backend proxy** (or offline sandbox testing tools — never with live credentials in client-side browser code):

```js
import { PaymosCrypto } from "p5-paymos";

// 1. Build & sign a canonical POST /v1/invoices/{id}/cancel request on your server
const cancelReq = await PaymosCrypto.buildSignedCancelInvoiceRequest({
  apiKey: process.env.PAYMOS_API_KEY,
  apiSecret: process.env.PAYMOS_API_SECRET,
  timestamp: Math.floor(Date.now() / 1000),
  invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
  reason: "customer_requested",
});
// cancelReq.url === "https://api.paymos.io/v1/invoices/inv_74BPZFhr9qy9Uz2fbRkdJX/cancel"
// cancelReq.headers contains Authorization: HMAC-SHA256 ... and X-Request-Timestamp

// 2. Verify incoming Paymos X-Webhook-Signature headers in constant time
const verified = await PaymosCrypto.verifyAndInspectWebhook({
  secret: process.env.PAYMOS_WEBHOOK_SECRET,
  previousSecret: process.env.PAYMOS_WEBHOOK_PREVIOUS_SECRET,
  headers: req.headers,
  rawBody: rawBodyUint8Array,
});
```

## Paymos Product & Wire Contract Reference

- **Processor model:** Custodial crypto payment processor with unified double-entry merchant balances per asset (no cards, no fiat/bank off-ramps, no forced conversion, no native gas coins, no rolling reserves). Self-serve onboarding with no KYC/KYB gating Sandbox or Production at sign-up.
- **Fees:** **1.0%** standard incoming processing fee per settled incoming transfer (configurable 0–100% payer pass-through), reduced down to **0.3%** on request for high-volume merchants; no Paymos withdrawal commission (disclosed subsidised network fee only). See https://paymos.io/pricing.
- **Supported assets:** 4 stablecoins (`USDT`, `USDC`, `USD1`, `DAI`, `2` invoice decimals) and 1 gold-backed asset (`XAUT`, `6` invoice decimals, `ERC20`). See https://paymos.io/docs/supported-currencies.
- **Networks:** 13 mainnet deposit networks / 11 withdrawal networks (`NEAR` and `SUI` are deposit-only; Tron uses wire code `TRC20`).
- **Single API origin:** `https://api.paymos.io` serves both Production (`pk_live_*` / `rk_live_*`) and Sandbox (`pk_test_*` / `rk_test_*`) keys.
- **Hosted Checkout URLs:** `https://checkout.paymos.io/invoice/{invoice_id}` and short link `https://pay.paymos.io/i/{invoice_id}`.

## Development & Testing

Requires Node.js 20+ (zero external npm dependencies):

```bash
# Regenerate dist/p5.paymos.js from src/p5.paymos.mjs
npm run build

# Verify dist/p5.paymos.js matches src/p5.paymos.mjs byte-for-byte
npm run build:check

# Run all conformance (20/20 vectors), catalog, canvas, browser UMD sandbox, and security tests
npm test
```

## Documentation & Legal

- Overview: https://paymos.io/docs/overview
- Server SDKs: https://paymos.io/docs/server-sdks
- Supported Currencies & Networks: https://paymos.io/docs/supported-currencies
- Webhooks: https://paymos.io/docs/webhooks
- Webhook Verification: https://paymos.io/docs/webhooks/verify
- Testing & Sandbox: https://paymos.io/docs/testing
- Error Codes (RFC 9457): https://paymos.io/docs/errors/codes
- Pricing: https://paymos.io/pricing
- Privacy Policy: https://paymos.io/privacy
- Terms of Service: https://paymos.io/terms
- Security Policy: [SECURITY.md](SECURITY.md)

## License

MIT — Copyright (c) 2026 Paymos Labs. See [LICENSE](LICENSE).
