// Tells Bing (and the other IndexNow search engines) about every URL in the
// live sitemap, so new and updated pages get crawled within days instead of
// weeks. ChatGPT search draws on Bing's index.
//
// Run after a deploy:  node scripts/indexnow.mjs
// The key below must match public/<key>.txt, which proves we own the site.

const SITE = (process.env.SITE_URL ?? "https://www.colivingcait.com").replace(/\/$/, "");
const KEY = "0ff1417a2675e365d0d14e2f517f9552";

async function waitForKeyFile() {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(`${SITE}/${KEY}.txt`).catch(() => null);
    if (res?.ok && (await res.text()).trim() === KEY) return;
    await new Promise((r) => setTimeout(r, 15000));
  }
  throw new Error(`Key file ${SITE}/${KEY}.txt is not live yet.`);
}

await waitForKeyFile();

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const host = new URL(SITE).host;
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].trim())
  .filter((u) => new URL(u).host === host);

if (urls.length === 0) throw new Error("No URLs found in the sitemap.");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: urls,
  }),
});

console.log(`IndexNow: submitted ${urls.length} URLs, HTTP ${res.status}`);
if (!res.ok && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
