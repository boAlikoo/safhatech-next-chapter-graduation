import { Fragment,useEffect,useRef,useState } from 'react';
import { ArrowRight,CalendarDays,ChevronLeft,ChevronRight,Clock,GraduationCap,Heart,MapPin,Menu,Music,Navigation,Shirt,Utensils,X } from 'lucide-react';
import { content } from './content.js';
import { Dialog } from './components/Dialogs.jsx';
import Rsvp from './components/Rsvp.jsx';
import { dateLabel,eventInstant,localeFor,mapsLink,remaining,timeLabel,visibleSchedule } from './utils/event.js';
import { whatsappUrl } from './utils/rsvp.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const {event,settings,theme,venue,guestInfo,gallery}=content;
const start=eventInstant(event.localDateTime,event.timezone);
const deadline=settings.rsvpDeadline?eventInstant(settings.rsvpDeadline,event.timezone):NaN;
const schedule=visibleSchedule(content.schedule);
const key='safhatech:event:'+event.id+':language';
const themeStyle=Object.fromEntries(Object.entries(theme).filter(([name])=>name!=='botanical').map(([name,value])=>['--'+name,value]));
const scheduleIcons={rings:Heart,dinner:Utensils,music:Music};
// Starburst outline for the decorative graduation seal (alternating outer and inner points).
const sealPoints=Array.from({length:48},(_,i)=>{const radius=i%2?44:50,angle=i*Math.PI/24;return (50+radius*Math.sin(angle)).toFixed(2)+','+(50-radius*Math.cos(angle)).toFixed(2);}).join(' ');

function initialLanguage(){
  try {const value=localStorage.getItem(key);if(['en','ar'].includes(value))return value;} catch { /* Keep browser storage optional. */ }
  return settings.defaultLanguage;
}

// Reveals sections once as they scroll into view. Skipped entirely for reduced motion,
// so content is always visible without the effect.
function useReveal(){
  useEffect(()=>{
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const root=document.documentElement;
    root.classList.add('motion');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}
    }),{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element));
    return ()=>{observer.disconnect();root.classList.remove('motion');};
  },[]);
}

function Photo({ image,lang,priority=false }) {
  return image&&<img src={image.src} alt={image.alt[lang]} decoding="async" loading={priority?'eager':'lazy'}
    fetchPriority={priority?'high':undefined} className="photo" />;
}

function Botanical({ className='' }) {
  return theme.botanical&&<img className={'botanical '+className} src={theme.botanical} alt="" aria-hidden="true" />;
}

// Sets the last word in the accent style. A real space is kept between words for screen readers.
function Words({ text }) {
  const words=text.trim().split(/\s+/);
  return words.map((word,i)=><Fragment key={i}>{i>0&&' '}{i===words.length-1&&words.length>1?<em>{word}</em>:word}</Fragment>);
}

function Gallery({ lang,t }) {
  const [index,setIndex]=useState(null);
  const change=amount=>setIndex(current=>(current+amount+gallery.length)%gallery.length);
  const current=gallery[index];
  return <section id="gallery" className="gallery"><div className="shell">
    <h2 className="section-title" data-reveal>{t.gallery}</h2>
    <div className="gallery-grid">{gallery.map((image,i)=><button type="button" key={image.id} className="gallery-item" data-reveal
      aria-label={image.alt[lang]} onClick={()=>setIndex(i)}><Photo {...{image,lang}} />
      {image.caption&&<span className="gallery-caption" aria-hidden="true">{image.caption[lang]}</span>}</button>)}</div>
    {current&&<Dialog title={t.gallery} t={t} close={()=>setIndex(null)} onKeyDown={event=>{
      if(gallery.length>1&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();change((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1));}
    }}><Photo image={current} lang={lang} />
      <div className="gallery-controls">
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.previous} onClick={()=>change(-1)}><ChevronLeft className="direction" /></button>}
        <p aria-live="polite">{current.caption?.[lang]??current.alt[lang]}</p>
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.next} onClick={()=>change(1)}><ChevronRight className="direction" /></button>}
      </div></Dialog>}
  </div></section>;
}

export default function App(){
  const [lang,setLang]=useState(initialLanguage);
  const [menu,setMenu]=useState(false);
  const [now,setNow]=useState(Date.now);
  const toggle=useRef(null);
  const t=lang==='ar'?ar:en;
  const {sections}=settings;
  const showGallery=sections.gallery&&gallery.length>0;
  const nav=[sections.celebration&&'celebration',sections.venue&&'venue',showGallery&&'gallery',sections.rsvp&&'rsvp'].filter(Boolean);
  const locale=localeFor(lang);
  const date=dateLabel(start,event.timezone,lang);
  const startTime=timeLabel(event.localDateTime.slice(11),lang);
  const part=options=>new Intl.DateTimeFormat(locale,{...options,timeZone:event.timezone}).format(start);
  const numbers=new Intl.NumberFormat(locale,{minimumIntegerDigits:2,useGrouping:false});
  const eventImage=event.personalPhoto??event.heroFallback;
  const place=sections.venue?venue.name[lang]+', '+venue.location[lang]:'';
  // Guest notes follow the master rule: shown only when the guestInfo section is on.
  const dress=sections.guestInfo&&guestInfo.dressCode;
  const notes=sections.guestInfo?[guestInfo.requirements,guestInfo.notes].filter(Boolean):[];
  const placeNotes=sections.guestInfo?[venue.parking&&[t.parking,venue.parking],venue.accessibility&&[t.accessibility,venue.accessibility]].filter(Boolean):[];
  const liveContact=whatsappUrl(settings);
  const deadlineText=Number.isFinite(deadline)?dateLabel(deadline,event.timezone,lang)+' · '+timeLabel(settings.rsvpDeadline.slice(11),lang):'';
  const ribbon=[event.type[lang],event.name[lang],date];

  useReveal();
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.title=event.name[lang]+' | '+event.type[lang];
    document.querySelector('meta[name="description"]').content=event.message[lang];
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=event.message[lang];
    document.querySelector('meta[property="og:image"]').content=new URL(eventImage.src,location.origin).href;
    try{localStorage.setItem(key,lang);}catch{ /* The current tab still works. */ }
  },[lang,eventImage]);
  useEffect(()=>{
    if(!sections.countdown&&!Number.isFinite(deadline))return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[sections.countdown]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className="topbar" onKeyDown={event=>{
      if(event.key==='Escape'&&menu){setMenu(false);toggle.current?.focus();}
    }}><div className="shell header-inner">
      <a className="monogram" href="#home" aria-label={event.name[lang]} onClick={()=>setMenu(false)}>
        {event.logo?<img src={event.logo} alt="" />:event.initials[lang]}</a>
      <nav id="event-navigation" className={menu?'navigation expanded':'navigation'} aria-label={t.menu}>
        {nav.map(item=><a key={item} href={'#'+item} onClick={()=>setMenu(false)}>{t[item]}</a>)}
      </nav>
      <div className="header-actions"><button type="button" className="language" aria-label={t.language} onClick={()=>setLang(lang==='en'?'ar':'en')} dir="ltr">
        <span className={lang==='en'?'active':''}>EN</span> / <span className={lang==='ar'?'active':''}>AR</span></button>
        {!!nav.length&&<button type="button" className="icon-button menu-button" ref={toggle} aria-label={menu?t.close:t.menu}
          aria-expanded={menu} aria-controls="event-navigation" onClick={()=>setMenu(!menu)}>{menu?<X />:<Menu />}</button>}</div>
    </div></header>
    <main id="main" tabIndex={-1}>
      <section id="home" className="hero"><div className="shell hero-grid">
        <div className="hero-copy">
          <p className="hero-type">{event.type[lang]}</p>
          <p className="hero-heading"><Words text={event.heading[lang]} /></p>
          <h1 className="hero-name">{event.name[lang]}</h1>
          <ul className="hero-meta">
            <li><CalendarDays aria-hidden="true" /><span>{date} · <bdi>{startTime}</bdi></span></li>
            {sections.venue&&<li><MapPin aria-hidden="true" /><span>{place}</span></li>}
          </ul>
          {sections.rsvp&&<a className="button coral" href="#rsvp">{event.cta[lang]}<ArrowRight className="direction" size={20} aria-hidden="true" /></a>}
        </div>
        <div className={'hero-figure'+(event.personalPhoto?' portrait':' scenery')}>
          <span className="shape shape-circle" aria-hidden="true" />
          <span className="shape shape-block" aria-hidden="true" />
          <div className="hero-photo"><Photo image={eventImage} lang={lang} priority /></div>
          <div className="seal" aria-hidden="true"><svg viewBox="0 0 100 100"><polygon points={sealPoints} /></svg>
            <span><GraduationCap size={26} strokeWidth={1.8} />{part({year:'numeric'})}</span></div>
          <Botanical className="hero-confetti" />
        </div>
      </div>
      <div className="ribbon" aria-hidden="true"><div className="ribbon-track">
        {[0,1].map(copy=><p key={copy}>{[...ribbon,...ribbon,...ribbon].map((item,i)=><span key={i}>{item}</span>)}</p>)}
      </div></div></section>

      <section className="message"><div className="shell message-grid">
        <blockquote className="message-quote" data-reveal><p>{event.message[lang]}</p>
          <footer>{event.name[lang]}</footer></blockquote>
        {event.personalPhoto&&<div className="message-photo" data-reveal><Photo image={event.heroFallback} lang={lang} /></div>}
      </div></section>

      <section className="details" aria-label={event.type[lang]}><div className="shell">
        <div className="ticket" data-reveal>
          <div className="ticket-stub" aria-hidden="true">
            <span className="stub-month">{part({month:'short'})}</span><span className="stub-day">{part({day:'numeric'})}</span><span className="stub-year">{part({year:'numeric'})}</span>
          </div>
          <div className="ticket-body">
            <p className="ticket-title">{event.type[lang]}</p>
            <ul className="ticket-facts">
              <li><CalendarDays aria-hidden="true" /><span>{date}</span></li>
              <li><Clock aria-hidden="true" /><bdi>{startTime}</bdi></li>
              {sections.venue&&<li><MapPin aria-hidden="true" /><span>{venue.name[lang]}<small>{venue.location[lang]}</small></span></li>}
              {dress&&<li><Shirt aria-hidden="true" /><span><small className="fact-label">{t.dress}</small>{guestInfo.dressCode[lang]}</span></li>}
            </ul>
          </div>
        </div>
        {!!notes.length&&<ul className="notes" data-reveal>{notes.map(note=><li key={note.en}>{note[lang]}</li>)}</ul>}
      </div></section>

      {sections.celebration&&<section id="celebration" className="story"><div className="shell story-grid">
        <div className="story-head" data-reveal><h2 className="section-title">{event.celebrationTitle[lang]}</h2><p>{event.celebrationIntro[lang]}</p></div>
        {event.celebrationPhoto&&<div className="story-photo" data-reveal><Photo image={event.celebrationPhoto} lang={lang} /></div>}
        {!!schedule.length&&<ol className="chapters">{schedule.map((item,i)=>{
          const Icon=scheduleIcons[item.icon];
          return <li key={item.id} data-reveal><span className="chapter-number" aria-hidden="true">{numbers.format(i+1)}</span>
            <div><p className="chapter-time"><bdi>{item.time?timeLabel(item.time,lang):t.afterwards}</bdi>{Icon&&<Icon size={20} aria-hidden="true" />}</p>
              <h3>{item.title[lang]}</h3>{item.description&&<p>{item.description[lang]}</p>}</div></li>;
        })}</ol>}
      </div></section>}

      {showGallery&&<Gallery {...{lang,t}} />}

      {sections.countdown&&<section className="countdown-band" aria-label={date}><div className="shell countdown-inner" data-reveal>
        <p className="countdown-lead"><Words text={event.heading[lang]} /></p>
        {now>=start?<p role="status" className="event-started">{event.pastMessage[lang]}</p>:
          <dl className="countdown">{Object.entries(remaining(start,now)).map(([unit,value])=><div key={unit}>
            <dt>{t[unit]}</dt><dd>{numbers.format(value)}</dd></div>)}</dl>}
      </div></section>}

      {sections.rsvp&&<Rsvp {...{event,settings,lang,t,deadline,now,deadlineText}} />}

      {sections.venue&&<section id="venue" className="location"><div className="shell">
        <h2 className="section-title" data-reveal>{venue.heading[lang]}</h2>
        <div className={'location-grid'+(venue.image?' with-photo':'')}>
          {venue.image&&<div className="location-photo" data-reveal><Photo image={venue.image} lang={lang} /></div>}
          <div className="location-card" data-reveal>
            <h3>{venue.name[lang]}</h3><p className="location-place"><MapPin size={18} aria-hidden="true" />{venue.location[lang]}</p>
            <p>{venue.description[lang]}</p>
            {!!placeNotes.length&&<dl className="place-notes">{placeNotes.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value[lang]}</dd></div>)}</dl>}
            {mapsLink(venue.mapsUrl)&&<a className="button primary" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}<Navigation size={17} aria-hidden="true" /></a>}
          </div>
        </div>
      </div></section>}
    </main>
    <footer className="footer"><Botanical className="footer-confetti" /><div className="shell footer-inner">
      <p className="footer-closing">{event.closing[lang]}</p><p className="footer-names">{event.hosts[lang]}</p>
      <p className="footer-meta"><span>{date} · <bdi>{startTime}</bdi></span>{place&&<span>{place}</span>}</p>
      {liveContact&&<a className="footer-contact" href={liveContact} target="_blank" rel="noopener noreferrer">{t.contact}</a>}
    </div></footer>
  </div>;
}
