"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioLines, ChevronDown, Mic, PhoneOff } from "lucide-react";
import SiteHeader from "./site-header";
import { useAuth } from "./auth-provider";
import { saveCall } from "../lib/history";

type Phase = "idle" | "connecting" | "listening" | "thinking" | "speaking" | "error";
type Language = "auto" | "mai" | "hi" | "en" | "bho";
const languageNames: Record<Language,string> = { auto:"Auto detect", mai:"Maithili", hi:"Hindi", en:"English", bho:"Bhojpuri" };

function Waveform({ phase, inputAnalyser, outputAnalyser }: { phase: Phase; inputAnalyser: AnalyserNode | null; outputAnalyser: AnalyserNode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase); phaseRef.current = phase;
  const inputRef = useRef(inputAnalyser); inputRef.current = inputAnalyser;
  const outputRef = useRef(outputAnalyser); outputRef.current = outputAnalyser;
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let frame = 0; let raf = 0; const bins = new Uint8Array(128);
    const draw = () => {
      const rect = canvas.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(rect.width*dpr) || canvas.height !== Math.round(rect.height*dpr)) { canvas.width=Math.round(rect.width*dpr); canvas.height=Math.round(rect.height*dpr); }
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,rect.width,rect.height);
      const w=rect.width,h=rect.height,mid=h/2,st=phaseRef.current,an=st==="speaking"?outputRef.current:inputRef.current;
      let activity=0; if(an && (st==="listening"||st==="speaking")){an.getByteFrequencyData(bins);activity=bins.reduce((a,b)=>a+b,0)/(bins.length*255)}
      const gain=st==="idle"?0.1:st==="connecting"||st==="thinking"?0.24:Math.max(.18,activity*2.4);
      const grad=ctx.createLinearGradient(0,0,w,0);grad.addColorStop(0,"#e58c6c");grad.addColorStop(.5,"#e96f51");grad.addColorStop(1,"#d85a4a");
      for(let layer=0;layer<6;layer++){
        ctx.beginPath(); const amp=(9+layer*2.4)*gain*(1+layer*.12); const speed=.018+layer*.002; const offset=layer*.85;
        for(let x=0;x<=w;x+=3){const envelope=Math.pow(Math.sin(Math.PI*x/w),.7);const detail=Math.sin(x*.017+frame*speed+offset)*.55+Math.sin(x*.008-frame*speed*1.45+offset)*.45;const audio=an&&st==="speaking"&&layer<3?(bins[Math.min(127,Math.floor(x/w*128))]/255)*14:0;const y=mid+detail*amp*envelope+(Math.sin(x*.035+frame*.03+layer)*audio*envelope);if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
        ctx.strokeStyle=grad;ctx.globalAlpha=.24+layer*.085;ctx.lineWidth=layer===2?1.6:1;ctx.shadowColor="#e8755640";ctx.shadowBlur=st==="idle"?3:8;ctx.stroke();
      }
      ctx.globalAlpha=1;ctx.shadowBlur=0;frame++;raf=requestAnimationFrame(draw);
    };
    draw();return()=>cancelAnimationFrame(raf);
  },[]);
  return <canvas ref={canvasRef} className="wave" aria-hidden="true"/>;
}

export default function VoiceApp(){
  const {user}=useAuth();
  const [phase,setPhase]=useState<Phase>("idle"); const [language,setLanguage]=useState<Language>("mai"); const [voice,setVoice]=useState("alloy");
  const [text,setText]=useState(""); const [notice,setNotice]=useState(""); const [inputAnalyser,setInputAnalyser]=useState<AnalyserNode|null>(null); const [outputAnalyser,setOutputAnalyser]=useState<AnalyserNode|null>(null);
  const pcRef=useRef<RTCPeerConnection|null>(null); const streamRef=useRef<MediaStream|null>(null); const channelRef=useRef<RTCDataChannel|null>(null); const audioRef=useRef<HTMLAudioElement|null>(null); const audioCtxRef=useRef<AudioContext|null>(null); const analyserRef=useRef<AnalyserNode|null>(null); const textRef=useRef(""); const liveLineRef=useRef(""); const startedAtRef=useRef(0); const phaseRef=useRef(phase); phaseRef.current=phase;
  const setConversationText=(next:string)=>{textRef.current=next;setText(next)};
  const cleanup=useCallback(()=>{channelRef.current?.close();channelRef.current=null;pcRef.current?.close();pcRef.current=null;streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=null;if(audioRef.current){audioRef.current.pause();audioRef.current.srcObject=null}void audioCtxRef.current?.close();audioCtxRef.current=null;analyserRef.current=null;setInputAnalyser(null);setOutputAnalyser(null)},[]);
  useEffect(()=>()=>cleanup(),[cleanup]);
  useEffect(()=>{const saved=localStorage.getItem("mithila-language");if(saved==="mai"||saved==="hi"||saved==="en"||saved==="bho"||saved==="auto")setLanguage(saved)},[]);
  const end=()=>{if(startedAtRef.current&&textRef.current.trim())saveCall({id:crypto.randomUUID(),startedAt:new Date(startedAtRef.current).toISOString(),duration:Math.max(1,Math.round((Date.now()-startedAtRef.current)/1000)),language,transcript:textRef.current},user?.uid);startedAtRef.current=0;cleanup();setPhase("idle");setConversationText("");setNotice("")};
  const interrupt=()=>{if(phaseRef.current!=="speaking")return;channelRef.current?.send(JSON.stringify({type:"response.cancel"}));channelRef.current?.send(JSON.stringify({type:"output_audio_buffer.clear"}));setPhase("listening")};
  const start=async()=>{
    if(phaseRef.current!=="idle"&&phaseRef.current!=="error")return;
    setPhase("connecting");setNotice("");setConversationText("");startedAtRef.current=Date.now();
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)throw new Error("Your browser does not support voice conversations. Try a recent version of Safari, Chrome, or Firefox.");
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});streamRef.current=stream;
      const pc=new RTCPeerConnection();pcRef.current=pc;for(const track of stream.getTracks())pc.addTrack(track,stream);
      const remote=new MediaStream();const audio=new Audio();audio.autoplay=true;audio.srcObject=remote;audioRef.current=audio;
      pc.ontrack=e=>{e.streams[0]?.getTracks().forEach(t=>remote.addTrack(t));void audio.play().catch(()=>setNotice("Tap anywhere on the page to allow audio playback."));try{const ac=audioCtxRef.current;if(ac){const source=ac.createMediaStreamSource(remote);const node=ac.createAnalyser();node.fftSize=256;source.connect(node);setOutputAnalyser(node)}}catch{}};
      pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed"||pc.connectionState==="disconnected"){setPhase("error");setNotice("Connection interrupted. End the session and try again.")}};
      try{const ac=new AudioContext();audioCtxRef.current=ac;const source=ac.createMediaStreamSource(stream);const node=ac.createAnalyser();node.fftSize=256;source.connect(node);analyserRef.current=node;setInputAnalyser(node)}catch{}
      const dc=pc.createDataChannel("oai-events");channelRef.current=dc;
      dc.onmessage=e=>{let ev:Record<string,unknown>;try{ev=JSON.parse(e.data)}catch{return}
        if(ev.type==="input_audio_buffer.speech_started"){liveLineRef.current="";setPhase("listening");return}
        if(ev.type==="input_audio_buffer.speech_stopped"){setPhase("thinking");return}
        if(ev.type==="response.created"){liveLineRef.current="";setPhase("thinking");return}
        if(ev.type==="output_audio_buffer.started"){setPhase("speaking");return}
        if(ev.type==="output_audio_buffer.stopped"||ev.type==="response.done"){if(phaseRef.current!=="error")setPhase("listening");return}
        if(ev.type==="conversation.item.input_audio_transcription.delta"||ev.type==="response.output_audio_transcript.delta"||ev.type==="response.output_audio_transcription.delta"||ev.type==="response.output_text.delta"){
          const delta=String(ev.delta??"");if(delta){const isUser=String(ev.type).includes("input_audio");if(!liveLineRef.current)liveLineRef.current=`${textRef.current?"\n":""}${isUser?"You: ":"Mithila: "}`;liveLineRef.current+=delta;setText(`${textRef.current}${liveLineRef.current}`)}return;
        }
        if(ev.type==="conversation.item.input_audio_transcription.completed"||ev.type==="response.output_audio_transcript.done"||ev.type==="response.output_audio_transcription.done"||ev.type==="response.output_text.done"){
          const value=String(ev.transcript??ev.text??"");if(value){const isUser=String(ev.type).includes("input_audio");setConversationText(`${textRef.current}${textRef.current?"\n":""}${isUser?"You: ":"Mithila: "}${value}`);liveLineRef.current=""}
        }
        if(ev.type==="error"){setPhase("error");setNotice("Something interrupted the conversation. Please check your internet connection and try again.")}
      };
      const offer=await pc.createOffer();await pc.setLocalDescription(offer);
      const answer=await fetch("/api/realtime/session",{method:"POST",headers:{"Content-Type":"application/sdp"},body:offer.sdp});
      if(!answer.ok){const error=await answer.json().catch(()=>null);throw new Error(error?.error||(answer.status===429?"You may have reached today’s voice limit. Please try again later.":"We couldn’t connect. Please check your internet connection and try again."))}
      await pc.setRemoteDescription({type:"answer",sdp:await answer.text()});
      await new Promise<void>((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error("Voice connection timed out. Please try again.")),12000);dc.onopen=()=>{clearTimeout(timeout);resolve()};dc.onerror=()=>{clearTimeout(timeout);reject(new Error("Could not open the voice event channel."))};if(dc.readyState==="open"){clearTimeout(timeout);resolve()}});
      setPhase("listening");
    }catch(e){cleanup();setPhase("error");const err=e as Error;setNotice(err.name==="NotAllowedError"?"Microphone permission was denied. Allow microphone access in your browser settings and try again.":err.name==="NotFoundError"?"No microphone was found. Connect a microphone and try again.":err.message||"Something went wrong. Please try again.")}
  };
  const status=phase==="idle"?"Ready when you are":phase==="connecting"?"Connecting securely…":phase==="listening"?"Listening…":phase==="thinking"?"Thinking…":phase==="speaking"?"Speaking…":"Connection needs attention";
  const click=()=>phase==="speaking"?interrupt():phase==="idle"||phase==="error"?void start():undefined;
  return <main className="app-shell"><div className="ambient"/><SiteHeader backHref="/" backLabel="Back to home"/><section className="main"><div className="select-row"><div className="select-wrap"><select className="lang-select" value={language} onChange={e=>{const next=e.target.value as Language;setLanguage(next);localStorage.setItem("mithila-language",next)}} disabled={phase!=="idle"&&phase!=="error"} aria-label="Conversation language">{Object.entries(languageNames).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><ChevronDown className="select-arrow" size={13}/></div><div className="select-wrap"><select className="lang-select" value={voice} onChange={e=>setVoice(e.target.value)} disabled={phase!=="idle"&&phase!=="error"} aria-label="Assistant voice">{["alloy","ash","ballad","coral","echo","sage","shimmer","verse"].map(v=><option key={v} value={v}>{v[0].toUpperCase()+v.slice(1)} voice</option>)}</select><ChevronDown className="select-arrow" size={13}/></div></div><p className="eyebrow">A conversation, at your pace</p><h1 className="headline" style={{fontSize:"clamp(32px,4.3vw,52px)"}}>नमस्कार। <em>Let’s talk.</em></h1><p className="subhead">Your voice is all you need.<br/><span className="devanagari">अहाँक बात, अहाँक भाषामे।</span></p><div className="wave-wrap"><Waveform phase={phase} inputAnalyser={inputAnalyser} outputAnalyser={outputAnalyser}/></div><div className={`status-pill`} aria-live="polite"><span className={`status-dot ${phase}`}/>{status}</div><p className="utterance devanagari" aria-live="polite">{text}</p><div className="controls"><button className={`mic-button ${phase!=="idle"&&phase!=="error"?"active":""}`} onClick={click} aria-label={phase==="idle"||phase==="error"?"Start conversation":phase==="speaking"?"Interrupt assistant":"Listening to microphone"} disabled={phase==="connecting"||phase==="thinking"||phase==="listening"}>{phase==="idle"||phase==="error"?<Mic size={27}/>:phase==="connecting"?<AudioLines size={25}/>:<AudioLines size={26}/>}</button>{phase!=="idle"&&phase!=="error"&&<button className="end-button" onClick={end} aria-label="End conversation"><PhoneOff size={18}/></button>}</div><div className="control-caption"><strong>{phase==="idle"||phase==="error"?"Tap to begin":phase==="speaking"?"Tap to interrupt":"Listening for your voice"}</strong></div>{phase==="speaking"&&<div className="mobile-hint">Or speak naturally to interrupt</div>}{notice&&<div className="toast" role="alert">{notice}{phase==="error"&&<button onClick={()=>{setPhase("idle");setNotice("");void start()}} style={{marginLeft:12,color:"#ffd1ba",background:"none",border:0,cursor:"pointer"}}>Retry</button>}</div>}<div className="privacy-note">Microphone is active only during a conversation. Audio isn’t recorded by this app.</div></section></main>
}
