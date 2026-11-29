'use client';
import {useEffect,useRef,type RefObject} from 'react';
import {registerDropdown,type DismissReason} from '@/lib/ui/dropdown-dismiss';
export function useDropdownDismiss(open:boolean,root:RefObject<HTMLElement|null>,trigger:RefObject<HTMLElement|null>,dismiss:(reason:DismissReason)=>void){
 const latest=useRef(dismiss);
 useEffect(()=>{latest.current=dismiss;},[dismiss]);
 useEffect(()=>{if(!open||!root.current)return;return registerDropdown(root.current.ownerDocument,{root:root.current,trigger:trigger.current,dismiss:reason=>latest.current(reason)});},[open,root,trigger]);
}
