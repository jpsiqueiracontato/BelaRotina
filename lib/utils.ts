/**
 * Get current date and time in Brasilia timezone (America/Sao_Paulo)
 */
export function getBrasiliaNow(): { dateStr: string; timeStr: string } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date());
  const map: Record<string, string> = {};
  parts.forEach((p) => {
    map[p.type] = p.value;
  });
  const hour = map.hour === '24' ? '00' : map.hour;
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${hour}:${map.minute}`;
  return { dateStr, timeStr };
}

/**
 * Format any time string (12h with AM/PM or 24h) to 24h format 'HH:mm'
 */
export function to24hTime(timeStr: string): string {
  if (!timeStr) return '00:00';
  const clean = timeStr.trim();
  const isPM = /pm/i.test(clean);
  const isAM = /am/i.test(clean);
  const digits = clean.replace(/[^0-9:]/g, '');
  const [hStr, mStr = '00'] = digits.split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return '00:00';

  if (isPM && h < 12) h += 12;
  if (isAM && h === 12) h = 0;

  const hh = String(h).padStart(2, '0');
  const mm = String(parseInt(mStr, 10) || 0).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Format 24h time 'HH:mm' to 12h format 'hh:mm AM/PM'
 */
export function formatTime12h(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12.toString().padStart(2, '0')}:${mStr} ${period}`;
}

/**
  * Calculate exact age in years, months, and days from a birth date string.
  * Accepts 'YYYY-MM-DD', 'DD/MM/YYYY', or standard ISO date strings.
  */
export function calculateExactAge(birthDateStr: string): string {
  if (!birthDateStr) return '0 dias';

  let birth: Date;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(birthDateStr)) {
    const [day, month, year] = birthDateStr.split('/').map(Number);
    birth = new Date(year, month - 1, day);
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(birthDateStr)) {
    const [year, month, day] = birthDateStr.split('-').map(Number);
    birth = new Date(year, month - 1, day);
  } else {
    birth = new Date(birthDateStr);
  }

  if (isNaN(birth.getTime())) {
    return birthDateStr; // Return as fallback if unparseable
  }

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const birthStart = new Date(birth.getFullYear(), birth.getMonth(), birth.getDate());

  if (birthStart > todayStart) {
    return 'Recém-nascido(a)';
  }

  let years = todayStart.getFullYear() - birthStart.getFullYear();
  let months = todayStart.getMonth() - birthStart.getMonth();
  let days = todayStart.getDate() - birthStart.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(todayStart.getFullYear(), todayStart.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const parts: string[] = [];
  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
  }
  if (months > 0) {
    parts.push(`${months} ${months === 1 ? 'mês' : 'meses'}`);
  }
  if (days > 0 || parts.length === 0) {
    parts.push(`${days} ${days === 1 ? 'dia' : 'dias'}`);
  }

  return parts.join(', ');
}

/**
  * Formats ISO YYYY-MM-DD string to Brazilian format DD/MM/YYYY
  */
export function formatDateToBR(dateStr: string): string {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  return dateStr;
}

/**
  * Formats Brazilian DD/MM/YYYY or Date object to YYYY-MM-DD input string
  */
export function formatDateToInput(dateInput: string): string {
  if (!dateInput) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) return dateInput;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateInput)) {
    const [day, month, year] = dateInput.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  const d = new Date(dateInput);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return dateInput;
}

/**
  * Calculate minutes between start date/time and end date/time
  */
export function calculateMinutesBetween(
  startDateStr: string,
  startTime: string,
  endDateStr: string,
  endTime: string
): number {
  try {
    const start = new Date(`${startDateStr}T${startTime}:00`);
    const end = new Date(`${endDateStr}T${endTime}:00`);
    const diffMs = end.getTime() - start.getTime();
    if (isNaN(diffMs) || diffMs < 0) return 0;
    return Math.round(diffMs / (1000 * 60));
  } catch (e) {
    return 0;
  }
}

/**
  * Format minutes into readable Portuguese duration like '1h 25m' or '45 min'
  */
export function formatDuration(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${mins} min`;
}

