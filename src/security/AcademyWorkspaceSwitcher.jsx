import {useEffect,useState} from 'react';
import {useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeftRight} from 'lucide-react';
import {API_BASE_URL} from '../config/site.js';
import {useAcademySession} from './AcademySessionProvider.jsx';
import './workspaceSwitcher.css';
export default function AcademyWorkspaceSwitcher(){
 const session=useAcademySession(), location=useLocation(), navigate=useNavigate();
 const [items,setItems]=useState([]),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{setItems([]);setError(false);if(session?.state!=='active')return;const c=new AbortController();
 fetch(`${(API_BASE_URL||'http://127.0.0.1:8000').replace(/\/$/,'')}/api/auth/academy/workspaces/`,{headers:{Authorization:`Bearer ${localStorage.getItem('access_token')}`},cache:'no-store',signal:c.signal}).then(async r=>{if(!r.ok)throw Error('Workspace access unavailable');return r.json()}).then(d=>{if(!c.signal.aborted)setItems(d.workspaces||[])}).catch(()=>{if(!c.signal.aborted)setError(true)});return ()=>c.abort();},[session?.state,location.pathname,retry]);
 const current=items.filter(i=>location.pathname===i.path||location.pathname.startsWith(i.path+'/')).sort((a,b)=>b.path.length-a.path.length)[0];
 return <div className="fta-workspace-switch"><ArrowLeftRight size={17}/>{error?<button type="button" onClick={()=>setRetry(v=>v+1)}>Retry workspaces</button>:<select aria-label="Switch workspace" value={current?.path||''} disabled={!items.length} onChange={e=>{if(items.some(i=>i.path===e.target.value))navigate(e.target.value)}}><option value="" disabled>Switch workspace</option>{items.map(i=><option key={i.key} value={i.path}>{i.label}{current?.key===i.key?' · Current':''}</option>)}</select>}</div>;
}
