// Calendar-day arithmetic avoids daylight-saving offsets and UTC/local date rollovers.
export const REMINDER_DAYS = Object.freeze([30, 14, 7, 1]);
const DAY = 86400000;

export function localDate(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
}
export function ordinal(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const ms = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== value) return NaN;
  return ms / DAY;
}
export const daysUntil = (date, today = localDate()) => ordinal(date) - ordinal(today);
export function shiftDate(date, offset) {
  const n = ordinal(date);
  return Number.isFinite(n) ? new Date((n + offset) * DAY).toISOString().slice(0,10) : null;
}
export function reminderProgrammes(programmes, saved, settings, today = localDate()) {
  return programmes.filter(p =>
    p.dateStatus !== 'No longer offered' &&
    !['Submitted','Offer received','Not proceeding'].includes(saved[p.id]?.stage) &&
    (settings.scope === 'all' || !!saved[p.id]) &&
    (p.dateStatus === 'Confirmed 2027' ||
      settings.tentative && ['Recurring schedule','User-entered'].includes(p.dateStatus)) &&
    daysUntil(p.deadline, today) >= 0
  ).sort((a,b) => a.deadline.localeCompare(b.deadline) || a.uni.localeCompare(b.uni));
}
export function reminderSchedule(programmes, today = localDate()) {
  return programmes.flatMap(p => REMINDER_DAYS.map(lead => {
    const date = shiftDate(p.deadline, -lead);
    return {p, lead, date, until:daysUntil(date,today)};
  })).filter(e => Number.isFinite(e.until)).sort((a,b) => a.date.localeCompare(b.date) || a.p.uni.localeCompare(b.p.uni));
}
const clean = value => String(value ?? '').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const uri = value => {
  try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; }
};
// RFC 5545 line folding: count UTF-8 octets, including continuation space.
function fold(line) {
  const encoder = new TextEncoder();
  let part = '', size = 0, result = [];
  for (const char of line) {
    const len = encoder.encode(char).length;
    if (size + len > 75) { result.push(part); part = ' '; size = 1; }
    part += char; size += len;
  }
  return [...result,part].join('\r\n');
}
export function makeCalendar(programmes,{includeOpenings=false,now=new Date()}={}) {
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//StudyPath Germany//Planner//EN','CALSCALE:GREGORIAN'];
  const stamp = now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  for (const p of programmes) {
    if (p.dateStatus === 'No longer offered') continue;
    const tentative = p.dateStatus !== 'Confirmed 2027';
    const url = uri(p.datesUrl || p.url);
    for (const kind of includeOpenings ? ['opening','deadline'] : ['deadline']) {
      if (!Number.isFinite(ordinal(p[kind]))) continue;
      const summary = p.uni + ' — ' + (kind === 'opening' ? 'Application opens' : 'Application deadline');
      lines.push('BEGIN:VEVENT','UID:'+clean(p.id)+'-'+kind+'-2027@studypath',
        'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+p[kind].replace(/-/g,''),
        'STATUS:'+(tentative?'TENTATIVE':'CONFIRMED'),
        'SUMMARY:'+clean((tentative?'Tentative: ':'')+summary),
        'DESCRIPTION:'+clean(p.title+'. '+p.dateStatus+'. Verify the date at the official source. '+url));
      if (url) lines.push('URL:'+url);
      if (kind === 'deadline') {
        for (const lead of REMINDER_DAYS) {
          lines.push('BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P'+lead+'D',
            'DESCRIPTION:'+clean(lead+' day'+(lead===1?'':'s')+' until '+summary+' · '+p.title+(tentative?' (tentative — verify)':'')),
            'END:VALARM');
        }
      }
      lines.push('END:VEVENT');
    }
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n')+'\r\n';
}
