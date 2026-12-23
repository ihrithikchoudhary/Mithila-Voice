import Link from "next/link";
import type { ReactNode } from "react";
import SiteHeader from "./site-header";
export default function InfoPage({title,eyebrow,children}:{title:string;eyebrow:string;children:ReactNode}){return <main className="app-shell"><div className="ambient"/><SiteHeader backHref="/" backLabel="Home"/><article className="content-page prose-page"><div className="content-eyebrow">{eyebrow}</div><h1 className="content-title">{title}</h1><div className="prose-content">{children}</div><Link className="back-voice-link" href="/voice">Return to Mithila Voice <span>→</span></Link></article></main>}
