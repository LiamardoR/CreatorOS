# CreatorOS

CreatorOS 1.4.1 is a Windows desktop workspace for YouTube creators. Plan videos, write scripts, design thumbnails, schedule releases on a local calendar and track channel goals.

This repository contains the compiled Electron application. The original React and TypeScript project files are unavailable in this snapshot. The bundled interface lives in `dist/` and the desktop code lives in `dist-electron/`.

## Run on Windows

Install Node.js 24 with npm. Open PowerShell in this folder and run

```powershell
npm ci
npm start
```

The first launch downloads the pinned Electron runtime. Close other instances of CreatorOS before opening this copy.

## YouTube and privacy

Demo mode works without an account. To use your own analytics, select **Connect YouTube**. A new installation requires a Google Cloud desktop OAuth client with YouTube Data API v3 and YouTube Analytics API enabled. Import the client JSON locally when prompted and sign in with Google. Keep credentials and workspace exports private.

YouTube access is read-only. The API rounds subscriber counts and recent analytics may be delayed. The calendar records your plans locally and never publishes videos.

## Acknowledgments

See the [bundled dependency notices](dist/THIRD-PARTY.md) and [Inter font license](dist/Inter-LICENSE.txt).
