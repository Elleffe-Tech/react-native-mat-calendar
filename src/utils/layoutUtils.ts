import type { CalendarEvent } from '../types';
import { combineDateAndTime } from './dateUtils';

export interface TimeSlot {
  hour: number;
  minutes: number;
}

export interface EventPosition {
  top: number;
  height: number;
  left?: number;
  width?: number;
}

/**
 * Calculate event position in day view
 */
export function calculateEventPosition<TData = any>(
  event: CalendarEvent<TData>,
  startHour: number = 0,
  _endHour: number = 24,
  hourHeight: number = 60
): EventPosition {
  const eventStart = combineDateAndTime(event.date, event.startTime);
  const eventEnd = combineDateAndTime(event.date, event.endTime);

  const startHourDecimal = eventStart.getHours() + eventStart.getMinutes() / 60;
  const endHourDecimal = eventEnd.getHours() + eventEnd.getMinutes() / 60;

  // Calculate top position (offset from start hour)
  const top = (startHourDecimal - startHour) * hourHeight;

  // Calculate height
  const duration = endHourDecimal - startHourDecimal;
  const height = duration * hourHeight;

  return {
    top: Math.max(0, top),
    height: Math.max(20, height), // Minimum height of 20
  };
}

/**
 * Check if two events overlap (even by 1 minute)
 */
function eventsOverlap<TData = any>(
  event1: CalendarEvent<TData>,
  event2: CalendarEvent<TData>
): boolean {
  const start1 = combineDateAndTime(event1.date, event1.startTime).getTime();
  const end1 = combineDateAndTime(event1.date, event1.endTime).getTime();
  const start2 = combineDateAndTime(event2.date, event2.startTime).getTime();
  const end2 = combineDateAndTime(event2.date, event2.endTime).getTime();

  // Events overlap if one starts before the other ends
  return start1 < end2 && start2 < end1;
}

/**
 * Calculate event positions for overlapping events (for week/day view)
 * Events that overlap (even by 1 minute) are displayed side-by-side with dynamic width
 */
export function calculateOverlappingEventPositions<TData = any>(
  events: CalendarEvent<TData>[],
  startHour: number = 0,
  endHour: number = 24,
  hourHeight: number = 60
): Array<EventPosition & { event: CalendarEvent<TData> }> {
  if (events.length === 0) {
    return [];
  }

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => {
    const timeA = combineDateAndTime(a.date, a.startTime).getTime();
    const timeB = combineDateAndTime(b.date, b.startTime).getTime();
    return timeA - timeB;
  });

  // Group events into overlapping clusters
  const clusters: CalendarEvent<TData>[][] = [];

  sortedEvents.forEach((event) => {
    // Find all clusters this event overlaps with
    const overlappingClusters: number[] = [];

    clusters.forEach((cluster, clusterIndex) => {
      // Check if event overlaps with any event in this cluster
      const overlaps = cluster.some((clusterEvent) =>
        eventsOverlap(event, clusterEvent)
      );
      if (overlaps) {
        overlappingClusters.push(clusterIndex);
      }
    });

    if (overlappingClusters.length === 0) {
      // Create a new cluster
      clusters.push([event]);
    } else {
      // Merge all overlapping clusters and add this event
      const mergedCluster = [event];
      // Collect all events from overlapping clusters (in reverse order to remove correctly)
      for (let i = overlappingClusters.length - 1; i >= 0; i--) {
        const clusterIndex = overlappingClusters[i];
        if (clusterIndex === undefined) continue;
        const cluster = clusters[clusterIndex];
        if (cluster) {
          mergedCluster.push(...cluster);
          clusters.splice(clusterIndex, 1);
        }
      }
      clusters.push(mergedCluster);
    }
  });

  // Now assign columns within each cluster
  const positions: Array<EventPosition & { event: CalendarEvent<TData> }> = [];

  clusters.forEach((cluster) => {
    // First, assign all events in the cluster to columns
    const columns: CalendarEvent<TData>[][] = [];
    const eventToColumnMap = new Map<CalendarEvent<TData>, number>();

    cluster.forEach((event) => {
      // Find a column where this event doesn't overlap with any existing event
      let columnIndex = -1;
      for (let i = 0; i < columns.length; i++) {
        const column = columns[i];
        if (!column) continue;
        // Check if event overlaps with any event in this column
        const hasOverlap = column.some((colEvent) =>
          eventsOverlap(event, colEvent)
        );
        if (!hasOverlap) {
          columnIndex = i;
          break;
        }
      }

      // If no suitable column found, create a new one
      if (columnIndex === -1) {
        columnIndex = columns.length;
        columns.push([]);
      }

      const targetColumn = columns[columnIndex];
      if (targetColumn) {
        targetColumn.push(event);
        eventToColumnMap.set(event, columnIndex);
      }
    });

    // Now calculate the total number of columns for this cluster
    const totalColumns = columns.length;
    const columnWidth = 100 / totalColumns;

    // Now assign positions to all events in the cluster
    cluster.forEach((event) => {
      const basePosition = calculateEventPosition(
        event,
        startHour,
        endHour,
        hourHeight
      );
      const columnIndex = eventToColumnMap.get(event)!;
      const left = columnIndex * columnWidth;
      const width = columnWidth;

      positions.push({
        ...basePosition,
        left,
        width,
        event,
      });
    });
  });

  return positions;
}

/**
 * Generate time slots for a day
 */
export function generateTimeSlots(
  startHour: number = 0,
  endHour: number = 24,
  intervalMinutes: number = 60
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const totalMinutes = (endHour - startHour) * 60;
  const numSlots = Math.ceil(totalMinutes / intervalMinutes);

  for (let i = 0; i < numSlots; i++) {
    const totalMinutesFromStart = i * intervalMinutes;
    const hour = startHour + Math.floor(totalMinutesFromStart / 60);
    const minutes = totalMinutesFromStart % 60;
    slots.push({ hour, minutes });
  }

  return slots;
}

/**
 * Get hour label for display
 */
export function formatHourLabel(
  hour: number,
  minutes: number = 0,
  format24h: boolean = true
): string {
  if (format24h) {
    return `${String(hour).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}`;
  }

  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

/**
 * Calculate if event spans multiple days
 */
export function eventSpansMultipleDays<TData = any>(
  event: CalendarEvent<TData>
): boolean {
  const start = combineDateAndTime(event.date, event.startTime);
  const end = combineDateAndTime(event.date, event.endTime);
  return start.toDateString() !== end.toDateString();
}

/**
 * Get number of days an event spans
 */
export function getEventDurationInDays<TData = any>(
  event: CalendarEvent<TData>
): number {
  const start = combineDateAndTime(event.date, event.startTime);
  const end = combineDateAndTime(event.date, event.endTime);
  const diffTime = end.getTime() - start.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Calculate event positions for overlapping events in week view (using 30-minute slots)
 */
export function calculateOverlappingEventPositionsWeek<TData = any>(
  events: CalendarEvent<TData>[],
  startHour: number = 0,
  slotHeight: number = 40
): Array<EventPosition & { event: CalendarEvent<TData> }> {
  if (events.length === 0) {
    return [];
  }

  // Sort events by start time
  const sortedEvents = [...events].sort((a, b) => {
    const timeA = combineDateAndTime(a.date, a.startTime).getTime();
    const timeB = combineDateAndTime(b.date, b.startTime).getTime();
    return timeA - timeB;
  });

  // Group events into overlapping clusters
  const clusters: CalendarEvent<TData>[][] = [];

  sortedEvents.forEach((event) => {
    // Find all clusters this event overlaps with
    const overlappingClusters: number[] = [];

    clusters.forEach((cluster, clusterIndex) => {
      // Check if event overlaps with any event in this cluster
      const overlaps = cluster.some((clusterEvent) =>
        eventsOverlap(event, clusterEvent)
      );
      if (overlaps) {
        overlappingClusters.push(clusterIndex);
      }
    });

    if (overlappingClusters.length === 0) {
      // Create a new cluster
      clusters.push([event]);
    } else {
      // Merge all overlapping clusters and add this event
      const mergedCluster = [event];
      // Collect all events from overlapping clusters (in reverse order to remove correctly)
      for (let i = overlappingClusters.length - 1; i >= 0; i--) {
        const clusterIndex = overlappingClusters[i];
        if (clusterIndex === undefined) continue;
        const cluster = clusters[clusterIndex];
        if (cluster) {
          mergedCluster.push(...cluster);
          clusters.splice(clusterIndex, 1);
        }
      }
      clusters.push(mergedCluster);
    }
  });

  // Now assign columns within each cluster
  const positions: Array<EventPosition & { event: CalendarEvent<TData> }> = [];
  const rangeStartMinutes = startHour * 60;

  clusters.forEach((cluster) => {
    // First, assign all events in the cluster to columns
    const columns: CalendarEvent<TData>[][] = [];
    const eventToColumnMap = new Map<CalendarEvent<TData>, number>();

    cluster.forEach((event) => {
      // Find a column where this event doesn't overlap with any existing event
      let columnIndex = -1;
      for (let i = 0; i < columns.length; i++) {
        const column = columns[i];
        if (!column) continue;
        // Check if event overlaps with any event in this column
        const hasOverlap = column.some((colEvent) =>
          eventsOverlap(event, colEvent)
        );
        if (!hasOverlap) {
          columnIndex = i;
          break;
        }
      }

      // If no suitable column found, create a new one
      if (columnIndex === -1) {
        columnIndex = columns.length;
        columns.push([]);
      }

      const targetColumn = columns[columnIndex];
      if (targetColumn) {
        targetColumn.push(event);
        eventToColumnMap.set(event, columnIndex);
      }
    });

    // Now calculate the total number of columns for this cluster
    const totalColumns = columns.length;
    const columnWidth = 100 / totalColumns;

    // Now assign positions to all events in the cluster
    cluster.forEach((event) => {
      const eventStart = combineDateAndTime(event.date, event.startTime);
      const eventEnd = combineDateAndTime(event.date, event.endTime);

      const eventStartMinutes =
        eventStart.getHours() * 60 + eventStart.getMinutes();
      const eventEndMinutes = eventEnd.getHours() * 60 + eventEnd.getMinutes();

      const startMinutesFromRange = eventStartMinutes - rangeStartMinutes;
      const duration = eventEndMinutes - eventStartMinutes;

      const top = (startMinutesFromRange / 30) * slotHeight;
      const height = Math.max((duration / 30) * slotHeight, 20);

      const columnIndex = eventToColumnMap.get(event)!;
      const left = columnIndex * columnWidth;
      const width = columnWidth;

      positions.push({
        top,
        height,
        left,
        width,
        event,
      });
    });
  });

  return positions;
}
