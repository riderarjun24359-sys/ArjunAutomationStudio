# Comparison Matrix — Sprint 2

**Observation date:** 2026-08-05  
**Rule:** Cells summarize evidence gathered in platform files; prices are approximate USD and change frequently. “IE” = Insufficient public evidence in this sprint.

## Legend

| Code | Meaning |
|------|---------|
| Sub | Subscription |
| OTP | One-time purchase |
| Free+ | Capable free tier |
| Credits | Metered AI credits/GPU/hours |
| Hybrid | Sub + credits |

## Cross-platform dimensions

| Platform | Primary job | Pricing shape | AI posture | Collab/review | Enterprise readiness (public) | Beginner fit |
|----------|-------------|---------------|------------|---------------|-------------------------------|--------------|
| Adobe Creative Cloud | Suite production | Sub (Std/Pro) + credits | Deep Firefly | Libraries + Frame.io | Strong | Medium |
| Premiere Pro | Pro NLE | Sub + credits | Generative Extend, captions, masks | Frame.io panel | Strong via CC | Low–Med |
| After Effects | Motion/VFX | Sub | Object Matte + Firefly adjacency | Via Premiere/Frame.io | Strong via CC | Low |
| Photoshop | Raster/edit | Sub + credits | Generative Fill family | Cloud docs | Strong | Med |
| Illustrator | Vector | Sub + credits | Text to Vector, Gen Recolor | Libraries | Strong | Med |
| Lightroom | Photo catalog/edit | Sub + credits | Denoise, masks, Gen Remove | Cloud sync | Med–Strong | Med |
| DaVinci Resolve | Edit+color+audio+Fusion | Free+ / OTP Studio | Neural Engine (Studio) | Blackmagic Cloud (Studio) | Facility-style | Low–Med |
| Final Cut Pro | Apple NLE | OTP and/or Creator Studio sub | Apple Intelligence features | Third-party/Apple | Med (Apple fleet) | Med |
| CapCut | Short-form edit | Free / Std / Pro + credits | Heavy consumer AI | Team plan | Weaker public vs Adobe/Figma | High |
| Canva | Template design | Free/Pro/Business/Ent + AI uses | Canva AI tiers | Realtime + Brand Kits | Strong on Ent | High |
| Figma | Product design | Seats + AI credits | Figma AI / Make / agent beta | Multiplayer native | Strong | Med |
| Blender | 3D suite | Free GPL | External MCP/add-ons; cautious core AI | Pipeline/custom | Org-built | Low |
| Runway | Gen video/image | Hybrid credits | Multi-model gen | Teamspaces Ent | Ent SSO/analytics | Med |
| Descript | Text AV edit | Sub + media min + AI credits | Underlord, Studio Sound, speech | Team/Business | Business/Ent | High |
| Frame.io | Review/approve | Free/Pro/Team/Ent | Captions/media intelligence | Core product | Strong | High (reviewers) |
| VEED | Browser video + gen | Sub + annual AI credits | Multi-model Gen-AI Studio | Browser collab | Ent custom | High |
| Riverside | Remote record | Free/Pro/Grow/Webinar/Biz | Magic Clips/Audio, Co-Creator | Studios/live | Business custom | High |
| Notion | Docs/DB/wiki + agents | Free/Plus/Biz/Ent + agent credits | Notion AI / Custom Agents | Workspaces | Strong on Ent | High |
| Milanote | Creative boards | Free / per seat / team flat | IE (limited public AI) | Shared boards | Sales >50 | High |
| ClickUp | Work management | Free/Unl/Biz/Ent + Brain AI | Brain / Everything AI credits | Native PM collab | Ent features | Med |
| Adobe Firefly | Gen creative | Free→Premium + CC bundle | Core gen platform | Boards beta | Via Adobe Ent | Med–High |
| Adobe Express | Quick content | Free/Premium | Firefly | Brand features | Adobe Ent path | High |
| Avid Media Composer | Facility NLE | Free First / annual tiers | PhraseFind/ScriptSync AI | Shared bins | Very strong (facilities) | Low |
| Midjourney | Gen image/video | Sub + GPU hours | Core gen | Community/web | Partial/IE | Med |
| Autodesk Maya | Pro 3D | Sub (~$168/mo) | Verify release notes | Studio pipelines | Strong | Low |
| Cinema 4D | 3D/mograph | Sub (~$94/mo sec.) | Verify Maxon notes | AE handoff | Med–Strong | Med |
| Procreate | iPad illustration | OTP (verify App Store) | IE | Weak multiplayer | MDM only | High |
| Affinity | Desktop creative | Changing post-Canva | IE | Weaker vs Figma | Evolving | Med |
| Loom | Async video msg | Freemium (verify) | AI summaries (verify) | Link sharing | Via Atlassian | High |
| Dropbox Replay | Review | Dropbox bundle | IE | Core review | Via Dropbox Ent | High |

## Themes relevant to Arjun Automation Studio

| Observed industry pattern | Evidence examples | AAS foundation alignment |
|---------------------------|-------------------|--------------------------|
| Credit/GPU metering creates power + bill shock | Descript, Runway, CapCut, Figma AI, Firefly | Clarity; operational honesty |
| Role-based seats beat one-size licenses | Figma Full/Dev/Collab/View | Buyer vs user; progressive complexity |
| Review must attach to exact work units | Frame.io timecode; Dropbox Replay | Ownership; governed change |
| Free/OTP builds trust vs opaque sub splits | Resolve Studio; FCP OTP; Procreate | Trust; packaging honesty |
| Generalist “agents” sprawl without governance | Notion Custom Agents; ClickUp Autopilot | Automation as product discipline |
| Suites win on interoperability; niches win on speed | Adobe CC vs CapCut/Canva/Milanote | Composable patterns; clarity at scale |

## Notes

- Not a recommendation ranking.
- Not market-share statistics (no single authoritative public share table used).
- See each `platforms/*.md` for citations and caveats.
