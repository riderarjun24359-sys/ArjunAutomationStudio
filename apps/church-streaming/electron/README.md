# Native desktop shell

The Electron shell provides a hardened local IPC bridge for OpenLP API v2, avoiding browser CORS restrictions without exposing Node.js to the renderer.

Security boundaries:
- Context isolation and sandbox enabled; Node integration disabled.
- Only a fixed allowlist of OpenLP API v2 routes and GET/POST methods is callable.
- Only loopback and RFC1918 IPv4 plus localhost/.local names are accepted.
- Redirects are rejected; requests time out after 8 seconds.
- Renderer receives one narrow `window.churchOS.openLpRequest` method, not generic filesystem, shell, or network access.
- OBS continues to use the OBS WebSocket protocol from the renderer on the local/private network.
- No passwords or tokens are persisted.

Run locally:
1. `npm run dev` in one terminal.
2. `npm run desktop:dev` in another terminal.

Package:
- Windows: `npm run package:win`
- macOS: `npm run package:mac`

The macOS package must be built on macOS; Windows installer must be built on Windows. Signed/notarized distribution requires the owner's signing credentials and is not implied by an unsigned build.
