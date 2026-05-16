const NEWSAPI_KEY = process.env.NEWSAPI_KEY;
const GAS_LIMIT = 3;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { ser, zuban } = req.body || {};
  if (!ser) return res.status(400).json({ error: 'Missing search query' });
  if (!NEWSAPI_KEY) return res.status(500).json({ error: 'NewsAPI key not configured' });

  const url =
    `https://newsapi.org/v2/everything` +
    `?q=${encodeURIComponent(ser)}` +
    `&language=${zuban || 'en'}` +
    `&pageSize=20` +
    `&apiKey=${NEWSAPI_KEY}`;

  try {
    const upstream = await fetch(url);
    const data = await upstream.json();
    res.status(200).json({ message: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
