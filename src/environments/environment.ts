// NOTE: Firebase web config is intentionally public — security is via Firebase
// Security Rules, not secret keys. Keep this file out of the repo if you
// prefer; replace values from your CI/CD environment variables.
export const environment = {
  production: false,
  gtmId: 'GTM-N9M94T3',

  // GitHub OAuth App client_id — create one at github.com/settings/developers
  // Enable "Device Flow" on the OAuth App settings page.
  githubClientId: 'Ov23liKkJKgXxZL5fBZE',

  // (Optional) Public GitHub Gist ID containing newsrooms.json
  // Leave empty to use the local src/assets/json/newsrooms.json file.
  gistNewsroomsId: ''
};
