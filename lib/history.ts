export type CallRecord={id:string;startedAt:string;duration:number;language:string;transcript:string};
export function historyKey(uid?:string|null){return `mithila-calls:${uid||"device"}`}
export function readHistory(uid?:string|null):CallRecord[]{if(typeof window==="undefined")return[];try{return JSON.parse(localStorage.getItem(historyKey(uid))||"[]") as CallRecord[]}catch{return[]}}
export function saveCall(record:CallRecord,uid?:string|null){if(typeof window==="undefined")return;const items=readHistory(uid);localStorage.setItem(historyKey(uid),JSON.stringify([record,...items].slice(0,100)))}
