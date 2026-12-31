// Smoke test of the storefront against a running dev server (bun run dev).
//   bun run dev &            # http://localhost:3000
//   bunx playwright install chromium
//   bun scripts/e2e-smoke.mjs
// Screenshots land in /tmp/shots. Exit code 1 when a check fails.

import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const SHOTS = process.env.E2E_SHOTS || "/tmp/shots";
mkdirSync(SHOTS, { recursive: true });

const results = [];
const log = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
};

const waitPath = (target, source, timeout = 15000) =>
  target.waitForFunction((src) => new RegExp(src).test(location.href), source, { timeout });

const browser = await chromium.launch();

/* ------------------------------------------------------------ desktop run -- */
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push("pageerror: " + err.message));

await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: `${SHOTS}/01-home.png` });
log("home title", (await page.title()).includes("SOHOFI BRICO"));
log(
  "home stats",
  (await page.locator("dl dd").first().innerText()).replace(/\s/g, "") === "4672",
  await page.locator("dl dd").first().innerText(),
);

// typeahead in the header (xl breakpoint = visible at 1440)
const headerSearch = page.locator('header form[role="search"] input');
await headerSearch.click();
await headerSearch.fill("ampoule");
await page.locator('[role="listbox"] [role="option"]').first().waitFor({ state: "visible", timeout: 8000 });
const suggestionCount = await page.locator('[role="listbox"] [role="option"]').count();
log("typeahead suggestions", suggestionCount > 0, suggestionCount + " options");
await page.screenshot({ path: `${SHOTS}/01b-typeahead.png` });
await headerSearch.press("ArrowDown");
await page.waitForTimeout(150);
await headerSearch.press("Enter");
await waitPath(page, /\/produit\/\d+/);
await page.waitForTimeout(1200);
log("typeahead keyboard nav opens product", /\/produit\/\d+/.test(page.url()), page.url());
await page.goto(BASE + "/", { waitUntil: "networkidle" });

// hero search → catalogue
const heroInput = page.locator('form[role="search"] input').last();
await heroInput.fill("ampoule");
await heroInput.press("Enter");
await waitPath(page, /catalogue\?q=ampoule/);
await page.waitForTimeout(1200);
const qCount = await page.locator("text=/produits?$/").first().innerText();
log("search results shown", qCount.length > 0, qCount + " | url=" + page.url());
await page.screenshot({ path: `${SHOTS}/02-catalogue-search.png` });

// catalogue filters (desktop sidebar)
await page.goto(BASE + "/catalogue", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Électricité" }).first().click();
await waitPath(page, /category=electricite/);
await page.waitForTimeout(1000);
log("filter by rayon", page.url().includes("category=electricite"), page.url());
await page.getByRole("button", { name: "En stock", exact: true }).first().click();
await waitPath(page, /stock=in/);
await page.waitForTimeout(1000);
log("filter stock=in", page.url().includes("stock=in"), page.url());
await page.screenshot({ path: `${SHOTS}/02b-catalogue-filtered.png` });

const firstProduct = page.locator("article a").first();
const href = await firstProduct.getAttribute("href");
await page.goto(BASE + href, { waitUntil: "networkidle" });
await page.screenshot({ path: `${SHOTS}/03-product.png` });
log("product page", (await page.locator("h1").innerText()).length > 3, await page.locator("h1").innerText());

// quantity 2 then add to cart
await page.getByRole("button", { name: /Augmenter/ }).click();
await page.getByRole("button", { name: /Ajouter au panier/ }).first().click();
await page.waitForSelector("[data-sonner-toast]", { timeout: 8000 });
log("toast after add", true);

// cart badge + open sheet
const cartBtn = page.locator('header button[aria-label="Panier"]');
await page.waitForTimeout(400);
log("cart badge 2", (await cartBtn.innerText()).includes("2"), (await cartBtn.innerText()).replace(/\n/g, " "));
await cartBtn.click();
const sheet = page.locator('[role="dialog"]');
await sheet.waitFor({ state: "visible", timeout: 6000 });
await page.waitForTimeout(500);
await page.screenshot({ path: `${SHOTS}/04-cart-sheet.png` });
log("cart sheet open", /panier/i.test(await sheet.innerText()), (await sheet.innerText()).slice(0, 60).replace(/\n/g, " "));

// checkout
await page.getByRole("link", { name: "Passer commande" }).first().click();
await waitPath(page, /\/commande$/);
await page.waitForTimeout(1200);
await page.fill("#customerName", "Client E2E");
await page.fill("#phone", "0612345678");
await page.fill("#city", "Rabat");
await page.screenshot({ path: `${SHOTS}/05-checkout.png` });
await page.getByRole("button", { name: "Envoyer la commande" }).click();
await waitPath(page, /\/commande\/SB-/);
await page.waitForTimeout(1500);
const orderUrl = page.url();
await page.screenshot({ path: `${SHOTS}/06-order.png` });
log("order confirmation", /SB-[A-Z0-9]{6}/.test(orderUrl), orderUrl);
const orderNumber = orderUrl.split("/").pop();
log("order page content", (await page.locator("h1").innerText()).includes("Merci"), await page.locator("h1").innerText());

// tracking lookup
await page.goto(BASE + "/suivi", { waitUntil: "networkidle" });
await page.getByLabel("Numéro de commande").fill(orderNumber);
await page.getByRole("button", { name: "Voir ma commande" }).click();
await page.waitForTimeout(1500);
log("tracking", page.url().includes(orderNumber), page.url());

// contact form
await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
await page.fill("#contact-name", "Client E2E");
await page.fill("#contact-contact", "0600000000");
await page.fill("#contact-message", "Bonjour, avez-vous des perceuses sans fil ?");
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.waitForSelector("text=Message envoyé", { timeout: 10000 });
log("contact form", true);
await page.screenshot({ path: `${SHOTS}/08-contact.png` });

// Arabic switch
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.locator('header button[aria-label="Langue"]').click();
await page.getByRole("menuitem", { name: /العربية/ }).click();
await page.waitForTimeout(2500);
const dir = await page.evaluate(() => document.documentElement.dir);
const langAttr = await page.evaluate(() => document.documentElement.lang);
log("arabic rtl", dir === "rtl" && langAttr === "ar", `${dir}/${langAttr}`);
const arabicHero = await page.locator("h1").innerText();
log("arabic hero text", /[\u0600-\u06FF]/.test(arabicHero), arabicHero.replace(/\n/g, " | "));
await page.screenshot({ path: `${SHOTS}/09-home-ar.png` });

// back to French (the language button's label is localized: Langue / اللغة)
await page.locator('header button[aria-label="Langue"], header button[aria-label="اللغة"]').first().click();
await page.getByRole("menuitem", { name: /Français/ }).click();
await page.waitForTimeout(2000);
log("back to french", (await page.evaluate(() => document.documentElement.dir)) === "ltr");

// dark mode
await page.locator('header button[aria-label="Changer le thème"]').click();
await page.waitForTimeout(600);
log("dark class", await page.evaluate(() => document.documentElement.classList.contains("dark")));
await page.screenshot({ path: `${SHOTS}/10-home-dark.png` });
await page.goto(BASE + "/catalogue", { waitUntil: "networkidle" });
await page.screenshot({ path: `${SHOTS}/11-catalogue-dark.png` });
await page.locator('header button[aria-label="Changer le thème"]').click();
await page.waitForTimeout(400);

// admin login flow
const admin = await ctx.newPage();
await admin.goto(BASE + "/admin", { waitUntil: "networkidle" });
await admin.screenshot({ path: `${SHOTS}/12-admin-login.png` });
await admin.fill("#passcode", "wrong-code");
await admin.getByRole("button", { name: "Ouvrir l'espace" }).click();
let rejected = false;
try {
  await admin.locator("text=Code incorrect").waitFor({ state: "visible", timeout: 6000 });
  rejected = true;
} catch {
  rejected = false;
}
log("admin wrong passcode rejected", rejected);
await admin.fill("#passcode", process.env.ADMIN_PASSCODE || "sohofi-brico");
await admin.getByRole("button", { name: "Ouvrir l'espace" }).click();
await admin.waitForSelector("text=Commandes reçues", { timeout: 10000 });
log("admin logged in", true);
await admin.screenshot({ path: `${SHOTS}/13-admin-orders.png`, fullPage: true });
const select = admin.locator("select[name=status]").first();
await select.selectOption("confirmed");
await admin.waitForTimeout(1500);
await admin.reload({ waitUntil: "networkidle" });
const confirmed = await admin.locator("select[name=status]").first().inputValue();
log("admin status update persisted", confirmed === "confirmed", "status=" + confirmed);

// status tab filter
await admin.getByRole("link", { name: /Confirmée/ }).first().click();
await admin.waitForFunction(() => location.search.includes("status=confirmed"), null, {
  timeout: 8000,
});
await admin.waitForTimeout(1000);
const statuses = await admin
  .locator("select[name=status]")
  .evaluateAll((els) => els.map((el) => el.value));
log(
  "admin status tab filters",
  statuses.length > 0 && statuses.every((value) => value === "confirmed"),
  statuses.join(","),
);
await admin.screenshot({ path: `${SHOTS}/14-admin-filtered.png` });

// search by order number
await admin.goto(`${BASE}/admin?q=${orderNumber}`, { waitUntil: "networkidle" });
const searchCards = await admin.locator("article").count();
log("admin search finds the order", searchCards === 1, "cards=" + searchCards);
await admin.close();

/* ------------------------------------------------------------- mobile run -- */
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
const mp = await mobile.newPage();
mp.on("pageerror", (err) => consoleErrors.push("mobile pageerror: " + err.message));
await mp.goto(BASE + "/", { waitUntil: "networkidle" });
await mp.screenshot({ path: `${SHOTS}/20-mobile-home.png` });
const overflow = await mp.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile no horizontal overflow", overflow <= 1, "overflow=" + overflow);

await mp.locator('button[aria-label="Ouvrir le menu"]').click();
await mp.locator('[role="dialog"]').waitFor({ state: "visible", timeout: 6000 });
await mp.waitForTimeout(400);
await mp.screenshot({ path: `${SHOTS}/21-mobile-menu.png` });
log("mobile menu open", (await mp.locator('[role="dialog"]').innerText()).includes("Catalogue"));

await mp.keyboard.press("Escape");
await mp.goto(BASE + "/catalogue", { waitUntil: "networkidle" });
await mp.screenshot({ path: `${SHOTS}/22-mobile-catalogue.png` });
const mOverflow = await mp.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile catalogue no overflow", mOverflow <= 1, "overflow=" + mOverflow);
await mp.getByRole("button", { name: /Filtres/ }).first().click();
await mp.waitForSelector('[role="dialog"]', { timeout: 6000 });
await mp.waitForTimeout(400);
await mp.screenshot({ path: `${SHOTS}/23-mobile-filters.png` });
log("mobile filters sheet", true);
await mp.keyboard.press("Escape");

await mp.goto(BASE + "/produit/558", { waitUntil: "networkidle" });
await mp.screenshot({ path: `${SHOTS}/24-mobile-product.png` });
const pOverflow = await mp.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile product no overflow", pOverflow <= 1, "overflow=" + pOverflow);

/* --------------------------------------------------- mobile arabic (RTL) -- */
const arCtx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
await arCtx.addCookies([{ name: "language", value: "ar", url: BASE }]);
const arp = await arCtx.newPage();
await arp.goto(BASE + "/", { waitUntil: "networkidle" });
await arp.screenshot({ path: `${SHOTS}/25-mobile-home-ar.png` });
const arOverflow = await arp.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile arabic no overflow", arOverflow <= 1, "overflow=" + arOverflow);

/* ------------------------------------------------------- customer account -- */
const accCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const ap = await accCtx.newPage();
ap.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push("account: " + msg.text());
});
ap.on("pageerror", (err) => consoleErrors.push("account pageerror: " + err.message));

const stamp = Date.now();
const accEmail = `e2e-${stamp}@example.test`;
const accPassword = `Essai${stamp % 100000}pass`;
const accName = "Cliente E2E";

// signup
await ap.goto(BASE + "/inscription", { waitUntil: "networkidle" });
await ap.screenshot({ path: `${SHOTS}/30-signup.png` });
await ap.fill("#signup-name", accName);
await ap.fill("#signup-phone", "0612345678");
await ap.fill("#signup-email", accEmail);
await ap.fill("#signup-password", accPassword);
await ap.fill("#signup-confirm", accPassword);
await ap.check("#signup-terms");
await ap.getByRole("button", { name: "Créer mon compte" }).click();
await waitPath(ap, /\/compte$/);
await ap.waitForTimeout(800);
log("signup redirects to account", /\/compte$/.test(ap.url()), ap.url());
log(
  "account dashboard greeting",
  (await ap.locator("h1").innerText()).includes("Bonjour"),
  await ap.locator("h1").innerText(),
);
log("header shows account menu", (await ap.locator('header button[aria-label="Mon compte"]').count()) === 1);
await ap.screenshot({ path: `${SHOTS}/31-account.png`, fullPage: true });

// empty order history
await ap.goto(BASE + "/compte/commandes", { waitUntil: "networkidle" });
log(
  "account orders empty state",
  (await ap.locator("body").innerText()).includes("Vous n'avez pas encore de commande"),
);

// settings: save a city + address
await ap.goto(BASE + "/compte/parametres", { waitUntil: "networkidle" });
await ap.fill("#profile-city", "Rabat");
await ap.fill("#profile-address", "12 rue des Essais");
await ap.getByRole("button", { name: "Enregistrer" }).click();
await ap.getByText("Informations enregistrées.").waitFor({ timeout: 8000 });
log("account profile saved", true);
await ap.screenshot({ path: `${SHOTS}/32-account-settings.png`, fullPage: true });

// logged-in checkout is pre-filled, order lands in the account history
await ap.goto(BASE + "/produit/558", { waitUntil: "networkidle" });
await ap.getByRole("button", { name: /Ajouter au panier/ }).first().click();
await ap.waitForSelector("[data-sonner-toast]", { timeout: 8000 });
await ap.goto(BASE + "/commande", { waitUntil: "networkidle" });
await ap.waitForTimeout(1000);
log(
  "checkout pre-filled from account",
  (await ap.inputValue("#customerName")) === accName &&
    (await ap.inputValue("#city")) === "Rabat" &&
    (await ap.inputValue("#email")) === accEmail,
  `${await ap.inputValue("#customerName")} / ${await ap.inputValue("#city")}`,
);
await ap.screenshot({ path: `${SHOTS}/33-checkout-prefilled.png` });
await ap.getByRole("button", { name: "Envoyer la commande" }).click();
await waitPath(ap, /\/commande\/SB-/);
await ap.waitForTimeout(1200);
const accOrderNumber = ap.url().split("/").pop();
log("logged-in order placed", /SB-[A-Z0-9]{6}/.test(accOrderNumber), accOrderNumber);

await ap.goto(BASE + "/compte/commandes", { waitUntil: "networkidle" });
const ordersText = await ap.locator("body").innerText();
log("order listed in account history", ordersText.includes(accOrderNumber), accOrderNumber);
await ap.screenshot({ path: `${SHOTS}/34-account-orders.png`, fullPage: true });

// logout from the header menu
await ap.locator('header button[aria-label="Mon compte"]').click();
await ap.getByRole("menuitem", { name: "Se déconnecter" }).click();
await waitPath(ap, /\/$/);
await ap.waitForTimeout(600);
log("logout returns home", /\/$/.test(new URL(ap.url()).pathname), ap.url());
log("header shows login link", (await ap.locator('header a[aria-label="Connexion"]').count()) === 1);

// guests are redirected to /connexion?next=
await ap.goto(BASE + "/compte", { waitUntil: "networkidle" });
log("guest redirected to login", ap.url().includes("/connexion"), ap.url());
await ap.screenshot({ path: `${SHOTS}/35-login.png` });

// wrong password shows an error
await ap.fill("#login-email", accEmail);
await ap.fill("#login-password", "MauvaisMotDePasse9");
await ap.getByRole("button", { name: "Se connecter" }).click();
await ap.getByText("E-mail ou mot de passe incorrect.").waitFor({ timeout: 8000 });
log("login rejects wrong password", true);

// right password returns to the account
await ap.fill("#login-password", accPassword);
await ap.getByRole("button", { name: "Se connecter" }).click();
await waitPath(ap, /\/compte$/);
await ap.waitForTimeout(600);
log("login succeeds", /\/compte$/.test(ap.url()), ap.url());

// public information pages + FAQ
await ap.goto(BASE + "/faq", { waitUntil: "networkidle" });
const faqTrigger = ap.locator("[data-slot='accordion-trigger']").first();
await faqTrigger.click();
await ap.waitForTimeout(400);
log("faq accordion opens", (await ap.locator("[data-slot='accordion-content']").first().innerText()).length > 40);
await ap.screenshot({ path: `${SHOTS}/36-faq.png`, fullPage: true });
for (const [path, needle] of [
  ["/livraison", "Retrait au magasin ou livraison"],
  ["/cgv", "Conditions générales de vente"],
  ["/confidentialite", "Politique de confidentialité"],
  ["/devis", "devis"],
]) {
  await ap.goto(BASE + path, { waitUntil: "networkidle" });
  const body = await ap.locator("body").innerText();
  log(`info page ${path}`, body.includes(needle), (await ap.locator("h1").innerText()).slice(0, 60));
}
await ap.screenshot({ path: `${SHOTS}/37-doc-page.png`, fullPage: true });
const docOverflow = await ap.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("doc page no overflow", docOverflow <= 1, "overflow=" + docOverflow);

// forgot password page links back to login
await ap.goto(BASE + "/mot-de-passe-oublie", { waitUntil: "networkidle" });
log(
  "forgot password page",
  (await ap.locator("body").innerText()).includes("Mot de passe oublié") &&
    (await ap.locator('a[href="/connexion"]').count()) > 0,
);
await ap.screenshot({ path: `${SHOTS}/38-forgot-password.png`, fullPage: true });

// mobile: login/signup links in the sheet
const accMobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const am = await accMobile.newPage();
await am.goto(BASE + "/", { waitUntil: "networkidle" });
await am.locator('button[aria-label="Ouvrir le menu"]').click();
await am.locator('[role="dialog"]').waitFor({ state: "visible", timeout: 6000 });
await am.waitForTimeout(400);
log("mobile menu has login link", (await am.locator('[role="dialog"]').innerText()).includes("Connexion"));
await am.screenshot({ path: `${SHOTS}/39-mobile-menu-account.png` });
const authOverflow = await am.evaluate(() => {
  const dialog = document.querySelector('[role="dialog"]');
  return dialog ? dialog.scrollWidth - dialog.clientWidth : 0;
});
log("mobile menu account block no overflow", authOverflow <= 1, "overflow=" + authOverflow);
await am.goto(BASE + "/connexion", { waitUntil: "networkidle" });
const loginOverflow = await am.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile login page no overflow", loginOverflow <= 1, "overflow=" + loginOverflow);
await am.screenshot({ path: `${SHOTS}/40-mobile-login.png`, fullPage: true });

log("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 5).join(" || "));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log("FAILED:", failed.map((f) => f.name).join(", "));
  process.exit(1);
}
