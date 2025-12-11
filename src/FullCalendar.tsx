//@ts-ignore
import AsyncStorage from '@react-native-async-storage/async-storage';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
//@ts-ignore
import { useTheme } from 'react-native-paper';
import { CalendarHeader } from './components/CalendarHeader';
import type { FullCalendarProps, ViewMode } from './types';
import {
  addDaysToString,
  addMonthsToString,
  addWeeksToString,
  formatDateString,
  parseDateString,
} from './utils/dateUtils';
import { getEventsForDate, normalizeEvents } from './utils/eventUtils';
import { DayView } from './views/DayView';
import { ListView } from './views/ListView';
import { MonthView } from './views/MonthView';
import { WeekView } from './views/WeekView';

// Default Italian locale
const DEFAULT_LOCALE = {
  monthNames: [
    'Gennaio',
    'Febbraio',
    'Marzo',
    'Aprile',
    'Maggio',
    'Giugno',
    'Luglio',
    'Agosto',
    'Settembre',
    'Ottobre',
    'Novembre',
    'Dicembre',
  ],
  monthNamesShort: [
    'Gen',
    'Feb',
    'Mar',
    'Apr',
    'Mag',
    'Giu',
    'Lug',
    'Ago',
    'Set',
    'Ott',
    'Nov',
    'Dic',
  ],
  dayNames: [
    'Domenica',
    'Lunedì',
    'Martedì',
    'Mercoledì',
    'Giovedì',
    'Venerdì',
    'Sabato',
  ],
  dayNamesShort: ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'],
  today: 'Oggi',
  firstDayOfWeek: 1, // Monday
};

const STORAGE_KEY = '@FullCalendar_viewMode';

const FullCalendarComponent = <TData = any,>({
  events,
  viewMode: initialViewMode = 'month',
  currentDate: initialCurrentDate,
  onDateChange,
  onEventPress,
  renderEvent,
  renderMonthEvent,
  renderWeekEvent,
  renderDayEvent,
  renderListEvent,
  renderCellContent,
  locale: customLocale,
  theme: customTheme,
  showNavigation = true,
  showViewModeSwitcher = true,
  selectedDate: initialSelectedDate,
  onDateSelect,
  onViewModeChange: onViewModeChangeProp,
  onCellPress,
  isDayDisabled,
  isTimeDisabled,
  timeRange,
  todayNowColorLine,
}: FullCalendarProps<TData>) => {
  const paperTheme = useTheme();
  const activeTheme = customTheme || paperTheme;
  const locale = { ...DEFAULT_LOCALE, ...customLocale };

  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [currentDate, setCurrentDate] = useState<string>(
    initialCurrentDate || formatDateString(new Date())
  );
  const [selectedDate, setSelectedDate] = useState<string | undefined>(
    initialSelectedDate
  );

  // Load saved view mode on mount
  useEffect(() => {
    const loadSavedViewMode = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedMode && ['month', 'week', 'day', 'list'].includes(savedMode)) {
          setViewMode(savedMode as ViewMode);
        }
      } catch (error) {
        console.error('Error loading saved view mode:', error);
      }
    };
    loadSavedViewMode();
  }, []); // Only run on mount

  // Normalize events to date-keyed object
  const eventsByDate = useMemo(() => {
    return normalizeEvents(events);
  }, [events]);

  // Handle date change
  const handleDateChange = useCallback(
    (date: string) => {
      setCurrentDate(date);
      onDateChange?.(date);
    },
    [onDateChange]
  );

  // Handle date selection
  const handleDateSelect = useCallback(
    (date: string) => {
      setSelectedDate(date);
      setCurrentDate(date);
      onDateSelect?.(date);
      onDateChange?.(date);
    },
    [onDateSelect, onDateChange]
  );

  // Navigation handlers
  const handlePrev = useCallback(() => {
    let newDate: string;
    switch (viewMode) {
      case 'month':
        newDate = addMonthsToString(currentDate, -1);
        break;
      case 'week':
        newDate = addWeeksToString(currentDate, -1);
        break;
      case 'day':
      case 'list':
        newDate = addDaysToString(currentDate, -1);
        break;
      default:
        newDate = currentDate;
    }
    handleDateChange(newDate);
  }, [currentDate, viewMode, handleDateChange]);

  const handleNext = useCallback(() => {
    let newDate: string;
    switch (viewMode) {
      case 'month':
        newDate = addMonthsToString(currentDate, 1);
        break;
      case 'week':
        newDate = addWeeksToString(currentDate, 1);
        break;
      case 'day':
      case 'list':
        newDate = addDaysToString(currentDate, 1);
        break;
      default:
        newDate = currentDate;
    }
    handleDateChange(newDate);
  }, [currentDate, viewMode, handleDateChange]);

  const handleToday = useCallback(() => {
    const today = formatDateString(new Date());
    handleDateChange(today);
    setSelectedDate(today);
  }, [handleDateChange]);

  const handleViewModeChange = useCallback(
    async (mode: ViewMode) => {
      setViewMode(mode);
      onViewModeChangeProp?.(mode);
      // Save to AsyncStorage
      try {
        await AsyncStorage.setItem(STORAGE_KEY, mode);
      } catch (error) {
        console.error('Error saving view mode:', error);
      }
    },
    [onViewModeChangeProp]
  );

  // Render appropriate view
  const renderView = () => {
    switch (viewMode) {
      case 'month':
        return (
          <MonthView
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={eventsByDate}
            onDateSelect={handleDateSelect}
            renderCellContent={renderCellContent}
            renderEvent={renderEvent}
            renderMonthEvent={renderMonthEvent}
            onEventPress={onEventPress}
            onCellPress={
              onCellPress
                ? (data) => onCellPress({ ...data, viewMode: 'month' })
                : undefined
            }
            isDayDisabled={isDayDisabled}
            locale={locale}
            theme={activeTheme}
          />
        );
      case 'week':
        return (
          <WeekView
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={eventsByDate}
            onDateSelect={handleDateSelect}
            renderEvent={renderEvent}
            renderWeekEvent={renderWeekEvent}
            onEventPress={onEventPress}
            onCellPress={
              onCellPress
                ? (data) => onCellPress({ ...data, viewMode: 'week' })
                : undefined
            }
            isDayDisabled={isDayDisabled}
            isTimeDisabled={isTimeDisabled}
            timeRange={timeRange}
            locale={locale}
            theme={activeTheme}
            todayNowColorLine={todayNowColorLine}
          />
        );
      case 'day':
        return (
          <DayView
            currentDate={currentDate}
            events={getEventsForDate(
              eventsByDate,
              parseDateString(currentDate)
            )}
            onEventPress={onEventPress}
            renderEvent={renderEvent}
            renderDayEvent={renderDayEvent}
            onCellPress={
              onCellPress
                ? (data) => onCellPress({ ...data, viewMode: 'day' })
                : undefined
            }
            isDayDisabled={isDayDisabled}
            isTimeDisabled={isTimeDisabled}
            timeRange={timeRange}
            locale={locale}
            theme={activeTheme}
            todayNowColorLine={todayNowColorLine}
          />
        );
      case 'list':
        return (
          <ListView
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={eventsByDate}
            onEventPress={onEventPress}
            renderEvent={renderEvent}
            renderListEvent={renderListEvent}
            locale={locale}
            theme={activeTheme}
          />
        );
      default:
        return null;
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: activeTheme.colors.surface,
        },
      ]}
    >
      <CalendarHeader
        currentDate={currentDate}
        viewMode={viewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        onViewModeChange={handleViewModeChange}
        locale={locale}
        theme={activeTheme}
        showNavigation={showNavigation}
        showViewModeSwitcher={showViewModeSwitcher}
      />
      <View style={styles.viewContainer}>{renderView()}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  viewContainer: {
    flex: 1,
  },
});

// Memoize the component to prevent unnecessary re-renders
export const FullCalendar = memo(
  FullCalendarComponent
) as typeof FullCalendarComponent;

// Export types
export type {
  CalendarEvent,
  EventsByDate,
  FullCalendarProps,
  ViewMode,
} from './types';
