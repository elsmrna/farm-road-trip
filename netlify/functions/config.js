/**
 * Netlify Function: config
 *
 * Serves /config.js, which hands the browser its settings from environment
 * variables so that keys never need to be committed.
 *
 * Local dev equivalent: server.py serve_config()
 */

export default async () => {
  const config = { cartoApiKey: (process.env.CARTO_API_KEY || "").trim() };
  return new Response(`window.APP_CONFIG = ${JSON.stringify(config)};\n`, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
};

export const config = { path: "/config.js" };
