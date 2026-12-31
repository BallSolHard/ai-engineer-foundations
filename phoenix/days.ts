// Small helpers for dates. A day is written like "2027-01-18".

export function today(): string {
  return process.env.PHOENIX_TODAY || toDay(new Date());
}

export function daysAgo(count: number): string {
  const date = new Date(`${today()}T12:00:00`);
  date.setDate(date.getDate() - count);
  return toDay(date);
}

function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
