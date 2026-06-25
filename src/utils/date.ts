export function getDaysRemaining(expiryDateStr: string): number {
  const expiry = new Date(expiryDateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expiry.setHours(0, 0, 0, 0);
  
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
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
