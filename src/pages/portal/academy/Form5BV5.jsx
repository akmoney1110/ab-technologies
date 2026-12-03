import React,{useState,useRef} from 'react';
import './Form5BV4.css';
import OSWorkstation from './Form5BOSWorkstation';
import Electronics from './Form5BElectronics';
import HardwareInspection from './Form5BInspection';
const pins=[['B+',90,100],['B-',90,240],['S1',250,100],['S2',350,100],['R1',450,100],['R2',450,240],['L+',300,240],['L-',220,240]];
export default function Form5BV5({exam,busy,remaining,onAction}){
 const [i,I]=useState(0),[pending,P]=useState(false),[pin,S]=useState(''),[size,Z]=useState('128'),[account,A]=useState('Student'),[error,E]=useState(''),[confirm,C]=useState(false),[mode,M]=useState(''); const lock=useRef(false); const w=exam.workspace,t=w?.tasks[i]; if(!w)return null;
 async function act(operation,value=''){if(lock.current||busy||remaining<=0)return;lock.current=true;P(true);E('');try{await onAction('action',{revision:w.revision,task_id:i,operation,value:String(value)});}catch(e){E(e.message);}finally{lock.current=false;P(false);}}
 const b=(label,op,v='')=><button disabled={pending||busy||remaining<=0} onClick={()=>act(op,v)}>{label}</button>;
 const choose=(label,op,values)=><label>{label}<select value={t[op]||''} onChange={e=>act(op,e.target.value)}><option value="">Select</option>{values.map(v=><option key={v}>{v}</option>)}</select></label>;
 const connect=p=>{if(!pin){S(p);return;}if(pin!==p)act('wire',pin+'|'+p);S('');};
 return <section className="f5v3"><header><div><small>FIRST TECH ACADEMY · ENGINEERING LAB</small><h2>Form 5B | Hardware engineering</h2></div><strong>{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</strong></header><nav>{w.questions.map((q,j)=><button key={j} className={i===j?'active':''} onClick={()=>{I(j);S('');M('');}}>{q.title} · {q.marks}</button>)}</nav><p>{w.questions[i].prompt}</p>
 {i===1?<OSWorkstation task={t} act={act} disabled={pending||busy||remaining<=0}/>:i===2?<Electronics task={t} workspace={w} act={act} disabled={pending||busy||remaining<=0}/>:<HardwareInspection task={t} items={w.inspection_items} act={act} disabled={pending||busy||remaining<=0}/>}

 <p role="status">{error||w.message}</p><footer>{confirm?<><button onClick={()=>C(false)}>Continue working</button><button disabled={pending||busy} onClick={()=>onAction('submit')}>Confirm final submission</button></>:<button onClick={()=>C(true)}>Review and submit</button>}</footer></section>;
}
