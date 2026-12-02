export function formatCurrency(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatHourRange(startHour: number, endHour: number): string {
  const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
  return `${pad(startHour)} - ${pad(endHour)}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().split('T')[0];
}

export function getUpcomingDates(days = 7): { iso: string; label: string; dayNum: string }[] {
  const result: { iso: string; label: string; dayNum: string }[] = [];
  const weekdayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const base = new Date();

  for (let i = 0; i < days; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60_000);
    const iso = local.toISOString().split('T')[0];
    result.push({
      iso,
      label: i === 0 ? 'Hoy' : i === 1 ? 'Mañ' : weekdayNames[d.getDay()],
      dayNum: String(d.getDate()),
    });
  }
  return result;
}
