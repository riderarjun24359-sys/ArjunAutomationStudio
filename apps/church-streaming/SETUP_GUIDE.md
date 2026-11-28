# Church Streaming OS — Operator Setup Guide

This guide is the first integration playbook. The operator dashboard has a real OBS WebSocket client for scene, stream and recording controls. Other tools are connected through their supported native workflows; they are not all remote-controlled by this dashboard yet.

## 1. Install the local app

Requirements: Node.js 22.12+, npm, and either a Windows 10/11 64-bit PC or a supported macOS computer (Intel or Apple Silicon). The dashboard itself is cross-platform; connected worship/streaming tools may have OS-specific capabilities.

From the repository root:

```bash
npm install
npm --prefix apps/church-streaming install
npm run dev:church-streaming
```

Open the local Vite address printed by the terminal (normally `http://localhost:5174`). To run the native desktop shell in development, use `npm --prefix apps/church-streaming run dev:desktop`.

### Windows and macOS notes

- The dashboard is a browser-based local app and uses the same setup commands on Windows and macOS.
- OBS Studio and its WebSocket control are available on both platforms. On macOS, allow OBS and the browser/local app through macOS privacy prompts where required; grant camera and microphone permissions to OBS.
- Aitum Multistream provides Windows and macOS builds; install the build matching the computer and OBS version.
- OpenLP provides Windows and macOS builds. Follow its macOS installation instructions if Gatekeeper blocks the first launch.
- Crater runs on Windows 10/11 and macOS 14 Sonoma or later (Intel and Apple Silicon). Crater's NDI output is currently Windows-only. On Mac, use a supported display/capture workflow into OBS instead; do not expect the Crater NDI button to be available.
- Camera capture devices, audio interfaces and HDMI capture cards must have drivers/support for the chosen OS. Verify the exact model before purchasing hardware.
- CI checks typecheck, production build and native installer packaging on Windows and macOS runners. Windows produces an NSIS `.exe`; macOS produces a `.dmg`. CI packages are currently unsigned and are not notarized.

Production build:

```bash
npm run build:church-streaming
```

## 2. OBS Studio — connection and operation

1. Install and open OBS Studio.
2. Create scenes such as `Starting Soon`, `Worship`, `Sermon`, `Announcements`, and `Ending`.
3. Add camera/capture, mixer audio, logo, lower thirds and presentation sources to the appropriate scenes.
4. In OBS, open **Tools → WebSocket Server Settings**.
5. Enable the WebSocket server and keep authentication enabled. Set a strong password.
6. Keep the default port `4455` unless there is a specific reason to change it.
7. In Church Streaming OS, enter `ws://127.0.0.1:4455` and the OBS password, then connect.
8. Verify that the scene list and stream/recording states match OBS.

The app currently supports:
- Authenticated OBS WebSocket 5.x handshake.
- Current scene list and program scene state.
- Switch current program scene.
- Read live stream state and start/stop the OBS stream.
- Read recording state and start/stop recording.
- Scene and stream event updates while connected.

The password is held in memory only and cleared from the password input after connection. Do not connect through a public IP or expose OBS port 4455 to the internet. For a different production computer on the church LAN, use only a trusted private network and a separately reviewed secure configuration.

## 3. Aitum Multistream — YouTube + Facebook

Aitum Multistream is an OBS plugin that sends OBS output to multiple destinations and can configure output-specific encoders and audio tracks. It is not a cloud relay: every additional output consumes local compute and additional upload bandwidth.

1. Install Aitum Multistream for the correct operating system and OBS version.
2. Restart OBS.
3. Open **Docks → Aitum Multistream**.
4. Add YouTube and Facebook as separate output destinations using the official platform stream setup details.
5. Choose resolution, bitrate, encoder and audio tracks per destination.
6. Run a private/unlisted YouTube test and a Facebook test before the service.
7. Confirm both destinations are actually receiving video/audio.

Church Streaming OS does not currently edit Aitum's internal destination list through an undocumented API. Destination configuration remains in the official Aitum dock. Do not paste stream keys into Church Streaming OS.

## 4. OpenLP — worship service and slides

1. Install OpenLP and enable its Remote Interface in Settings.
2. Keep OpenLP and the Church Streaming OS computer on the same trusted LAN.
3. Use the Remote URL shown by OpenLP Settings (the default HTTP port is commonly 4316).
4. Open the Remote URL in a browser to verify the service list and slide controller.
5. Enable the required remote authentication for update/control functions.
6. Test next/previous slide, service item selection, blank/show and alert controls using the OpenLP Web Remote.

The dashboard includes a direct OpenLP API v2 client and a secure Electron main-process bridge for the API routes used by the panel. It supports system check/login, service/live-item reads, service item selection, slide/item navigation and projection blank/show. Test each action against the installed church OpenLP version before live use. Never expose the OpenLP service ports publicly.

## 5. Crater — Bible, lyrics, screens and NDI

1. Install Crater on a supported computer.
2. Configure the congregation projection and optional stage monitor/mirror screens.
3. Prepare songs, Bible readings, sermon slides, media and service schedule inside Crater.
4. For Windows NDI output: install the NDI runtime/Tools, restart Crater, then enable its NDI output.
5. In OBS, add an NDI source and select the Crater output.
6. If using Crater's cast-to-browser output, enable it in Crater settings and open the displayed local-network URL on a TV/phone browser.

Important: Crater documentation currently identifies NDI output as Windows-only. Cast-to-browser is view-only, unauthenticated on the LAN, and should be used only on a trusted church network. Do not assume the preview remote-control settings are already functional.

## 6. Bible Song Pro — live scripture and lyrics inside OBS

1. Download Bible Song Pro from its official upstream release page.
2. Keep its panel and display files together as provided by the upstream release.
3. In OBS, open **Docks → Custom Browser Docks** and add the Bible Song Pro panel HTML.
4. Add its display HTML as a Browser Source in the required OBS scene.
5. Open the panel and test Bible lookup, song lyrics, setlist, display style and live output.
6. Verify that the OBS Browser Source shows the selected verse/song.

Bible Song Pro synchronizes its panel and display through BroadcastChannel in the OBS browser context. The Church Streaming OS browser page cannot directly join that channel from a different browser context; keep the upstream panel/dock as the controller unless a supported bridge is separately implemented.

## 7. Church website live player

### YouTube

1. Start a private/unlisted test stream.
2. Copy the public YouTube live video URL.
3. Choose YouTube in the Church Streaming OS player, paste the public live video URL, and validate the embed.
4. For the church website, publish the YouTube-provided embed for that video/channel in a responsive 16:9 player.

### Facebook

1. Start a Facebook Live test with the church page.
2. Confirm the public video can be viewed by the intended audience.
3. Choose Facebook in the Church Streaming OS player and paste the public Facebook Live/video URL to validate the official Facebook video plugin embed. For the church website, use the official platform embed code or this validated public URL.
4. Keep a YouTube fallback link visible in case one platform is unavailable.

Never put a stream key, OBS password, private control URL or platform login token in the website page.

## 8. Hardware acceptance test

Before buying anything, identify the exact camera output, laptop ports, mixer output and internet upload speed.

| Component | Acceptance check |
|---|---|
| Camera | HDMI/SDI output is clean; correct resolution/frame rate; battery/power stable |
| Capture | OBS sees the capture device; no black screen, dropped frames or HDCP issue |
| Mixer | Use AUX/REC/line output, not speaker-amplifier output; no clipping, hum or echo |
| Audio sync | Speech and video remain synchronized for at least 30 minutes |
| Computer | OBS CPU/GPU load stays safe; no overheating or encoder overload |
| Internet | Stable upload capacity for every Aitum output combined, plus headroom |
| YouTube | Private/unlisted test is visible on a separate phone/network |
| Facebook | Test live is visible to intended viewers and audio is present |
| Website | Player works on Android phone, desktop and mobile data |
| Recovery | If the dashboard disconnects, OBS keeps its own state and operator can continue in OBS |

For one 720p30 stream, start with a conservative bitrate and test upload stability. With Aitum sending separate outputs, add the bitrate of every output together; do not assume one stream's bandwidth is enough.

## 9. Current integration status

- OBS WebSocket: implemented in the local operator app; requires validation on a real OBS installation.
- Aitum: official OBS dock workflow documented; direct plugin configuration API not assumed.
- OpenLP: direct API v2 controller and Electron native bridge implemented; real installed-instance validation remains.
- Crater: NDI and cast workflows documented; no unsupported control API assumed.
- Bible Song Pro: OBS dock/browser-source workflow documented; no source code copied into this repository.
- Church website player: public YouTube and Facebook video URL embeds implemented; public-video visibility and production website/mobile acceptance remain to be tested.

## 10. Release gate

Do not label the product production-ready until:
- Windows `.exe` and macOS `.dmg` packaging jobs pass and the installed app launches on actual computers.
- OBS authentication, scene switching, stream and recording controls pass against a real OBS install.
- Aitum multi-output test passes for YouTube and Facebook.
- OpenLP and Crater projection paths are verified on the church hardware.
- Bible Song Pro overlay is visible and synchronized in OBS.
- At least one full 30–60 minute service rehearsal completes without unacceptable audio/video failure.
