import type { CalendarEvent, EventsByDate } from '../types';
import {
  formatDateKey,
  combineDateAndTime,
  startOfDay,
  endOfDay,
} from './dateUtils';

/**
 * Convert array of events to date-keyed object
 */
export function eventsToDateMap<TData = any>(
  events: CalendarEvent<TData>[]
): EventsByDate<TData> {
  const eventsByDate: EventsByDate<TData> = {};

  events.forEach((event) => {
    const eventStartDate = combineDateAndTime(event.date, event.startTime);
    const eventEndDate = combineDateAndTime(event.date, event.endTime);

    // If end time is before start time, event spans to next day
    let endDate = eventEndDate;
    if (eventEndDate < eventStartDate) {
      endDate = new Date(eventEndDate);
      endDate.setDate(endDate.getDate() + 1);
    }

    // Get all dates this event spans
    const currentDate = new Date(eventStartDate);
    while (currentDate <= endDate) {
      const dateKey = formatDateKey(currentDate);
      if (!eventsByDate[dateKey]) {
        eventsByDate[dateKey] = [];
      }
      eventsByDate[dateKey].push(event);
      currentDate.setDate(currentDate.getDate() + 1);
    }
  });

  return eventsByDate;
}

/**
 * Normalize events input (array or date-keyed object) to date-keyed object
 */
export function normalizeEvents<TData = any>(
  events?: CalendarEvent<TData>[] | EventsByDate<TData>
): EventsByDate<TData> {
  if (!events) {
    return {};
  }

  if (Array.isArray(events)) {
    return eventsToDateMap(events);
  }

  return events;
}

/**
 * Get events for a specific date
 */
export function getEventsForDate<TData = any>(
  events: EventsByDate<TData>,
  date: Date
): CalendarEvent<TData>[] {
  const dateKey = formatDateKey(date);
  return events[dateKey] || [];
}

/**
 * Get events for a date range
 */
export function getEventsForDateRange<TData = any>(
  events: EventsByDate<TData>,
  startDate: Date,
  endDate: Date
): CalendarEvent<TData>[] {
  const result: CalendarEvent<TData>[] = [];
  const seen = new Set<string>();

  const currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    const dateKey = formatDateKey(currentDate);
    const dayEvents = events[dateKey] || [];
    dayEvents.forEach((event) => {
      if (!seen.has(event.id)) {
        seen.add(event.id);
        result.push(event);
      }
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return result;
}

/**
 * Get events for a week
 */
export function getEventsForWeek<TData = any>(
  events: EventsByDate<TData>,
  weekStart: Date
): CalendarEvent<TData>[] {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  return getEventsForDateRange(events, weekStart, weekEnd);
}

/**
 * Get events for a month
 */
export function getEventsForMonth<TData = any>(
  events: EventsByDate<TData>,
  month: Date
): CalendarEvent<TData>[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  return getEventsForDateRange(events, firstDay, lastDay);
}

/**
 * Filter events that occur on a specific date (considering time)
 */
export function filterEventsForDay<TData = any>(
  events: CalendarEvent<TData>[],
  date: Date
): CalendarEvent<TData>[] {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);
  const dateString = formatDateKey(date);

  return events.filter((event) => {
    // First check if event date matches
    if (event.date === dateString) {
      return true;
    }

    // Also check if event spans across days
    const eventStart = combineDateAndTime(event.date, event.startTime);
    const eventEnd = combineDateAndTime(event.date, event.endTime);

    // If end time is before start time, event spans to next day
    let endDate = eventEnd;
    if (eventEnd < eventStart) {
      endDate = new Date(eventEnd);
      endDate.setDate(endDate.getDate() + 1);
    }

    // Event overlaps with the day if:
    // - Event starts before day ends AND event ends after day starts
    return eventStart <= dayEnd && endDate >= dayStart;
  });
}

/**
 * Sort events by start time
 */
export function sortEventsByTime<TData = any>(
  events: CalendarEvent<TData>[]
): CalendarEvent<TData>[] {
  return [...events].sort((a, b) => {
    // First compare dates
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }
    // If same date, compare start times
    const timeA = combineDateAndTime(a.date, a.startTime).getTime();
    const timeB = combineDateAndTime(b.date, b.startTime).getTime();
    return timeA - timeB;
  });
}

/**
 * Group events by date for list view
 */
export function groupEventsByDate<TData = any>(
  events: CalendarEvent<TData>[]
): EventsByDate<TData> {
  const grouped: EventsByDate<TData> = {};

  events.forEach((event) => {
    const dateKey = event.date;

    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(event);
  });

  // Sort events within each date
  Object.keys(grouped).forEach((dateKey) => {
    grouped[dateKey] = sortEventsByTime(grouped[dateKey] || []);
  });

  return grouped;
}

/**
 * Get all unique events from date-keyed object
 */
export function getAllEvents<TData = any>(
  events: EventsByDate<TData>
): CalendarEvent<TData>[] {
  const seen = new Set<string>();
  const result: CalendarEvent<TData>[] = [];

  Object.values(events).forEach((dayEvents) => {
    dayEvents.forEach((event) => {
      if (!seen.has(event.id)) {
        seen.add(event.id);
        result.push(event);
      }
    });
  });

  return sortEventsByTime(result);
}
