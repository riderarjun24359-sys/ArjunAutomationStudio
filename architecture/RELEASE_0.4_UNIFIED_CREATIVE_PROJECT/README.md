# Release 0.4 — Unified Creative Project

**Version:** `0.4.0`  
**Flag:** `unified-creative-project.release.0.4`  
**Package:** `src/unified-creative-project/`  
**Composition root:** `createUnifiedCreativeProject`

## Objective

Transform Arjun Automation Studio into one integrated Creative Project platform where Video, Audio, and Design workspaces operate inside a single project context.

## Modules (30)

### Project Core
1. Unified Project Dashboard  
2. Project Overview  
3. Milestones  
4. Deliverables  
5. Shared Timeline  
6. Shared Calendar  
7. Project Health  

### Shared Assets
8. Global Asset Browser  
9. Shared Asset References  
10. Cross-workspace Asset Linking  
11. Asset Dependencies  
12. Asset Usage Tracking  

### Workspace Integration
13. Video Workspace Integration  
14. Audio Workspace Integration  
15. Design Workspace Integration  
16. Cross-workspace Navigation  
17. Shared Project Context  

### Workflow
18. Global Task Board  
19. Review Pipeline  
20. Approval Center  
21. Deliverable Manager  
22. Version Manager  
23. Archive Manager  

### Export
24. Unified Export Center  
25. Multi-format Export Queue  
26. Delivery Packages  

### Project Insights
27. Activity Dashboard  
28. Resource Usage  
29. Timeline Progress  
30. Completion Analytics  

## Integration

Reuses (does not duplicate):

- Studio Kernel  
- Workspace Framework  
- Project & Asset Foundation  
- Media Engine  
- Collaboration  
- Creator Workflow  
- Video Workspace (`src/video-editing/`)  
- Audio Workspace (`src/audio-editing/`)  
- Design Workspace (`src/design-editing/`)  

## Known limits

- Headless orchestration layer (no React project UI)  
- Export jobs are logical/queue-based (no real encode)  
- No multi-user live co-editing across workspaces  

See [RELEASE_NOTES.md](./RELEASE_NOTES.md).
