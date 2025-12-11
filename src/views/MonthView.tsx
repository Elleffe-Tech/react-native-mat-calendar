import { useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
//@ts-ignore
import { Text, useTheme } from 'react-native-paper';
import { DayCell } from '../components/DayCell';
import type { MonthViewProps } from '../types';
import {
  getDayName,
  getMonthGridString,
  getWeekDays,
  isCurrentMonthString,
  isSameDayString,
  isTodayString,
  parseDateString,
} from '../utils/dateUtils';
import { getEventsForDate } from '../utils/eventUtils';

const DAYS_PER_WEEK = 7;

export const MonthView = <TData = any,>({
  currentDate,
  selectedDate,
  events,
  onDateSelect,
  renderCellContent,
  renderEvent,
  renderMonthEvent,
  onEventPress,
  onCellPress,
  isDayDisabled,
  locale,
  theme,
}: MonthViewProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;
  const firstDayOfWeek = locale?.firstDayOfWeek ?? 1;

  const monthDays = getMonthGridString(currentDate, firstDayOfWeek);
  const weekDays = useMemo(() => {
    const date = parseDateString(currentDate);
    return getWeekDays(date, firstDayOfWeek);
  }, [currentDate, firstDayOfWeek]);

  // Group days into weeks (arrays of 7 date strings)
  const weeks = useMemo(() => {
    const weeksArray: string[][] = [];
    for (let i = 0; i < monthDays.length; i += DAYS_PER_WEEK) {
      weeksArray.push(monthDays.slice(i, i + DAYS_PER_WEEK));
    }
    return weeksArray;
  }, [monthDays]);

  const handleDateSelect = (date: string) => {
    onDateSelect(date);
    onCellPress?.({ date, viewMode: 'month' });
  };

  return (
    <View style={styles.container}>
      {/* Week day headers */}
      <View
        style={[
          styles.weekHeader,
          {
            backgroundColor: activeTheme.colors.surfaceVariant,
          },
        ]}
      >
        {weekDays.map((day, index) => (
          <View key={index} style={styles.weekDayHeader}>
            <Text
              variant="labelSmall"
              style={[
                styles.weekDayText,
                {
                  color: activeTheme.colors.onSurfaceVariant,
                },
              ]}
            >
              {getDayName(day, locale, true)}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar grid */}
      <ScrollView style={styles.scrollView}>
        <View style={styles.grid}>
          {weeks.map((week, weekIndex) => {
            const isLastRow = weekIndex === weeks.length - 1;
            return (
              <View key={weekIndex} style={styles.weekRow}>
                {week.map((dateString, dayIndex) => {
                  const date = parseDateString(dateString);
                  const dayEvents = getEventsForDate(events, date);
                  const isTodayDate = isTodayString(dateString);
                  const isCurrentMonthDate = isCurrentMonthString(
                    dateString,
                    currentDate
                  );
                  const isSelected = selectedDate
                    ? isSameDayString(dateString, selectedDate)
                    : false;
                  const isDisabled = isDayDisabled
                    ? isDayDisabled(dateString)
                    : false;
                  const isLastColumn = dayIndex === week.length - 1;

                  return (
                    <View
                      key={dayIndex}
                      style={[
                        styles.dayCellWrapper,
                        !isLastColumn && styles.cellBorderRight,
                        !isLastRow && styles.cellBorderBottom,
                      ]}
                    >
                      <DayCell
                        date={dateString}
                        isToday={isTodayDate}
                        isSelected={isSelected}
                        isCurrentMonth={isCurrentMonthDate}
                        isDisabled={isDisabled}
                        events={dayEvents}
                        onPress={handleDateSelect}
                        renderCellContent={renderCellContent}
                        renderEvent={renderEvent}
                        renderMonthEvent={renderMonthEvent}
                        onEventPress={onEventPress}
                        theme={activeTheme}
                        isLastColumn={isLastColumn}
                        isLastRow={isLastRow}
                      />
                    </View>
                  );
                })}
              </View>
            );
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
  weekHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.12)',
  },
  weekDayHeader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    padding: 0,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(0,0,0,0.12)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0,0,0,0.12)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
  },
  weekRow: {
    flexDirection: 'row',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.12)',
  },
  dayCellWrapper: {
    flex: 1,
    padding: 0,
    overflow: 'hidden',
  },
  cellBorderRight: {
    borderRightWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : 1,
    borderRightColor: 'rgba(0,0,0,0.12)',
  },
  cellBorderBottom: {
    borderBottomWidth: Platform.OS === 'ios' ? StyleSheet.hairlineWidth : 1,
    borderBottomColor: 'rgba(0,0,0,0.12)',
  },
});
