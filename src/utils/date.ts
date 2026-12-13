import { calendarDaysRemaining } from './reminderPolicy.ts';

export function getDaysRemaining(expiryDateStr: string): number {
  return calendarDaysRemaining(expiryDateStr);
}

export function getStatusColor(daysRemaining: number, status: string): 'green' | 'orange' | 'red' | 'gray' {
  if (status === 'consumed' || status === 'archived') {
    return 'gray';
  }
  if (daysRemaining > 15) {
    return 'green';
  }
  if (daysRemaining >= 1) {
    return 'orange';
  }
  return 'red';
}

export function addDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

export function addMonths(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

export function addYears(years: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  return date.toISOString().split('T')[0];
}
