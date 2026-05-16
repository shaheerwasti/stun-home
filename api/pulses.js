const crypto = require('crypto');

const NEWSAPI_KEY    = process.env.NEWSAPI_KEY;
const GIST_TOKEN     = process.env.GIST_TOKEN;
const PULSES_GIST_ID = process.env.PULSES_GIST_ID;
const PULSE_SALT     = process.env.PULSE_SALT || 'stun-pulse-salt';

const today = () => new Date().toISOString().slice(0, 10);

const voterToken = ip =>
  crypto.createHmac('sha256', PULSE_SALT).update(ip + today()).digest('hex');

const voteKey = (token, id) =>
  crypto.createHash('sha256').update(token + id).digest('hex');

async function readGist() {
  if (!GIST_TOKEN || !PULSES_GIST_ID) return null;
  const r = await fetch(`https://api.github.com/gists/${PULSES_GIST_ID}`, {
    headers: { Authorization: `Bearer ${GIST_TOKEN}`, Accept: 'application/json' }
  });
  if (!r.ok) return null;
  const gist = await r.json();
  const file = Object.values(gist.files)[0];
  try { return JSON.parse(file.content); } catch { return null; }
}

async function writeGist(data) {
  if (!GIST_TOKEN || !PULSES_GIST_ID) return;
  await fetch(`https://api.github.com/gists/${PULSES_GIST_ID}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${GIST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ files: { 'pulses.json': { content: JSON.stringify(data) } } })
  });
}

async function fetchHappenings() {
  if (!NEWSAPI_KEY) return [];
  const r = await fetch(
    `https://newsapi.org/v2/top-headlines?language=en&pageSize=15&apiKey=${NEWSAPI_KEY}`
  );
  const data = await r.json();
  if (!data.articles) return [];
  return data.articles
    .filter(a => a.title && a.title !== '[Removed]')
    .slice(0, 12)
    .map(a => ({
      id: crypto.createHash('sha256').update(a.title).digest('hex').slice(0, 12),
      text: a.title.replace(/ [-–|] [^-–|]+$/, '').trim(),
      up: 0,
      down: 0
    }));
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).end();

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
    || req.socket?.remoteAddress || 'unknown';
  const token = voterToken(ip);

  let store = await readGist();
  if (!store || store.date !== today()) {
    const happenings = await fetchHappenings();
    store = { date: today(), happenings, voted_up: [], voted_down: [] };
    await writeGist(store);
  }

  const happenings = store.happenings.map(h => ({
    ...h,
    userVote: store.voted_up.includes(voteKey(token, h.id)) ? 'up'
      : store.voted_down.includes(voteKey(token, h.id)) ? 'down'
      : null
  }));

  res.status(200).json({ happenings, voterToken: token });
};
