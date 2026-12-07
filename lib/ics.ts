export interface CalendarBookingInput {
  restaurantName: string;
  address: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  guests: number;
  guestName: string;
  notes?: string;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDate(dateStr: string, timeStr: string, addHours = 0): string {
  const [y, m, d] = dateStr.split('-').map((v) => Number.parseInt(v, 10));
  const [hh, mm] = timeStr.split(':').map((v) => Number.parseInt(v, 10));
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1, (hh || 19) + addHours, mm || 0, 0);
  return `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}${pad(dt.getMinutes())}00`;
}

function escapeIcsText(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

export function downloadReservationIcs(booking: CalendarBookingInput): void {
  const dtStart = formatIcsDate(booking.date, booking.time, 0);
  const dtEnd = formatIcsDate(booking.date, booking.time, 2);
  const uid = `reservation-${dtStart}-${booking.guests}@restaurant.local`;
  const summary = `Table for ${booking.guests} at ${booking.restaurantName}`;
  const description = `Reserved for ${booking.guestName} (${booking.guests} guests).${
    booking.notes ? ` Notes: ${booking.notes}` : ''
  }`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Restaurant Website//Reservation//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(booking.address)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${booking.restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-table.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
