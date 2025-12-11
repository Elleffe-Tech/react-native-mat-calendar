/**
 * Get the first day of the month
 */
export function getFirstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the last day of the month
 */
export function getLastDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/**
 * Get all days in a month as a grid (including days from previous/next month)
 */
export function getMonthGrid(date: Date, firstDayOfWeek: number = 1): Date[] {
  const firstDay = getFirstDayOfMonth(date);
  const days: Date[] = [];

  // Start from the first day of the week that contains the first day of the month
  const startDate = new Date(firstDay);
  const dayOfWeek = startDate.getDay();
  const offset = (dayOfWeek - firstDayOfWeek + 7) % 7;
  startDate.setDate(startDate.getDate() - offset);

  // Generate 42 days (6 weeks)
  for (let i = 0; i < 42; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    days.push(currentDate);
  }

  return days;
}

/**
 * Get all days in a week
 */
export function getWeekDays(date: Date, firstDayOfWeek: number = 1): Date[] {
  const days: Date[] = [];
  const dayOfWeek = date.getDay();
  const offset = (dayOfWeek - firstDayOfWeek + 7) % 7;
  const startDate = new Date(date);
  startDate.setDate(date.getDate() - offset);

  for (let i = 0; i < 7; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    days.push(currentDate);
  }

  return days;
}

/**
 * Check if two dates are the same day
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

/**
 * Check if a date is today
 */
export function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

/**
 * Check if a date is in the current month
 */
export function isCurrentMonth(date: Date, currentMonth: Date): boolean {
  return (
    date.getFullYear() === currentMonth.getFullYear() &&
    date.getMonth() === currentMonth.getMonth()
  );
}

/**
 * Format date to YYYYMMDD (for EventsByDate keys)
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Parse date key (YYYYMMDD) to Date
 */
export function parseDateKey(dateKey: string): Date {
  const year = parseInt(dateKey.substring(0, 4), 10);
  const month = parseInt(dateKey.substring(4, 6), 10);
  const day = parseInt(dateKey.substring(6, 8), 10);
  return new Date(year, month - 1, day);
}

/**
 * Format date to YYYYMMDD (compact format for props)
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Parse date string (YYYYMMDD) to Date
 */
export function parseDateString(dateString: string): Date {
  const year = parseInt(dateString.substring(0, 4), 10);
  const month = parseInt(dateString.substring(4, 6), 10);
  const day = parseInt(dateString.substring(6, 8), 10);
  return new Date(year, month - 1, day);
}

/**
 * Convert YYYYMMDD to YYYYMMDD (identity function - kept for backward compatibility)
 * @deprecated Use the date string directly, no conversion needed
 */
export function dateStringToDateKey(dateString: string): string {
  return dateString;
}

/**
 * Convert YYYYMMDD to YYYYMMDD (identity function - kept for backward compatibility)
 * @deprecated Use the date string directly, no conversion needed
 */
export function dateKeyToDateString(dateKey: string): string {
  // Handle legacy YYYY-MM-DD format if present
  if (dateKey.includes('-')) {
    return dateKey.replace(/-/g, '');
  }
  return dateKey;
}

/**
 * Add days to a date string (YYYYMMDD)
 */
export function addDaysToString(dateString: string, days: number): string {
  const date = parseDateString(dateString);
  const newDate = addDays(date, days);
  return formatDateString(newDate);
}

/**
 * Add months to a date string (YYYYMMDD)
 */
export function addMonthsToString(dateString: string, months: number): string {
  const date = parseDateString(dateString);
  const newDate = addMonths(date, months);
  return formatDateString(newDate);
}

/**
 * Add weeks to a date string (YYYYMMDD)
 */
export function addWeeksToString(dateString: string, weeks: number): string {
  return addDaysToString(dateString, weeks * 7);
}

/**
 * Check if two date strings are the same day
 */
export function isSameDayString(
  dateString1: string,
  dateString2: string
): boolean {
  return dateString1 === dateString2;
}

/**
 * Check if a date string is today
 */
export function isTodayString(dateString: string): boolean {
  const today = formatDateString(new Date());
  return dateString === today;
}

/**
 * Check if a date string is in the current month
 */
export function isCurrentMonthString(
  dateString: string,
  currentMonthString: string
): boolean {
  return dateString.substring(0, 6) === currentMonthString.substring(0, 6);
}

/**
 * Get month grid for a date string (YYYYMMDD)
 */
export function getMonthGridString(
  dateString: string,
  firstDayOfWeek: number = 1
): string[] {
  const date = parseDateString(dateString);
  const dates = getMonthGrid(date, firstDayOfWeek);
  return dates.map(formatDateString);
}

/**
 * Get week days for a date string (YYYYMMDD)
 */
export function getWeekDaysString(
  dateString: string,
  firstDayOfWeek: number = 1
): string[] {
  const date = parseDateString(dateString);
  const dates = getWeekDays(date, firstDayOfWeek);
  return dates.map(formatDateString);
}

/**
 * Get first day of month for a date string (YYYYMMDD)
 */
export function getFirstDayOfMonthString(dateString: string): string {
  const date = parseDateString(dateString);
  return formatDateString(getFirstDayOfMonth(date));
}

/**
 * Get last day of month for a date string (YYYYMMDD)
 */
export function getLastDayOfMonthString(dateString: string): string {
  const date = parseDateString(dateString);
  return formatDateString(getLastDayOfMonth(date));
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Add weeks to a date
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

/**
 * Get start of day
 */
export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Get end of day
 */
export function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Format date for display
 * Supports format strings: 'MMMM' (full month), 'EEE' (short day), 'EEEE' (full day)
 */
export function formatDate(date: Date, format: string, locale?: any): string {
  switch (format) {
    case 'MMMM':
      // Full month name
      if (locale?.monthNames) {
        return locale.monthNames[date.getMonth()];
      }
      return date.toLocaleDateString('en-US', { month: 'long' });
    case 'EEE':
      // Short day name
      if (locale?.dayNamesShort) {
        return locale.dayNamesShort[date.getDay()];
      }
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    case 'EEEE':
      // Full day name
      if (locale?.dayNames) {
        return locale.dayNames[date.getDay()];
      }
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    default:
      // Fallback to default formatting
      return date.toLocaleDateString();
  }
}

/**
 * Get month name
 */
export function getMonthName(date: Date, locale?: any): string {
  if (locale?.monthNames) {
    return locale.monthNames[date.getMonth()];
  }
  return formatDate(date, 'MMMM');
}

/**
 * Get day name
 */
export function getDayName(
  date: Date,
  locale?: any,
  short: boolean = false
): string {
  if (locale) {
    if (short && locale.dayNamesShort) {
      return locale.dayNamesShort[date.getDay()];
    }
    if (locale.dayNames) {
      return locale.dayNames[date.getDay()];
    }
  }
  return formatDate(date, short ? 'EEE' : 'EEEE');
}

/**
 * Get hours and minutes from time string (HH:mm or HH:mm:ss)
 */
export function parseTime(timeString: string): {
  hour: number;
  minutes: number;
} {
  const [hour, minutes] = timeString.split(':').map(Number);
  return { hour: hour || 0, minutes: minutes || 0 };
}

/**
 * Parse ISO datetime string to Date (for backward compatibility)
 */
export function parseDateTime(dateTimeString: string): Date {
  // Handle format: YYYYMMDD HH:mm:ss or YYYY-MM-DD HH:mm:ss
  if (dateTimeString.includes(' ')) {
    const parts = dateTimeString.split(' ');
    const datePart = parts[0];
    const timePart = parts[1];

    if (!datePart || !timePart) {
      return new Date(dateTimeString);
    }

    let year: number, month: number, day: number;

    // Check if datePart is YYYYMMDD or YYYY-MM-DD
    if (datePart.includes('-')) {
      const dateParts = datePart.split('-').map(Number);
      year = dateParts[0] || 0;
      month = dateParts[1] || 0;
      day = dateParts[2] || 0;
    } else {
      year = parseInt(datePart.substring(0, 4), 10) || 0;
      month = parseInt(datePart.substring(4, 6), 10) || 0;
      day = parseInt(datePart.substring(6, 8), 10) || 0;
    }

    const timeParts = timePart.split(':').map(Number);
    const hour = timeParts[0] || 0;
    const minutes = timeParts[1] || 0;
    const seconds = timeParts[2] || 0;

    return new Date(year, month - 1, day, hour, minutes, seconds);
  }
  // Handle ISO format
  return new Date(dateTimeString);
}

/**
 * Combine date (YYYYMMDD) and time (HH:mm:ss or HH:mm) into a Date object
 */
export function combineDateAndTime(
  dateString: string,
  timeString: string
): Date {
  const date = parseDateString(dateString);
  const { hour, minutes } = parseTime(timeString);
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hour,
    minutes,
    0
  );
}

/**
 * Get date string (YYYYMMDD) from a Date object
 */
export function getDateStringFromDate(date: Date): string {
  return formatDateString(date);
}

/**
 * Get time string (HH:mm:ss) from a Date object
 */
export function getTimeStringFromDate(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hour}:${minutes}:${seconds}`;
}

/**
 * Get time string (HH:mm) from a Date object (without seconds)
 */
export function getTimeStringShortFromDate(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minutes}`;
}
