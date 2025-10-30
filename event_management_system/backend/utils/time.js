
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);


function parseToUtc(dateString, timeString, tz) { 
  
  const iso = `${dateString}T${timeString}`;
  return dayjs.tz(iso, tz).utc().toDate();
}


function utcToTzString(utcDate, tz, format = 'YYYY-MM-DD HH:mm') {
  return dayjs(utcDate).utc().tz(tz).format(format);
}


function validateStartEnd(startDateStr, startTimeStr, endDateStr, endTimeStr, eventTz) {
  const start = dayjs.tz(`${startDateStr}T${startTimeStr}`, eventTz);
  const end = dayjs.tz(`${endDateStr}T${endTimeStr}`, eventTz);
  if (!start.isValid() || !end.isValid()) return { ok: false, reason: 'invalid datetime' };
  if (end.isBefore(start) || end.isSame(start)) return { ok: false, reason: 'end must be after start' };
  return { ok: true, startUtc: start.utc().toDate(), endUtc: end.utc().toDate() };
}

module.exports = { parseToUtc, utcToTzString, validateStartEnd };
