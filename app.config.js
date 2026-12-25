// app.json holds the settings. GitHub Pages serves the site from /<repo>/, so the deploy
// workflow passes that prefix here; local and native builds leave it empty.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE_URL ?? "" },
});
