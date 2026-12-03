"use client";
import {useEffect,useId,useRef,type ReactNode} from "react";
import {X} from "lucide-react";
import {Button} from "./primitives";

type DialogProps = {title:string;children:ReactNode;onDismiss:()=>void;busy?:boolean;className?:string;dismissOnBackdrop?:boolean;open?:boolean;id?:string;closeLabel?:string};
export function Dialog({title,children,onDismiss,busy=false,className="",dismissOnBackdrop=false,open,id,closeLabel="Close dialog"}:DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(()=>{
    if(open===false) return;
    const el = ref.current!;
    const opener = document.activeElement;
    el.showModal();
    const first = el.querySelector<HTMLElement>("[data-initial-focus], input:not([type=hidden]):not([disabled]), select:not([disabled]), textarea:not([disabled])");
    first?.focus();
    return ()=>{
      el.close();
      if(opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:open!==undefined});
    };
  },[open]);
  function keepFocus(event:React.KeyboardEvent<HTMLDialogElement>) {
    if(event.key!=="Tab" || event.defaultPrevented) return;
    const el=event.currentTarget;
    const controls=Array.from(el.querySelectorAll<HTMLElement>(
      'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]'
    )).filter(node=>node.closest("dialog")===el && node.getClientRects().length>0);
    const first=controls[0], last=controls.at(-1);
    if(event.shiftKey && document.activeElement===first) {event.preventDefault();last?.focus()}
    else if(!event.shiftKey && document.activeElement===last) {event.preventDefault();first?.focus()}
  }
  return <dialog id={id} onKeyDown={keepFocus} ref={ref} className={"work-dialog ui-dialog "+className} aria-labelledby={heading}
    onClick={event=>{
      if(!dismissOnBackdrop || busy || event.target!==event.currentTarget)return;
      const bounds=event.currentTarget.getBoundingClientRect();
      if(event.clientX>bounds.right || event.clientX<bounds.left || event.clientY<bounds.top || event.clientY>bounds.bottom)onDismiss();
    }}
    onCancel={event=>{event.stopPropagation();event.preventDefault();if(!busy)onDismiss()}}>
    <div className="section-head"><h2 id={heading}>{title}</h2>
      <Button variant="ghost" size="sm" aria-label={closeLabel} disabled={busy} onClick={onDismiss}><X size={18}/></Button>
    </div>
    {children}
  </dialog>;
}
export function ConfirmDialog({title,children,busy,onDismiss,onConfirm,confirmLabel,error}:
  DialogProps & {onConfirm:()=>void;confirmLabel:string;error?:string}) {
  return <Dialog title={title} onDismiss={onDismiss} busy={busy}>
    <p className="delete-message">{children}</p>
    {error && <p role="alert" className="notice">{error}</p>}
    <div className="dialog-actions"><Button data-initial-focus variant="secondary" disabled={busy} onClick={onDismiss}>Cancel</Button>
      <Button variant="danger" loading={busy} onClick={onConfirm}>{confirmLabel}</Button></div>
  </Dialog>;
}
