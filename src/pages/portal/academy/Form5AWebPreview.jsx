import React, {useEffect,useRef,useState} from 'react';

// Student content runs in an opaque-origin iframe, never in the portal DOM.
const encode = value => btoa(Array.from(new TextEncoder().encode(value||''), b=>String.fromCharCode(b)).join(''));
function documentFor(files){
 const css=encode(files['style.css']);
 const js=encode(files['script.js']);
 const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; worker-src 'none'";
 const bootstrap=`<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width,initial-scale=1"><script>(()=>{
 const send=(level,args)=>{try{parent.postMessage({type:'f5-preview-log',level,text:Array.from(args,x=>{try{return typeof x==='string'?x:JSON.stringify(x)??String(x)}catch{return String(x)}}).join(' ').slice(0,2000)},'*')}catch{}};
 for(const level of ['log','info','warn','error']){const original=console[level];console[level]=(...args)=>{send(level,args);original.apply(console,args)}}
 addEventListener('error',e=>send('error',[e.message||'Resource could not load']));
 addEventListener('unhandledrejection',e=>send('error',[String(e.reason)]));
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!a.getAttribute('href').startsWith('#')){e.preventDefault();send('warn',['External navigation disabled in preview']);}},true);
 document.addEventListener('submit',e=>{if(!e.defaultPrevented)e.preventDefault()},false);
 const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
 window.__f5LoadCSS=()=>{const style=document.createElement('style');style.textContent=decode('${css}');document.head.append(style)};
 window.__f5LoadJS=()=>{const script=document.createElement('script');script.textContent=decode('${js}');document.body.append(script)};
 })();</script>`;
 // Replace the two local resources with their in-memory equivalents.
 let html=files['index.html']||'<html><head></head><body></body></html>';
 html=html.replace(/<link\b[^>]*\bhref\s*=\s*(?:"(?:\.\/)?style\.css"|'(?:\.\/)?style\.css'|(?:\.\/)?style\.css(?=\s|>))[^>]*>/gi,'<script>window.__f5LoadCSS()</script>');
 html=html.replace(/<script\b[^>]*\bsrc\s*=\s*(?:"(?:\.\/)?script\.js"|'(?:\.\/)?script\.js'|(?:\.\/)?script\.js(?=\s|>))[^>]*>\s*<\/script\s*>/gi,'<script>document.addEventListener("DOMContentLoaded",()=>window.__f5LoadJS(),{once:true})</script>');
 // CSP must precede any student-controlled markup.
 return '<!doctype html>'+bootstrap+html.replace(/^\s*<!doctype[^>]*>/i,'');
}
export default function Form5AWebPreview({files,disabled}){
 const [snapshot,setSnapshot]=useState(null),[width,setWidth]=useState('100%'),[logs,setLogs]=useState([]),[live,setLive]=useState(false),[expanded,setExpanded]=useState(false);
 const frame=useRef(null),counter=useRef(0);
 function refresh(){setLogs([]);setSnapshot({html:documentFor(files),key:++counter.current});}
 useEffect(()=>{if(disabled||!live)return;const timer=setTimeout(refresh,650);return()=>clearTimeout(timer)},[files,live,disabled]);
 useEffect(()=>{const listener=e=>{if(e.source!==frame.current?.contentWindow||e.origin!=='null'||e.data?.type!=='f5-preview-log'||typeof e.data.text!=='string')return;const level=['log','info','warn','error'].includes(e.data.level)?e.data.level:'log';setLogs(old=>[...old.slice(-99),{level,text:e.data.text.slice(0,2000)}]);};window.addEventListener('message',listener);return()=>window.removeEventListener('message',listener)},[]);
 useEffect(()=>{if(disabled){setSnapshot(null);setLive(false);setExpanded(false)}},[disabled]);
 return <section className={'f5preview'+(expanded?' f5preview-expanded':'')} aria-label="Website preview"><div className="f5preview-bar"><strong>Browser preview</strong><button type="button" disabled={disabled} onClick={refresh}>{snapshot?'Refresh':'Open preview'}</button><label><input type="checkbox" checked={live} disabled={disabled} onChange={e=>setLive(e.target.checked)}/> Live</label><button type="button" onClick={()=>setExpanded(v=>!v)}>{expanded?'Exit expanded view':'Expand'}</button></div><div className="f5preview-bar">{[['Desktop','100%'],['Tablet','768px'],['Mobile','360px']].map(([label,value])=><button type="button" key={label} aria-pressed={width===value} onClick={()=>setWidth(value)}>{label}</button>)}<span>Local preview · not official grading</span></div><div className="f5preview-viewport">{snapshot?<iframe key={snapshot.key} ref={frame} title="Student website" sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={snapshot.html} style={{width}}/>:<p>Open preview to render your HTML, CSS and JavaScript.</p>}</div><div className="f5preview-bar"><strong>Browser console</strong><button type="button" onClick={()=>setLogs([])}>Clear</button></div><pre className="f5preview-console" role="log">{logs.length?logs.map((l,i)=><div key={i} data-level={l.level}>{l.level.toUpperCase()}: {l.text}</div>):'No console messages.'}</pre></section>;
}
