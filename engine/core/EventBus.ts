import { Subject } from 'rxjs';

/**
 * Event Types that the Engine and Editor can communicate with.
 */
export type EngineEventType = 
  | 'ENGINE_STARTED'
  | 'ENGINE_STOPPED'
  | 'ENTITY_SELECTED'
  | 'ENTITY_UPDATED'
  | 'SCENE_LOADED'
  | 'LOG'
  | 'CRT_STATUS_CHANGED';

export type EditorCommandType =
  | 'START_ENGINE'
  | 'STOP_ENGINE'
  | 'SPAWN_ENTITY'
  | 'UPDATE_COMPONENT'
  | 'SELECT_ENTITY'
  | 'UPDATE_EDITOR_STATE'
  | 'SET_TILE'
  | 'EDITOR_UNDO'
  | 'EDITOR_REDO'
  | 'EDITOR_EXPORT_WEB'
  | 'EDITOR_EXPORT_ANDROID'
  | 'TOGGLE_CRT';

interface BusMessage<T = any> {
  type: EngineEventType | EditorCommandType;
  payload?: T;
}

/**
 * A simple decoupled Event Bus to bridge Angular and the pure TypeScript Engine.
 */
export class EventBus {
  private static instance: EventBus;
  private subject = new Subject<BusMessage>();

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public emit(type: EngineEventType | EditorCommandType, payload?: any) {
    this.subject.next({ type, payload });
  }

  public on(type: EngineEventType | EditorCommandType, callback: (payload: any) => void) {
    return this.subject.subscribe((message) => {
      if (message.type === type) {
        callback(message.payload);
      }
    });
  }
}
