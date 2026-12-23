"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AudioLines, ChevronRight, CircleHelp, Clock3, Globe2, LogIn, LogOut, Mic2, ShieldCheck, UserRound, X } from "lucide-react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { firebaseAuth } from "../lib/firebase";
import { useAuth } from "./auth-provider";

const languages = [{id:"mai",name:"Maithili"},{id:"hi",name:"Hindi"},{id:"en",name:"English"},{id:"bho",name:"Bhojpuri"},{id:"auto",name:"Auto detect"}];
export function ProfileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, configured } = useAuth(); const [language,setLanguage]=useState("mai"); const [mic,setMic]=useState("Not checked");
  const drawerRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!open)return;
    const previousFocus=document.activeElement as HTMLElement|null;
    const oldHtmlOverflow=document.documentElement.style.overflow;
    const oldBodyOverflow=document.body.style.overflow;
    const oldBodyPadding=document.body.style.paddingRight;
    const scrollbarWidth=window.innerWidth-document.documentElement.clientWidth;
    document.documentElement.style.overflow="hidden";
    document.body.style.overflow="hidden";
    if(scrollbarWidth>0)document.body.style.paddingRight=`${scrollbarWidth}px`;
    requestAnimationFrame(()=>drawerRef.current?.querySelector<HTMLElement>(".drawer-close")?.focus());
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();onClose();return}
      if(event.key!=="Tab")return;
      const items=drawerRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])');
      if(!items?.length)return;
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    };
    document.addEventListener("keydown",onKeyDown);
    return()=>{document.removeEventListener("keydown",onKeyDown);document.documentElement.style.overflow=oldHtmlOverflow;document.body.style.overflow=oldBodyOverflow;document.body.style.paddingRight=oldBodyPadding;previousFocus?.focus()};
  },[open,onClose]);
  useEffect(()=>{if(open)setLanguage(localStorage.getItem("mithila-language")||"mai")},[open]);
  const changeLanguage=(id:string)=>{setLanguage(id);localStorage.setItem("mithila-language",id)};
  const checkMic=async()=>{try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(t=>t.stop());setMic("Allowed")}catch{setMic("Blocked")}};
  const logout=async()=>{if(firebaseAuth)await signOut(firebaseAuth);onClose()};
  return <AnimatePresence>{open&&<><motion.button className="drawer-scrim" aria-label="Close profile panel" onClick={onClose} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/><motion.aside ref={drawerRef} className="profile-drawer" role="dialog" aria-modal="true" aria-label="Your profile" initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} transition={{type:"spring",damping:29,stiffness:280}}><div className="drawer-top"><span className="drawer-kicker">MITHILA VOICE</span><button className="drawer-close" onClick={onClose} aria-label="Close"><X size={19}/></button></div><div className="profile-card"><div className="profile-avatar">{user?.photoURL?<img src={user.photoURL} alt=""/>:<UserRound size={25}/>}</div><div className="profile-name">{user?.displayName||"Welcome"}</div><div className="profile-email">{user?.email||"Your voice companion"}</div><div className="profile-badge"><span/> {user?"Signed in":"Guest session"}</div></div>
      {!user&&<Link href="/login" className="drawer-signin" onClick={onClose}><LogIn size={16}/> Sign in or create account <ChevronRight size={16}/></Link>}
      <div className="drawer-section-label">PREFERENCES</div><label className="drawer-setting"><span className="setting-icon"><Globe2 size={17}/></span><span className="setting-copy"><b>Conversation language</b><small>Choose your preferred language</small></span><select aria-label="Preferred language" value={language} onChange={e=>changeLanguage(e.target.value)}>{languages.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label><button className="drawer-setting" onClick={checkMic}><span className="setting-icon"><Mic2 size={17}/></span><span className="setting-copy"><b>Microphone permission</b><small>Device access: {mic}</small></span><span className="setting-action">Check</span></button>
      <div className="drawer-section-label">YOUR ACCOUNT</div><Link className="drawer-link" href="/history" onClick={onClose}><span className="setting-icon"><Clock3 size={17}/></span><span className="setting-copy"><b>Call history</b><small>Recent voice conversations</small></span><ChevronRight size={16}/></Link><Link className="drawer-link" href="/settings" onClick={onClose}><span className="setting-icon"><ShieldCheck size={17}/></span><span className="setting-copy"><b>Privacy & settings</b><small>Manage your preferences</small></span><ChevronRight size={16}/></Link>
      <div className="drawer-section-label">MITHILA VOICE</div><Link className="drawer-link compact" href="/about" onClick={onClose}><span className="setting-icon"><AudioLines size={16}/></span><span className="setting-copy"><b>About</b></span><ChevronRight size={16}/></Link><Link className="drawer-link compact" href="/contact" onClick={onClose}><span className="setting-icon"><CircleHelp size={16}/></span><span className="setting-copy"><b>Contact & support</b></span><ChevronRight size={16}/></Link><div className="drawer-legal"><Link href="/privacy" onClick={onClose}>Privacy</Link><Link href="/terms" onClick={onClose}>Terms</Link></div>
      {user&&<button className="drawer-logout" onClick={logout}><LogOut size={16}/> Sign out</button>}{!configured&&<div className="auth-config-note">Sign-in is unavailable until Firebase is configured.</div>}</motion.aside></>}</AnimatePresence>;
}
