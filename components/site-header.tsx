"use client";
import { AudioLines, UserRound } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "./auth-provider";
import { ProfileDrawer } from "./profile-drawer";

export default function SiteHeader({ backHref, backLabel }: { backHref?: string; backLabel?: ReactNode }) {
  const [open,setOpen]=useState(false); const {user}=useAuth(); const close=useCallback(()=>setOpen(false),[]);
  return <><header className="header"><Link href="/" className="brand" style={{textDecoration:"none",color:"inherit"}}><span className="brand-mark"><AudioLines size={19}/></span><span><span className="brand-name" style={{display:"block"}}>Mithila Voice</span><span className="brand-sub" style={{display:"block"}}>AI voice conversation</span></span></Link>{backHref&&<Link className="header-link" href={backHref}>{backLabel||"Back"}</Link>}<button className="profile-trigger" onClick={()=>setOpen(true)} aria-label="Open profile"><span className="profile-trigger-avatar">{user?.photoURL?<img src={user.photoURL} alt=""/>:<UserRound size={17}/>}</span><span className="profile-trigger-label">{user?.displayName?.split(" ")[0]||"Profile"}</span></button></header><ProfileDrawer open={open} onClose={close}/></>;
}
