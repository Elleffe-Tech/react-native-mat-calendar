//@ts-ignore
import { MD3Theme } from 'react-native-paper';

export type ViewMode = 'month' | 'week' | 'day' | 'list';

export interface CalendarEvent<TData = any> {
  id: string;
  date: string; // YYYYMMDD format
  startTime: string; // Time format (HH:mm:ss or HH:mm)
  endTime: string; // Time format (HH:mm:ss or HH:mm)
  color?: string;
  data: TData; // Typed data property
}

export type EventsByDate<TData = any> = Record<string, CalendarEvent<TData>[]>;

export interface FullCalendarProps<TData = any> {
  /** Events as array or date-keyed object */
  events?: CalendarEvent<TData>[] | EventsByDate<TData>;
  /** Current view mode */
  viewMode?: ViewMode;
  /** Initial/current date (YYYYMMDD format) */
  currentDate?: string;
  /** Callback when date changes (YYYYMMDD format) */
  onDateChange?: (date: string) => void;
  /** Callback when event is pressed */
  onEventPress?: (event: CalendarEvent<TData>) => void;
  /** Custom event renderer (fallback for all views) */
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  /** Custom event renderer for month view */
  renderMonthEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  /** Custom event renderer for week view */
  renderWeekEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  /** Custom event renderer for day view */
  renderDayEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  /** Custom event renderer for list view */
  renderListEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  /** Custom cell content renderer (for month view) - date is YYYYMMDD format */
  renderCellContent?: (
    date: string,
    events: CalendarEvent<TData>[]
  ) => React.ReactNode;
  /** Locale configuration */
  locale?: {
    monthNames?: string[];
    monthNamesShort?: string[];
    dayNames?: string[];
    dayNamesShort?: string[];
    today?: string;
    firstDayOfWeek?: number; // 0 = Sunday, 1 = Monday, etc.
  };
  /** React Native Paper theme */
  theme?: MD3Theme;
  /** Show navigation controls */
  showNavigation?: boolean;
  /** Show view mode switcher */
  showViewModeSwitcher?: boolean;
  /** Initial selected date (YYYYMMDD format) */
  selectedDate?: string;
  /** Callback when date is selected (YYYYMMDD format) */
  onDateSelect?: (date: string) => void;
  /** Callback when view mode changes */
  onViewModeChange?: (viewMode: ViewMode) => void;
  /** Callback when a cell is pressed (date is YYYYMMDD format) */
  onCellPress?: (data: {
    date: string;
    time?: { hour: number; minutes: number };
    viewMode: ViewMode;
  }) => void;
  /** Function to check if a day is disabled (date is YYYYMMDD format) */
  isDayDisabled?: (date: string) => boolean;
  /** Function to check if a time slot is disabled (date is YYYYMMDD format) */
  isTimeDisabled?: (date: string, hour: number, minutes: number) => boolean;
  /** Time range to display in week and day views */
  timeRange?: {
    startHour?: number;
    endHour?: number;
  };
  /** Color for the current time line in day view (e.g., '#FF0000'). If defined, shows a line at the current time */
  todayNowColorLine?: string;
}

export interface CalendarHeaderProps<TData = any> {
  currentDate: string; // YYYYMMDD format
  viewMode: ViewMode;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  locale?: FullCalendarProps<TData>['locale'];
  theme?: MD3Theme;
  showNavigation?: boolean;
  showViewModeSwitcher?: boolean;
}

export interface DayCellProps<TData = any> {
  date: string; // YYYYMMDD format
  isToday: boolean;
  isSelected: boolean;
  isCurrentMonth: boolean;
  isDisabled?: boolean;
  events: CalendarEvent<TData>[];
  onPress: (date: string) => void; // YYYYMMDD format
  renderCellContent?: (
    date: string,
    events: CalendarEvent<TData>[]
  ) => React.ReactNode; // date is YYYYMMDD format
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderMonthEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  onEventPress?: (event: CalendarEvent<TData>) => void;
  theme?: MD3Theme;
  isLastColumn?: boolean;
  isLastRow?: boolean;
}

export interface EventItemProps<TData = any> {
  event: CalendarEvent<TData>;
  onPress?: (event: CalendarEvent<TData>) => void;
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderListEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  theme?: MD3Theme;
  compact?: boolean;
}

export interface MonthViewProps<TData = any> {
  currentDate: string; // YYYYMMDD format
  selectedDate?: string; // YYYYMMDD format
  events: EventsByDate<TData>;
  onDateSelect: (date: string) => void; // YYYYMMDD format
  renderCellContent?: (
    date: string,
    events: CalendarEvent<TData>[]
  ) => React.ReactNode; // date is YYYYMMDD format
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderMonthEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  onEventPress?: (event: CalendarEvent<TData>) => void;
  onCellPress?: (data: {
    date: string;
    time?: { hour: number; minutes: number };
    viewMode: ViewMode;
  }) => void; // date is YYYYMMDD format
  isDayDisabled?: (date: string) => boolean; // date is YYYYMMDD format
  locale?: FullCalendarProps<TData>['locale'];
  theme?: MD3Theme;
}

export interface WeekViewProps<TData = any> {
  currentDate: string; // YYYYMMDD format
  selectedDate?: string; // YYYYMMDD format
  events: EventsByDate<TData>;
  onDateSelect: (date: string) => void; // YYYYMMDD format
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderWeekEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  onEventPress?: (event: CalendarEvent<TData>) => void;
  onCellPress?: (data: {
    date: string;
    time?: { hour: number; minutes: number };
    viewMode: ViewMode;
  }) => void; // date is YYYYMMDD format
  isDayDisabled?: (date: string) => boolean; // date is YYYYMMDD format
  isTimeDisabled?: (date: string, hour: number, minutes: number) => boolean; // date is YYYYMMDD format
  timeRange?: {
    startHour?: number;
    endHour?: number;
  };
  locale?: FullCalendarProps<TData>['locale'];
  theme?: MD3Theme;
  showTimeSlots?: boolean;
  /** Color for the current time line (e.g., '#FF0000'). If defined, shows a line at the current time */
  todayNowColorLine?: string;
}

export interface DayViewProps<TData = any> {
  currentDate: string; // YYYYMMDD format
  events: CalendarEvent<TData>[];
  onEventPress?: (event: CalendarEvent<TData>) => void;
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderDayEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  onCellPress?: (data: {
    date: string;
    time?: { hour: number; minutes: number };
    viewMode: ViewMode;
  }) => void; // date is YYYYMMDD format
  isDayDisabled?: (date: string) => boolean; // date is YYYYMMDD format
  isTimeDisabled?: (date: string, hour: number, minutes: number) => boolean; // date is YYYYMMDD format
  timeRange?: {
    startHour?: number;
    endHour?: number;
  };
  locale?: FullCalendarProps<TData>['locale'];
  theme?: MD3Theme;
  startHour?: number;
  endHour?: number;
  hourHeight?: number;
  /** Color for the current time line (e.g., '#FF0000'). If defined, shows a line at the current time */
  todayNowColorLine?: string;
}

export interface ListViewProps<TData = any> {
  currentDate: string; // YYYYMMDD format
  selectedDate?: string; // YYYYMMDD format
  events: CalendarEvent<TData>[] | EventsByDate<TData>;
  onEventPress?: (event: CalendarEvent<TData>) => void;
  renderEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  renderListEvent?: (event: CalendarEvent<TData>) => React.ReactNode;
  locale?: FullCalendarProps<TData>['locale'];
  theme?: MD3Theme;
}
