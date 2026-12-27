import { useEffect,useRef } from 'react';
import { X } from 'lucide-react';

export function Dialog({ title,t,close,children,onKeyDown }) {
  const ref=useRef(null);
  useEffect(()=>{
    const dialog=ref.current;
    const trigger=document.activeElement;
    dialog.showModal();
    return ()=>{
      dialog.close();
      trigger?.focus({preventScroll:true});
    };
  },[]);
  return <dialog ref={ref} className="dialog" aria-label={title} onKeyDown={onKeyDown} onCancel={event=>{event.preventDefault();close()}}
    onClick={event=>{if(event.target===event.currentTarget)close()}}>
    <div className="dialog-inner"><div className="dialog-heading"><h2>{title}</h2><button type="button" className="icon-button" aria-label={t.close} onClick={close}><X aria-hidden="true" /></button></div>
      {children}</div>
  </dialog>;
}
