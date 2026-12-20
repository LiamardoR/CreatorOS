# CreatorOS

CreatorOS 1.5.1 is a Windows desktop workspace for YouTube creators. Organise video ideas, write scripts, design thumbnails and track channel goals in one place.

![CreatorOS setup showing the choice between YouTube and a demo account](docs/onboarding.png)

## Windows download

Look for **CreatorOS-1.5.1-Windows-x64.zip** under [Releases](https://github.com/LiamardoR/CreatorOS/releases) once published. Extract the whole archive and open **CreatorOS.exe**. Keep the accompanying folders beside it. The portable build is unsigned. Compare the ZIP’s SHA-256 hash with the release checksum before opening it.

Already using CreatorOS? Close the old app before launching the new one. Open **Credits → Replay setup** to see the new onboarding screens.

## First steps

1. Choose a display name, language and theme. The detected time zone can be changed in Settings.
2. Connect your YouTube channel or choose **Skip and use demo account**. Demo statistics and uploads are fictional. You can connect later in Settings.
3. Create a video project. Link an idea, script and thumbnail, then drag the project to a date on the Content Calendar. Mark released projects as published to advance your publishing goals.

## YouTube and privacy

YouTube access is optional and read-only. Each new installation requires a Google desktop OAuth client with YouTube Data API v3 and YouTube Analytics API enabled. Follow the [YouTube setup guide](dist/YOUTUBE.txt). Keep your client file, account credentials and workspace exports private.

YouTube rounds subscriber counts and recent analytics may be delayed. CreatorOS keeps your drafts on your PC. The calendar never publishes videos. See [privacy and data controls](dist/PRIVACY.txt).

## Run from this repository

Install Node.js 24 with npm on Windows x64 and open PowerShell in the repository folder.

```powershell
npm ci
npm start
```

The first start downloads the pinned Electron runtime. Close other CreatorOS instances before opening this copy.

This repository contains the compiled Electron application. The full original TypeScript project is unavailable. The renderer is in `dist/`, the YouTube onboarding step is in `dist/youtube-step.js` and the desktop code is in `dist-electron/`.

## Support and credits

Created by [LiamardoR](https://github.com/LiamardoR). [Report a bug](https://github.com/LiamardoR/CreatorOS/issues) with your Windows version and steps to reproduce it. Remove any personal or channel data from screenshots.

[Third-party notices](dist/NOTICES.txt) · [Inter font license](dist/Inter-LICENSE.txt)
