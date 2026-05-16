// NOTE: Firebase web config is intentionally public — security is via Firebase
// Security Rules, not secret keys. Keep this file out of the repo if you
// prefer; replace values from your CI/CD environment variables.
export const environment = {
  production: false,
  gtmId: 'GTM-N9M94T3',
  githubClientId: 'Ov23liKkJKgXxZL5fBZE',
  gistNewsroomsId: '',

  // Vercel project URL — set to your deployment URL in environment.prod.ts
  // For local dev, run `vercel dev` and it will be http://localhost:3000
  vercelApiBase: 'http://localhost:3000'
};
