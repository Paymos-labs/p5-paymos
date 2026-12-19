/**
 * Interactive p5.paymos Checkout Card demo (p5.js global mode).
 *
 * Security note:
 * Your merchant backend creates invoices via `POST https://api.paymos.io/v1/invoices`
 * and returns only the public `payment_url` / `invoice_id` to the browser sketch.
 * Never ship `apiSecret` or live API credentials in public p5.js sketches.
 */

const PRESETS = [
  {
    title: "Generative Print #042",
    invoiceId: "inv_74BPZFhr9qy9Uz2fbRkdJX",
    amount: "47.00",
    currency: "USD",
    asset: "USDT",
    network: "TRC20",
  },
  {
    title: "Tokyo Exhibition Pass",
    invoiceId: "inv_demo_jpy_01",
    amount: "4800",
    currency: "JPY",
    asset: "USDC",
    network: "BASE",
  },
  {
    title: "Kuwait Collector Edition",
    invoiceId: "inv_demo_kwd_02",
    amount: "12.500",
    currency: "KWD",
    asset: "USDT",
    network: "TON",
  },
  {
    title: "Gold-Backed Collector Mint",
    invoiceId: "inv_demo_xaut_03",
    amount: "0.012500",
    currency: "XAUT",
    asset: "XAUT",
    network: "ERC20",
  },
  {
    title: "Deposit-Only Network Demo",
    invoiceId: "inv_demo_sui_04",
    amount: "25.00",
    currency: "USDC",
    asset: "USDC",
    network: "SUI",
  },
];

let presetIndex = 0;
let statusIndex = 1; // "awaiting_payment"
let currentTheme = "dark";
let card;

function rebuildCard() {
  const preset = PRESETS[presetIndex];
  const statuses = window.PaymosP5.PAYMOS_INVOICE_STATUSES;
  card = createPaymosCheckoutCard({
    x: 40,
    y: 44,
    width: 440,
    height: 236,
    title: preset.title,
    invoiceId: preset.invoiceId,
    amount: preset.amount,
    currency: preset.currency,
    asset: preset.asset,
    network: preset.network,
    status: statuses[statusIndex],
    theme: currentTheme,
  });
}

function setup() {
  const canvas = createCanvas(760, 340);
  canvas.parent("sketch-host");
  textFont("sans-serif");
  rebuildCard();

  const statusBtn = document.getElementById("btn-status");
  const presetBtn = document.getElementById("btn-preset");
  const themeBtn = document.getElementById("btn-theme");

  if (statusBtn) {
    statusBtn.addEventListener("click", () => {
      const statuses = window.PaymosP5.PAYMOS_INVOICE_STATUSES;
      statusIndex = (statusIndex + 1) % statuses.length;
      card.setStatus(statuses[statusIndex]);
    });
  }
  if (presetBtn) {
    presetBtn.addEventListener("click", () => {
      presetIndex = (presetIndex + 1) % PRESETS.length;
      rebuildCard();
    });
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      currentTheme = currentTheme === "dark" ? "cream" : "dark";
      rebuildCard();
    });
  }
}

function draw() {
  const palette = window.PaymosP5.PAYMOS_THEMES[currentTheme];
  background(palette.background);

  // Subtle decorative background grid
  stroke(palette.border);
  strokeWeight(0.5);
  for (let gx = 0; gx < width; gx += 32) {
    line(gx, 0, gx, height);
  }
  for (let gy = 0; gy < height; gy += 32) {
    line(0, gy, width, gy);
  }

  // Primary interactive Paymos Hosted Checkout Card (with scannable QR + CTA)
  card.draw();

  // Compact status badges rendered via p5.prototype.paymosCheckoutBadge
  paymosCheckoutBadge(504, 44, {
    amount: "10.50",
    currency: "USDT",
    status: "paid",
    network: "TON",
    width: 224,
    theme: currentTheme,
  });

  paymosCheckoutBadge(504, 118, {
    amount: "0.012500",
    currency: "XAUT",
    status: "confirming",
    network: "ERC20",
    width: 224,
    theme: currentTheme,
  });

  paymosCheckoutBadge(504, 192, {
    amount: "25.00",
    currency: "USDC",
    status: "awaiting_payment",
    network: "NEAR",
    width: 224,
    theme: currentTheme,
  });

  cursor(card.hitTest(mouseX, mouseY) ? HAND : ARROW);
}

function mousePressed() {
  card.handleClick(mouseX, mouseY);
}
