import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
//@ts-ignore
import { Text, useTheme } from 'react-native-paper';
import type { CalendarEvent, WeekViewProps } from '../types';
import {
  dateStringToDateKey,
  getDayName,
  getWeekDaysString,
  isSameDayString,
  isTodayString,
  parseDateString,
} from '../utils/dateUtils';
import {
  filterEventsForDay,
  getEventsForDate,
  sortEventsByTime,
} from '../utils/eventUtils';
import {
  formatHourLabel,
  generateTimeSlots,
  calculateOverlappingEventPositionsWeek,
} from '../utils/layoutUtils';

const TIME_COLUMN_WIDTH = 60;
const SLOT_HEIGHT = 40; // Height for 30 minutes
const START_HOUR = 0;
const END_HOUR = 24;

export const WeekView = <TData = any,>({
  currentDate,
  selectedDate,
  events,
  onDateSelect,
  renderEvent,
  renderWeekEvent,
  onEventPress: _onEventPress,
  onCellPress,
  isDayDisabled,
  isTimeDisabled,
  timeRange,
  locale,
  theme,
  showTimeSlots: _showTimeSlots = false,
  todayNowColorLine,
}: WeekViewProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;
  const firstDayOfWeek = locale?.firstDayOfWeek ?? 1;

  const weekDays = getWeekDaysString(currentDate, firstDayOfWeek);

  const dayEventsMap = useMemo(() => {
    const map: Record<string, any[]> = {};

    // Collect all unique events that might appear in this week
    const allWeekEvents: CalendarEvent[] = [];
    const seenEventIds = new Set<string>();

    weekDays.forEach((dateString) => {
      const date = parseDateString(dateString);
      const dayEvents = getEventsForDate(events, date);
      dayEvents.forEach((event) => {
        if (!seenEventIds.has(event.id)) {
          seenEventIds.add(event.id);
          allWeekEvents.push(event);
        }
      });
    });

    // Now filter events for each day
    weekDays.forEach((dateString) => {
      const date = parseDateString(dateString);
      const dateKey = dateStringToDateKey(dateString);
      // Filter all week events to see which ones overlap with this day
      const filteredEvents = filterEventsForDay(allWeekEvents, date);
      map[dateKey] = sortEventsByTime(filteredEvents);
    });

    return map;
  }, [weekDays, events]);

  // Generate time slots (30-minute intervals) based on timeRange
  const timeSlots = useMemo(() => {
    const startHour = timeRange?.startHour ?? START_HOUR;
    const endHour = timeRange?.endHour ?? END_HOUR;
    return generateTimeSlots(startHour, endHour, 30);
  }, [timeRange]);

  // Calculate total height needed for all time slots
  const startHour = timeRange?.startHour ?? START_HOUR;
  const endHour = timeRange?.endHour ?? END_HOUR;
  const totalHeight = (endHour - startHour) * 2 * SLOT_HEIGHT; // 2 slots per hour

  // State to track current time, updated every 5 minutes
  const [currentTime, setCurrentTime] = useState(() => new Date());

  // Check if today is in the current week
  const isTodayInWeek = useMemo(() => {
    return weekDays.some((day) => isTodayString(day));
  }, [weekDays]);

  // Update current time every 5 minutes
  useEffect(() => {
    if (!todayNowColorLine || !isTodayInWeek) {
      return;
    }

    // Update immediately
    setCurrentTime(new Date());

    // Calculate milliseconds until next 5-minute mark
    const now = new Date();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const milliseconds = now.getMilliseconds();

    // Calculate milliseconds until next 5-minute interval
    const minutesToNextInterval = 5 - (minutes % 5);
    const secondsToNextInterval =
      minutesToNextInterval === 5 ? 0 : 60 - seconds;
    const millisecondsToNextInterval =
      minutesToNextInterval === 5 && secondsToNextInterval === 0
        ? 0
        : 1000 - milliseconds;

    const msUntilNextInterval =
      (minutesToNextInterval === 5
        ? 0
        : (minutesToNextInterval - 1) * 60 * 1000) +
      secondsToNextInterval * 1000 +
      millisecondsToNextInterval;

    let interval: ReturnType<typeof setInterval> | null = null;

    // Set initial timeout to align with 5-minute intervals
    const initialTimeout = setTimeout(() => {
      setCurrentTime(new Date());

      // Then set interval to update every 5 minutes
      interval = setInterval(() => {
        setCurrentTime(new Date());
      }, 5 * 60 * 1000); // 5 minutes in milliseconds
    }, msUntilNextInterval);

    return () => {
      clearTimeout(initialTimeout);
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [todayNowColorLine, isTodayInWeek]);

  // Calculate current time line position if it's today and todayNowColorLine is provided
  const currentTimeLinePosition = useMemo(() => {
    if (!todayNowColorLine || !isTodayInWeek) {
      return null;
    }

    const currentHour = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinutes;

    // Check if current time is within the displayed range
    const rangeStartMinutes = startHour * 60;
    const rangeEndMinutes = endHour * 60;

    if (
      currentTimeInMinutes < rangeStartMinutes ||
      currentTimeInMinutes >= rangeEndMinutes
    ) {
      return null;
    }

    // Calculate position from top (in pixels)
    // Each slot is 30 minutes, so we divide by 30 and multiply by SLOT_HEIGHT
    const minutesFromStart = currentTimeInMinutes - rangeStartMinutes;
    const position = (minutesFromStart / 30) * SLOT_HEIGHT;

    return position;
  }, [todayNowColorLine, isTodayInWeek, startHour, endHour, currentTime]);

  return (
    <View style={styles.container}>
      {/* Fixed header row */}
      <View style={styles.headerRow}>
        {/* Time column header */}
        <View
          style={[
            styles.timeHeader,
            {
              backgroundColor: activeTheme.colors.surfaceVariant,
              width: TIME_COLUMN_WIDTH,
              height: 60,
            },
          ]}
        />
        {/* Day headers */}
        <View style={styles.dayHeadersRow}>
          {weekDays.map((dateString) => {
            const day = parseDateString(dateString);
            const dateKey = dateStringToDateKey(dateString);
            const isTodayDate = isTodayString(dateString);
            const dayName = getDayName(day, locale, true);
            const dayNumber = day.getDate();

            return (
              <View
                key={dateKey}
                style={[
                  styles.dayHeader,
                  {
                    backgroundColor: isTodayDate
                      ? activeTheme.colors.primary
                      : activeTheme.colors.surfaceVariant,
                    flex: 1,
                  },
                ]}
              >
                <Text
                  variant="labelSmall"
                  style={[
                    styles.dayName,
                    {
                      color: isTodayDate
                        ? activeTheme.colors.onPrimary
                        : activeTheme.colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {dayName}
                </Text>
                <Text
                  variant="titleMedium"
                  style={[
                    styles.dayNumber,
                    {
                      color: isTodayDate
                        ? activeTheme.colors.onPrimary
                        : activeTheme.colors.onSurface,
                    },
                  ]}
                >
                  {dayNumber}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Single scrollable content area */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { height: totalHeight }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentRow}>
          {/* Time column - fixed position */}
          <View
            style={[
              styles.timeColumn,
              {
                backgroundColor: activeTheme.colors.surfaceVariant,
                width: TIME_COLUMN_WIDTH,
              },
            ]}
          >
            {timeSlots.map((slot, index) => (
              <View
                key={index}
                style={[
                  styles.timeSlot,
                  {
                    height: SLOT_HEIGHT,
                    borderBottomColor: '#CCCCCC',
                  },
                ]}
              >
                <Text
                  variant="labelSmall"
                  style={[
                    styles.timeLabel,
                    { color: activeTheme.colors.onSurfaceVariant },
                  ]}
                >
                  {formatHourLabel(slot.hour, slot.minutes, true)}
                </Text>
              </View>
            ))}
          </View>

          {/* Day columns - scroll together */}
          <View style={styles.daysRow}>
            {weekDays.map((dateString) => {
              const dateKey = dateStringToDateKey(dateString);
              const dayEvents = dayEventsMap[dateKey] || [];
              const isSelected = selectedDate
                ? isSameDayString(dateString, selectedDate)
                : false;
              const dayIsDisabled = isDayDisabled
                ? isDayDisabled(dateString)
                : false;

              return (
                <View
                  key={dateKey}
                  style={[
                    styles.dayColumn,
                    {
                      backgroundColor: activeTheme.colors.surface,
                      borderRightColor: '#CCCCCC',
                      flex: 1,
                    },
                    isSelected &&
                      !dayIsDisabled && {
                        backgroundColor: activeTheme.colors.primaryContainer,
                      },
                    dayIsDisabled && {
                      backgroundColor:
                        activeTheme.colors.surfaceDisabled ||
                        activeTheme.colors.surfaceVariant,
                      opacity: 0.5,
                    },
                  ]}
                >
                  {/* Time slot lines - clickable */}
                  {timeSlots.map((slot, index) => {
                    const timeIsDisabled = isTimeDisabled
                      ? isTimeDisabled(dateString, slot.hour, slot.minutes)
                      : false;
                    const slotDisabled = dayIsDisabled || timeIsDisabled;

                    return (
                      <TouchableOpacity
                        key={`line-${index}`}
                        activeOpacity={slotDisabled ? 1 : 0.7}
                        disabled={slotDisabled}
                        onPress={() => {
                          if (!slotDisabled) {
                            onDateSelect(dateString);
                            onCellPress?.({
                              date: dateString,
                              time: { hour: slot.hour, minutes: slot.minutes },
                              viewMode: 'week',
                            });
                          }
                        }}
                        style={[
                          styles.timeSlotLine,
                          {
                            top: index * SLOT_HEIGHT,
                            borderBottomColor: '#CCCCCC',
                          },
                          slotDisabled && {
                            backgroundColor:
                              activeTheme.colors.surfaceDisabled ||
                              activeTheme.colors.surfaceVariant,
                            opacity: 0.3,
                          },
                        ]}
                      />
                    );
                  })}

                  {/* Events positioned by time with overlap handling */}
                  {(() => {
                    const eventPositions =
                      calculateOverlappingEventPositionsWeek(
                        dayEvents,
                        startHour,
                        SLOT_HEIGHT
                      );

                    return eventPositions.map(
                      ({ event, top, height, left, width }, eventIndex) => {
                        const eventRenderer = renderWeekEvent || renderEvent;
                        if (eventRenderer) {
                          return (
                            <View
                              key={event.id || eventIndex}
                              style={[
                                styles.eventContainer,
                                {
                                  top,
                                  height,
                                  left: left ? `${left}%` : 0,
                                  width: width ? `${width}%` : '100%',
                                },
                              ]}
                            >
                              {eventRenderer(event)}
                            </View>
                          );
                        }

                        // No default rendering - custom renderer is required
                        return null;
                      }
                    );
                  })()}

                  {/* Current time line - only show for today (rendered after events to be on top) */}
                  {currentTimeLinePosition !== null &&
                    isTodayString(dateString) && (
                      <View
                        style={[
                          styles.currentTimeLine,
                          {
                            top: currentTimeLinePosition,
                            backgroundColor: todayNowColorLine,
                          },
                        ]}
                        pointerEvents="none"
                      >
                        <View
                          style={[
                            styles.currentTimeLineDot,
                            {
                              backgroundColor: todayNowColorLine,
                            },
                          ]}
                        />
                      </View>
                    )}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  dayHeadersRow: {
    flexDirection: 'row',
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    width: '100%',
  },
  timeColumn: {
    borderRightWidth: 1,
    borderRightColor: '#CCCCCC',
    paddingRight: 8,
  },
  timeHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  timeSlot: {
    justifyContent: 'flex-start',
    paddingTop: 2,
    paddingRight: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
  },
  timeLabel: {
    fontSize: 11,
    textAlign: 'right',
  },
  daysRow: {
    flexDirection: 'row',
    flex: 1,
  },
  dayColumn: {
    position: 'relative',
    borderRightWidth: 1,
  },
  dayHeader: {
    padding: 8,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
    borderRightWidth: 1,
    borderRightColor: '#CCCCCC',
  },
  dayName: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 2,
  },
  timeSlotLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: SLOT_HEIGHT,
    borderBottomWidth: 1,
    borderStyle: 'solid',
    borderBottomColor: '#CCCCCC',
  },
  eventContainer: {
    position: 'absolute',
    paddingHorizontal: 2,
  },
  eventBlock: {
    position: 'absolute',
    left: 2,
    right: 2,
    borderRadius: 4,
    padding: 4,
    justifyContent: 'center',
  },
  eventTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  eventSummary: {
    fontSize: 10,
    opacity: 0.9,
    marginTop: 2,
  },
  currentTimeLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    zIndex: 100,
  },
  currentTimeLineDot: {
    position: 'absolute',
    left: -6,
    top: -4,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
