const crypto = require('crypto');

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
  if (!GIST_TOKEN || !PULSES_GIST_ID) return false;
  const r = await fetch(`https://api.github.com/gists/${PULSES_GIST_ID}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${GIST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ files: { 'pulses.json': { content: JSON.stringify(data) } } })
  });
  return r.ok;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { happeningId, vote, voterToken: clientToken } = req.body || {};
  if (!happeningId || !['up', 'down'].includes(vote) || !clientToken) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
    || req.socket?.remoteAddress || 'unknown';

  if (clientToken !== voterToken(ip)) {
    return res.status(403).json({ error: 'Invalid voter token' });
  }

  const store = await readGist();
  if (!store) return res.status(503).json({ error: 'Pulse storage unavailable' });

  const key = voteKey(clientToken, happeningId);
  if (store.voted_up.includes(key) || store.voted_down.includes(key)) {
    return res.status(409).json({ error: 'Already voted' });
  }

  const idx = store.happenings.findIndex(h => h.id === happeningId);
  if (idx === -1) return res.status(404).json({ error: 'Happening not found' });

  store.happenings[idx][vote]++;
  store[vote === 'up' ? 'voted_up' : 'voted_down'].push(key);
  await writeGist(store);

  res.status(200).json({ happening: store.happenings[idx] });
};
