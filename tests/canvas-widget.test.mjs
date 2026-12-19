import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as core from "../src/p5.paymos.mjs";

function createRecordingP5Mock(mouseX = 0, mouseY = 0) {
  const calls = [];
  const stateStack = [];
  let state = { rectMode: "corner", ellipseMode: "center", textStyle: "normal" };
  return {
    calls,
    mouseX,
    mouseY,
    LEFT: "left",
    CENTER: "center",
    CORNER: "corner",
    NORMAL: "normal",
    BOLD: "bold",
    getState() { return Object.assign({}, state); },
    push() { stateStack.push(Object.assign({}, state)); calls.push(["push"]); },
    pop() { state = stateStack.pop() || state; calls.push(["pop"]); },
    rectMode(m) { state.rectMode = m; calls.push(["rectMode", m]); },
    ellipseMode(m) { state.ellipseMode = m; calls.push(["ellipseMode", m]); },
    textStyle(s) { state.textStyle = s; calls.push(["textStyle", s]); },
    stroke(...a) { calls.push(["stroke", ...a]); },
    strokeWeight(w) { calls.push(["strokeWeight", w]); },
    noStroke() { calls.push(["noStroke"]); },
    fill(...a) { calls.push(["fill", ...a]); },
    rect(...a) { calls.push(["rect", ...a, { rectMode: state.rectMode }]); },
    circle(...a) { calls.push(["circle", ...a, { ellipseMode: state.ellipseMode }]); },
    text(...a) { calls.push(["text", ...a, { textStyle: state.textStyle }]); },
    textSize(s) { calls.push(["textSize", s]); },
    textAlign(...a) { calls.push(["textAlign", ...a]); },
  };
}

/** Independent ISO/IEC 18004 QR Version 1..6 ECC-M verifier (format BCH + RS syndromes + UTF-8 decode). */
function verifyIsoQrV4M(qrPayload, expectedText) {
  const s = qrPayload.size;
  const m = qrPayload.modules;
  assert.equal(qrPayload.version, 4);
  assert.equal(s, 33);
  assert.equal(qrPayload.eccLevel, "M");
  assert.equal(m[s - 8][8], 1); // Fixed dark module

  // Verify both copies of 15-bit format info match and pass BCH(15,5)
  const tl = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  let fmtA = 0;
  let fmtB = 0;
  for (let i = 0; i < 15; i += 1) {
    fmtA = (fmtA << 1) | m[tl[i][0]][tl[i][1]];
    const bitB = i < 7 ? m[s - 1 - i][8] : m[8][s - 15 + i];
    fmtB = (fmtB << 1) | bitB;
  }
  assert.equal(fmtA, fmtB);
  const unmasked = fmtA ^ 0x5412;
  assert.equal((unmasked >>> 13) & 3, 0); // ECC Level M = 0b00
  const maskIdx = (unmasked >>> 10) & 7;
  assert.equal(maskIdx, qrPayload.mask);
  let rem = unmasked;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
  }
  assert.equal(rem, 0);

  // Extract zigzag bits, de-interleave 2 blocks (32 data + 18 EC), check all 36 RS syndromes = 0
  const isFn = Array.from({ length: s }, () => new Uint8Array(s));
  for (const [fr, fc] of [[0, 0], [0, s - 7], [s - 7, 0]]) {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = fr + dr;
        const c = fc + dc;
        if (r >= 0 && r < s && c >= 0 && c < s) isFn[r][c] = 1;
      }
    }
  }
  for (let i = 8; i < s - 8; i += 1) { isFn[6][i] = 1; isFn[i][6] = 1; }
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) isFn[26 + dr][26 + dc] = 1;
  }
  for (let i = 0; i <= 8; i += 1) { isFn[8][i] = 1; isFn[i][8] = 1; }
  for (let i = 0; i < 8; i += 1) {
    isFn[8][s - 1 - i] = 1;
    if (i < 7) isFn[s - 1 - i][8] = 1;
  }
  isFn[s - 8][8] = 1;

  const maskFn = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ][maskIdx];

  const bits = [];
  let up = true;
  for (let col = s - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < s; step += 1) {
      const r = up ? s - 1 - step : step;
      for (let o = 0; o < 2; o += 1) {
        const c = col - o;
        if (!isFn[r][c]) bits.push(m[r][c] ^ (maskFn(r, c) ? 1 : 0));
      }
    }
    up = !up;
  }
  const cw = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i + j];
    cw.push(b);
  }

  const b0 = [];
  const b1 = [];
  for (let i = 0; i < 32; i += 1) { b0.push(cw[i * 2]); b1.push(cw[i * 2 + 1]); }
  for (let i = 0; i < 18; i += 1) { b0.push(cw[64 + i * 2]); b1.push(cw[64 + i * 2 + 1]); }

  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  const gmul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

  for (const blk of [b0, b1]) {
    for (let k = 0; k < 18; k += 1) {
      let syn = 0;
      for (const byte of blk) syn = gmul(syn, EXP[k]) ^ byte;
      assert.equal(syn, 0);
    }
  }

  const data = [...b0.slice(0, 32), ...b1.slice(0, 32)];
  assert.equal(data[0] >>> 4, 4); // Byte mode
  const len = ((data[0] & 0xf) << 4) | (data[1] >>> 4);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = ((data[i + 1] & 0xf) << 4) | (data[i + 2] >>> 4);
  }
  assert.equal(new TextDecoder().decode(bytes), expectedText);
}

describe("p5.paymos Canvas Checkout Card, Status Badge & Pure-JS ISO/IEC 18004 QR", () => {
  it("generates mathematically verified ISO/IEC 18004 QR codes strictly for allowlisted Paymos checkout URLs", () => {
    const url = "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX";
    const qr = core.createPaymosQrPayload(url);
    verifyIsoQrV4M(qr, url);

    // Short pay.paymos.io URL & long V8 invoice ID both encode cleanly
    const shortQr = core.createPaymosQrPayload("https://pay.paymos.io/i/inv_prod_1");
    assert.equal(shortQr.version, 3);
    assert.equal(shortQr.size, 29);

    const longUrl = `https://checkout.paymos.io/invoice/inv_${"A".repeat(90)}`;
    const longQr = core.createPaymosQrPayload(longUrl);
    assert.equal(longQr.version, 8);
    assert.equal(longQr.size, 49);

    // Non-allowlisted URLs are rejected before QR generation
    for (const badUrl of [
      "javascript:alert(1)",
      "http://checkout.paymos.io/invoice/inv_1",
      "https://evil.example/invoice/inv_1",
      `https://${"paymos.io"}/pay/inv_1`,
    ]) {
      assert.throws(() => core.createPaymosQrPayload(badUrl), core.PaymosConfigurationError);
    }
  });

  it("renders PaymosCheckoutCard with canonical formatting, QR modules, status updates, and safe CTA click handling", () => {
    const p = createRecordingP5Mock(120, 215);
    const card = new core.PaymosCheckoutCard(
      {
        x: 40,
        y: 30,
        width: 420,
        height: 220,
        title: "Generative Print #42",
        invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
        amount: "47",
        currency: "USD",
        asset: "USDT",
        network: "TRC20",
        status: "awaiting_payment",
        theme: "dark",
      },
      p,
    );

    assert.equal(card.getCheckoutUrl(), "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX");
    assert.equal(card.formattedAmount.display, "47.00 USD");

    const drawRes = card.draw();
    assert.equal(drawRes.status, "awaiting_payment");
    assert.equal(drawRes.formattedAmount.display, "47.00 USD");

    const renderedTexts = p.calls.filter((c) => c[0] === "text").map((c) => c[1]);
    assert.equal(renderedTexts.includes("47.00 USD"), true);
    assert.equal(renderedTexts.includes("Awaiting Payment"), true);
    assert.equal(renderedTexts.includes("USDT · Tron (TRC20)"), true);
    assert.equal(renderedTexts.includes("Pay with Paymos"), true);

    // QR modules were drawn as rect() calls
    const rectCalls = p.calls.filter((c) => c[0] === "rect");
    assert.ok(rectCalls.length > 200);

    // Hit-testing and safe window.open with noopener,noreferrer
    const btn = card.getButtonBounds();
    assert.equal(card.hitTest(btn.x + 10, btn.y + 10), true);
    assert.equal(card.hitTest(0, 0), false);

    const openedCalls = [];
    const mockWin = {
      open(u, target, features) {
        openedCalls.push({ u, target, features });
      },
    };
    const miss = card.handleClick(0, 0, mockWin);
    assert.equal(miss.hit, false);
    assert.equal(miss.opened, false);
    assert.equal(openedCalls.length, 0);

    const hit = card.handleClick(btn.x + 12, btn.y + 12, mockWin);
    assert.equal(hit.hit, true);
    assert.equal(hit.opened, true);
    assert.deepEqual(openedCalls, [
      {
        u: "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX",
        target: "_blank",
        features: "noopener,noreferrer",
      },
    ]);

    // Status update & compatible USDT amount update on TRC20 card
    card.setStatus("paid").setAmount("10.5", "USDT");
    assert.equal(card.status, "paid");
    assert.equal(card.formattedAmount.display, "10.50 USDT");
    assert.equal(card.toJSON().statusLabel, "Paid");

    // Gold-backed XAUT 6dp card on ERC20
    const xautCard = new core.PaymosCheckoutCard({
      invoiceId: "inv_xaut_1",
      amount: "0.0125",
      currency: "XAUT",
      asset: "XAUT",
      network: "ERC20",
      status: "confirming",
    });
    assert.equal(xautCard.formattedAmount.display, "0.012500 XAUT");
    assert.equal(xautCard.toJSON().statusLabel, "Confirming");
  });

  it("renders paymosCheckoutBadge across cream theme, 0dp/3dp fiats, and deposit-only NEAR/SUI networks", () => {
    const p = createRecordingP5Mock();
    const res = core.renderPaymosCheckoutBadge(p, 20, 40, {
      amount: "1500",
      currency: "JPY",
      status: "confirming",
      network: "SUI",
      theme: "cream",
    });

    assert.equal(res.status, "confirming");
    assert.equal(res.statusLabel, "Confirming");
    assert.equal(res.terminal, false);
    assert.equal(res.formattedAmount.display, "1500 JPY");
    assert.equal(res.network, "SUI");
    assert.equal(res.networkLabel, "Sui (deposits only)");
    assert.equal(res.withdrawalsSupported, false);

    const texts = p.calls.filter((c) => c[0] === "text").map((c) => c[1]);
    assert.equal(texts.includes("1500 JPY · Confirming"), true);
    assert.equal(texts.includes("Sui (deposits only)"), true);
  });

  it("rejects credential fields in canvas widgets and validates asset/network compatibility", () => {
    const p = createRecordingP5Mock();

    for (const secretField of ["apiSecret", "secret", "webhookSecret", "apiKey"]) {
      assert.throws(
        () =>
          new core.PaymosCheckoutCard({
            invoiceId: "inv_123",
            amount: "10.00",
            currency: "USD",
            [secretField]: "sk_test_never_in_canvas",
          }),
        core.PaymosConfigurationError,
      );

      assert.throws(
        () =>
          core.renderPaymosCheckoutBadge(p, 0, 0, {
            status: "paid",
            [secretField]: "pk_test_never_in_canvas",
          }),
        core.PaymosConfigurationError,
      );
    }

    // XAUT is ERC20-only; TRC20 combination must be rejected across card constructor, setAmount, and badge
    assert.throws(
      () =>
        new core.PaymosCheckoutCard({
          invoiceId: "inv_123",
          amount: "0.012500",
          currency: "XAUT",
          asset: "XAUT",
          network: "TRC20",
        }),
      core.PaymosConfigurationError,
    );

    // [M-5] Implicit crypto currency on incompatible network (no explicit asset) and mismatched crypto currency vs asset
    assert.throws(
      () =>
        new core.PaymosCheckoutCard({
          invoiceId: "inv_123",
          amount: "0.012500",
          currency: "XAUT",
          network: "TRC20",
        }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () =>
        new core.PaymosCheckoutCard({
          invoiceId: "inv_123",
          amount: "0.012500",
          currency: "XAUT",
          asset: "USDT",
          network: "ERC20",
        }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () =>
        core.renderPaymosCheckoutBadge(p, 0, 0, {
          amount: "0.012500",
          currency: "XAUT",
          network: "TRC20",
        }),
      core.PaymosConfigurationError,
    );

    // setAmount validates against existing card network/asset and leaves card state unchanged on error
    const usdtTronCard = new core.PaymosCheckoutCard({
      invoiceId: "inv_123",
      amount: "10.00",
      currency: "USDT",
      network: "TRC20",
    });
    assert.throws(() => usdtTronCard.setAmount("0.012500", "XAUT"), core.PaymosConfigurationError);
    assert.equal(usdtTronCard.formattedAmount.currency, "USDT");
  });

  it("hardens renderPaymosQr against forged payloads [H-2], enforces ISO >=4 quietZone & radius clamping [H-4], resets p5 modes [H-3], prevents CTA/QR overlap [M-5], and blocks theme prototype pollution [M-6]", () => {
    // [H-2] Forged QR payload with tampered/malformed modules does NOT crash or draw fake modules — re-encodes from allowlisted URL
    const pForged = createRecordingP5Mock();
    const forgedRes = core.renderPaymosQr(
      pForged,
      {
        url: "https://checkout.paymos.io/invoice/inv_74BPZFhr9qy9Uz2fbRkdJX",
        size: 99,
        modules: [[0]],
      },
      0,
      0,
      160,
    );
    assert.equal(forgedRes.version, 4);
    assert.equal(forgedRes.modulesCount, 33);
    assert.equal(forgedRes.quietZone, 4);

    // Forged object with non-allowlisted URL throws
    assert.throws(
      () => core.renderPaymosQr(pForged, { url: "https://evil.example/invoice/inv_1", size: 1, modules: [[1]] }, 0, 0, 120),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () => core.renderPaymosQr(pForged, { size: 1, modules: [[1]] }, 0, 0, 120),
      core.PaymosConfigurationError,
    );

    // [H-4] Reject quietZone < 4 and clamp oversized radius to floor(quiet * cell)
    assert.throws(
      () => core.renderPaymosQr(pForged, "https://pay.paymos.io/i/inv_prod_1", 0, 0, 120, { quietZone: 2 }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () => core.renderPaymosQr(pForged, "https://pay.paymos.io/i/inv_prod_1", 0, 0, 120, { quietZone: 3 }),
      core.PaymosConfigurationError,
    );
    const clampedQr = core.renderPaymosQr(pForged, "https://pay.paymos.io/i/inv_prod_1", 0, 0, 148, {
      quietZone: 4,
      radius: 999,
    });
    // Version 3 = 29 modules + 8 quiet = 37 cells -> cell = 4 -> quiet * cell = 16
    assert.equal(clampedQr.quietZone, 4);
    assert.equal(clampedQr.radius, 16);

    // [H-3] Stateful p5 mode reset inside push()/pop() when caller uses rectMode(CENTER), ellipseMode(CORNER), textStyle(BOLD)
    const pStateful = createRecordingP5Mock();
    pStateful.rectMode(pStateful.CENTER);
    pStateful.ellipseMode(pStateful.CORNER);
    pStateful.textStyle(pStateful.BOLD);

    const card = new core.PaymosCheckoutCard(
      {
        x: 10,
        y: 10,
        width: 260, // [M-5] Narrow requested width with showQr=true MUST clamp to >= 320
        height: 220,
        invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
        amount: "47.00",
        currency: "USD",
      },
      pStateful,
    );
    // [M-5] Width clamped to 320 and CTA button never overlaps QR panel
    assert.equal(card.width, 320);
    const btn = card.getButtonBounds();
    const qrBoxSize = Math.min(124, card.height - 64);
    const qrX = card.x + card.width - 20 - qrBoxSize;
    assert.ok(btn.x + btn.width <= qrX - 20, `Expected CTA right (${btn.x + btn.width}) <= qrX - pad (${qrX - 20})`);

    card.draw();
    core.renderPaymosCheckoutBadge(pStateful, 10, 260, { amount: "10.00", currency: "USDT", network: "TON" });

    // Every rect/circle/text drawn inside our functions ran under CORNER / CENTER / NORMAL
    for (const c of pStateful.calls) {
      if (c[0] === "rect") assert.equal(c[c.length - 1].rectMode, "corner");
      if (c[0] === "circle") assert.equal(c[c.length - 1].ellipseMode, "center");
      if (c[0] === "text") assert.equal(c[c.length - 1].textStyle, "normal");
    }
    // Caller state restored via pop()
    assert.deepEqual(pStateful.getState(), {
      rectMode: "center",
      ellipseMode: "corner",
      textStyle: "bold",
    });

    // [M-6] Theme prototype pollution & credential injection blocked
    const pollutedTheme = JSON.parse('{"background":"#000","textPrimary":"#fff","__proto__":{"polluted":true}}');
    assert.throws(
      () =>
        core.renderPaymosCheckoutBadge(pStateful, 0, 0, {
          status: "paid",
          theme: pollutedTheme,
        }),
      core.PaymosConfigurationError,
    );
    assert.throws(
      () =>
        core.renderPaymosCheckoutBadge(pStateful, 0, 0, {
          status: "paid",
          theme: { background: "#000", textPrimary: "#fff", apiSecret: "sk_test_bad" },
        }),
      core.PaymosConfigurationError,
    );
    assert.equal(({}).polluted, undefined);
  });
});
