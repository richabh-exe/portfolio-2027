/**
 * Checks /creative in a real browser: its download budgets, and that it stays
 * a complete page when JavaScript, WebGL, the 3D file or motion is missing.
 *
 *   pnpm build && pnpm start --port 3002
 *   pnpm check:creative                         (http://localhost:3002)
 *   pnpm check:creative https://richabh.com     (production)
 *
 * It drives the Chrome that's already installed (or CHROME_PATH) with a
 * throwaway profile, and blocks analytics. Add --shots=folder for pictures.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3002").replace(/\/$/, "");
const shots = args.find((a) => a.startsWith("--shots="))?.slice(8);
if (shots) mkdirSync(shots, { recursive: true });

/** Compressed kilobytes on a first visit. Agreed numbers live in docs/creative/assets.md. */
const BUDGET = { "first-load JavaScript": 180, "3D code": 250, fonts: 90, images: 1000 };
const LCP_MS = 2500;
const FPS = 50;

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/* ── A very small browser driver ────────────────────────────── */

const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH to its location.");

const profile = mkdtempSync(join(tmpdir(), "check-creative-"));
const port = 9400 + Math.floor(Math.random() * 400);
const browser = spawn(
  chrome,
  ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"],
  { stdio: "ignore" },
);
const stop = () => browser.kill();
process.on("exit", stop);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1));
const api = (path, init) => fetch(`http://127.0.0.1:${port}/json/${path}`, init);
for (let i = 0; ; i++) {
  try {
    await api("version");
    break;
  } catch {
    if (i > 50) throw new Error("Chrome didn't start");
    await sleep(200);
  }
}

/** Opens a page. `init` runs before the page's own scripts. */
async function visit({ path = "/creative", width = 1280, height = 800, still = false, script = true, init, block = [], cpu, slow } = {}) {
  const tab = await (await api("new?about:blank", { method: "PUT" })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done) => (socket.onopen = done));
  let id = 0;
  const waiting = new Map();
  const requests = new Map();
  let loaded = false;
  socket.onmessage = ({ data }) => {
    const { id: reply, result, error, method, params } = JSON.parse(data);
    if (reply) {
      const { done, fail } = waiting.get(reply);
      waiting.delete(reply);
      return error ? fail(new Error(error.message)) : done(result);
    }
    if (method === "Page.loadEventFired") loaded = true;
    if (method === "Network.responseReceived") requests.set(params.requestId, { url: params.response.url, type: params.type, bytes: 0 });
    if (method === "Network.loadingFinished" && requests.has(params.requestId)) requests.get(params.requestId).bytes = params.encodedDataLength;
  };
  const send = (method, params = {}) =>
    new Promise((done, fail) => {
      waiting.set(++id, { done, fail });
      socket.send(JSON.stringify({ id, method, params }));
    });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: script, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  for (const domain of ["Page", "Runtime", "Network"]) await send(domain + ".enable");
  // Several visits run side by side, and a tab behind another stops animating.
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.setBlockedURLs", { urls: ["*/relay*", "*posthog*", ...block] });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  if (width < 600) await send("Emulation.setTouchEmulationEnabled", { enabled: true });
  if (still) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  if (!script) await send("Emulation.setScriptExecutionDisabled", { value: true });
  if (cpu) await send("Emulation.setCPUThrottlingRate", { rate: cpu });
  if (slow) await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 204800, uploadThroughput: 96000 });
  if (init) await send("Page.addScriptToEvaluateOnNewDocument", { source: init });
  await send("Page.navigate", { url: base + path });
  for (let i = 0; i < 300 && !loaded; i++) await sleep(100);
  const until = async (expression, ms = 12000) => {
    for (let t = 0; t < ms; t += 100) {
      if (await run(`Boolean(${expression})`)) return true;
      await sleep(100);
    }
    return false;
  };
  return {
    send,
    run,
    until,
    requests: () => [...requests.values()],
    ready: () => until(`document.querySelector(".studio").dataset.ready === "true"`),
    async key(key, code = key) {
      for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: { Home: 36, Tab: 9, Escape: 27, ArrowLeft: 37, ArrowRight: 39, Enter: 13 }[key], text: key === "Enter" ? "\r" : undefined });
    },
    picture: async () => (await send("Page.captureScreenshot", { format: "png" })).data,
    async shot(name, full) {
      if (!shots) return;
      const clip = full ? { x: 0, y: 0, width, height: Math.min(9000, await run("document.documentElement.scrollHeight")), scale: 1 } : undefined;
      const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: Boolean(full), ...(clip ? { clip } : {}) });
      writeFileSync(join(shots, name + ".png"), Buffer.from(data, "base64"));
    },
    async close() {
      socket.close();
      await api("close/" + tab.id);
    },
  };
}

/* ── What every version of the page has to offer ────────────── */

/** Goes to each chapter and reads what's really visible there. */
const CHAPTERS = `(async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const sections = [...document.querySelectorAll(".copy")];
  const found = [];
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    scrollTo({ top: ((document.documentElement.scrollHeight - innerHeight) * (i + 1)) / sections.length, behavior: "instant" });
    // The fade takes about ten frames, which is slow while scenes share the graphics chip.
    for (let t = 0; t < 12000 && (s.inert || +getComputedStyle(s).opacity < 0.95); t += 50) await wait(50);
    const box = s.querySelector("h2").getBoundingClientRect();
    const actions = [...s.querySelectorAll("a, button, input")].filter((el) => el.getBoundingClientRect().width);
    found.push({
      id: s.dataset.scene,
      seen: !s.inert && +getComputedStyle(s).opacity > 0.95 && box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth,
      words: s.innerText.trim().length,
      actions: actions.length,
      cut: actions.some((el) => { const b = el.getBoundingClientRect(); return b.bottom > innerHeight || b.right > innerWidth || b.left < 0; }),
    });
  }
  return found;
})()`;

async function chapters(page, name) {
  const found = await page.run(CHAPTERS);
  check(found.length === 7, `${name}: ${found.length} chapters`);
  for (const { id, seen, words, actions, cut } of found) {
    check(seen && words > 40, `${name}: the ${id} chapter can't be read`);
    check(actions > 0, `${name}: the ${id} chapter has nothing to use`);
    check(!cut, `${name}: a control in the ${id} chapter is off the screen`);
  }
}

const LOSE = `document.querySelector(".studio > canvas").getContext("webgl2").getExtension("WEBGL_lose_context")`;
/** Counts what the page draws, to prove that paused means still. */
const COUNT = `window.draws = 0; for (const name of ["drawElements", "drawArrays", "drawElementsInstanced"]) {
  const real = WebGL2RenderingContext.prototype[name];
  WebGL2RenderingContext.prototype[name] = function (...a) { window.draws++; return real.apply(this, a); };
}`;
/** A still scene may redraw once, when a picture arrives. A moving one never has a quiet moment. */
async function settles(page) {
  for (let i = 0; i < 5; i++) if ((await drawsIn(page, 700)) === 0) return true;
  return false;
}
const drawsIn = (page, ms) => page.run(`(async () => { const from = draws; await new Promise((done) => setTimeout(done, ${ms})); return draws - from; })()`);

/* ── Scenarios ──────────────────────────────────────────────── */

const report = {};

const scenarios = {
  async "first visit"() {
    const page = await visit();
    check(await page.ready(), "first visit: the 3D scene never started");
    await sleep(800);
    const html = await (await fetch(base + "/creative")).text();
    const all = page.requests();
    const sum = (test) => Math.round(all.filter(test).reduce((total, r) => total + r.bytes, 0) / 1024);
    const first = (r) => html.includes(`src="${new URL(r.url).pathname}`);
    const js = (r) => /\.js(\?|$)/.test(r.url) && !r.analytics;
    // Analytics may load once the page is done. It isn't part of the scene.
    for (const r of all) if (js(r) && !first(r)) r.analytics = (await (await fetch(r.url)).text()).includes("posthog");
    const sizes = {
      "first-load JavaScript": sum((r) => js(r) && first(r)),
      "3D code": sum((r) => js(r) && !first(r)),
      fonts: sum((r) => r.type === "Font" || /\.woff2/.test(r.url)),
      images: sum((r) => r.type === "Image"),
    };
    report.sizes = sizes;
    for (const [kind, limit] of Object.entries(BUDGET)) check(sizes[kind] <= limit, `first visit: ${kind} is ${sizes[kind]} KB, over the ${limit} KB budget`);
    await page.shot("ready");
    await chapters(page, "with everything working");
    await page.close();
  },

  async "a phone"() {
    const page = await visit({ width: 390, height: 844 });
    check(await page.ready(), "phone: the 3D scene never started");
    await page.shot("phone");
    const touch = (type, ...touchPoints) => page.send("Input.dispatchTouchEvent", { type, touchPoints });
    await touch("touchStart", { x: 195, y: 620 });
    for (let y = 590; y >= 80; y -= 30) {
      await touch("touchMove", { x: 195, y });
      await sleep(16);
    }
    await touch("touchEnd");
    check(await page.until(`!document.querySelector(".copy").inert`, 4000), "phone: swiping up on the computer doesn't reach the next chapter");
    await sleep(800);
    check(await page.run(`!document.querySelector(".copy").inert`), "phone: the page slides back after a swipe");
    const labels = page.requests().filter((r) => /\.woff2/.test(r.url)).length;
    check(labels <= 3, `phone: ${labels} font files, but only three are used`);
    await chapters(page, "phone");
    await page.close();
  },

  async "no JavaScript"() {
    const page = await visit({ script: false });
    await sleep(500);
    await page.shot("no-javascript", true);
    const found = await page.run(`[...document.querySelectorAll(".copy")].map((s) => { const c = getComputedStyle(s), b = s.getBoundingClientRect(); return { id: s.dataset.scene, box: [Math.round(b.top + scrollY), Math.round(b.height)], seen: +c.opacity > 0.95 && c.visibility === "visible" && !s.closest("[inert], [aria-hidden=true]"), dead: [...s.querySelectorAll("button, input")].filter((el) => el.getBoundingClientRect().width).length, links: [...s.querySelectorAll("a")].filter((el) => el.getBoundingClientRect().width).length }; })`);
    let last = -1;
    for (const { id, seen, box, dead } of found) {
      check(seen, `no JavaScript: the ${id} chapter is hidden`);
      check(box[0] >= last, `no JavaScript: the ${id} chapter overlaps the one before it`);
      check(!dead, `no JavaScript: the ${id} chapter shows a control that can't work`);
      last = box[0] + box[1];
    }
    check(found.filter(({ links }) => links).length >= 4, "no JavaScript: the projects and contact need links");
    await page.close();
  },

  async "no WebGL"() {
    const page = await visit({ init: `HTMLCanvasElement.prototype.getContext = () => null;` });
    await sleep(1500);
    await page.shot("no-webgl");
    check(await page.run(`getComputedStyle(document.querySelector(".poster")).display !== "none"`), "no WebGL: the still picture is missing");
    await chapters(page, "no WebGL");
    await page.run(`document.querySelector("[data-scene=kosh] button").click()`);
    check(await page.run(`document.querySelector(".gallery").open`), "no WebGL: the project screens don't open");
    await page.close();
  },

  async "3D file missing"() {
    const probe = await visit();
    await probe.ready();
    const html = await (await fetch(base + "/creative")).text();
    const extra = probe.requests().filter((r) => /\.js(\?|$)/.test(r.url) && !html.includes(new URL(r.url).pathname)).map((r) => "*" + new URL(r.url).pathname.split("/").pop() + "*");
    await probe.close();
    check(extra.length > 0, "3D file missing: couldn't tell which file is the 3D code");
    const page = await visit({ block: [...extra, "*after-hours.webp*"] });
    await sleep(1500);
    await page.shot("no-3d-file");
    check(await page.run(`document.querySelector(".studio").dataset.ready === "false"`), "3D file missing: the page still thinks it's ready");
    await chapters(page, "3D file missing");
    await page.close();
  },

  async "lost graphics"() {
    const page = await visit();
    await page.ready();
    await page.run(`window.lose = ${LOSE}; scrollTo({ top: ((document.documentElement.scrollHeight - innerHeight) * 2) / 7, behavior: "instant" }); 1`);
    await page.until(`document.querySelector("[data-scene=kosh]:not([inert]) [data-dive-in]")`);
    await page.run(`document.querySelector("[data-scene=kosh] [data-dive-in]").click()`);
    check(await page.until(`document.querySelector(".studio").dataset.dive === "in"`), "lost graphics: never got inside the first room");
    await page.run(`lose.loseContext()`);
    await sleep(700);
    await page.shot("lost");
    check(await page.run(`(() => { const s = document.querySelector(".studio"); return s.dataset.dive === "out" && s.dataset.ready === "false" && getComputedStyle(document.documentElement).overflow !== "hidden"; })()`), "lost graphics: the page stays stuck inside the room");
    await chapters(page, "lost graphics");
    await page.run(`lose.restoreContext()`);
    check(await page.ready(), "lost graphics: the scene doesn't come back");
    await page.run(`scrollTo({ top: 0, behavior: "instant" })`);
    await sleep(1200);
    await page.shot("restored");
    check(await page.run(`document.querySelector(".studio").dataset.dive === "out"`), "lost graphics: coming back drops you into a room");
    await page.run(`scrollTo({ top: ((document.documentElement.scrollHeight - innerHeight) * 2) / 7, behavior: "instant" })`);
    await page.until(`document.querySelector("[data-scene=kosh]:not([inert]) [data-dive-in]")`);
    await page.run(`document.querySelector("[data-scene=kosh] [data-dive-in]").click()`);
    check(await page.until(`document.querySelector(".studio").dataset.dive === "in"`), "lost graphics: you can't go into a project after it comes back");
    await page.shot("back-inside");
    await page.close();
  },

  async "motion paused on the main site"() {
    const page = await visit({ init: `try { localStorage.setItem("motion", "paused"); } catch {} ${COUNT}` });
    check(await page.ready(), "paused: the 3D scene never started");
    await sleep(700);
    check(await page.run(`document.querySelector(".studio").dataset.still === "true"`), "paused: the stored choice is ignored");
    check(await settles(page), "paused: the scene keeps moving");
    await chapters(page, "paused");
    await page.run(`scrollTo({ top: 0, behavior: "instant" })`);
    await page.until(`!document.querySelector(".splash").inert`);
    await page.run(`document.querySelector(".drag").focus()`);
    await settles(page);
    const front = await page.picture();
    await page.key("Enter");
    await settles(page);
    check((await page.picture()) !== front, "paused: Enter on “Drag me!” doesn't turn the computer");
    await page.run(`[...document.querySelectorAll("dialog button")].find((b) => b.textContent === "Resume motion").click()`);
    // Several 3D scenes share the graphics chip here, so the first frame can be late.
    const from = await page.run("draws");
    check(await page.until(`draws > ${from}`, 5000), "paused: Resume motion doesn't start it again");
    check(await page.run(`localStorage.getItem("motion") === "on"`), "paused: the new choice isn't stored for the main site");
    await page.close();
  },

  /** On a phone, so it also covers touch. */
  async "reduced motion"() {
    const page = await visit({ width: 390, height: 844, still: true, init: COUNT });
    check(await page.ready(), "reduced motion: the 3D scene never started");
    await sleep(700);
    check(await settles(page), "reduced motion: the scene keeps moving");
    check((await page.run(`document.getAnimations().filter((a) => a.playState === "running").length`)) === 0, "reduced motion: a CSS animation is running");
    const front = await page.picture();
    const touch = (type, ...touchPoints) => page.send("Input.dispatchTouchEvent", { type, touchPoints });
    const middle = (el) => page.run(`(() => { const b = document.querySelector("${el}").getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
    const { x, y } = await middle(".handle");
    await touch("touchStart", { x, y });
    for (const by of [15, 40, 70]) await touch("touchMove", { x: x + by, y });
    await settles(page);
    check((await page.picture()) !== front, "reduced motion: a finger can't drag the computer round");
    await touch("touchEnd");
    await settles(page);
    check((await page.picture()) === front, "reduced motion: the computer doesn't turn back after a drag");
    await touch("touchStart", await middle(".drag"));
    await touch("touchEnd");
    await settles(page);
    check((await page.picture()) !== front, "reduced motion: tapping “Drag me!” doesn't turn the computer");
    await page.shot("turned");
    await chapters(page, "reduced motion");
    await page.close();
  },

  /** The two share a component, and the build once put both pages' fonts in one stylesheet. */
  async "the Kosh UI case study"() {
    const files = async (path) => {
      const page = await visit({ path });
      await sleep(1500);
      const fonts = page.requests().filter((r) => /\.woff2/.test(r.url));
      await page.close();
      return fonts.map((r) => new URL(r.url).pathname.split("/").pop());
    };
    const ours = await files("/creative");
    const theirs = await files("/writing/kosh-ui");
    report.koshFonts = theirs.length;
    check(theirs.length > 0 && !theirs.some((file) => ours.includes(file)), `Kosh UI case study: it downloads ${theirs.filter((file) => ours.includes(file)).length} of this page's fonts`);
  },

  async "keyboard only"() {
    const page = await visit();
    await page.ready();
    const names = [];
    for (let i = 0; i < 20; i++) {
      await page.key("Tab");
      const now = await page.run(`(() => { const el = document.activeElement; if (!el || el === document.body) return null; const b = el.getBoundingClientRect(); const c = getComputedStyle(el); return { name: (el.getAttribute("aria-label") ?? el.textContent).trim(), ring: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0, seen: b.width > 0 && b.height > 0 }; })()`);
      if (!now || names.includes(now.name)) break;
      names.push(now.name);
      check(now.name, "keyboard: a control has no name");
      check(now.ring && now.seen, `keyboard: "${now.name}" shows no focus ring`);
    }
    report.keyboard = names;
    check(names.some((name) => /turn/i.test(name)), "keyboard: the computer can be dragged round, but not with a key");
    await page.run(`document.activeElement.blur()`);
    const at = (chapter) => `[...document.querySelectorAll(".copy")].findIndex((s) => !s.inert) === ${chapter - 2}`;
    const rests = async (chapter) => {
      await page.until(at(chapter));
      await sleep(900);
      return page.run(at(chapter));
    };
    await page.key("ArrowRight");
    await page.key("ArrowRight");
    check(await rests(3), "keyboard: two quick presses of the right arrow don't move two chapters");
    await page.run(`document.querySelector("[aria-label='Next chapter']").click(); document.querySelector("[aria-label='Next chapter']").click()`);
    check(await rests(5), "keyboard: two quick clicks on Next don't move two chapters");
    for (let i = 0; i < 4; i++) await page.key("ArrowLeft");
    check(await rests(1), "keyboard: four quick presses of the left arrow don't get back to the start");
    await page.key("ArrowRight");
    await page.run(`scrollTo({ top: 0, behavior: "instant" })`);
    check(await rests(2), "keyboard: a move that gets interrupted isn't finished");
    await page.key("ArrowRight");
    check(await rests(3), "keyboard: the press after an interrupted move goes to the wrong chapter");
    await page.key("Home");
    check(await rests(1), "keyboard: Home doesn't go back to the start");
    for (let i = 1; i <= 7; i++) {
      await page.key("ArrowRight");
      check(await page.until(`document.querySelectorAll(".copy")[${i - 1}].inert === false`), `keyboard: the right arrow doesn't reach chapter ${i + 1}`);
    }
    await page.run(`document.querySelector("[data-scene=contact] [data-dive-in]").focus()`);
    await page.key("Enter");
    check(await page.until(`document.querySelector(".studio").dataset.dive === "in"`), "keyboard: Enter doesn't start drawing");
    check(await page.run(`document.querySelector(".inside").contains(document.activeElement)`), "keyboard: focus is left outside the room");
    check(await page.run(`[...document.querySelectorAll(".inside button")].some((b) => /for me/.test(b.textContent))`), "keyboard: drawing has no button alternative");
    await page.key("Escape");
    check(await page.until(`document.querySelector(".studio").dataset.dive === "out"`), "keyboard: Escape doesn't leave the room");
    await page.close();
  },
};

/** These two time things, so nothing else runs alongside them. */
const timed = {
  async "a slower phone"() {
    const page = await visit({
      width: 390,
      height: 844,
      cpu: 4,
      slow: true,
      init: `window.lcp = 0; new PerformanceObserver((list) => { for (const e of list.getEntries()) { window.lcp = e.startTime; window.lcpOf = e.element?.className || e.element?.tagName; } }).observe({ type: "largest-contentful-paint", buffered: true });`,
    });
    await sleep(2500);
    report.lcp = await page.run("({ ms: Math.round(lcp), what: lcpOf })");
    const links = await page.run(`performance.getEntriesByType("resource").filter((e) => e.name.endsWith("/after-hours.webp")).map((e) => e.initiatorType).join()`);
    check(links === "link", `slower phone: the poster should be asked for once, by the page's head (got "${links}")`);
    check(report.lcp.ms > 0 && report.lcp.ms <= LCP_MS, `slower phone: the main content took ${report.lcp.ms} ms, over ${LCP_MS} ms`);
    await page.close();
  },
  async "scrolling"() {
    const page = await visit();
    await page.ready();
    await sleep(1000);
    report.fps = await page.run(`(async () => {
      const end = document.documentElement.scrollHeight - innerHeight, times = [];
      const from = performance.now();
      let last = from;
      await new Promise((done) => { const step = (now) => { times.push(now - last); last = now; const p = (now - from) / 6000; scrollTo({ top: end * p, behavior: "instant" }); p < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
      times.sort((a, b) => a - b);
      return { average: Math.round((1000 * times.length) / times.reduce((a, b) => a + b, 0)), slowest5percent: Math.round(1000 / times[Math.floor(times.length * 0.95)]) };
    })()`);
    check(report.fps.average >= FPS, `scrolling: ${report.fps.average} frames a second, under ${FPS}`);
    await page.close();
  },
};

const only = args.find((a) => a.startsWith("--only="))?.slice(7);
const pick = (set) => Object.entries(set).filter(([name]) => !only || name.includes(only));
/** One stuck scenario shouldn't hold up the rest. */
const LIMIT = 60000;
async function attempt([name, scenario]) {
  const from = Date.now();
  let timer;
  const late = new Promise((_, fail) => (timer = setTimeout(() => fail(new Error("took over " + LIMIT / 1000 + " seconds")), LIMIT)));
  try {
    await Promise.race([scenario(), late]);
  } catch (error) {
    problems.push(`${name}: ${error.message}`);
  }
  clearTimeout(timer);
  console.log(`${((Date.now() - from) / 1000).toFixed(1).padStart(5)}s  ${name}`);
}
const queue = pick(scenarios);
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await attempt(queue.shift()); }));
for (const entry of pick(timed)) await attempt(entry);

process.off("exit", stop);
stop();
await new Promise((done) => (browser.exitCode === null ? browser.on("exit", done) : done()));
await sleep(300);
try {
  rmSync(profile, { recursive: true, force: true });
} catch {
  // Windows can hold the folder a moment longer. It's only a temporary profile.
}

console.log(JSON.stringify(report));
if (problems.length) {
  console.error(`${problems.length} problem(s) on ${base}/creative:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`OK: ${base}/creative`);
process.exit(0);
