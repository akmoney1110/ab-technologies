import React, { useState } from 'react';
const A='form5a_backend', B='form5b_servers', C='form5c_security';
const schemas={
  "form5a_backend": [
    [
      "app",
      "model",
      "relationship",
      "deletion",
      "lookup"
    ],
    [
      "select_names",
      "filter_orders",
      "join_orders",
      "group_orders",
      "create_index"
    ],
    [
      "method",
      "created",
      "unauthenticated",
      "forbidden",
      "permission"
    ],
    [
      "minimum",
      "exception",
      "status",
      "transaction",
      "encoding"
    ],
    [
      "cache",
      "queue",
      "ttl",
      "status",
      "schema"
    ]
  ],
  "form5b_servers": [
    [
      "chassis",
      "units",
      "memory",
      "psus",
      "drives"
    ],
    [
      "capacity",
      "surviving",
      "raid",
      "management",
      "boot"
    ],
    [
      "load",
      "budget",
      "intake",
      "ups",
      "grounding"
    ],
    [
      "hypervisor",
      "block",
      "file",
      "direct",
      "backup"
    ],
    [
      "projected",
      "upgrade",
      "slot",
      "action",
      "document"
    ]
  ],
  "form5c_security": [
    [
      "web_zone",
      "db_zone",
      "policy",
      "transport",
      "port"
    ],
    [
      "vpn",
      "aaa",
      "wireless",
      "admin",
      "disabled"
    ],
    [
      "detect",
      "prevent",
      "firmware",
      "service",
      "scope"
    ],
    [
      "snmp",
      "logging",
      "containment",
      "evidence",
      "recovery"
    ],
    [
      "language",
      "tool",
      "format",
      "vcs",
      "recovery"
    ]
  ]
};
const labels={select_names:"Select customer names",filter_orders:"Filter order totals",join_orders:"Join customers and orders",group_orders:"Group order totals",create_index:"Create customer index",units:"Rack units (U)",capacity:"Usable capacity (TB)",load:"Total load (W)",budget:"Minimum supply (W)",projected:"Projected RAM (GiB)",upgrade:"Upgrade RAM (GiB)",ttl:"Cache TTL (seconds)",created:"Creation HTTP status",unauthenticated:"Unauthenticated HTTP status",forbidden:"Forbidden HTTP status",snmp:"SNMP version",current_ma:'Load current (mA)',load_mw:'Load power (mW)',drop_v:'Regulator voltage drop (V)',regulator_mw:'Regulator dissipation (mW)',resistance:'Resistance (Ω)',voltage:'Logic voltage (V)',next_q:'Next Q',not_a:'NOT A',adc_channel:'ADC channel',i2c_address:'I2C address',spi_mode:'SPI mode',mode:'Permission mode (octal)',address:'Server address (CIDR)',ssh_source:'Allowed SSH source',password_auth:'PasswordAuthentication',root_login:'PermitRootLogin',install:'Package installation command',list:'File listing command',backup:'Backup command',logs:'Log inspection command',status:'Service status command',dns:'DNS server',jsx:'React JSX',html:'HTML',css:'CSS',javascript:'JavaScript',typescript:'TypeScript'};
const label=f=>labels[f]||f.replace(/_/g,' ').replace(/^./,x=>x.toUpperCase());
const input='w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-slate-100 focus:ring-2 focus:ring-sky-400 focus:outline-none';
export default function Form5Term3Exam({task,configuration,value={},onChange,readOnly=false}){
 const [active,setActive]=useState('');
 const engine=task.engine, fields=configuration?.fields, expected=schemas[engine]?.[Number(task.order)-1];
 if(!expected||!Array.isArray(fields)||JSON.stringify(fields)!==JSON.stringify(expected)||configuration.activity!==`${engine}_${task.order}`)return <p role="alert">Unsupported examination configuration. Contact the academy.</p>;
 const selected=fields.includes(active)?active:fields[0], software=engine===A && Number(task.order)===2;
 const get=f=>String(value[f]??'');
 const update=(f,v)=>{if(!readOnly&&fields.includes(f))onChange({...value,[f]:v});};
 const filled=fields.filter(f=>get(f).trim()).length;
 return <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 space-y-5">
 <header className="flex flex-wrap justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-sky-300">{engine===A?'Backend engineering & SQL studio':engine===B?'Server hardware & reliability':'Network security & infrastructure'}</p><h2 className="text-xl font-semibold">{task.title}</h2></div><div className="text-sm text-slate-300">Task {task.order} · {task.max_marks} marks · {filled}/{fields.length} entered</div></header>
 <div className="h-1 rounded bg-slate-700"><div className="h-1 rounded bg-sky-500" style={{width:`${100*filled/fields.length}%`}}/></div>
 <div className="rounded-xl bg-slate-800 p-4 whitespace-pre-wrap leading-7 text-sm">{task.instructions}</div>
 {software?<><div role="tablist" aria-label="Source editors" className="flex gap-2 flex-wrap">{fields.map(f=><button type="button" role="tab" aria-selected={selected===f} key={f} onClick={()=>setActive(f)} className={'rounded-lg px-4 py-2 '+(selected===f?'bg-sky-800':'bg-slate-800')}>{label(f)}{get(f).trim()?' •':''}</button>)}</div><label className="block text-sm" htmlFor={`source-${task.task_id}`}>{label(selected)} source</label><textarea id={`source-${task.task_id}`} className={input+' min-h-[420px] font-mono text-sm leading-6'} value={get(selected)} readOnly={readOnly} maxLength={30000} spellCheck={false} autoCapitalize="off" onChange={e=>update(selected,e.target.value)} onKeyDown={e=>{if(e.key==='Tab'&&!readOnly){e.preventDefault();const el=e.currentTarget,start=el.selectionStart;const next=el.value.slice(0,start)+'  '+el.value.slice(el.selectionEnd);if(next.length<=30000){update(selected,next);requestAnimationFrame(()=>el.setSelectionRange(start+2,start+2));}}}}/><p className="text-xs text-slate-400">{get(selected).length}/30000 characters · SQL is evaluated on submission against a disposable database. No live execution here.</p></>:<><div className="rounded-lg border border-slate-700 p-3 text-sm text-slate-300">{engine===B?'Server configuration worksheet — no physical equipment is controlled.':engine===C?'Fictional network configuration worksheet — no external systems are accessed.':'Backend configuration worksheet — no Django application is executed.'}</div><div className="grid gap-4 md:grid-cols-2">{fields.map((f,i)=><label key={f} className="block space-y-2 text-sm"><span className="text-slate-300">{String(i+1).padStart(2,'0')} · {label(f)}</span><input className={input+(engine===C?' font-mono':'')} value={get(f)} readOnly={readOnly} maxLength={500} spellCheck={false} autoComplete="off" autoCapitalize="off" onChange={e=>update(f,e.target.value)}/></label>)}</div></>}
 <footer className="flex flex-wrap justify-between items-center gap-3 border-t border-slate-700 pt-4 text-xs text-slate-400"><span>{readOnly?'Read-only examination.':'Responses are saved by the existing examination workspace.'} Grading is server-side.</span><button type="button" disabled={readOnly} className="rounded-lg border border-slate-600 px-3 py-2 disabled:opacity-50" onClick={()=>{if(!readOnly&&window.confirm('Clear responses for this task?'))onChange(Object.fromEntries(Object.entries(value).filter(([k])=>!fields.includes(k))));}}>Clear task</button></footer>
 </section>;
}
