import { DeferredDrawer as Drawer } from "./DeferredDrawer";
import React,{useEffect,useId,useRef,useState} from 'react';
import {Popover} from 'antd';

export function FilterPopover({label,children,count,lang}) {
 const [open,setOpen]=useState(false),[hasOpened,setHasOpened]=useState(false);
 const [mobile,setMobile]=useState(()=>matchMedia('(max-width:760px)').matches);
 const trigger=useRef(null),panelRef=useRef(null),id=useId(),title=lang==='zh'?'筛选条件':'Filters',closeLabel=lang==='zh'?'关闭':'Close';
 useEffect(()=>{
  const query=matchMedia('(max-width:760px)');const changed=()=>{setMobile(query.matches);setOpen(false);};
  query.addEventListener('change',changed);return()=>query.removeEventListener('change',changed);
 },[]);
 // rc-trigger 在退场动画期间冻结子树渲染，需直接同步 DOM 的 aria-hidden 以避免残留在无障碍树中
 const syncA11y=visible=>{
  if(!panelRef.current)return;
  if(visible)panelRef.current.removeAttribute('aria-hidden');
  else panelRef.current.setAttribute('aria-hidden','true');
 };
 // 支持焦点停留在触发按钮或浮层外部时按 Escape 关闭筛选面板
 useEffect(()=>{
  if(!open||mobile)return undefined;
  const onKey=event=>{
   if(event.key!=='Escape')return;
   if(document.querySelector('.ant-select-dropdown:not(.ant-select-dropdown-hidden)'))return;
   event.stopPropagation();
   syncA11y(false);
   setOpen(false);
   trigger.current?.focus();
  };
  document.addEventListener('keydown',onKey);
  return()=>document.removeEventListener('keydown',onKey);
 },[open,mobile]);
 const change=value=>{syncA11y(value);setOpen(value);if(value)setHasOpened(true);};
 const close=()=>{syncA11y(false);setOpen(false);trigger.current?.focus();};
 const body=hasOpened?(typeof children==='function'?children():children):null;
 const button=<button ref={trigger} type="button" className="popover-trigger" aria-expanded={open} aria-controls={id} aria-haspopup="dialog" onClick={mobile?()=>change(!open):undefined}>
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>{label}{count>0&&<span className="filter-condition-count">{count}</span>}
 </button>;
 return <div className="action-popover filter-control">
  {mobile?<>{button}<Drawer open={open} onClose={close} placement="bottom" size="auto" title={title} closable={{'aria-label':closeLabel}} className="filter-overlay" rootClassName="filter-overlay" styles={{section:{borderRadius:'18px 18px 0 0',maxHeight:'80dvh'},body:{padding:20}}}><div id={id} className="filter-panel-content">{body}</div></Drawer></>:<Popover trigger="click" placement="bottomRight" arrow={false} open={open} onOpenChange={change} classNames={{root:'filter-overlay'}} styles={{container:{padding:18}}} content={<div ref={panelRef} id={id} role="dialog" aria-hidden={!open||undefined} aria-label={title} className="filter-panel-content"><div className="popover-panel-heading"><strong>{title}</strong><button type="button" aria-label={closeLabel} onClick={close}>×</button></div>{body}</div>}>{button}</Popover>}
 </div>;
}
