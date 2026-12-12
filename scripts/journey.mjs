// DOM-level user journey test (jsdom, NOT a real browser: no layout, so it cannot verify responsive design).
// Needs: npm i --no-save jsdom. Run: PORT=3131 EXPECT=demo npx tsx scripts/journey.mjs
import { JSDOM } from "jsdom";
const PORT = process.env.PORT || "3131", EXPECT = process.env.EXPECT || "demo", BASE = `http://localhost:${PORT}`;
const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: BASE + "/", pretendToBeVisual: true });
const w = dom.window;
Object.assign(globalThis, { window: w, document: w.document, HTMLElement: w.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, "navigator", { value: w.navigator, configurable: true });
w.HTMLElement.prototype.scrollIntoView = () => {};
const realFetch = globalThis.fetch; globalThis.fetch = (u, o) => realFetch(new URL(u, BASE).href, o);
const React = await import("react"), { createRoot } = await import("react-dom/client");

globalThis.React = React;
const { default: Home } = await import("../app/page.tsx");
const { act } = React; let fails = 0;
const ok = (n, c) => { console.log(`${c ? "PASS" : "FAIL"} ${n}`); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = () => document.body.textContent.replace(/\u00a0/g, " ");
const field = (l) => [...document.querySelectorAll("label")].find((x) => x.textContent.startsWith(l))?.querySelector("input,select");
const set = (l, v) => act(async () => { const el = field(l), P = el.tagName === "SELECT" ? w.HTMLSelectElement : w.HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, "value").set.call(el, v); el.dispatchEvent(new w.Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true })); });
const click = (label) => act(async () => { [...document.querySelectorAll("button")].find((b) => b.textContent.includes(label)).dispatchEvent(new w.MouseEvent("click", { bubbles: true })); });
const waitFor = async (s, ms = 20000) => { for (let t = 0; t < ms; t += 100) { if (text().includes(s)) return true; await act(async () => { await sleep(100); }); } return false; };
const root = createRoot(document.getElementById("root")); await act(async () => root.render(React.createElement(Home)));

ok("landing + privacy note + empty state", text().includes("Summon the council") && text().includes("Keep it private") && text().includes("The council is waiting"));
await click("Summon the council"); ok("empty form shows validation error", text().includes("Tell the elves who the gift is for"));
await set("Nickname", "a@b.com"); await set("Interests", "hiking, baking"); await click("Summon the council");
ok("email in recipient rejected client-side", text().includes("emails, handles"));
await set("Nickname", "my sister"); await set("Budget", "40"); await set("Currency", "USD");
if (EXPECT === "demo") await act(async () => { const c = document.querySelector('input[type=checkbox]'); c.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); });
await click("Summon the council");
const reached = await waitFor("Santa's verdict", 8000); if (!reached) console.log("DEBUG:", text().slice(text().indexOf("Keep it private"), text().indexOf("Keep it private") + 1400));
ok("results reach Santa's verdict", reached);
const gifts = [...document.querySelectorAll("article h3")].map((h) => h.textContent), win = document.querySelector("h2.text-berry")?.textContent;
ok("3 elf cards", gifts.length === 3);
ok("debate has 8-10 bubbles", (() => { const n = document.querySelectorAll("div.border-2").length; return n >= 8 && n <= 10; })());
ok("Santa's winner is one of the 3 gifts", gifts.includes(win));
ok(`mode banner matches (${EXPECT})`, EXPECT === "demo" ? text().includes("Demo mode") : text().includes("Live AI result"));
ok("budget and currency shown (USD 40.00)", text().includes("budget of USD 40.00") && text().includes("USD "));
const prices = [...text().matchAll(/≈ USD ([\d,.]+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
ok("all shown prices within budget", prices.length >= 3 && prices.every((p) => p > 0 && p <= 40));
await set("Currency", "EUR");
ok("changing currency after results does not relabel old prices", text().includes("estimates in USD") && !text().includes("≈ EUR"));
await click("Ask the elves again"); ok("ask again uses new currency", await waitFor("estimates in EUR"));
await click("Reset form"); ok("reset clears results and form", text().includes("The council is waiting") && field("Nickname").value === "");
console.log(fails ? `JOURNEY FAILED (${fails})` : "JOURNEY OK"); process.exit(fails ? 1 : 0);
