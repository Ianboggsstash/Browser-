# Boogle Brome

A DuckDuckGo search app with a browser-style toolbar and an embedded webpage panel.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Deploy
Deploy this folder as a Node.js web service. Build/install command: `npm install`; start command: `npm start`. Set the service port if your host requires it (`PORT` is supported).

## Important embedding limitation
This app searches DuckDuckGo through its server endpoint and opens result URLs in an iframe. Many websites deliberately block iframe embedding, so some pages will show a refusal or blank page. Use **Open new tab** for those sites. This project does not include an unrestricted page proxy and does not remove other websites' security protections.

To embed in a website, deploy the app first, then use your site's Embed > By URL option with the deployed app URL.
