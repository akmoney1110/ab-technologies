import React, {useMemo, useState} from 'react';

// Student-facing simulations only. No answer keys, scores, or grading rules.
// Each component accepts the existing examination workspace contract.
const HARDWARE = [
  {id:'cpu',name:'CPU',type:'processing',x:140,y:100,w:75,h:68,info:'Executes instructions and performs calculations.'},
  {id:'ram',name:'RAM',type:'memory',x:245,y:75,w:35,h:135,info:'Temporary working memory used by active programs.'},
  {id:'storage',name:'SSD',type:'storage',x:115,y:215,w:100,h:55,info:'Stores files and applications without power.'},
  {id:'psu',name:'PSU',type:'power',x:290,y:220,w:92,h:65,info:'Converts electrical power for system components.'},
  {id:'gpu',name:'GPU',type:'graphics',x:125,y:300,w:190,h:48,info:'Processes graphics and parallel workloads.'},
  {id:'cooler',name:'Cooling fan',type:'cooling',x:25,y:115,w:75,h:75,info:'Moves heat away from components.'},
  {id:'motherboard',name:'Motherboard',type:'board',x:20,y:20,w:370,h:360,info:'Connects the CPU, memory, storage and expansion devices.'},
];
const NETWORK_DEVICES = [
  {id:'pc1',name:'PC 1',kind:'host',x:95,y:115},
  {id:'pc2',name:'PC 2',kind:'host',x:95,y:300},
  {id:'switch1',name:'Switch',kind:'switch',x:310,y:210},
  {id:'router1',name:'Router',kind:'router',x:525,y:210},
  {id:'server1',name:'Server',kind:'server',x:740,y:115},
  {id:'ap1',name:'Access point',kind:'access_point',x:740,y:300},
];
const asObject=v=>v && typeof v==='object' && !Array.isArray(v)?v:{};
const uniqueStrings=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))]:[];
const stableLink=(a,b)=>[a,b].sort().join('::');
const css={panel:'rounded-xl border border-slate-700 bg-slate-900 p-4',button:'rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-slate-100 disabled:opacity-40',input:'w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm text-slate-100'};

export function HardwareBench({task,value,onChange,readOnly=false}) {
  const state=asObject(value); const [selected,setSelected]=useState(null);
  const selectedPart=HARDWARE.find(p=>p.id===selected);
  const identified=uniqueStrings(state.component_ids);
  const set=(patch)=>{if(!readOnly)onChange?.({...state,...patch});};
  const toggle=(id)=>set({component_ids:identified.includes(id)?identified.filter(v=>v!==id):[...identified,id]});
  return <section className="space-y-4 text-slate-100" aria-label="Interactive computer hardware bench">
    <header><h3 className="text-lg font-semibold">Computer hardware inspection bench</h3><p className="text-sm text-slate-300">{task?.instructions||'Inspect components and record the required evidence.'}</p></header>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,1fr)]">
      <div className={css.panel}>
        <svg viewBox="0 0 410 405" role="img" aria-label="Interactive desktop computer internal components" className="w-full">
          <rect x="8" y="8" width="394" height="389" rx="16" fill="#0f172a" stroke="#64748b" strokeWidth="3"/>
          {HARDWARE.map(p=><g key={p.id} onClick={()=>setSelected(p.id)} style={{cursor:'pointer'}}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="6" fill={selected===p.id?'#155e75':p.id==='motherboard'?'#164e63':'#334155'} stroke={identified.includes(p.id)?'#34d399':'#94a3b8'} strokeWidth={identified.includes(p.id)?4:2}/>
            <text x={p.x+p.w/2} y={p.y+p.h/2} textAnchor="middle" dominantBaseline="middle" fontSize={p.id==='motherboard'?13:12} fill="white">{p.name}</text>
          </g>)}
        </svg>
        <p className="text-xs text-slate-400">Select a component to inspect it. Green outlines indicate items recorded in your evidence.</p>
      </div>
      <div className={`${css.panel} space-y-3`}>
        <h4 className="font-semibold">Component inspector</h4>
        {selectedPart?<><p className="text-cyan-200">{selectedPart.name}</p><p className="text-sm text-slate-300">{selectedPart.info}</p><button type="button" className={css.button} disabled={readOnly} onClick={()=>toggle(selectedPart.id)}>{identified.includes(selectedPart.id)?'Remove from evidence':'Record identification'}</button></>:<p className="text-sm text-slate-400">Select a part in the computer diagram.</p>}
        <p className="text-xs text-slate-400">Identified components: {identified.length}</p>
        <label className="block text-sm">Diagram notes<textarea className={css.input} rows={4} readOnly={readOnly} value={state.diagram_notes||''} onChange={e=>set({diagram_notes:e.target.value})}/></label>
        <label className="block text-sm">Diagnosis / explanation<textarea className={css.input} rows={4} readOnly={readOnly} value={state.diagnosis||''} onChange={e=>set({diagnosis:e.target.value})}/></label>
      </div>
    </div>
    <p className="text-xs text-amber-200">This is a learning simulation, not a physically accurate repair or safety certification. Evidence is reviewed against server-held marking criteria.</p>
  </section>;
}

function validIPv4(value){const s=String(value||'').trim();const p=s.split('.');return p.length===4&&p.every(x=>/^\d{1,3}$/.test(x)&&Number(x)<=255&&String(Number(x))===x);}
function subnet(ip,mask){if(!validIPv4(ip)||!validIPv4(mask))return null;const a=ip.split('.').map(Number),m=mask.split('.').map(Number);const bits=m.map(n=>n.toString(2).padStart(8,'0')).join('');if(!/^1*0*$/.test(bits))return null;return a.map((v,i)=>v&m[i]).join('.');}
export function NetworkWorkbench({task,value,onChange,readOnly=false,mode='topology'}) {
  const state=asObject(value); const [first,setFirst]=useState(null); const [active,setActive]=useState('pc1');
  const devices=NETWORK_DEVICES; const links=Array.isArray(state.links)?state.links.filter(l=>l&&typeof l==='object'&&devices.some(d=>d.id===l.a)&&devices.some(d=>d.id===l.b)&&l.a!==l.b):[];
  const hosts=asObject(state.hosts); const current=asObject(hosts[active]);
  const set=(patch)=>{if(!readOnly)onChange?.({...state,...patch});};
  const connect=(id)=>{setActive(id);if(!first){setFirst(id);return;}if(first===id){setFirst(null);return;}const key=stableLink(first,id);if(!links.some(l=>stableLink(l.a,l.b)===key))set({links:[...links,{a:first,b:id,medium:'ethernet'}]});setFirst(null);};
  const remove=(a,b)=>set({links:links.filter(l=>stableLink(l.a,l.b)!==stableLink(a,b))});
  const configure=(field,v)=>set({hosts:{...hosts,[active]:{...current,[field]:v}}});
  const test=()=>{
    const src=asObject(hosts.pc1),dst=asObject(hosts.pc2);
    const reachable=validIPv4(src.ip)&&validIPv4(dst.ip)&&subnet(src.ip,src.mask)!==null&&subnet(src.ip,src.mask)===subnet(dst.ip,dst.mask)&&Boolean(links.find(l=>stableLink(l.a,l.b)===stableLink('pc1','switch1')))&&Boolean(links.find(l=>stableLink(l.a,l.b)===stableLink('pc2','switch1')));
    return {status:reachable?'reachable':'unreachable',detail:reachable?'PC 1 and PC 2 have a connected switch path and matching IPv4 subnets.':'Check links, IPv4 addresses and subnet masks.'};
  };
  const outcome=useMemo(test,[hosts,links]);
  return <section className="space-y-4 text-slate-100" aria-label="Interactive network topology simulator">
    <header><h3 className="text-lg font-semibold">Network topology & configuration workbench</h3><p className="text-sm text-slate-300">{task?.instructions||'Connect devices, configure hosts and test a simulated network.'}</p></header>
    <div className={css.panel}>
      <svg viewBox="0 0 840 410" role="img" aria-label="Network devices and editable connections" className="w-full">
        {links.map(l=>{const a=devices.find(d=>d.id===l.a),b=devices.find(d=>d.id===l.b);return <g key={stableLink(l.a,l.b)}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#22d3ee" strokeWidth="4"/><circle cx={(a.x+b.x)/2} cy={(a.y+b.y)/2} r="12" fill="#7f1d1d" onClick={()=>remove(l.a,l.b)} style={{cursor:readOnly?'default':'pointer'}}/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2+4} textAnchor="middle" fill="white" fontSize="15" pointerEvents="none">×</text></g>})}
        {devices.map(d=><g key={d.id} onClick={()=>connect(d.id)} style={{cursor:'pointer'}}><rect x={d.x-65} y={d.y-30} width="130" height="60" rx="12" fill={first===d.id?'#0e7490':active===d.id?'#1d4ed8':'#334155'} stroke="#94a3b8" strokeWidth="2"/><text x={d.x} y={d.y+5} textAnchor="middle" fontSize="17" fill="white">{d.name}</text></g>)}
      </svg>
      <p className="text-xs text-slate-400">Click two devices to connect them. Click the red × on a cable to remove it. Select a device to configure it.</p>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className={`${css.panel} space-y-3`}><h4 className="font-semibold">Configuration: {devices.find(d=>d.id===active)?.name}</h4>
        {['ip','mask','gateway','dns'].map(f=><label key={f} className="block text-sm">{f.toUpperCase()}<input className={css.input} readOnly={readOnly} placeholder={f==='mask'?'255.255.255.0':'192.168.1.10'} value={current[f]||''} onChange={e=>configure(f,e.target.value)}/></label>)}
        <label className="block text-sm">Topology notes<textarea className={css.input} rows={3} readOnly={readOnly} value={state.notes||''} onChange={e=>set({notes:e.target.value})}/></label>
      </div>
      <div className={`${css.panel} space-y-3`}><h4 className="font-semibold">Connectivity test</h4><p className="text-sm">PC 1 → PC 2: <strong>{outcome.status}</strong></p><p className="text-xs text-slate-300">{outcome.detail}</p><p className="text-xs text-slate-400">This local test models a simple same-subnet switched path only. It does not simulate real routing, ARP, DNS or network traffic.</p><p className="text-sm">Links: {links.length}</p><label className="block text-sm">Test observations<textarea className={css.input} rows={4} readOnly={readOnly} value={state.test_observations||''} onChange={e=>set({test_observations:e.target.value})}/></label></div>
    </div>
    <p className="text-xs text-amber-200">The displayed connectivity test is instructional feedback only. It does not certify completion or award examination marks.</p>
  </section>;
}

export function renderForm4InteractiveTask({task,value,onChange,readOnly=false,sessionEngine}){
  const engine=task?.engine||task?.configuration?.student?.engine||task?.configuration?.engine;
  if(engine!==sessionEngine)return <div role="alert">Frozen engine mismatch.</div>;
  if(engine==='form4b_hardware')return <HardwareBench task={task} value={value} onChange={onChange} readOnly={readOnly}/>;
  if(engine==='form4c_network')return <NetworkWorkbench task={task} value={value} onChange={onChange} readOnly={readOnly}/>;
  return <div role="alert">No interactive simulation registered for this engine.</div>;
}
