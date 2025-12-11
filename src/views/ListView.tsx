import { useMemo } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
//@ts-ignore
import { List, Text, useTheme } from 'react-native-paper';
import type { ListViewProps } from '../types';
import { EventItem } from '../components/EventItem';
import { sortEventsByTime } from '../utils/eventUtils';
import {
  isTodayString,
  isSameDayString,
  getDayName,
  getMonthName,
  parseDateString,
  dateStringToDateKey,
  formatDateString,
} from '../utils/dateUtils';

export const ListView = <TData = any,>({
  currentDate,
  selectedDate,
  events,
  onEventPress,
  renderEvent,
  renderListEvent,
  locale,
  theme,
}: ListViewProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;

  // Use selectedDate if provided, otherwise use currentDate
  const targetDateString = useMemo(() => {
    return selectedDate || currentDate;
  }, [currentDate, selectedDate]);

  const targetDate = useMemo(() => {
    return parseDateString(targetDateString);
  }, [targetDateString]);

  // Filter events for the selected day only
  const dayEvents = useMemo(() => {
    if (Array.isArray(events)) {
      // If events is an array, filter by date
      return events.filter((event) => {
        return isSameDayString(event.date, targetDateString);
      });
    } else {
      // If events is EventsByDate, get events for the date
      const dateKey = dateStringToDateKey(targetDateString);
      return events[dateKey] || [];
    }
  }, [events, targetDateString]);

  // Sort events by time
  const sortedEvents = useMemo(() => {
    return sortEventsByTime(dayEvents);
  }, [dayEvents]);

  const formatDateHeader = () => {
    const today = formatDateString(new Date());

    if (isSameDayString(targetDateString, today)) {
      return locale?.today || 'Today';
    }

    const tomorrow = formatDateString(
      new Date(Date.now() + 24 * 60 * 60 * 1000)
    );
    if (isSameDayString(targetDateString, tomorrow)) {
      return 'Tomorrow';
    }

    const yesterday = formatDateString(
      new Date(Date.now() - 24 * 60 * 60 * 1000)
    );
    if (isSameDayString(targetDateString, yesterday)) {
      return 'Yesterday';
    }

    const dayName = getDayName(targetDate, locale, false);
    const day = targetDate.getDate();
    const month = getMonthName(targetDate, locale);
    const year = targetDate.getFullYear();
    return `${dayName}, ${day} ${month} ${year}`;
  };

  const isTodayDate = isTodayString(targetDateString);

  if (sortedEvents.length === 0) {
    return (
      <View
        style={[
          styles.emptyContainer,
          {
            backgroundColor: activeTheme.colors.surface,
          },
        ]}
      >
        <Text
          variant="bodyLarge"
          style={[
            styles.emptyText,
            { color: activeTheme.colors.onSurfaceVariant },
          ]}
        >
          No events
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor: activeTheme.colors.surface,
        },
      ]}
    >
      <List.Section
        title={formatDateHeader()}
        titleStyle={[
          styles.sectionTitle,
          {
            color: isTodayDate
              ? activeTheme.colors.primary
              : activeTheme.colors.onSurface,
          },
        ]}
        style={styles.section}
      >
        {sortedEvents.map((event, index) => (
          <EventItem
            key={event.id || index}
            event={event}
            onPress={onEventPress}
            renderEvent={renderEvent}
            renderListEvent={renderListEvent}
            theme={activeTheme}
          />
        ))}
      </List.Section>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    textAlign: 'center',
  },
});
