import { deadlinePassed, localeFor } from './event.js';

export function validateRsvp(form,{ maxGuests,deadline,now }) {
  const name=form.name.trim();
  const attendance=form.attendance;
  const note=form.note.trim();
  const guests=attendance==='yes'?Number(form.guests):0;
  const errors={};
  if(deadlinePassed(deadline,now)) errors.deadline='closed';
  if(!name||name.length>80) errors.name='badName';
  if(!['yes','no'].includes(attendance)) errors.attendance='badAttendance';
  if(attendance==='yes'&&(!Number.isInteger(guests)||guests<1||guests>maxGuests)) errors.guests='badGuests';
  if(note.length>500) errors.note='badNote';
  return { name,attendance,note,guests,errors };
}
export function messageFor(response,event,lang,t) {
  return [t.response+' — '+event.name[lang],'',t.name+': '+response.name,t.attendance+' '+t[response.attendance],
    response.attendance==='yes' ? t.guests+': '+new Intl.NumberFormat(localeFor(lang)).format(response.guests) : null,
    response.note ? t.note+': '+response.note : null].filter(line=>line!==null).join('\n');
}
export const validWhatsApp=number=>typeof number==='string'&&/^[1-9]\d{6,14}$/.test(number);
export function whatsappUrl(settings,message) {
  if(settings.demo||!validWhatsApp(settings.whatsapp)) return null;
  const url=new URL('https://wa.me/'+settings.whatsapp);
  if(message)url.searchParams.set('text',message);
  return url.href;
}
