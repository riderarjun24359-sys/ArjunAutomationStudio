import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface EditCommand {
  readonly id: string;
  readonly label: string;
  execute(): void;
  undo(): void;
}

export interface UndoRedoStack {
  /** Execute command then push onto undo stack. */
  push(command: EditCommand): void;
  /** Push a command that was already applied (skip execute). */
  pushApplied(command: EditCommand): void;
  undo(): EditCommand | undefined;
  redo(): EditCommand | undefined;
  canUndo(): boolean;
  canRedo(): boolean;
  clear(): void;
  historySize(): number;
  redoSize(): number;
  peekUndo(): EditCommand | undefined;
  peekRedo(): EditCommand | undefined;
}

export function createUndoRedoStack(deps: {
  events: EventBus;
  sessionId: () => string;
  maxDepth?: number;
}): UndoRedoStack {
  const { events, sessionId } = deps;
  const maxDepth = deps.maxDepth ?? 100;
  const undoStack: EditCommand[] = [];
  const redoStack: EditCommand[] = [];

  function retain(command: EditCommand): void {
    undoStack.push(command);
    if (undoStack.length > maxDepth) {
      undoStack.shift();
    }
    redoStack.length = 0;
  }

  return {
    push(command) {
      command.execute();
      retain(command);
    },

    pushApplied(command) {
      retain(command);
    },

    undo() {
      const command = undoStack.pop();
      if (!command) {
        return undefined;
      }
      command.undo();
      redoStack.push(command);
      events.publish("video-editing.undo", {
        sessionId: sessionId(),
        commandId: command.id,
        label: command.label,
      });
      return command;
    },

    redo() {
      const command = redoStack.pop();
      if (!command) {
        return undefined;
      }
      command.execute();
      undoStack.push(command);
      events.publish("video-editing.redo", {
        sessionId: sessionId(),
        commandId: command.id,
        label: command.label,
      });
      return command;
    },

    canUndo() {
      return undoStack.length > 0;
    },

    canRedo() {
      return redoStack.length > 0;
    },

    clear() {
      undoStack.length = 0;
      redoStack.length = 0;
    },

    historySize() {
      return undoStack.length;
    },

    redoSize() {
      return redoStack.length;
    },

    peekUndo() {
      return undoStack[undoStack.length - 1];
    },

    peekRedo() {
      return redoStack[redoStack.length - 1];
    },
  };
}
