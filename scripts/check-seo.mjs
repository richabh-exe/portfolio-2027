/**
 * Checks the search and sharing metadata on a running copy of the site.
 *
 *   pnpm build && pnpm start --port 3002
 *   pnpm check:seo                         (http://localhost:3002)
 *   pnpm check:seo https://richabh.com     (production)
 *
 * It only reads HTML and never runs the page's scripts, so it sends nothing
 * to analytics.
 */
const SITE = "https://richabh.com";
const base = (process.argv[2] ?? "http://localhost:3002").replace(/\/$/, "");

/** Written out on purpose: a page that drops out of the sitemap should fail here. */
const CASE_STUDIES = ["/writing/kosh-ui", "/writing/poocho", "/writing/life-os"];
const PAGES = ["/", "/writing", ...CASE_STUDIES, "/resume"];
/** Structured data each page must carry. */
const TYPES = {
  "/": "ProfilePage",
  "/writing": "CollectionPage",
  ...Object.fromEntries(CASE_STUDIES.map((path) => [path, "Article"])),
  "/resume": "ProfilePage",
};
const REDIRECTS = {
  "/about": "/#about",
  "/work": "/#work",
  "/work/life-os": "/writing/life-os",
  "/work/richabh-com": "/#work",
  "/lab": "/#lab",
  "/contact": "/#contact",
  "/links": "/#elsewhere",
};

const problems = [];
const check = (ok, message) => ok || problems.push(message);
const get = (path) => fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
const canonicalUrl = (path) => new URL(path, SITE).href;
const sameUrl = (value, path) => URL.canParse(value ?? "") && new URL(value).href === canonicalUrl(path);

/** Every tag of one kind, as plain objects of its attributes. */
const tags = (html, name) =>
  [...html.matchAll(new RegExp(`<${name}\\s([^>]*)>`, "g"))].map(([, attrs]) =>
    Object.fromEntries([...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value])),
  );

async function readPage(path) {
  const response = await get(path);
  check(response.status === 200, `${path}: status ${response.status}, expected 200`);
  const html = await response.text();
  const metas = tags(html, "meta");
  const one = (key) => {
    const found = metas.filter((meta) => meta.property === key || meta.name === key);
    check(found.length === 1 && found[0].content, `${path}: ${found.length} "${key}" tags, expected 1 with a value`);
    return found[0]?.content;
  };

  const canonicals = tags(html, "link").filter((link) => link.rel === "canonical");
  check(canonicals.length === 1, `${path}: ${canonicals.length} canonical links, expected 1`);
  check(sameUrl(canonicals[0]?.href, path), `${path}: canonical is ${canonicals[0]?.href}`);
  const ogUrl = one("og:url");
  check(sameUrl(ogUrl, path), `${path}: og:url is ${ogUrl}`);
  check(!/noindex/.test(metas.find((meta) => meta.name === "robots")?.content ?? ""), `${path}: is noindex`);

  const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(([, json]) => {
    try {
      const parsed = JSON.parse(json);
      return parsed["@graph"] ?? [parsed];
    } catch {
      problems.push(`${path}: structured data isn't valid JSON`);
      return [];
    }
  });
  check(data.some((node) => node["@type"] === TYPES[path]), `${path}: no ${TYPES[path]} structured data`);

  const share = {
    "og:title": one("og:title"),
    "og:description": one("og:description"),
    "twitter:title": one("twitter:title"),
    "twitter:description": one("twitter:description"),
  };
  one("og:image");
  return { path, html, data, share };
}

const [pages, sitemap, robots, creative, redirects] = await Promise.all([
  Promise.all(PAGES.map(readPage)),
  get("/sitemap.xml").then((response) => response.text()),
  get("/robots.txt").then((response) => response.text()),
  get("/creative").then((response) => response.text()),
  Promise.all(Object.keys(REDIRECTS).map(async (path) => [path, await get(path)])),
]);

// No page may borrow another page's title or description.
for (const key of Object.keys(pages[0].share)) {
  const seen = new Map();
  for (const { path, share } of pages) {
    check(!seen.has(share[key]), `${path}: shares its ${key} with ${seen.get(share[key])}`);
    seen.set(share[key], path);
  }
}

// The byline and dates people see must match the ones in the structured data.
for (const story of pages.filter(({ path }) => CASE_STUDIES.includes(path))) {
  const article = story.data.find((node) => node["@type"] === "Article") ?? {};
  const shown = tags(story.html, "time").map((time) => time.datetime ?? time.dateTime);
  for (const key of ["datePublished", "dateModified"]) {
    check(shown.includes(article[key]), `${story.path}: ${key} (${article[key]}) isn't shown on the page`);
  }
  // Only an <a> counts: the head always has an invisible <link rel="author">.
  check(tags(story.html, "a").some((link) => link.rel === "author"), `${story.path}: no visible author link`);
  // Every case study is reachable from its card and from the writing page.
  for (const from of ["/", "/writing"]) {
    const { html } = pages.find((page) => page.path === from);
    check(tags(html, "a").some((link) => link.href === story.path), `${from}: no link to ${story.path}`);
  }
}

const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).href).sort();
const expected = PAGES.map(canonicalUrl).sort();
check(listed.join() === expected.join(), `sitemap lists ${listed.join(", ") || "nothing"}`);
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt doesn't link the sitemap");
check(tags(creative, "meta").some((meta) => meta.name === "robots" && /noindex/.test(meta.content)), "/creative: lost its noindex");
check(tags(creative, "meta").some((meta) => meta.property === "og:image" && meta.content), "/creative: lost its social card");

for (const [path, response] of redirects) {
  const location = response.headers.get("location");
  const target = location && new URL(location, base);
  check(
    response.status === 308 && target && target.origin === new URL(base).origin && target.pathname + target.hash === REDIRECTS[path],
    `${path}: ${response.status} to ${location}, expected 308 to ${REDIRECTS[path]}`,
  );
  const id = REDIRECTS[path].split("#")[1];
  if (id) check(pages[0].html.includes(`id="${id}"`), `${path}: the homepage has no #${id}`);
  else check(PAGES.includes(REDIRECTS[path]), `${path}: redirects to ${REDIRECTS[path]}, which isn't a checked page`);
}

if (problems.length) {
  console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"} on ${base}\n- ${problems.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`OK: ${PAGES.length} pages, ${redirects.length} redirects, sitemap and robots on ${base}`);
}
