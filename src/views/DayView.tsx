import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
//@ts-ignore
import { Text, useTheme } from 'react-native-paper';
import type { DayViewProps } from '../types';
import { isTodayString, parseDateString } from '../utils/dateUtils';
import { filterEventsForDay, sortEventsByTime } from '../utils/eventUtils';
import {
  calculateOverlappingEventPositions,
  formatHourLabel,
  generateTimeSlots,
} from '../utils/layoutUtils';

const HOUR_HEIGHT = 80;
const TIME_LABEL_WIDTH = 60;

export const DayView = <TData = any,>({
  currentDate,
  events,
  onEventPress: _onEventPress,
  renderEvent,
  renderDayEvent,
  onCellPress,
  isDayDisabled,
  isTimeDisabled,
  timeRange,
  locale: _locale,
  theme,
  startHour: propStartHour = 0,
  endHour: propEndHour = 24,
  hourHeight = HOUR_HEIGHT,
  todayNowColorLine,
}: DayViewProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;

  const currentDateObj = parseDateString(currentDate);

  // Use timeRange if provided, otherwise use props
  const startHour = timeRange?.startHour ?? propStartHour;
  const endHour = timeRange?.endHour ?? propEndHour;
  const dayIsDisabled = isDayDisabled ? isDayDisabled(currentDate) : false;

  const dayEvents = useMemo(() => {
    const filtered = filterEventsForDay(events, currentDateObj);
    return sortEventsByTime(filtered);
  }, [events, currentDateObj]);

  const timeSlots = useMemo(() => {
    return generateTimeSlots(startHour, endHour, 60);
  }, [startHour, endHour]);

  const eventPositions = useMemo(() => {
    return calculateOverlappingEventPositions(
      dayEvents,
      startHour,
      endHour,
      hourHeight
    );
  }, [dayEvents, startHour, endHour, hourHeight]);

  const totalHeight = (endHour - startHour) * hourHeight;

  // Ref for ScrollView to enable scrolling to current time
  const scrollViewRef = useRef<ScrollView | null>(null);
  // Track the last date we scrolled for to prevent re-scrolling on time updates
  const lastScrolledDateRef = useRef<string | null>(null);

  // State to track current time, updated every 5 minutes
  const [currentTime, setCurrentTime] = useState(() => new Date());

  // Update current time every 5 minutes
  useEffect(() => {
    if (!todayNowColorLine || !isTodayString(currentDate)) {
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
  }, [todayNowColorLine, currentDate]);

  // Calculate current time line position if it's today and todayNowColorLine is provided
  const currentTimeLinePosition = useMemo(() => {
    if (!todayNowColorLine || !isTodayString(currentDate)) {
      return null;
    }

    const currentHour = currentTime.getHours();
    const currentMinutes = currentTime.getMinutes();
    const currentTimeInHours = currentHour + currentMinutes / 60;

    // Check if current time is within the displayed range
    if (currentTimeInHours < startHour || currentTimeInHours >= endHour) {
      return null;
    }

    // Calculate position from top (in pixels)
    const hoursFromStart = currentTimeInHours - startHour;
    const position = hoursFromStart * hourHeight;

    return position;
  }, [
    todayNowColorLine,
    currentDate,
    startHour,
    endHour,
    hourHeight,
    currentTime,
  ]);

  // Auto-scroll to current time line when focused (when date changes to today)
  useEffect(() => {
    // Reset scroll tracking when switching away from today
    if (!isTodayString(currentDate)) {
      lastScrolledDateRef.current = null;
      return undefined;
    }

    // Only scroll when it's today, we have a current time line position, and we haven't scrolled for this date yet
    if (
      currentTimeLinePosition !== null &&
      scrollViewRef.current &&
      lastScrolledDateRef.current !== currentDate
    ) {
      // Mark that we've scrolled for this date
      lastScrolledDateRef.current = currentDate;

      // Scroll to current time line with an offset to center it better in the viewport
      // Using a delay to ensure the ScrollView is fully rendered
      const scrollTimeout = setTimeout(() => {
        (scrollViewRef.current as any)?.scrollTo({
          y: Math.max(0, currentTimeLinePosition - 200), // Offset to show some context above
          animated: true,
        });
      }, 100);

      return () => clearTimeout(scrollTimeout);
    }

    return undefined;
  }, [currentDate, currentTimeLinePosition]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef as any}
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { height: totalHeight + 20 },
        ]}
      >
        {/* Time labels */}
        <View
          style={[
            styles.timeLabels,
            {
              backgroundColor: activeTheme.colors.surfaceVariant,
            },
          ]}
        >
          {timeSlots.map((slot, index) => (
            <View
              key={index}
              style={[
                styles.timeLabel,
                {
                  height: hourHeight,
                  borderBottomColor: activeTheme.colors.outline,
                },
              ]}
            >
              <Text
                variant="labelSmall"
                style={[
                  styles.timeLabelText,
                  { color: activeTheme.colors.onSurfaceVariant },
                ]}
              >
                {formatHourLabel(slot.hour, slot.minutes, true)}
              </Text>
            </View>
          ))}
        </View>

        {/* Events area */}
        <View
          style={[
            styles.eventsArea,
            { flex: 1 },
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
              ? isTimeDisabled(currentDate, slot.hour, slot.minutes)
              : false;
            const slotDisabled = dayIsDisabled || timeIsDisabled;

            return (
              <TouchableOpacity
                key={`line-${index}`}
                activeOpacity={slotDisabled ? 1 : 0.7}
                disabled={slotDisabled}
                onPress={() => {
                  if (!slotDisabled) {
                    const date = new Date(currentDate);
                    date.setHours(slot.hour, slot.minutes, 0, 0);
                    onCellPress?.({
                      date: currentDate,
                      time: { hour: slot.hour, minutes: slot.minutes },
                      viewMode: 'day',
                    });
                  }
                }}
                style={[
                  styles.timeSlotLine,
                  {
                    top: index * hourHeight,
                    height: hourHeight,
                    borderBottomColor: activeTheme.colors.outline,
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

          {/* Current time line */}
          {currentTimeLinePosition !== null && (
            <View
              style={[
                styles.currentTimeLine,
                {
                  top: currentTimeLinePosition,
                  backgroundColor: todayNowColorLine,
                },
              ]}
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

          {/* Events */}
          {eventPositions.map(({ event, top, height, left, width }, index) => {
            const eventRenderer = renderDayEvent || renderEvent;
            if (eventRenderer) {
              return (
                <View
                  key={event.id || index}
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
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexDirection: 'row',
  },
  timeLabels: {
    width: TIME_LABEL_WIDTH,
    paddingLeft: 8,
    paddingRight: 8,
  },
  timeLabel: {
    justifyContent: 'flex-start',
    paddingTop: 4,
    borderBottomWidth: 1,
  },
  timeLabelText: {
    fontSize: 12,
  },
  eventsArea: {
    position: 'relative',
    flex: 1,
  },
  timeSlotLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderBottomWidth: 1,
  },
  eventContainer: {
    position: 'absolute',
    paddingHorizontal: 4,
  },
  eventCard: {
    position: 'absolute',
    marginHorizontal: 4,
    borderRadius: 4,
  },
  eventCardContent: {
    padding: 8,
    height: '100%',
    justifyContent: 'center',
  },
  eventTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  eventSummary: {
    opacity: 0.9,
  },
  currentTimeLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    zIndex: 10,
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
