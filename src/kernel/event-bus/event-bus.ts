import type { Unsubscribe } from "../types.js";

/**
 * In-process typed pub/sub event bus (architecture-level; no external broker).
 * Aligns with Sprint 6 Event Architecture patterns without payload schemas.
 */

export type KernelEventMap = {
  "kernel.booted": { version: string };
  "kernel.shutdown": { reason?: string };
  "module.registered": { moduleId: string };
  "workspace.registered": { workspaceId: string };
  "navigation.registered": { nodeId: string };
  "plugin.lifecycle": {
    pluginId: string;
    from: string;
    to: string;
  };
  "feature-flag.changed": { key: string; enabled: boolean };
  "config.changed": { key: string };
  "health.updated": { componentId: string; status: string };
  "service.registered": { serviceId: string };
  /** Workspace Framework (Sprint 12) */
  "shell.booted": { version: string };
  "shell.shutdown": { reason?: string };
  "workspace.created": { workspaceId: string };
  "workspace.switched": { fromId?: string; toId: string };
  "workspace.closed": { workspaceId: string };
  "navigation.activated": { nodeId: string; regionId: string };
  "layout.changed": { workspaceId: string; reason: string };
  "dock-layout.changed": { workspaceId: string; reason: string };
  "status-bar.changed": { itemId: string; reason: string };
  "panel.opened": { panelId: string; workspaceId: string };
  "panel.closed": { panelId: string; workspaceId: string };
  "window.focused": { windowId: string };
  "command.executed": { commandId: string };
  "notification.added": { notificationId: string };
  "notification.dismissed": { notificationId: string };
  "activity.recorded": { activityId: string };
  "shortcut.invoked": { shortcutId: string; commandId: string };
  "preference.changed": { key: string };
  "theme.changed": { themeId: string };
  "a11y.announced": { message: string; politeness: string };
  /** Project & Asset Foundation (Sprint 13) */
  "foundation.booted": { version: string };
  "foundation.shutdown": { reason?: string };
  "project.created": { projectId: string };
  "project.updated": { projectId: string };
  "project.archived": { projectId: string };
  "project.restored": { projectId: string };
  "workspace-project.linked": { workspaceId: string; projectId: string };
  "workspace-project.unlinked": { workspaceId: string; projectId: string };
  "folder.created": { folderId: string; projectId: string };
  "folder.updated": { folderId: string; projectId: string };
  "folder.moved": {
    folderId: string;
    projectId: string;
    parentId?: string;
  };
  "asset.registered": { assetId: string; projectId: string };
  "asset.updated": { assetId: string };
  "asset.archived": { assetId: string };
  "asset.restored": { assetId: string };
  "asset.tagged": { assetId: string; tag: string };
  "asset.untagged": { assetId: string; tag: string };
  "asset.metadata.changed": { assetId: string; key: string };
  "asset.version.recorded": {
    assetId: string;
    versionId: string;
    revision: number;
  };
  "import.queued": { jobId: string };
  "import.started": { jobId: string };
  "import.completed": { jobId: string };
  "import.failed": { jobId: string; error: string };
  "export.queued": { jobId: string };
  "export.started": { jobId: string };
  "export.completed": { jobId: string };
  "export.failed": { jobId: string; error: string };
  "recent.touched": { actorId: string; assetId: string };
  "favorite.added": { actorId: string; assetId: string };
  "favorite.removed": { actorId: string; assetId: string };
  "collection.created": { collectionId: string };
  "collection.item.added": { collectionId: string; assetId: string };
  "collection.item.removed": { collectionId: string; assetId: string };
  /** Media Engine Foundation (Sprint 14) */
  "media-engine.booted": { version: string };
  "media-engine.shutdown": { reason?: string };
  "media.registered": { mediaId: string; assetId: string; kind: string };
  "media.updated": { mediaId: string };
  "media.metadata.extracted": { mediaId: string; source: string };
  "media.thumbnail.generated": {
    mediaId: string;
    artifactId: string;
    uri: string;
  };
  "media.preview.generated": {
    mediaId: string;
    artifactId: string;
    uri: string;
  };
  "media.proxy.linked": {
    linkId: string;
    sourceMediaId: string;
    proxyMediaId: string;
  };
  "media.proxy.generated": {
    mediaId: string;
    artifactId: string;
    uri: string;
  };
  "media.job.queued": { jobId: string; kind: string };
  "media.job.started": { jobId: string; kind: string };
  "media.job.completed": { jobId: string; kind: string };
  "media.job.failed": { jobId: string; kind: string; error: string };
  "media.pipeline.started": {
    pipelineRunId: string;
    pipelineId: string;
    mediaId: string;
  };
  "media.pipeline.stage": {
    pipelineRunId: string;
    stage: string;
    mediaId: string;
  };
  "media.pipeline.completed": {
    pipelineRunId: string;
    pipelineId: string;
    mediaId: string;
  };
  "media.pipeline.failed": {
    pipelineRunId: string;
    pipelineId: string;
    mediaId: string;
    error: string;
  };
  "media.status.updated": {
    queued: number;
    running: number;
    failed: number;
    stuck: number;
  };
  "media.timeline.created": { timelineId: string; projectId?: string };
  "media.timeline.updated": { timelineId: string };
  "media.timeline.track.added": { timelineId: string; trackId: string };
  "media.timeline.track.updated": { timelineId: string; trackId: string };
  "media.timeline.track.removed": { timelineId: string; trackId: string };
  "media.timeline.tracks.reordered": {
    timelineId: string;
    trackIds: readonly string[];
  };
  "media.timeline.clip.added": {
    timelineId: string;
    trackId: string;
    clipId: string;
    mediaId: string;
  };
  "media.timeline.clip.updated": {
    timelineId: string;
    trackId: string;
    clipId: string;
  };
  "media.timeline.clip.removed": {
    timelineId: string;
    trackId: string;
    clipId: string;
  };
  "media.timeline.marker.added": {
    timelineId: string;
    markerId: string;
    timeMs: number;
  };
  "media.timeline.snapshot.imported": { timelineId: string };
  /** Video Editing Workspace V1 (Sprint 18) + V2 (Sprint 19) */
  "video-editing.booted": { version: string };
  "video-editing.shutdown": { reason?: string };
  "video-editing.session.opened": {
    sessionId: string;
    workspaceId: string;
    timelineId: string;
    projectId: string;
  };
  "video-editing.session.closed": { sessionId: string };
  "video-editing.playhead.changed": {
    sessionId: string;
    timeMs: number;
    playing: boolean;
    rate?: number;
    loopEnabled?: boolean;
  };
  "video-editing.selection.changed": {
    sessionId: string;
    clipIds: readonly string[];
    trackIds: readonly string[];
  };
  "video-editing.zoom.changed": {
    sessionId: string;
    pixelsPerSecond: number;
    viewStartMs: number;
    viewEndMs: number;
  };
  "video-editing.clip.placed": {
    sessionId: string;
    clipId: string;
    trackId: string;
    mediaId: string;
  };
  "video-editing.clip.moved": {
    sessionId: string;
    clipId: string;
    trackId: string;
    startMs: number;
  };
  "video-editing.clip.trimmed": {
    sessionId: string;
    clipId: string;
    inPointMs: number;
    outPointMs: number;
  };
  "video-editing.clip.split": {
    sessionId: string;
    sourceClipId: string;
    leftClipId: string;
    rightClipId: string;
    atMs: number;
  };
  "video-editing.clip.slipped": {
    sessionId: string;
    clipId: string;
    deltaMs: number;
    inPointMs: number;
    outPointMs: number;
  };
  "video-editing.clip.slid": {
    sessionId: string;
    clipId: string;
    deltaMs: number;
    startMs: number;
  };
  "video-editing.clip.rolled": {
    sessionId: string;
    leftClipId: string;
    rightClipId: string;
    editPointMs: number;
    deltaMs: number;
  };
  "video-editing.ripple-deleted": {
    sessionId: string;
    clipIds: readonly string[];
    crossTrack?: boolean;
  };
  "video-editing.track.flags-changed": {
    sessionId: string;
    trackId: string;
    locked: boolean;
    muted: boolean;
    solo: boolean;
    hidden: boolean;
  };
  "video-editing.track.color-changed": {
    sessionId: string;
    trackId: string;
    color: string;
  };
  "video-editing.track-folders.changed": {
    sessionId: string;
    folderIds: readonly string[];
  };
  "video-editing.snapping.changed": {
    sessionId: string;
    enabled: boolean;
    thresholdMs: number;
  };
  "video-editing.marker.added": {
    sessionId: string;
    markerId: string;
    timeMs: number;
  };
  "video-editing.marker.removed": {
    sessionId: string;
    markerId: string;
  };
  "video-editing.clip-links.changed": {
    sessionId: string;
    groupIds: readonly string[];
  };
  "video-editing.nested.placed": {
    sessionId: string;
    clipId: string;
    nestedTimelineId: string;
  };
  "video-editing.waveform.generated": {
    sessionId: string;
    mediaId: string;
    peakCount: number;
  };
  "video-editing.audio.clip-changed": {
    sessionId: string;
    clipId: string;
    volumeDb: number;
    muted: boolean;
  };
  "video-editing.audio.track-changed": {
    sessionId: string;
    trackId: string;
    volumeDb: number;
    muted: boolean;
  };
  "video-editing.recovery.checkpoint": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "video-editing.recovery.restored": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "video-editing.proxy.ready": {
    sessionId: string;
    mediaId: string;
    proxyMediaId: string;
  };
  "video-editing.cache.job": {
    sessionId: string;
    jobId: string;
    kind: string;
    status: string;
  };
  "video-editing.undo": { sessionId: string; commandId: string; label: string };
  "video-editing.redo": { sessionId: string; commandId: string; label: string };
  "video-editing.autosaved": {
    sessionId: string;
    timelineId: string;
    revision: number;
  };
  "video-editing.preview.updated": {
    sessionId: string;
    timeMs: number;
    frameIndex: number;
    sourceClipId?: string;
    fullscreen?: boolean;
    usingProxy?: boolean;
  };
  "video-editing.dirty.changed": { sessionId: string; dirty: boolean };
  /** Release 0.1 — Professional Video Workspace Beta */
  "video-editing.autosave.failed": {
    sessionId: string;
    attempt: number;
    error: string;
  };
  "video-editing.cache.put": {
    sessionId: string;
    key: string;
    kind: string;
    mediaId: string;
  };
  "video-editing.cache.evicted": {
    sessionId: string;
    key: string;
  };
  "video-editing.asset.load": {
    sessionId: string;
    jobId: string;
    mediaId: string;
    status: string;
  };
  "video-editing.edit.error": {
    sessionId: string;
    op: string;
    message: string;
    recovered: boolean;
    severity: string;
  };
  "video-editing.log": {
    level: string;
    category: string;
    message: string;
    sessionId?: string;
  };
  "video-editing.crash.captured": {
    crashId: string;
    message: string;
    sessionId?: string;
  };
  "video-editing.feedback.submitted": {
    feedbackId: string;
    category: string;
    severity: string;
    sessionId?: string;
  };
  /** Professional Audio Workspace (Release 0.2) */
  "audio-editing.booted": { version: string };
  "audio-editing.shutdown": { reason?: string };
  "audio-editing.timeline.opened": {
    sessionId: string;
    timelineId: string;
    projectId: string;
    sampleRateHz: number;
  };
  "audio-editing.timeline.closed": {
    sessionId: string;
    timelineId: string;
  };
  "audio-editing.selection.changed": {
    sessionId: string;
    clipIds: readonly string[];
    trackIds: readonly string[];
  };
  "audio-editing.track.added": { sessionId: string; trackId: string };
  "audio-editing.track.removed": { sessionId: string; trackId: string };
  "audio-editing.track.flags-changed": {
    sessionId: string;
    trackId: string;
    locked: boolean;
    muted: boolean;
    solo: boolean;
    armed: boolean;
  };
  "audio-editing.clip.placed": {
    sessionId: string;
    clipId: string;
    trackId: string;
  };
  "audio-editing.clip.moved": {
    sessionId: string;
    clipId: string;
    startMs: number;
  };
  "audio-editing.clip.removed": { sessionId: string; clipId: string };
  "audio-editing.clip.trimmed": {
    sessionId: string;
    clipId: string;
    inPointMs: number;
    outPointMs: number;
  };
  "audio-editing.clip.split": {
    sessionId: string;
    sourceClipId: string;
    leftClipId: string;
    rightClipId: string;
    atMs: number;
  };
  "audio-editing.clip.gain-changed": {
    sessionId: string;
    clipId: string;
    gainDb: number;
  };
  "audio-editing.fade.changed": {
    sessionId: string;
    clipId: string;
    fadeInMs: number;
    fadeOutMs: number;
  };
  "audio-editing.crossfade.applied": {
    sessionId: string;
    leftClipId: string;
    rightClipId: string;
    overlapMs: number;
  };
  "audio-editing.silence.detected": {
    sessionId: string;
    mediaId: string;
    regionCount: number;
  };
  "audio-editing.recording.armed": {
    sessionId: string;
    recordingId: string;
    trackId: string;
    deviceId: string;
  };
  "audio-editing.recording.started": {
    sessionId: string;
    recordingId: string;
  };
  "audio-editing.recording.chunk": {
    sessionId: string;
    recordingId: string;
    chunkIndex: number;
    durationMs: number;
  };
  "audio-editing.recording.stopped": {
    sessionId: string;
    recordingId: string;
    durationMs: number;
    chunkCount: number;
  };
  "audio-editing.mixer.volume": {
    sessionId: string;
    trackId: string;
    volumeDb: number;
  };
  "audio-editing.pan.changed": {
    sessionId: string;
    trackId: string;
    pan: number;
  };
  "audio-editing.mute.changed": {
    sessionId: string;
    trackId: string;
    muted: boolean;
  };
  "audio-editing.solo.changed": {
    sessionId: string;
    trackId: string;
    solo: boolean;
  };
  "audio-editing.master.changed": {
    sessionId: string;
    volumeDb: number;
    muted: boolean;
  };
  "audio-editing.automation.changed": {
    sessionId: string;
    trackId: string;
    breakpointCount: number;
  };
  "audio-editing.meter.peak": {
    sessionId: string;
    trackId: string;
    peakDb: number;
  };
  "audio-editing.meter.loudness": {
    sessionId: string;
    integratedLufsEstimate: number;
    beta: true;
  };
  "audio-editing.effect.added": {
    sessionId: string;
    targetId: string;
    effectId: string;
    kind: string;
  };
  "audio-editing.effect.processed": {
    sessionId: string;
    targetId: string;
    gainDbDelta: number;
    peakLinearOut: number;
  };
  "audio-editing.version.recorded": {
    projectId: string;
    timelineId: string;
    versionId: string;
    assetId: string;
  };
  "audio-editing.undo": {
    sessionId: string;
    commandId: string;
    label: string;
  };
  "audio-editing.redo": {
    sessionId: string;
    commandId: string;
    label: string;
  };
  "audio-editing.dirty.changed": { sessionId: string; dirty: boolean };
  "audio-editing.autosaved": {
    sessionId: string;
    timelineId: string;
    revision: number;
  };
  "audio-editing.recovery.checkpoint": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "audio-editing.recovery.restored": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "audio-editing.export-preset.registered": {
    sessionId: string;
    presetId: string;
  };
  "audio-editing.export.enqueued": {
    sessionId: string;
    jobId: string;
    presetId: string;
    format: string;
  };
  /** Professional Design Workspace (Release 0.3) */
  "design-editing.booted": { version: string };
  "design-editing.shutdown": { reason?: string };
  "design-editing.document.opened": {
    sessionId: string;
    documentId: string;
    projectId: string;
  };
  "design-editing.document.closed": {
    sessionId: string;
    documentId: string;
  };
  "design-editing.document.imported": {
    sessionId: string;
    documentId: string;
    nodeCount: number;
  };
  "design-editing.page.activated": { sessionId: string; pageId: string };
  "design-editing.page.added": { sessionId: string; pageId: string };
  "design-editing.page.removed": { sessionId: string; pageId: string };
  "design-editing.page.created": { sessionId: string; pageId: string };
  "design-editing.artboard.added": {
    sessionId: string;
    artboardId: string;
    pageId: string;
  };
  "design-editing.artboard.removed": {
    sessionId: string;
    artboardId: string;
  };
  "design-editing.artboard.created": {
    sessionId: string;
    artboardId: string;
  };
  "design-editing.node.added": {
    sessionId: string;
    nodeId: string;
    kind: string;
  };
  "design-editing.node.updated": { sessionId: string; nodeId: string };
  "design-editing.node.removed": { sessionId: string; nodeId: string };
  "design-editing.selection.changed": {
    sessionId: string;
    nodeIds: readonly string[];
    pageId: string;
  };
  "design-editing.canvas.camera": {
    sessionId: string;
    x: number;
    y: number;
    zoom: number;
  };
  "design-editing.layers.reordered": {
    sessionId: string;
    nodeId: string;
    parentId: string;
  };
  "design-editing.shape.created": {
    sessionId: string;
    nodeId: string;
    kind: string;
  };
  "design-editing.pen.begin": { sessionId: string; nodeId: string };
  "design-editing.pen.closed": { sessionId: string; nodeId: string };
  "design-editing.pencil.begin": { sessionId: string; nodeId: string };
  "design-editing.pencil.ended": {
    sessionId: string;
    nodeId: string;
    pointCount: number;
  };
  "design-editing.brush.begin": {
    sessionId: string;
    nodeId: string;
    size: number;
  };
  "design-editing.brush.ended": { sessionId: string; nodeId: string };
  "design-editing.eraser.removed": { sessionId: string; nodeId: string };
  "design-editing.text.created": { sessionId: string; nodeId: string };
  "design-editing.color.changed": {
    sessionId: string;
    foreground: { r: number; g: number; b: number; a: number };
    background: { r: number; g: number; b: number; a: number };
  };
  "design-editing.boolean.applied": {
    sessionId: string;
    resultId: string;
    op: string;
    partCount: number;
  };
  "design-editing.group.created": {
    sessionId: string;
    groupId: string;
    childCount: number;
  };
  "design-editing.group.ungrouped": {
    sessionId: string;
    groupId: string;
    childIds: readonly string[];
  };
  "design-editing.asset.registered": { sessionId: string; assetId: string };
  "design-editing.component.registered": {
    sessionId: string;
    componentId: string;
  };
  "design-editing.component.instantiated": {
    sessionId: string;
    componentId: string;
    instanceId: string;
  };
  "design-editing.brand-kit.registered": { sessionId: string; kitId: string };
  "design-editing.icon.registered": { sessionId: string; iconId: string };
  "design-editing.illustration.registered": {
    sessionId: string;
    illustrationId: string;
  };
  "design-editing.gradient.registered": {
    sessionId: string;
    gradientId: string;
  };
  "design-editing.pattern.registered": {
    sessionId: string;
    patternId: string;
  };
  "design-editing.template.registered": {
    sessionId: string;
    templateId: string;
  };
  "design-editing.template.applied": {
    sessionId: string;
    templateId: string;
    pageId: string;
  };
  "design-editing.version.recorded": {
    projectId: string;
    documentId: string;
    versionId: string;
    assetId: string;
  };
  "design-editing.undo": {
    sessionId: string;
    commandId: string;
    label: string;
  };
  "design-editing.redo": {
    sessionId: string;
    commandId: string;
    label: string;
  };
  "design-editing.dirty.changed": { sessionId: string; dirty: boolean };
  "design-editing.autosaved": {
    sessionId: string;
    documentId: string;
    revision: number;
  };
  "design-editing.recovery.checkpoint": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "design-editing.recovery.restored": {
    sessionId: string;
    recoveryId: string;
    kind: "crash" | "backup" | "session";
  };
  "design-editing.export-preset.registered": {
    sessionId: string;
    presetId: string;
  };
  "design-editing.export.enqueued": {
    sessionId: string;
    jobId: string;
    presetId: string;
    format: string;
  };
  /** Collaboration & Review Foundation (Sprint 15) */
  "collaboration.booted": { version: string };
  "collaboration.shutdown": { reason?: string };
  "collaboration.context.registered": {
    contextId: string;
    workspaceId?: string;
    projectId?: string;
  };
  "collaboration.member.added": {
    workspaceId: string;
    actorId: string;
    role: string;
  };
  "collaboration.member.removed": {
    workspaceId: string;
    actorId: string;
  };
  "collaboration.member.role-changed": {
    workspaceId: string;
    actorId: string;
    role: string;
  };
  "collaboration.comment.created": {
    commentId: string;
    authorId: string;
    targetKind: string;
    targetId: string;
    parentId?: string;
  };
  "collaboration.comment.resolved": { commentId: string };
  "collaboration.annotation.created": {
    annotationId: string;
    authorId: string;
    targetKind: string;
    targetId: string;
    kind: string;
  };
  "collaboration.review-session.opened": {
    sessionId: string;
    workspaceId: string;
    openedBy: string;
    targetCount: number;
  };
  "collaboration.review-session.closed": {
    sessionId: string;
    closedBy?: string;
  };
  "collaboration.approval.created": {
    approvalId: string;
    sessionId: string;
    createdBy: string;
  };
  "collaboration.approval.transitioned": {
    approvalId: string;
    sessionId: string;
    from: string;
    to: string;
    actorId?: string;
  };
  "collaboration.task.created": {
    taskId: string;
    workspaceId: string;
    createdBy: string;
    assigneeId?: string;
  };
  "collaboration.task.assigned": {
    taskId: string;
    assigneeId: string;
    assignedBy: string;
  };
  "collaboration.task.completed": {
    taskId: string;
    completedBy: string;
  };
  "collaboration.activity.appended": {
    activityId: string;
    type: string;
  };
  "collaboration.presence.updated": {
    contextId: string;
    actorId: string;
    status: string;
  };
  "collaboration.notification.routed": {
    intentId: string;
    source: string;
    workspaceId?: string;
  };
  "collaboration.mention.created": {
    mentionId: string;
    mentionedActorId: string;
    sourceType: string;
    sourceId: string;
    mentionedBy: string;
  };
  "collaboration.review-history.recorded": {
    historyId: string;
    sessionId: string;
    decision: string;
  };
  "collaboration.audit.recorded": {
    auditId: string;
    action: string;
    actorId: string;
    outcome: string;
  };
  /** Minimal Creator Workflow Foundation (Sprint 16 scaffolding) */
  "creator-workflow.booted": { version: string };
  "creator-workflow.shutdown": { reason?: string };
  /** End-to-End Creator Workflow (Sprint 17) */
  "creator-e2e.booted": { version: string };
  "creator-e2e.shutdown": { reason?: string };
  "creator-e2e.workflow.started": { runId: string; projectId: string };
  "creator-e2e.workflow.step-started": { runId: string; stepId: string };
  "creator-e2e.workflow.step-completed": { runId: string; stepId: string };
  "creator-e2e.workflow.blocked": {
    runId: string;
    stepId: string;
    reason: string;
  };
  "creator-e2e.workflow.failed": {
    runId: string;
    stepId: string;
    error: string;
  };
  "creator-e2e.workflow.completed": { runId: string; projectId: string };
  "creator-e2e.work-queue.created": {
    queueId: string;
    projectId: string;
    runId: string;
  };
  "creator-e2e.work-queue.item-enqueued": {
    queueId: string;
    itemId: string;
    taskId: string;
  };
  "creator-e2e.package.generated": {
    packageId: string;
    projectId: string;
    runId: string;
    assetCount: number;
    mediaCount: number;
  };
  /** Unified Creative Project (Release 0.4) */
  "unified.project.booted": { version: string };
  "unified.project.shutdown": { reason?: string };
  "unified.project.opened": { projectId: string; actorId: string };
  "unified.milestone.created": { projectId: string; milestoneId: string };
  "unified.milestone.status": { milestoneId: string; status: string };
  "unified.deliverable.created": { projectId: string; deliverableId: string };
  "unified.deliverable.status": { deliverableId: string; status: string };
  "unified.timeline.event": { projectId: string; eventId: string };
  "unified.calendar.event": { projectId: string; eventId: string };
  "unified.shared-ref.published": {
    projectId: string;
    refId: string;
    assetId: string;
  };
  "unified.asset.linked": {
    projectId: string;
    linkId: string;
    assetId: string;
  };
  "unified.asset.dependency": { projectId: string; dependencyId: string };
  "unified.asset.used": {
    projectId: string;
    assetId: string;
    workspaceKind: string;
  };
  "unified.navigation.goto": { projectId: string; workspaceKind: string };
  "unified.package.created": { projectId: string; packageId: string };
  "unified.export.queued": { projectId: string; jobId: string };
  "unified.export.completed": { projectId: string; jobId: string };
  /** Creator Economy Foundation (Release 0.5) */
  "creator-economy.booted": { version: string };
  "creator-economy.shutdown": { reason?: string };
  "creator-economy.profile.created": { creatorId: string; handle: string };
  "creator-economy.level.changed": { creatorId: string; level: string };
  "creator-economy.verification.changed": {
    creatorId: string;
    status: string;
  };
  "creator-economy.verification.submitted": {
    creatorId: string;
    requestId: string;
  };
  "creator-economy.portfolio.added": { creatorId: string; itemId: string };
  "creator-economy.certification.issued": {
    creatorId: string;
    certificationId: string;
    code: string;
  };
  "creator-economy.catalog.created": {
    kind: string;
    listingId: string;
    creatorId: string;
  };
  "creator-economy.catalog.status": {
    kind: string;
    listingId: string;
    status: string;
  };
  "creator-economy.license.granted": {
    licenseId: string;
    listingId: string;
    buyerActorId: string;
  };
  "creator-economy.review.added": {
    reviewId: string;
    listingId: string;
    creatorId: string;
    rating: number;
  };
  "creator-economy.achievement.earned": {
    creatorId: string;
    achievementId: string;
    code: string;
  };
  "creator-economy.ledger.posted": {
    entryId: string;
    creatorId: string;
    kind: string;
    amountMinor: number;
  };
  "creator-economy.sale.simulated": {
    saleId: string;
    listingId: string;
    creatorId: string;
    grossMinor: number;
  };
  "creator-economy.moderation.queued": {
    moderationId: string;
    targetKind: string;
    targetId: string;
  };
  "creator-economy.moderation.status": {
    moderationId: string;
    status: string;
  };
  "creator-economy.fraud.signal": {
    signalId: string;
    code: string;
    severity: string;
  };
  "creator-economy.audit.recorded": {
    auditId: string;
    action: string;
    actorId: string;
    outcome: string;
  };
  /** Studio Intelligence Layer (Phase X.2) — non-intrusive emit only */
  "studio-intelligence.booted": { version: string; moduleCount: number };
  "studio-intelligence.shutdown": { reason?: string };
  "studio-intelligence.analyzed": {
    suggestionCount: number;
    moduleCount: number;
  };
  "studio-intelligence.suggestion.proposed": {
    suggestionId: string;
    category: string;
    sourceModule: string;
    priority: string;
  };
  "studio-intelligence.suggestion.dismissed": {
    suggestionId: string;
    sourceModule: string;
  };
  /** Creator Experience Excellence (Sprint X.3) */
  "creator-experience.booted": {
    version: string;
    moduleCount: number;
    silLinked: boolean;
  };
  "creator-experience.shutdown": { reason?: string };
  "creator-experience.tip.proposed": {
    tipId: string;
    domain: string;
    sourceModule: string;
  };
  "creator-experience.tip.dismissed": {
    tipId: string;
    sourceModule: string;
  };
  "creator-experience.preset.applied": { presetId: string };
  "creator-experience.preference.changed": { key: string; value: unknown };
  "creator-experience.preference.profile": { profileId: string };
  "creator-experience.keyboard.applied": { profileId: string };
  "creator-experience.a11y.applied": { profileId: string };
  "creator-experience.folders.applied": {
    blueprintId: string;
    projectId: string;
  };
  "creator-experience.checklist.created": {
    checklistId: string;
    projectId: string;
  };
  "creator-experience.checklist.toggled": {
    checklistId: string;
    itemId: string;
  };
  "creator-experience.project.setup": { projectId: string; folders: number };
  "creator-experience.wizard.started": { projectId: string };
  "creator-experience.wizard.step": { step: string };
  "creator-experience.wizard.completed": { projectId: string };
  "creator-experience.assets.organized": { count: number };
  "creator-experience.dashboard.updated": { count: number };
  "creator-experience.error.recover": { errorCode: string };
  "creator-experience.success": { id: string; title: string };
  "creator-experience.tour.started": { tourId: string };
  "creator-experience.tour.completed": Record<string, never>;
  "creator-experience.tour.step": { index: number };
  "creator-experience.tour.skipped": Record<string, never>;
  "creator-experience.sample.opened": { sampleId: string };
  "creator-experience.first-run.started": Record<string, never>;
  "creator-experience.first-run.advanced": { stepIndex: number };
  "creator-experience.first-run.skipped": Record<string, never>;
  "creator-experience.first-run.completed": Record<string, never>;
  "creator-experience.tutorial.started": { lessonId: string };
  "creator-experience.tutorial.completed": { lessonId: string };
  "creator-experience.beginner.enabled": Record<string, never>;
  "creator-experience.beginner.disabled": Record<string, never>;
  "creator-experience.assistant.advised": { context: string };
  "creator-experience.assistant.sil-ingested": { count: number };
  "creator-experience.favorite.removed": { id: string };
  "creator-experience.favorite.added": { id: string };
  "creator-experience.help.opened": { id: string };
  "creator-experience.command.invoked": { commandId: string };
  "creator-experience.learning.enrolled": { pathId: string };
  "creator-experience.learning.lesson-done": {
    lessonId: string;
    enrolled?: string;
  };
  "creator-experience.template.applied": { templateId: string };
  "creator-experience.recent.recorded": { id: string };
  "creator-experience.recent.opened": { id: string };
  "creator-experience.workspace.switched": { kind: string };
  /** Project Olympus (Sprint X.4) */
  "olympus.booted": { version: string };
  "olympus.shutdown": { reason?: string };
  /** Project Phoenix Domain Platform V1.0 RC */
  "phoenix.gate.booted": { version: string };
  "phoenix.gate.shutdown": { reason?: string };
};

export type KernelEventType = keyof KernelEventMap;

export type EventHandler<T extends KernelEventType> = (
  payload: KernelEventMap[T],
) => void;

export interface EventEnvelope<T extends KernelEventType = KernelEventType> {
  readonly type: T;
  readonly payload: KernelEventMap[T];
  readonly emittedAt: Date;
  readonly correlationId?: string;
}

export interface EventBus {
  publish<T extends KernelEventType>(
    type: T,
    payload: KernelEventMap[T],
    options?: { correlationId?: string },
  ): void;
  subscribe<T extends KernelEventType>(
    type: T,
    handler: EventHandler<T>,
  ): Unsubscribe;
  subscribeAll(handler: (envelope: EventEnvelope) => void): Unsubscribe;
  clear(): void;
  listenerCount(type?: KernelEventType): number;
}

export function createEventBus(): EventBus {
  const typed = new Map<KernelEventType, Set<EventHandler<KernelEventType>>>();
  const wildcards = new Set<(envelope: EventEnvelope) => void>();

  return {
    publish(type, payload, options) {
      const envelope: EventEnvelope = {
        type,
        payload,
        emittedAt: new Date(),
        ...(options?.correlationId !== undefined
          ? { correlationId: options.correlationId }
          : {}),
      };

      const handlers = typed.get(type);
      if (handlers) {
        for (const handler of [...handlers]) {
          handler(payload);
        }
      }
      for (const handler of [...wildcards]) {
        handler(envelope);
      }
    },

    subscribe(type, handler) {
      let set = typed.get(type);
      if (!set) {
        set = new Set();
        typed.set(type, set);
      }
      set.add(handler as EventHandler<KernelEventType>);
      return () => {
        set?.delete(handler as EventHandler<KernelEventType>);
      };
    },

    subscribeAll(handler) {
      wildcards.add(handler);
      return () => {
        wildcards.delete(handler);
      };
    },

    clear() {
      typed.clear();
      wildcards.clear();
    },

    listenerCount(type) {
      if (type) {
        return typed.get(type)?.size ?? 0;
      }
      let total = wildcards.size;
      for (const set of typed.values()) {
        total += set.size;
      }
      return total;
    },
  };
}
