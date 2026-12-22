// Fechas y horas de los eventos: siempre en la hora de Baja California,
// sin importar la zona del servidor (UTC) ni la del navegador.
const FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Tijuana", hourCycle: "h23",
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});

/** "AAAA-MM-DDTHH:mm" en Baja California; se puede comparar como texto. */
export function localDateTime(now: Date = new Date()): string {
  const p = Object.fromEntries(FORMAT.formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function localDay(now: Date = new Date()): string {
  return localDateTime(now).slice(0, 10);
}

/** day es "AAAA-MM-DD" y hour "HH:mm". */
export function hasStarted(day: string, hour: string, now: Date = new Date()): boolean {
  const time = /^\d{2}:\d{2}$/.test(hour) ? hour : "23:59";
  return `${day}T${time}` < localDateTime(now);
}
