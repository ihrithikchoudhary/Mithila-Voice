"use client";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";

export default function ConfirmDialog({open,title,description,confirmLabel="Delete history",onCancel,onConfirm}:{open:boolean;title:string;description:string;confirmLabel?:string;onCancel:()=>void;onConfirm:()=>void}){
 useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")onCancel()};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[open,onCancel]);
 return <AnimatePresence>{open&&<motion.div className="confirm-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onCancel()}}><motion.section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description" initial={{opacity:0,scale:.96,y:10}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:.97,y:5}} transition={{duration:.18}}><button className="confirm-close" aria-label="Close confirmation" onClick={onCancel}><X size={17}/></button><div className="confirm-icon"><AlertTriangle size={20}/></div><h2 id="confirm-title">{title}</h2><p id="confirm-description">{description}</p><div className="confirm-actions"><button className="confirm-cancel" onClick={onCancel}>Keep history</button><button className="confirm-delete" onClick={onConfirm}>{confirmLabel}</button></div></motion.section></motion.div>}</AnimatePresence>
}
