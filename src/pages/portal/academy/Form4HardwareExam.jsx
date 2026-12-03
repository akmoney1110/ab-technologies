import React, { useState } from 'react';
import { Cpu, CircuitBoard, HardDrive, Fan, Power, Monitor, Wrench, ShieldCheck, Activity, LockKeyhole, RotateCcw } from 'lucide-react';

const profiles = {
  form4b_hardware: ['Component identification','Motherboard connections','Memory and storage','Power and cooling','Display troubleshooting'],
  form4b_maintenance: ['Firmware setup','Operating system installation','Device manager','Security and maintenance','Startup diagnosis'],
  form4b_electronics: ['Circuit assembly','Component testing','Digital logic','Power testing','Hardware repair'],
};
const labels = { psu:'Power supply', ram:'RAM', ssd:'SSD', hdd:'HDD', rom:'ROM', cpu_socket:'CPU socket', dimm_slots:'DIMM slots', pcie_slot:'PCIe slot', atx_power:'ATX power connector', current_ma:'Current (mA)', supply_voltage:'Supply voltage (V)', resistance:'Resistance (Ω)', measured_voltage:'Measured voltage (V)', adapter_voltage:'Adapter voltage (V)', esd_protection:'ESD protection' };
const label = k => labels[k] || k.replace(/_/g,' ').replace(/^./,c=>c.toUpperCase());
const equipment = [[CircuitBoard,'Motherboard'],[Cpu,'Processor'],[HardDrive,'Storage'],[Fan,'Cooling'],[Power,'Power supply'],[Monitor,'Display']];
const object = v => v && typeof v==='object' && !Array.isArray(v);
const numeric = new Set(['current_ma','supply_voltage','resistance','measured_voltage','adapter_voltage','resistor_value']);
function Board({selected,setSelected}) {
 return <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
 <svg viewBox="0 0 440 250" className="w-full max-h-64" role="img" aria-label="Illustrative motherboard layout, not a live circuit">
 <rect x="25" y="12" width="390" height="226" rx="12" fill="#17483e" stroke="#478e78" strokeWidth="2"/>
 {Array.from({length:9},(_,i)=><path key={i} d={`M45 ${32+i*22} H395`} stroke="#337567" strokeWidth="1"/>)}
 <rect x="90" y="42" width="112" height="100" rx="5" fill="#82949a" stroke="#d1d5db" strokeWidth="4"/><rect x="106" y="58" width="80" height="68" fill="#334155"/>
 {[0,1,2,3].map(i=><rect key={i} x={235+i*18} y="32" width="10" height="116" rx="2" fill={i%2?'#b7c5d1':'#172554'}/>)}
 {[0,1,2].map(i=><rect key={i} x="65" y={163+i*22} width="220" height="9" rx="2" fill="#cbd5e1"/>)}
 <rect x="365" y="45" width="22" height="94" rx="3" fill="#111827"/>
 {[0,1,2,3].map(i=><rect key={i} x={320+i*19} y="187" width="13" height="30" fill="#334155" stroke="#94a3b8"/>)}
 </svg><div className="grid grid-cols-3 gap-2">{equipment.map(([Icon,name])=><button key={name} type="button" onClick={()=>setSelected(name)} aria-pressed={selected===name} className={`rounded-lg border p-2 text-xs ${selected===name?'border-cyan-400 bg-cyan-950':'border-slate-700 bg-slate-900'}`}><Icon size={20} className="mx-auto mb-1"/>{name}</button>)}</div><p className="mt-3 text-xs text-slate-400">{selected?`Selected reference: ${selected}`:'Select equipment to inspect its category.'} Reference diagram only; not graded.</p></div>
}
function Circuit({state}) {
 return <div className="rounded-xl border border-slate-700 bg-slate-950 p-4"><svg viewBox="0 0 440 210" className="w-full" role="img" aria-label="Illustrative circuit bench"><path d="M70 70 H175 M265 70 H370 V160 H70 V115" stroke="#64748b" strokeWidth="4" fill="none"/><rect x="175" y="53" width="90" height="34" rx="4" fill="#b99b70"/><path d="M195 53 V87 M215 53 V87 M240 53 V87" stroke="#334155" strokeWidth="5"/><path d="M50 90 H90 M58 105 H82" stroke="#cbd5e1" strokeWidth="4"/><circle cx="370" cy="160" r="7" fill="#64748b"/><text x="220" y="30" fill="#94a3b8" textAnchor="middle" fontSize="12">Circuit reference</text></svg><div className="grid grid-cols-2 gap-2">{['power_state','supply_voltage','resistance','current_ma','meter_mode','measured_voltage','output'].filter(k=>state[k]!==undefined && state[k]!=='').map(k=><div key={k} className="rounded-lg bg-slate-900 p-3"><div className="text-xs text-slate-400">{label(k)}</div><div className="break-all font-mono text-cyan-200">{String(state[k])}</div></div>)}</div><p className="mt-3 text-xs text-slate-400">Displays your entered settings, not measured or calculated results.</p></div>
}
export default function Form4HardwareExam({task,configuration,value={},onChange,readOnly=false}) {
 const config=configuration?.student ?? configuration ?? task?.configuration?.student ?? {};
 const fields=Array.isArray(config.fields)?[...new Set(config.fields.filter(f=>typeof f==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(f)))]:[];
 const state=object(value)?value:{};
 const [selected,setSelected]=useState('');
 const [confirm,setConfirm]=useState(false);
 const engine=task?.engine;
 const title=profiles[engine]?.[Number(task?.order)-1];
 const update=(field,answer)=>{if(!readOnly&&fields.includes(field))onChange({...state,[field]:answer});};
 const completed=fields.filter(f=>String(state[f]??'').trim()!=='').length;
 if(!title||!fields.length)return <div role="alert" className="rounded-xl border border-amber-600 p-4 text-amber-200">Hardware task configuration is unavailable. Contact the academy administrator.</div>;
 const maintenance=engine==='form4b_maintenance';
 const electronics=engine==='form4b_electronics';
 return <section className="space-y-4 text-slate-100">
 <header className="rounded-2xl border border-slate-700 bg-slate-900 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Wrench className="text-cyan-300"/><div><div className="text-xs uppercase tracking-widest text-slate-400">Form 4B · Examination workstation</div><h3 className="text-lg font-semibold">{title}</h3></div></div><span className="rounded-lg bg-slate-800 px-3 py-2 text-sm">{completed}/{fields.length} entered</span></div><div className="mt-4 h-1.5 rounded-full bg-slate-800"><div className="h-full rounded-full bg-cyan-500" style={{width:`${completed/fields.length*100}%`}}/></div></header>
 <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><div className="space-y-3">
 {maintenance?<div className="rounded-xl border border-slate-700 bg-slate-950 p-4"><div className="flex items-center gap-2 border-b border-slate-700 pb-3 font-mono text-sm text-cyan-200"><Monitor size={18}/> {title.toUpperCase()}</div><div className="mt-3 space-y-2">{fields.map(f=><div key={f} className="flex flex-wrap justify-between gap-2 rounded bg-slate-900 p-3 font-mono text-xs"><span className="text-slate-400">{label(f)}</span><span className="break-all text-cyan-200">{String(state[f]??'—')||'—'}</span></div>)}</div><p className="mt-4 text-xs text-slate-400">Configuration summary. No real operating system or firmware is modified.</p></div>:electronics?<Circuit state={state}/>:<Board selected={selected} setSelected={setSelected}/>}
 {object(config.scenario)&&<details className="rounded-xl border border-slate-700 bg-slate-900 p-4"><summary className="cursor-pointer text-sm font-semibold">Scenario information</summary><pre className="mt-3 whitespace-pre-wrap break-words text-xs text-slate-300">{JSON.stringify(config.scenario,null,2)}</pre></details>}
 </div><div className="rounded-xl border border-slate-700 bg-slate-900 p-4"><div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-cyan-300"/><h4 className="font-semibold">Configuration and examination evidence</h4></div><fieldset disabled={readOnly} className="space-y-4">{fields.map(f=><label key={f} className="block"><span className="mb-1.5 block text-sm text-slate-300">{label(f)}</span><input type="text" inputMode={numeric.has(f)?'decimal':'text'} maxLength={1000} autoComplete="off" spellCheck={false} value={String(state[f]??'')} onChange={e=>update(f,e.target.value)} className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-sm text-white outline-none focus:border-cyan-400 disabled:opacity-70" placeholder="Enter configuration or observation"/></label>)}</fieldset><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs text-slate-400"><ShieldCheck size={16}/> Marked only by the server</span>{!readOnly&&<button type="button" onClick={()=>setConfirm(true)} className="flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-xs"><RotateCcw size={14}/> Clear task</button>}</div>{confirm&&!readOnly&&<div role="alert" className="mt-3 rounded-lg border border-amber-700 p-3 text-sm">Clear all answers for this task?<div className="mt-2 flex gap-3"><button type="button" onClick={()=>{const next={...state};fields.forEach(f=>delete next[f]);delete next.__reviewed;onChange(next);setConfirm(false);}} className="rounded bg-rose-900 px-3 py-2">Clear</button><button type="button" onClick={()=>setConfirm(false)} className="rounded bg-slate-700 px-3 py-2">Cancel</button></div></div>}</div></div>
 {readOnly&&<p className="flex items-center gap-2 text-sm text-slate-400"><LockKeyhole size={16}/> Examination locked</p>}
 </section>;
}
