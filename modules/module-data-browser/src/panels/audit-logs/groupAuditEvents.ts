import type { V4AuditEvent } from '@ja-platform/sdk-backend-v4';
import { parseDateTypesToLuxon } from '@journeyapps/reactor-lib-utils';

export enum AuditGrouping {
  NONE = 'none',
  HOUR = 'hour',
  DAY = 'day'
}

export function groupAuditEvents(
  events: V4AuditEvent[],
  grouping: AuditGrouping.HOUR | AuditGrouping.DAY,
  local: boolean
) {
  const groups = new Map<number, V4AuditEvent[]>();
  for (const event of events) {
    let date = parseDateTypesToLuxon(event.created_at);
    if (!local) {
      date = date.toUTC();
    }
    // Repeated local hours during daylight saving changes have distinct start times.
    const start = date.startOf(grouping).toMillis();
    if (!groups.has(start)) {
      groups.set(start, []);
    }
    groups.get(start).push(event);
  }
  return groups;
}
