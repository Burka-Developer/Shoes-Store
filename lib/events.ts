import { EventEmitter } from "events"

// Ensure a single global EventEmitter instance across hot reloads.
// @ts-ignore
const globalAny = global as any
export const events: EventEmitter = globalAny.__STORE108_EVENTS__ || (globalAny.__STORE108_EVENTS__ = new EventEmitter())

// Helper emit wrapper for typed events
export function emitEvent(type: string, payload: any = {}) {
  try {
    events.emit(type, { type, ts: Date.now(), payload })
  } catch (e) {
    console.error("[events] emit failed", type, e)
  }
}
