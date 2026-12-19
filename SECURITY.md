# Security Policy — p5.paymos (`Paymos-labs/p5-paymos`)

## Supported Versions

| Version | Supported |
|---|---|
| `1.x` | Yes |

## Reporting a Vulnerability

Please report suspected security vulnerabilities privately to **security@paymos.io**.

Include:
- Affected `p5.paymos` version, p5.js version (`1.x` or `2.x`), and browser or Node.js runtime
- Clear reproduction steps or proof-of-concept
- Potential impact and any suggested remediation

Please do not open public GitHub issues for undisclosed security vulnerabilities. For general integration support, contact **support@paymos.io** or review https://paymos.io/docs/overview.

## Browser Secret Hygiene & Security Architecture

- **Never embed `apiSecret`, live API keys (`pk_live_*`, `rk_live_*`), or webhook secrets (`whsec_*`) in public client-side p5.js sketches.** Browser sketches are delivered in cleartext to end users. All production Paymos Merchant API v1 requests and webhook signature verification belong on a merchant backend proxy.
- **Runtime enforcement:**
  - `PaymosCheckoutCard` and canvas badge helpers reject credential fields (`apiSecret`, `secret`, `webhookSecret`, `apiKey`) and redact Paymos credential prefixes so keys are never painted onto sketches.
  - `signPaymosRequest()` blocks live Paymos API keys (`pk_live_*`, `rk_live_*`) when invoked in a browser DOM runtime; browser signing is restricted to offline/sandbox (`pk_test_*`, `rk_test_*`) testing tools.
- **Strict Hosted Checkout URL allowlist:** `openPaymosCheckout()`, `PaymosCheckoutCard`, and `paymosDrawQr()` accept **only** `https://checkout.paymos.io/invoice/{safeId}` and `https://pay.paymos.io/i/{safeId}` over HTTPS with no userinfo, explicit ports, query strings, fragments, percent-encoding, backslashes, traversal segments, control characters, or embedded Paymos credential prefixes (`pk_`, `rk_`, `sk_`, `rs_`, `whsec_`, `wgt_`). Links always open with `noopener,noreferrer`.
- **Single API origin lock:** `https://api.paymos.io` serves both Production (`pk_live_*` / `rk_live_*`) and Sandbox (`pk_test_*` / `rk_test_*`) credentials.
- **Canonical signing & constant-time webhook verification:** Implements Paymos Merchant API v1 canonical HMAC-SHA256 signing (`Authorization: HMAC-SHA256 {api_key}:{base64}`, `X-Request-Timestamp`, empty body hash `""` never `sha256("")`, RFC 3986 encode-before-sort query) and fail-closed constant-time `X-Webhook-Signature` verification across all `(secret, v1)` pairs with zero early exit, `previousSecret` rotation, replay-window checks, and strict bounds (`<= 4096 B` header, `<= 1 MiB` payload, `<= 16` `v1=` signatures).
- **Linear-time secret redaction & RFC 9457 ProblemDetails validation:** Redacts explicit secrets (`>= 6` chars), `HMAC-SHA256` headers, HTTP authorization credentials, webhook `v1=` digests, and Paymos credential prefixes in strictly linear `O(N)` time; parses RFC 9457 `ProblemDetails` with `400..599` status enforcement, `^[a-z0-9_.-]{1,64}$` code validation, allowlisted `type` URIs (`about:blank` or printable-ASCII `https://paymos.io/...`), 50-item error caps, prototype-pollution protection, and control-character sanitization before empty checks.
- **Zero external runtime dependencies:** Plain, unobfuscated JavaScript with pure-JS FIPS 180-4 SHA-256, RFC 2104 HMAC-SHA256, strict RFC 3629 UTF-8, RFC 3986 URL validation, and ISO/IEC 18004 QR matrix encoding.
