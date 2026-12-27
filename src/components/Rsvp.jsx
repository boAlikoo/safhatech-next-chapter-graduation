import { useRef,useState } from 'react';
import { ArrowRight,Clipboard,MessageCircle } from 'lucide-react';
import { Dialog } from './Dialogs.jsx';
import { deadlinePassed,localeFor } from '../utils/event.js';
import { messageFor,validateRsvp,whatsappUrl } from '../utils/rsvp.js';

const initial={name:'',attendance:'',guests:'1',note:''};

export default function Rsvp({ event,settings,lang,t,deadline,now,deadlineText }) {
  const [fields,setFields]=useState(initial);
  const [errors,setErrors]=useState({});
  const [review,setReview]=useState(null);
  const [feedback,setFeedback]=useState('');
  const form=useRef(null);
  const copyField=useRef(null);
  const closed=deadlinePassed(deadline,now);
  const draft=review?messageFor(review,event,lang,t):'';
  const url=review&&!closed?whatsappUrl(settings,draft):null;

  function change({target:{name,value}}) {
    setFields(current=>({...current,[name]:value}));
    setErrors(current=>({...current,[name]:undefined}));
  }
  function submit(event) {
    event.preventDefault();
    const result=validateRsvp(fields,{maxGuests:settings.maxGuests,deadline,now:Date.now()});
    setErrors(result.errors);
    const first=Object.keys(result.errors)[0];
    if(first){form.current.querySelector('[name="'+first+'"]')?.focus();return;}
    setFeedback('');
    setReview(result);
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setFeedback('copied');
    } catch {
      copyField.current?.focus();
      copyField.current?.select();
      setFeedback('manual');
    }
  }
  const error=key=>errors[key]&&<span className="error" id={'rsvp-error-'+key} role="alert">{t[errors[key]]}</span>;
  const invalid=key=>({'aria-invalid':Boolean(errors[key]),'aria-describedby':errors[key]?'rsvp-error-'+key:undefined});

  return <section className="rsvp-band" id="rsvp"><div className="shell rsvp-grid">
    <div className="rsvp-intro"><h2>{t.rsvp}</h2><p>{event.rsvpIntro[lang]}</p><p className="rsvp-help">{settings.demo?t.demo:t.via}</p>
      {deadlineText&&<p className="rsvp-help">{t.deadline} · <bdi>{deadlineText}</bdi></p>}</div>
    {closed?<p role="status">{t.closed}</p>:<form ref={form} noValidate onSubmit={submit} className="rsvp-form">
      <label>{t.name}<input name="name" autoComplete="name" required maxLength={80} value={fields.name} onChange={change} {...invalid('name')} />{error('name')}</label>
      <fieldset {...invalid('attendance')}><legend>{t.attendance}</legend><div className="decisions">
        {['yes','no'].map(value=><label key={value}><input type="radio" name="attendance" value={value}
          required checked={fields.attendance===value} onChange={change} />{t[value]}</label>)}
      </div>{error('attendance')}</fieldset>
      {fields.attendance==='yes'&&<label>{t.guests}<select name="guests" value={fields.guests} onChange={change} {...invalid('guests')}>
        {Array.from({length:settings.maxGuests},(_,i)=><option key={i+1} value={i+1}>{new Intl.NumberFormat(localeFor(lang)).format(i+1)}</option>)}
      </select>{error('guests')}</label>}
      <label>{t.note}<textarea name="note" rows={3} maxLength={500} value={fields.note} onChange={change} {...invalid('note')} />{error('note')}</label>
      {error('deadline')}
      <button className="button cream" type="submit">{t.review}<ArrowRight className="direction" size={19} aria-hidden="true" /></button>
    </form>}
    {review&&<Dialog title={t.review} t={t} close={()=>setReview(null)}>
      <p>{closed?t.closed:settings.demo?t.demo:t.via}</p>
      <textarea className="draft" aria-label={t.response} readOnly rows={7} value={draft} ref={copyField} />
      {!closed&&<div className="actions"><button type="button" className="button secondary" onClick={copy}><Clipboard size={17} aria-hidden="true" />{t.copy}</button>
        {url&&<a className="button primary" href={url} target="_blank" rel="noopener noreferrer" onClick={event=>{
          if(deadlinePassed(deadline,Date.now())){event.preventDefault();setReview(null);}
        }}><MessageCircle size={18} aria-hidden="true" />{t.continue}</a>}</div>}
      <p role="status">{feedback&&t[feedback]}</p>
    </Dialog>}
  </div></section>;
}
