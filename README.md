<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/17813336-7f6e-41ef-9f3e-a38648310f79

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app and WebSocket room server:
   `npm run dev`

The development server serves the app and live multiplayer rooms from the same origin. Render can start the Node server (`server.ts`) with `npm start`; it listens on `process.env.PORT` and serves the production `dist` directory with WebSocket support. The app connects to `https://majlis-games-8j5c.onrender.com`, configured in `src/hooks/useOnlineSocket.ts`. Players can create a private room and share its six-character code, or join a public room from the online lobby.

## Gameplay features

Game sound effects are synthesized locally with the Web Audio API; sound and haptics can be toggled independently in match settings. The local coin balance, seven-day login reward streak, and purchased game skins persist in browser storage. A sandboxed 320×50 advertising iframe is shown only while a match is active; rewarded-video coins continue to use the native Wortise integration.

## Android release

Run the **Build Majlis Games Android Release** workflow from Actions or push changes to `main` to generate the signed `app-release.apk` artifact. The workflow builds the current repository sources, applies the Capacitor app ID `com.omer.seejagames`, generates all Android launcher icon densities from `public/assets/app-icon.svg`, and includes the native Wortise rewarded-ad bridge.

The workflow generates a temporary release keystore and signs with Android v1 and v2 signatures. Because that key is regenerated for every workflow run, each artifact can be installed as a fresh install but cannot update an app signed by a different run. Use a persistent protected release keystore for distributing upgrades. The build uses the supplied Google test App ID; replace it with the production Google App ID before publishing. Release builds retain the supplied Wortise App ID and rewarded unit ID. Debug and release builds both use the configured `WORTISE_BANNER_UNIT_ID` and `WORTISE_INTERSTITIAL_UNIT_ID`; these formats are disabled when their unit IDs are blank. Set the repository secrets before building to enable production banner and interstitial ads. Rewards are granted only after Wortise reports successful completion and the required consent flow finishes.
