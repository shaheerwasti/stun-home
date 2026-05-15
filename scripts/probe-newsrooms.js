/**
 * Probes every newsroom's WP REST API to find working endpoints.
 * Tries multiple URL patterns per domain — some WP installs use a subdirectory.
 * Run: node scripts/probe-newsrooms.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const NEWSROOM_NAMES = [
  { id: 'chitralnews',     name: 'Chitral News',            base: 'https://chitralnews.com' },
  { id: 'chitraltoday',    name: 'Chitral Today',           base: 'https://www.chitraltoday.net' },
  { id: 'dailytimes',      name: 'Daily Times',             base: 'https://dailytimes.com.pk' },
  { id: 'dailygwadartimes',name: 'Daily Gwadar Times',      base: 'https://dailygwadartimes.com' },
  { id: 'profit',          name: 'Profit Pakistan Today',   base: 'https://profit.pakistantoday.com.pk' },
  { id: 'frontierpost',    name: 'The Frontier Post',       base: 'https://thefrontierpost.com' },
  { id: 'kmsnews',         name: 'KMS News',                base: 'https://kmsnews.org' },
  { id: 'eutimes',         name: 'EU Times',                base: 'https://eutimes.net' },
  { id: 'islamabadpost',   name: 'Islamabad Post',          base: 'https://islamabadpost.com.pk' },
  { id: 'lhrtimes',        name: 'LHR Times',               base: 'https://www.lhrtimes.com' },
  { id: 'customstoday',    name: 'Customs Today',           base: 'https://customstoday.com.pk' },
  { id: 'mashriqtv',       name: 'Mashriq TV',              base: 'https://mashriqtv.pk' },
  { id: 'globalnews',      name: 'Global News CA',          base: 'https://globalnews.ca' },
  { id: 'thebusiness',     name: 'The Business',            base: 'https://thebusiness.com.pk' },
  { id: 'propakistani',    name: 'ProPakistani',            base: 'https://propakistani.pk' },
  { id: 'ibcurdu',         name: 'IBC Urdu',                base: 'https://ibcurdu.com' },
  // extras worth trying
  { id: 'thenews',         name: 'The News International',  base: 'https://www.thenews.com.pk' },
  { id: 'geo',             name: 'Geo News',                base: 'https://www.geo.tv' },
  { id: 'dawn',            name: 'Dawn',                    base: 'https://www.dawn.com' },
  { id: 'arynews',         name: 'ARY News',                base: 'https://arynews.tv' },
  { id: 'expresstribune',  name: 'The Express Tribune',     base: 'https://tribune.com.pk' },
  { id: 'dunyanews',       name: 'Dunya News',              base: 'https://dunyanews.tv' },
  { id: 'samaa',           name: 'Samaa TV',                base: 'https://www.samaa.tv' },
  { id: 'brecorder',       name: 'Business Recorder',       base: 'https://www.brecorder.com' },
];

// WP REST API URL patterns to probe (in order of preference)
function wpCandidates(base) {
  return [
    `${base}/wp-json/wp/v2/posts?per_page=5&_embed`,
    `${base}/news/wp-json/wp/v2/posts?per_page=5&_embed`,
    `${base}/wp/wp-json/wp/v2/posts?per_page=5&_embed`,
    `${base}/blog/wp-json/wp/v2/posts?per_page=5&_embed`,
  ];
}

async function probe(page, url) {
  try {
    const res = await page.goto(url, { timeout: 12000, waitUntil: 'domcontentloaded' });
    if (!res || res.status() >= 400) return null;
    const text = await res.text();
    const json = JSON.parse(text);
    if (!Array.isArray(json) || json.length === 0) return null;
    // must have at least title and link
    if (!json[0].title || !json[0].link) return null;
    return { url, count: json.length, sample: json[0].title?.rendered || json[0].title };
  } catch {
    return null;
  }
}

async function getFavicon(page, base) {
  try {
    await page.goto(base, { timeout: 10000, waitUntil: 'domcontentloaded' });
    // Try link[rel~=icon] first, then apple-touch-icon, then default /favicon.ico
    const icon = await page.evaluate(() => {
      const el = document.querySelector('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]');
      return el ? el.href : null;
    });
    return icon || `${base}/favicon.ico`;
  } catch {
    return `${base}/favicon.ico`;
  }
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (compatible; StorytellerBot/1.0)',
    extraHTTPHeaders: { Accept: 'application/json' }
  });
  const page = await context.newPage();

  const results = [];

  for (const nr of NEWSROOM_NAMES) {
    process.stdout.write(`\nProbing ${nr.name} (${nr.base}) ... `);
    let hit = null;

    for (const candidate of wpCandidates(nr.base)) {
      hit = await probe(page, candidate);
      if (hit) break;
    }

    if (hit) {
      process.stdout.write(`✅  ${hit.url}\n       Sample: "${hit.sample}"\n`);
      // Get logo (favicon as fallback)
      const logoUrl = await getFavicon(page, nr.base);
      results.push({
        id: nr.id,
        nrName: nr.name,
        baseUrl: nr.base + '/',
        apiUrl: hit.url,
        logoUrl,
        storyCount: 8,
        priority: results.length + 1
      });
    } else {
      process.stdout.write(`❌  no WP REST API found\n`);
    }
  }

  await browser.close();

  console.log('\n\n=== RESULTS ===');
  console.log(`Working: ${results.length} / ${NEWSROOM_NAMES.length}`);

  const outPath = path.join(__dirname, '../src/assets/json/newsrooms.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`\nWrote ${outPath}`);

  console.log('\nWorking newsrooms:');
  results.forEach(r => console.log(`  ${r.nrName}: ${r.apiUrl}`));
})();
