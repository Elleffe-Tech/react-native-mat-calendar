import { StyleSheet, View } from 'react-native';
import {
  Button,
  IconButton,
  SegmentedButtons,
  Text,
  useTheme,
  //@ts-ignore
} from 'react-native-paper';
import type { CalendarHeaderProps, ViewMode } from '../types';
import { getMonthName, getWeekDays, parseDateString } from '../utils/dateUtils';

export const CalendarHeader = <TData = any,>({
  currentDate,
  viewMode,
  onPrev,
  onNext,
  onToday,
  onViewModeChange,
  locale,
  theme,
  showNavigation = true,
  showViewModeSwitcher = true,
}: CalendarHeaderProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = theme || paperTheme;

  const getHeaderTitle = () => {
    const date = parseDateString(currentDate);
    switch (viewMode) {
      case 'month':
        return getMonthName(date, locale) + ' ' + date.getFullYear();
      case 'week':
        const weekDays = getWeekDays(date, locale?.firstDayOfWeek || 1);
        const weekStart = weekDays[0];
        const weekEnd = weekDays[6];
        if (!weekStart || !weekEnd) {
          return getMonthName(date, locale) + ' ' + date.getFullYear();
        }
        const startDay = weekStart.getDate();
        const endDay = weekEnd.getDate();
        const endMonth = getMonthName(weekEnd, locale);
        const endYear = weekEnd.getFullYear();
        return `${startDay} ${endMonth.substring(
          0,
          3
        )} - ${endDay} ${endMonth} ${endYear}`;
      case 'day':
      case 'list':
        const day = date.getDate();
        const month = getMonthName(date, locale);
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
      default:
        return getMonthName(date, locale) + ' ' + date.getFullYear();
    }
  };

  const viewModeButtons = [
    {
      value: 'month' as ViewMode,
      icon: 'calendar',
      label: 'M',
    },
    {
      value: 'week' as ViewMode,
      icon: 'calendar-range',
      label: 'W',
    },
    {
      value: 'day' as ViewMode,
      icon: 'calendar-today',
      label: 'D',
    },
    {
      value: 'list' as ViewMode,
      icon: 'format-list-bulleted',
      label: 'L',
    },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: activeTheme.colors.surface,
          borderBottomColor: activeTheme.colors.outline,
        },
      ]}
    >
      {showNavigation && (
        <View style={styles.navigationRow}>
          <View style={styles.navigationButtons}>
            <IconButton
              icon="chevron-left"
              size={24}
              onPress={onPrev}
              iconColor={activeTheme.colors.onSurface}
            />
            <Text
              variant="titleLarge"
              style={[styles.title, { color: activeTheme.colors.onSurface }]}
            >
              {getHeaderTitle()}
            </Text>
            <IconButton
              icon="chevron-right"
              size={24}
              onPress={onNext}
              iconColor={activeTheme.colors.onSurface}
            />
          </View>
          <Button
            mode="text"
            onPress={onToday}
            compact
            textColor={activeTheme.colors.primary}
          >
            {locale?.today || 'Today'}
          </Button>
        </View>
      )}

      {showViewModeSwitcher && (
        <View style={styles.viewModeContainer}>
          <SegmentedButtons
            value={viewMode}
            onValueChange={(value: string) =>
              onViewModeChange(value as ViewMode)
            }
            buttons={viewModeButtons}
            style={styles.segmentedButtons}
            density="medium"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
  },
  navigationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  navigationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
  },
  viewModeContainer: {
    marginTop: 8,
    paddingHorizontal: 4,
    alignItems: 'flex-end',
  },
  segmentedButtons: {
    alignSelf: 'flex-end',
  },
});
