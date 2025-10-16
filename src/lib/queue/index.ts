import type { QueueStatus } from "@/lib/types"

interface QueueEntry<T> {
  pending: Array<T | undefined>
  running: boolean
  paused: boolean
  cancelled: boolean
}

export interface QueueSnapshot {
  status: QueueStatus
  pending: number
}

interface QueueOptions {
  onStatusChange?: (id: string, snapshot: QueueSnapshot) => void
  onCancel?: (id: string) => void
}

export interface QueueControls<T> {
  enqueue: (id: string, payload?: T) => void
  pause: (id: string) => void
  resume: (id: string) => void
  cancel: (id: string) => void
  clear: (id: string) => void
  snapshot: (id: string) => QueueSnapshot
  destroy: () => void
}

export function createTaskQueue<T>(
  worker: (id: string, payload?: T) => Promise<void>,
  options?: QueueOptions,
): QueueControls<T> {
  const entries = new Map<string, QueueEntry<T>>()

  const ensureEntry = (id: string) => {
    let entry = entries.get(id)
    if (!entry) {
      entry = {
        pending: [],
        running: false,
        paused: false,
        cancelled: false,
      }
      entries.set(id, entry)
    }
    return entry
  }

  const resolveStatus = (entry?: QueueEntry<T>): QueueStatus => {
    if (!entry) {
      return "idle"
    }
    if (entry.paused) {
      return "paused"
    }
    if (entry.running) {
      return "processing"
    }
    return "idle"
  }

  const notifyStatus = (id: string) => {
    const entry = entries.get(id)
    options?.onStatusChange?.(id, {
      status: resolveStatus(entry),
      pending: entry?.pending.length ?? 0,
    })
  }

  const finalizeIfEmpty = (id: string) => {
    const entry = entries.get(id)
    if (!entry) {
      options?.onStatusChange?.(id, { status: "idle", pending: 0 })
      return
    }
    if (!entry.running && !entry.paused && entry.pending.length === 0) {
      notifyStatus(id)
    }
  }

  const runNext = (id: string) => {
    const entry = entries.get(id)
    if (!entry || entry.running || entry.paused) {
      notifyStatus(id)
      return
    }
    if (entry.pending.length === 0) {
      finalizeIfEmpty(id)
      return
    }

    const payload = entry.pending.shift()
    entry.running = true
    entry.cancelled = false
    notifyStatus(id)

    worker(id, payload)
      .catch(() => undefined)
      .finally(() => {
        const latest = entries.get(id)
        if (!latest) {
          return
        }
        latest.running = false

        if (latest.cancelled) {
          latest.cancelled = false
          latest.pending = []
          notifyStatus(id)
          options?.onCancel?.(id)
          return
        }

        if (latest.paused) {
          notifyStatus(id)
          return
        }

        if (latest.pending.length > 0) {
          runNext(id)
          return
        }

        notifyStatus(id)
      })
  }

  return {
    enqueue(id, payload) {
      const entry = ensureEntry(id)
      entry.pending.push(payload)
      if (!entry.paused) {
        runNext(id)
      } else {
        notifyStatus(id)
      }
    },
    pause(id) {
      const entry = ensureEntry(id)
      entry.paused = true
      notifyStatus(id)
    },
    resume(id) {
      const entry = ensureEntry(id)
      if (!entry.paused) {
        return
      }
      entry.paused = false
      notifyStatus(id)
      runNext(id)
    },
    cancel(id) {
      const entry = ensureEntry(id)
      entry.pending = []
      if (entry.running) {
        entry.cancelled = true
      } else {
        options?.onCancel?.(id)
      }
      notifyStatus(id)
    },
    clear(id) {
      entries.delete(id)
      options?.onStatusChange?.(id, { status: "idle", pending: 0 })
    },
    snapshot(id) {
      const entry = entries.get(id)
      return {
        status: resolveStatus(entry),
        pending: entry?.pending.length ?? 0,
      }
    },
    destroy() {
      entries.clear()
    },
  }
}
