import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(new URL("../widget.js", import.meta.url), "utf8");
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DATA = { name: "Bali", slug: "bali", kind: "city", country: "Indonesia", best_month: 8,
  months: MONTHS.map((name, i) => ({ month: i + 1, name, high: 28, low: 24, rain_days: 5,
    rain_mm: 30, sun_hours: 9, humidity: 80, score: i === 7 ? 9 : 5,
    verdict: `${name} verdict`, url: `/weather/bali/${name.toLowerCase()}/` })) };

class El {
  constructor(tag) { this.tagName = tag; this.children = []; this.attrs = {}; this.style = {};
    this.className = ""; this._text = ""; this.classList = { add: (c) => { this.className += " " + c; },
      toggle: (c, on) => { this.className = on ? this.className + " " + c : this.className.replace(c, ""); } }; }
  set textContent(v) { this._text = v; this.children = []; }
  get textContent() { return this._text + this.children.map((c) => c.textContent ?? c.nodeValue ?? "").join(""); }
  set innerHTML(v) { if (v === "") { this.children = []; this._text = ""; } else this._text = v; }
  get innerHTML() { return this._text; }
  appendChild(c) { this.children.push(c); return c; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  addEventListener() {}
  find(pred, out = []) { if (pred(this)) out.push(this);
    for (const c of this.children) if (c instanceof El) c.find(pred, out); return out; }
}

async function runWidget(attrs) {
  const host = new El("div");
  for (const [k, v] of Object.entries(attrs)) host.setAttribute(k, v);
  const fetched = [];
  const document = { currentScript: { src: "https://worldweatherweb.com/widget.js" },
    readyState: "complete", head: new El("head"), documentElement: new El("html"),
    createElement: (t) => new El(t),
    createTextNode: (t) => ({ nodeValue: t, textContent: t }),
    getElementById: () => null, querySelectorAll: () => [host] };
  const sandbox = { document, console, URL,
    fetch: async (url) => { fetched.push(url); return { ok: true, json: async () => DATA }; } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  await new Promise((r) => setTimeout(r, 10));
  return { host, fetched };
}

test("renders best month, fetches widget-data endpoint, credit ON by default", async () => {
  const { host, fetched } = await runWidget({ "data-destination": "bali", "data-size": "article" });
  assert.deepEqual(fetched, ["https://worldweatherweb.com/widget-data/bali.json"]);
  assert.match(host.textContent, /Bali, Indonesia — August/);
  assert.match(host.textContent, /August verdict/);
  const links = host.find((e) => e.tagName === "a");
  assert.equal(links.length, 1);
  assert.equal(links[0].href, "https://worldweatherweb.com/weather/bali/august/");
  assert.match(links[0].textContent, /WorldWeatherWeb/);
});

test('data-credit="no" opts out of the credit link', async () => {
  const { host } = await runWidget({ "data-destination": "bali", "data-credit": "no" });
  assert.equal(host.find((e) => e.tagName === "a").length, 0);
  assert.match(host.textContent, /Bali/);
});

test("demo.html uses hosted script with placeholder credit links", () => {
  const demo = readFileSync(new URL("../demo.html", import.meta.url), "utf8");
  assert.match(demo, /https:\/\/worldweatherweb\.com\/widget\.js/);
  assert.equal((demo.match(/worldweatherweb-widget/g) || []).length, 3);
  assert.match(demo, /data by WorldWeatherWeb/);
});
