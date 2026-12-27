// Convert venue wall time to an instant using the timezone's actual UTC offset.
export function eventInstant(value, zone) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const wall = Date.parse(value + 'Z');
  if (!Number.isFinite(wall) || new Date(wall).toISOString().slice(0,16) !== value) return NaN;
  try {
    const format = new Intl.DateTimeFormat('en-CA', { timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' });
    function localTime(time) {
      const {year,month,day,hour,minute} = Object.fromEntries(format.formatToParts(time).map(part=>[part.type,part.value]));
      return year+'-'+month+'-'+day+'T'+hour+':'+minute;
    }
    const candidates = [-86400000,0,86400000].map(offset=>{
      const probe=wall+offset;
      return wall-(Date.parse(localTime(probe)+'Z')-probe);
    }).filter(time=>localTime(time)===value);
    return candidates.length ? Math.min(...candidates) : NaN;
  } catch { return NaN; }
}

export function remaining(target, now) {
  const seconds=Math.max(0,Math.ceil((target-now)/1000));
  return {days:Math.floor(seconds/86400),hours:Math.floor(seconds%86400/3600),minutes:Math.floor(seconds%3600/60),seconds:seconds%60};
}
export const deadlinePassed=(deadline,now)=>Number.isFinite(deadline)&&now>=deadline;
export const localeFor=lang=>lang==='ar'?'ar-LB':'en-GB';
export function dateLabel(instant,zone,lang) {
  return new Intl.DateTimeFormat(localeFor(lang),{dateStyle:'full',timeZone:zone}).format(instant);
}
export function timeLabel(time,lang) {
  return new Intl.DateTimeFormat(localeFor(lang),{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'UTC'}).format(new Date('2000-01-01T'+time+'Z'));
}
export function mapsLink(value) {
  try {
    const url=new URL(value);
    return url.protocol==='https:'&&!url.username&&!url.password&&
      ((['google.com','www.google.com'].includes(url.hostname)&&/^\/maps(?:\/|$)/.test(url.pathname))||
      ['maps.google.com','maps.app.goo.gl'].includes(url.hostname));
  } catch { return false; }
}
export const visibleSchedule=items=>items.filter(item=>item.visible).sort((a,b)=>a.order-b.order);
