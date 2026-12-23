import Link from "next/link";
import { AudioLines, ShieldCheck, Sparkles } from "lucide-react";
import SiteHeader from "../components/site-header";

const footerLinks = [
  ["About", "/about"],
  ["Contact", "/contact"], ["Privacy", "/privacy"], ["Terms", "/terms"],
] as const;

export default function Home() {
  return <main className="app-shell landing-shell">
    <div className="ambient"/>
    <SiteHeader/>
    <section className="main landing-main">
      <p className="eyebrow">A more natural way to connect</p>
      <h1 className="headline">Your Voice.<br/><em>Your AI.</em></h1>
      <p className="subhead">Have natural conversations with AI in your language.<br/><span className="devanagari">अपन भाषामे AI सं सहज बातचीत करू।</span></p>
      <img className="landing-pranam" src="/pranam.png" alt="" aria-hidden="true" />
      <Link href="/voice" className="landing-cta"><AudioLines size={20}/><span>Let’s Talk</span></Link>
      <div className="landing-highlights">
        <span><Sparkles size={14}/>Maithili · Hindi · English · Bhojpuri</span>
        <span><ShieldCheck size={14}/>No raw audio stored</span>
      </div>
      <p className="landing-description">Speak naturally, even while your assistant is replying. Just start talking to interrupt and continue the conversation.</p>
    </section>
    <footer className="site-footer">
      <nav aria-label="Footer navigation">{footerLinks.map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</nav>
      <span>Made for conversations that feel like your own.</span>
    </footer>
  </main>;
}
