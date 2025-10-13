/**
 * Date Utilities
 * Helper functions for date manipulation and formatting
 * 
 * IMPORTANT: All dates are stored in UTC in the database.
 * Conversion to local timezone happens only for display.
 */

import { format } from 'date-fns';
import { enUS, es } from 'date-fns/locale';

/**
 * Get date-fns locale based on current i18n language
 */
function getDateLocale() {
  try {
    const i18n = require('@/i18n').default;
    return i18n.language === 'es' ? es : enUS;
  } catch {
    return enUS;
  }
}

/**
 * Parse a date string (YYYY-MM-DD) to a Date object in local timezone
 * Used when user selects a date in the UI
 */
export function parseDateString(dateString: string): Date {
  // Split the date string and create date in local timezone
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Format a Date object to YYYY-MM-DD string in local timezone
 * Used for displaying dates to the user
 */
export function formatDateToString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Convert a local date string (YYYY-MM-DD) to UTC date string
 * Used when saving to database
 * 
 * IMPORTANT: For dates (not timestamps), we store the SAME date in UTC
 * Example: User selects Oct 8 → Store as 2025-10-08 in UTC
 * This way when we read it back, it shows Oct 8 regardless of timezone
 */
export function toUTC(localDateString: string): string {
  // For dates, we simply keep the same date value
  // The date represents "that day" not "that moment in time"
  return localDateString;
}

/**
 * Convert a UTC date string (YYYY-MM-DD) to local date string
 * Used when reading from database for display
 * 
 * IMPORTANT: For dates (not timestamps), we store the SAME date
 * So we just return it as-is without timezone conversion
 */
export function fromUTC(utcDateString: string): string {
  if (!utcDateString) return '';
  // For dates, just return the same value
  // The date represents "that day" not "that moment in time"
  return utcDateString;
}

/**
 * Get today's date as YYYY-MM-DD string
 * Used for database queries
 * 
 * NOTE: Returns local date since we store dates as-is (not timezone converted)
 */
export function getTodayStringUTC(): string {
  return getTodayString();
}

/**
 * Get today's date as local YYYY-MM-DD string
 * Used for UI display
 */
export function getTodayString(): string {
  return formatDateToString(new Date());
}

/**
 * Check if a UTC date string is today (in local timezone)
 */
export function isToday(utcDateString: string): boolean {
  const localDate = fromUTC(utcDateString);
  return localDate === getTodayString();
}

/**
 * Format a date string for display
 * Returns "Today", "Yesterday", "Tomorrow", or formatted date
 * Note: Uses i18n for localization, but falls back to English if i18n not available
 */
export function formatDateForDisplay(localDateString: string | null): string {
  if (!localDateString) {
    try {
      const i18n = require('@/i18n').default;
      return i18n.t('common:time.noDate');
    } catch {
      return 'No date';
    }
  }

  const today = getTodayString();
  if (localDateString === today) {
    // Try to use i18n, fallback to English
    try {
      const i18n = require('@/i18n').default;
      return i18n.t('common:time.today');
    } catch {
      return 'Today';
    }
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (localDateString === formatDateToString(yesterday)) {
    try {
      const i18n = require('@/i18n').default;
      return i18n.t('common:time.yesterday');
    } catch {
      return 'Yesterday';
    }
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (localDateString === formatDateToString(tomorrow)) {
    try {
      const i18n = require('@/i18n').default;
      return i18n.t('common:time.tomorrow');
    } catch {
      return 'Tomorrow';
    }
  }

  const date = parseDateString(localDateString);
  return format(date, 'MMM d, yyyy', { locale: getDateLocale() });
}

// ============================================================================
// TIMESTAMP UTILITIES (for created_at, updated_at, completed_at)
// ============================================================================

/**
 * Convert UTC timestamp (ISO 8601) to local Date object
 * Used for displaying timestamps from database
 * @param utcTimestamp - ISO 8601 string like "2025-10-07T23:45:00.000Z"
 * @returns Date object in local timezone
 */
export function timestampFromUTC(utcTimestamp: string | null): Date | null {
  if (!utcTimestamp) return null;
  return new Date(utcTimestamp);
}

/**
 * Format UTC timestamp to local date and time string
 * @param utcTimestamp - UTC timestamp from database (e.g., "2025-10-08 05:07:00" or "2025-10-08T05:07:00.000Z")
 * @param formatString - Format string (default: 'MMM d, yyyy h:mm a')
 * @returns Formatted string in local timezone
 * 
 * IMPORTANT: SQLite returns timestamps as "YYYY-MM-DD HH:MM:SS" (without Z)
 * We need to explicitly parse it as UTC and convert to local
 */
export function formatTimestamp(
  utcTimestamp: string | null,
  formatString: string = 'MMM d, yyyy h:mm a'
): string {
  if (!utcTimestamp) return 'N/A';
  
  // SQLite format: "2025-10-08 05:07:00" (space, no T, no Z)
  // We need to convert it to ISO format and append Z to mark as UTC
  let isoString = utcTimestamp;
  
  // If it has a space instead of T, replace it
  if (isoString.includes(' ') && !isoString.includes('T')) {
    isoString = isoString.replace(' ', 'T');
  }
  
  // If it doesn't end with Z, add it to mark as UTC
  if (!isoString.endsWith('Z') && !isoString.includes('+') && !isoString.includes('-', 10)) {
    isoString += 'Z';
  }
  
  // Now parse as UTC and JavaScript will convert to local timezone
  const date = new Date(isoString);
  
  if (isNaN(date.getTime())) return 'N/A';
  
  return format(date, formatString, { locale: getDateLocale() });
}

/**
 * Format UTC timestamp to relative time (e.g., "2 hours ago", "just now")
 * @param utcTimestamp - ISO 8601 string from database
 * @returns Relative time string
 */
export function formatRelativeTime(utcTimestamp: string | null): string {
  if (!utcTimestamp) return 'N/A';
  
  const date = timestampFromUTC(utcTimestamp);
  if (!date) return 'N/A';
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  try {
    const i18n = require('@/i18n').default;
    
    if (diffSeconds < 60) return i18n.t('common:time.justNow');
    if (diffMinutes < 60) return i18n.t('common:time.minutesAgo', { count: diffMinutes });
    if (diffHours < 24) return i18n.t('common:time.hoursAgo', { count: diffHours });
    if (diffDays < 7) return i18n.t('common:time.daysAgo', { count: diffDays });
  } catch {
    // Fallback to English
    if (diffSeconds < 60) return 'just now';
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }
  
  // For older dates, show formatted date
  return format(date, 'MMM d, yyyy', { locale: getDateLocale() });
}

/**
 * Get current timestamp in UTC for database storage
 * @returns ISO 8601 string in UTC
 */
export function getCurrentTimestampUTC(): string {
  return new Date().toISOString();
}

/**
 * Format time string (HH:MM) to 12-hour format with AM/PM
 * @param time - Time string in HH:MM format (24-hour)
 * @returns Formatted time string (e.g., "2:30 PM")
 */
export function formatTime(time: string | null): string {
  if (!time) return '';
  
  try {
    // Parse HH:MM format
    const [hours, minutes] = time.split(':').map(Number);
    
    // Validate
    if (isNaN(hours) || isNaN(minutes)) return time;
    
    // Get AM/PM from i18n
    let period: string;
    try {
      const i18n = require('@/i18n').default;
      period = hours >= 12 ? i18n.t('common:time.pm') : i18n.t('common:time.am');
    } catch {
      period = hours >= 12 ? 'PM' : 'AM';
    }
    
    // Convert to 12-hour format
    const displayHours = hours % 12 || 12;
    
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  } catch (error) {
    return time;
  }
}

// ============================================================================
// UNIVERSAL DATE/TIMESTAMP FORMATTER
// ============================================================================

/**
 * Universal formatter for any date or timestamp from database
 * Automatically detects if it's a date (YYYY-MM-DD) or timestamp (ISO 8601)
 * and converts from UTC to local timezone
 * 
 * USE THIS EVERYWHERE in the UI to display dates/timestamps
 * 
 * @param value - Date string (YYYY-MM-DD) or timestamp (ISO 8601) from DB
 * @param formatString - Optional format string
 * @returns Formatted string in local timezone
 */
export function formatFromUTC(
  value: string | null,
  formatString?: string
): string {
  if (!value) return 'N/A';
  
  // Check if it's a timestamp (contains 'T' or time component)
  if (value.includes('T') || value.includes(':')) {
    // It's a timestamp
    return formatTimestamp(value, formatString);
  } else {
    // It's a date (YYYY-MM-DD)
    const localDate = fromUTC(value);
    if (formatString) {
      const date = parseDateString(localDate);
      return format(date, formatString, { locale: getDateLocale() });
    }
    return formatDateForDisplay(localDate);
  }
}
