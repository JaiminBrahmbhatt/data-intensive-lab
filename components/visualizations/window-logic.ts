export type StreamEvent = { id: string; eventTimeMs: number; arrivalTimeMs: number };

export function tumblingWindowIndex(eventTimeMs: number, windowSizeMs: number): number {
  return Math.floor(eventTimeMs / windowSizeMs);
}

export function isLate(
  event: StreamEvent,
  watermarkMs: number,
  allowedLatenessMs: number
): boolean {
  return event.eventTimeMs < watermarkMs - allowedLatenessMs;
}

// Every fixed-size window overlaps its neighbors when slideMs < windowSizeMs, so a
// single event can belong to more than one window at once. A window that starts at
// `s` covers [s, s + windowSizeMs), and only starts that are multiples of slideMs are
// valid window boundaries, so this walks backward from the latest possible start down
// to the earliest one that still contains eventTimeMs.
export function slidingWindowStarts(
  eventTimeMs: number,
  windowSizeMs: number,
  slideMs: number
): number[] {
  const starts: number[] = [];
  const latestStart = Math.floor(eventTimeMs / slideMs) * slideMs;
  for (let start = latestStart; start > eventTimeMs - windowSizeMs; start -= slideMs) {
    if (start >= 0) {
      starts.push(start);
    }
  }
  return starts.sort((a, b) => a - b);
}

export type ProcessedEvent = StreamEvent & {
  watermarkAtArrivalMs: number;
  wasLate: boolean;
  dropped: boolean;
};

// Walks a list of events in the order they actually arrived (not event-time order) and
// replays how a stream processor's watermark would advance: the watermark tracks the
// latest event-time seen so far, an event is "late" (out of order) if its own
// event-time already trails the watermark, and it only gets dropped once it trails by
// more than the allowed lateness — otherwise it's still folded into its window.
export function processArrivals(
  eventsInArrivalOrder: StreamEvent[],
  allowedLatenessMs: number
): ProcessedEvent[] {
  let watermarkMs = -Infinity;
  const processed: ProcessedEvent[] = [];

  for (const event of eventsInArrivalOrder) {
    const wasLate = event.eventTimeMs < watermarkMs;
    const dropped = isLate(event, watermarkMs, allowedLatenessMs);
    processed.push({ ...event, watermarkAtArrivalMs: watermarkMs, wasLate, dropped });
    watermarkMs = Math.max(watermarkMs, event.eventTimeMs);
  }

  return processed;
}

export type SessionEvent = { id: string; eventTimeMs: number };

// A session window has no fixed size: a new session starts whenever the gap since the
// previous event (in event-time order) exceeds gapMs, and every event up to the next
// such gap belongs to the same session. Returns a session index per input event,
// aligned to the input array's original order.
export function assignSessionWindows(events: SessionEvent[], gapMs: number): number[] {
  const sorted = [...events].sort((a, b) => a.eventTimeMs - b.eventTimeMs);

  const sessionIndexById = new Map<string, number>();
  let sessionIndex = -1;
  let previousEventTimeMs: number | null = null;

  for (const event of sorted) {
    if (previousEventTimeMs === null || event.eventTimeMs - previousEventTimeMs > gapMs) {
      sessionIndex += 1;
    }
    sessionIndexById.set(event.id, sessionIndex);
    previousEventTimeMs = event.eventTimeMs;
  }

  return events.map((event) => sessionIndexById.get(event.id)!);
}
