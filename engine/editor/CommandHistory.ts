export interface Command {
  execute(): void;
  undo(): void;
}

export class CommandHistory {
  private history: Command[] = [];
  private redoStack: Command[] = [];

  execute(command: Command) {
    command.execute();
    this.history.push(command);
    this.redoStack = []; // clear redo on new action
  }

  undo() {
    if (this.history.length > 0) {
      const command = this.history.pop()!;
      command.undo();
      this.redoStack.push(command);
    }
  }

  redo() {
    if (this.redoStack.length > 0) {
      const command = this.redoStack.pop()!;
      command.execute();
      this.history.push(command);
    }
  }

  canUndo() {
    return this.history.length > 0;
  }

  canRedo() {
    return this.redoStack.length > 0;
  }

  clear() {
    this.history = [];
    this.redoStack = [];
  }
}
