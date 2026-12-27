import { eventInstant,mapsLink } from './event.js';
import { validWhatsApp } from './rsvp.js';

export function validate(data,exists) {
  const issues=[];
  const need=(condition,field)=>{if(!condition)issues.push(field);};
  const bilingual=(value,field)=>need(['en','ar'].every(lang=>typeof value?.[lang]==='string'&&value[lang].trim()),field+' requires English and Arabic text');
  const id=value=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  const local=(path,field)=>need(typeof path==='string'&&/^\/images\/(?:[\w-]+\/)*[\w-]+\.(webp|png|jpe?g|avif|svg)$/i.test(path)&&exists(path),field+' requires an existing local image');
  function image(value,field){local(value?.src,field+'.src');bilingual(value?.alt,field+'.alt');}
  function list(items,field,callback){
    if(!Array.isArray(items)){issues.push(field+' must be an array');return;}
    const ids=new Set();
    for(const [index,item] of items.entries()){
      const key=field+'['+index+']';
      if(!item||typeof item!=='object'){issues.push(key+' needs an object');continue;}
      need(id(item.id)&&!ids.has(item.id),key+' needs a unique ID');
      ids.add(item.id);callback(item,key);
    }
  }
  const {event,venue,settings,theme,guestInfo}=data;
  need(id(event?.id),'event.id needs a stable unique ID');
  for(const field of ['initials','name','hosts','type','heading','message','cta','pastMessage','celebrationTitle','celebrationIntro','rsvpIntro','closing'])
    bilingual(event?.[field],'event.'+field);
  need(typeof event?.timezone==='string'&&event.timezone&&Number.isFinite(eventInstant(event.localDateTime,event.timezone)),'event needs a valid local date/time and IANA timezone');
  image(event?.heroFallback,'event.heroFallback');
  for(const field of ['personalPhoto','celebrationPhoto'])if(event?.[field])image(event[field],'event.'+field);
  if(event?.logo)local(event.logo,'event.logo');
  for(const field of ['heading','name','location','description'])bilingual(venue?.[field],'venue.'+field);
  for(const field of ['parking','accessibility'])if(venue?.[field])bilingual(venue[field],'venue.'+field);
  if(venue?.image)image(venue.image,'venue.image');
  need(venue?.mapsUrl===''||mapsLink(venue?.mapsUrl),'venue.mapsUrl needs a valid Google Maps HTTPS link or empty string');
  for(const field of ['dressCode','requirements','notes'])if(guestInfo?.[field])bilingual(guestInfo[field],'guestInfo.'+field);
  list(data.schedule,'schedule',(item,field)=>{
    bilingual(item.title,field+'.title');
    if(item.description)bilingual(item.description,field+'.description');
    need(item.time===null||(typeof item.time==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(item.time)),field+'.time must be HH:MM or null');
    need(item.icon===undefined||['rings','dinner','music'].includes(item.icon),field+'.icon is unsupported');
    need(Number.isInteger(item.order)&&typeof item.visible==='boolean',field+' needs integer order and boolean visibility');
  });
  list(data.gallery,'gallery',(item,field)=>{image(item,field);if(item.caption)bilingual(item.caption,field+'.caption');});
  need(settings?.schemaVersion===1&&['en','ar'].includes(settings?.defaultLanguage),'settings requires schema version 1 and an English or Arabic default');
  need(typeof settings?.demo==='boolean','settings.demo must be boolean');
  need(settings?.whatsapp===''||validWhatsApp(settings?.whatsapp),'settings.whatsapp must use international digits');
  if(settings?.demo===false&&settings?.sections?.rsvp)need(validWhatsApp(settings.whatsapp),'Live RSVP needs a verified WhatsApp destination');
  need(Number.isInteger(settings?.maxGuests)&&settings.maxGuests>=1&&settings.maxGuests<=50,'settings.maxGuests must be 1–50');
  if(settings?.rsvpDeadline!==''){
    const cutoff=eventInstant(settings?.rsvpDeadline,event?.timezone);
    need(Number.isFinite(cutoff)&&cutoff<=eventInstant(event?.localDateTime,event?.timezone),'RSVP deadline must be valid and at or before the event');
  }
  for(const field of ['countdown','celebration','venue','guestInfo','gallery','rsvp'])need(typeof settings?.sections?.[field]==='boolean','settings.sections.'+field+' must be boolean');
  for(const field of ['primary','secondary','accent','coral','background','surface','text','border'])
    need(/^#[0-9a-f]{6}$/i.test(theme?.[field]),'theme.'+field+' needs a six-digit hex color');
  for(const field of ['headingFont','bodyFont','arabicFont','contentWidth','gutter'])
    need(typeof theme?.[field]==='string'&&theme[field].trim(),'theme.'+field+' needs a CSS value');
  if(theme?.botanical)local(theme.botanical,'theme.botanical');
  for(const key of new Set([...Object.keys(data.en??{}),...Object.keys(data.ar??{})]))bilingual({en:data.en?.[key],ar:data.ar?.[key]},'locales.'+key);
  return issues;
}
