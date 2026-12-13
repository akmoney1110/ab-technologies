import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {GraduationCap,ArrowRight,CalendarDays,UserRound,ShieldCheck} from 'lucide-react';
import {API_BASE_URL} from '../../../config/site.js';
import './student-faculty.css';
export default function StudentFaculty({compact=false,form,term}){
 const [data,setData]=useState(null),[error,setError]=useState('');
 useEffect(()=>{let active=true;const controller=new AbortController();async function load(){try{const u=JSON.parse(localStorage.getItem('ab_user')||'{}');const token=localStorage.getItem('access_token')||localStorage.getItem('access')||u.access_token||u.access||u.token;const r=await fetch(`${API_BASE_URL.replace(/\/$/,'')}/api/learning/student/schedule/`,{signal:controller.signal,headers:{Authorization:`Bearer ${token}`}});if(!r.ok)throw Error('Unable to load faculty information.');const result=await r.json();if(active){setData(result);setError('')}}catch(e){if(active&&e.name!=='AbortError')setError(e.message)}}load();const timer=setInterval(load,30000);return()=>{active=false;controller.abort();clearInterval(timer)}},[]);
 const rows=data?.assignments||[];
 if(compact){
  const assigned=rows.find(a=>String(a.form)===String(form)&&String(a.term)===String(term));
  if(!assigned?.teacher||error)return null;
  return <Link to="/portal/academy/faculty" title="View assigned teacher profile" className="inline-flex items-center gap-2 text-[#E4CFA8] font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"><UserRound size={15} aria-hidden="true"/><span>{assigned.teacher}</span><ArrowRight size={13} aria-hidden="true"/></Link>;
 }

 return <section className={'fta-faculty-student '+(compact?'ffs-compact':'')}><header><div><small><GraduationCap size={17}/> FIRST TECH ACADEMY · FACULTY</small><h2>{compact?'Your academic faculty':'My faculty'}</h2><p>Meet the teachers assigned to your learning journey.</p></div>{compact&&<Link to="/portal/academy/faculty">View faculty <ArrowRight size={17}/></Link>}</header>{error&&<p role="alert">{error}</p>}{!data&&!error&&<p role="status">Loading faculty…</p>}{data&&!rows.length&&<p>No eligible active Live Teacher term. Personal faculty assignments are available for eligible Live Teacher students.</p>}<div className="ffs-grid">{rows.map((a,i)=><article key={i}><div className="ffs-person">{a.faculty?.photo?<img alt="" src={'data:image/jpeg;base64,'+a.faculty.photo}/>:<div className="ffs-avatar"><UserRound size={30}/></div>}<div><small>{a.form} · Term {a.term}</small><h3>{a.teacher||'Teacher not yet assigned'}</h3>{a.faculty&&<p><ShieldCheck size={15}/> Active academy appointment</p>}</div></div>{a.faculty&&!compact&&<><dl><dt>Faculty reference</dt><dd>{a.faculty.reference}</dd><dt>Assigned since</dt><dd>{new Date(a.faculty.assigned_at).toLocaleDateString('en-GB',{timeZone:'Africa/Lagos'})}</dd></dl><h4>Your scheduled subjects</h4>{(data.timetable||[]).filter(t=>t.form===a.form&&t.term===a.term&&t.teacher===a.teacher).map(t=><div className="ffs-session" key={t.id}><strong>{t.subject}</strong><span>{t.day} · {t.start}–{t.end} WAT</span></div>)}</>}<Link className="ffs-link" to="/portal/academy/timetable"><CalendarDays size={16}/> My timetable <ArrowRight size={15}/></Link></article>)}</div></section>
}
