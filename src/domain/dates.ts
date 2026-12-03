export function today(clock = new Date()): string {
  return [
    clock.getFullYear(),
    String(clock.getMonth() + 1).padStart(2, '0'),
    String(clock.getDate()).padStart(2, '0')
  ].join('-');
}
export function dateValue(iso: string) {
  return new Date(iso + 'T12:00:00Z');
}
export function validDate(iso: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
    !Number.isNaN(+dateValue(iso)) &&
    dateValue(iso).toISOString().slice(0, 10) === iso
  );
}
export function offset(iso: string, days: number) {
  const date = dateValue(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
export function monday(iso: string) {
  return offset(iso, -((dateValue(iso).getUTCDay() + 6) % 7));
}
export function dateLabel(iso: string, options: Intl.DateTimeFormatOptions) {
  return dateValue(iso).toLocaleDateString('de-DE', { ...options, timeZone: 'UTC' });
}
