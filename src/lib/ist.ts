const IST = "Asia/Kolkata";

export function istTodayIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function istDisplayDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
}

export function istStamp(now = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(now);
}

export function toIstDateIso(d: Date): string {
  return istTodayIso(d);
}

const EVEN_HOUR_MS = 2 * 60 * 60 * 1000;

function istClock(now: Date): { hour: number; minute: number; second: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: IST,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
  return {
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
  };
}

function hour12Label(hour24: number): string {
  const h12 = hour24 % 12 || 12;
  const suffix = hour24 < 12 ? "am" : "pm";
  return `${h12}:00${suffix}`;
}

/** Floor the current IST hour to the even hour (4:00pm, 6:00pm, …). */
export function evenHour24(now = new Date()): number {
  const hour = istClock(now).hour;
  return hour - (hour % 2);
}

export function formatLastUpdated(now = new Date()): string {
  return `last updated at ${hour12Label(evenHour24(now))}`;
}

/** Turn a stamp like "4:03 pm IST" into "last updated at 4:00pm". */
export function formatLastUpdatedFromStamp(
  stamp?: string,
  now = new Date(),
): string {
  if (!stamp) return formatLastUpdated(now);
  const match = stamp.trim().match(/(\d{1,2}):(\d{2})\s*([ap]m)/i);
  if (!match) return formatLastUpdated(now);
  let hour = Number(match[1]) % 12;
  if (/pm/i.test(match[3])) hour += 12;
  if (/am/i.test(match[3]) && Number(match[1]) === 12) hour = 0;
  hour -= hour % 2;
  return `last updated at ${hour12Label(hour)}`;
}

/** Milliseconds until the next even IST hour (4:00pm, 6:00pm, …). */
export function msUntilNextEvenHour(now = new Date()): number {
  const clock = istClock(now);
  const even = clock.hour - (clock.hour % 2);
  const elapsed =
    (clock.hour - even) * 3_600_000 +
    clock.minute * 60_000 +
    clock.second * 1000 +
    (now.getMilliseconds() % 1000);
  const remain = EVEN_HOUR_MS - elapsed;
  return remain > 0 ? remain : EVEN_HOUR_MS;
}
