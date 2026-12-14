import AcademyWorkspaceSwitcher from "../../../../security/AcademyWorkspaceSwitcher.jsx";
import DirectorProfile from "./DirectorProfile";
import DirectorWaivers from "./DirectorWaivers";
import DirectorAnnouncements from "./DirectorAnnouncements";
import DirectorSidebar from "./DirectorSidebar";
// FTA_EXAM_CENTRE_V1
import DirectorExaminationCentre from "./DirectorExaminationCentre";
import DirectorTuition from "./DirectorTuition";
import DirectorProfessional from "./DirectorProfessional";
import { BriefcaseBusiness as ProfessionalIcon } from "lucide-react";
import DirectorCurriculum from "./DirectorCurriculum";
import { BookOpen as DirectorCurriculumIcon } from "lucide-react";
import { CalendarDays } from "lucide-react";
import DirectorTimetable from "./DirectorTimetable";
import DirectorAppointments from "./DirectorAppointments";
import DirectorPeople from "./DirectorPeople";
import DirectorApprovalCentre from "./DirectorApprovalCentre";
import DirectorFinancialRecords from "./DirectorFinancialRecords";
import DirectorOverview from "./DirectorOverview";
import {useEffect,useState} from 'react';
import {Link,Navigate,useLocation} from 'react-router-dom';
import {Landmark,LayoutDashboard,ShieldCheck,RefreshCw,LogOut,ArrowUpRight,Wallet,Users,GraduationCap,Menu,Lock} from 'lucide-react';
import {financeRequest} from '../finance/financeApi';
import FinanceWorkspace from '../finance/FinanceWorkspace';
import DirectorFinancialControl from './DirectorFinancialControl';
import {useAcademySession} from '../../../../security/AcademySessionProvider';
import './director.css';
const root='/portal/academy/director';
const crest=import.meta.env.BASE_URL+'branding/crestfirst.JPG';
function amount(v,c){return v==null?'—':new Intl.NumberFormat('en',{style:'currency',currency:c}).format(Number(v));}
export default function DirectorWorkspace(){
 const location=useLocation(), session=useAcademySession();
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[revision,refresh]=useState(0),[currency,setCurrency]=useState('NGN'),[menu,setMenu]=useState(false);
 let user={};try{user=JSON.parse(localStorage.getItem('ab_user')||'{}')||{};}catch{}
 const eligible=user.role==='SUPER_ADMIN'&&!!localStorage.getItem('access_token');
 const financial=location.pathname.endsWith('/finance');
 const examPage=location.pathname.endsWith('/examinations');
    const tuitionPage = location.pathname.endsWith("/tuition");
    // FTA_DIRECTOR_TUITION_NAV_V1

  const curriculumPage = location.pathname.endsWith('/curriculum');
const professionalPage = location.pathname.endsWith('/professional');

  const approvals = location.pathname.endsWith('/approvals');
  const studentsPage = location.pathname.endsWith('/students');
  const teachersPage = location.pathname.endsWith('/teachers');
  const appointmentsPage = location.pathname.endsWith('/appointments');
  const timetablePage = location.pathname.endsWith('/timetable');




 useEffect(()=>{if(!eligible)return;const controller=new AbortController();setLoading(true);setError('');setData(null);financeRequest('dashboard/academy/',{signal:controller.signal}).then(d=>{if(!controller.signal.aborted)setData(d);}).catch(e=>{if(!controller.signal.aborted)setError(e.message);}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return()=>controller.abort();},[eligible,revision]);
 if(!eligible)return <Navigate to="/academy/director/login" replace/>;
 const institution=data?.currencies?.find(x=>x.currency===currency),wallet=institution?.academy_wallets?.find(x=>x.currency===currency);
 const metrics=[['Gross revenue',institution?.gross_revenue,Landmark],['Reconciled revenue',institution?.reconciled_revenue,ShieldCheck],['Available academy balance',wallet?.available,Wallet],['Pending academy earnings',wallet?.pending,Wallet]];
 return <div className="fd-shell"><DirectorSidebar menu={menu} close={()=>setMenu(false)} session={session} crest={crest}/><main className="fd-main"><header className="fd-header"><button className="fd-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Menu/></button><div><b>Executive administration</b><small>Institutional management</small></div><span className="fd-identity"><ShieldCheck size={19}/> {user.full_name||user.first_name||user.email||'Director'}</span><AcademyWorkspaceSwitcher/></header><div className="fd-content">{location.pathname.endsWith("/profile") ? <DirectorProfile/> : location.pathname.endsWith("/announcements") ? <DirectorAnnouncements/> : examPage ? <DirectorExaminationCentre/> : loading?<p role="status">Verifying institutional access…</p>:error?<section className="fd-panel" role="alert"><h2>Unable to access institutional data</h2><p>{error}</p><button onClick={()=>refresh(x=>x+1)}>Retry</button><Link to="/academy/director/login">Sign in again</Link></section>:data&& (tuitionPage ? <><DirectorWaivers/><DirectorTuition/></> :
 professionalPage ? <DirectorProfessional/> : curriculumPage ? <DirectorCurriculum/> :


    timetablePage
      ? <DirectorTimetable/>
      : appointmentsPage
      ? <DirectorAppointments/>

      : studentsPage
      ? <DirectorPeople key="students" role="STUDENT"/>

      : teachersPage
      ? <DirectorPeople key="teachers" role="TEACHER"/>
      : approvals
      ? <DirectorApprovalCentre/>
    :financial?<><DirectorFinancialControl/><FinanceWorkspace type="academy"/></>:<><section className="fd-hero"><div><small>OFFICE OF THE DIRECTOR</small><h1>Executive overview</h1><p>Institutional revenue, financial accountability and academic stewardship.</p><Link to={root+'/finance'}>Open financial centre <ArrowUpRight size={17}/></Link></div><img src={crest} alt=""/></section>{/* FTA_DIRECTOR_INSTITUTIONAL_OVERVIEW_V1 */}<DirectorOverview revision={revision} />
{/* FTA_DIRECTOR_FINANCIAL_RECORDS_UI_V1 */}
<DirectorFinancialRecords /><div className="fd-sectionhead"><div><h2>Institutional finances</h2><p>Live dashboard records · currencies shown separately</p></div><div className="fd-controls"><select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)}><option>NGN</option><option>USD</option></select><button onClick={()=>refresh(x=>x+1)}><RefreshCw size={16}/> Refresh</button></div></div><div className="fd-metrics">{metrics.map(([label,value,Icon])=><article key={label}><Icon size={22}/><span>{label}</span><strong>{amount(value,currency)}</strong></article>)}</div><section className="fd-panel"><h2>Revenue distribution</h2><div className="fd-distribution"><div><GraduationCap/><span>Teacher allocations</span><b>{amount(institution?.teacher_allocations,currency)}</b></div><div><Users/><span>Referral allocations</span><b>{amount(institution?.referral_allocations,currency)}</b></div><div><ShieldCheck/><span>Reconciled payments</span><b>{institution?.reconciled_payments??'—'}</b></div></div><Link to={root+'/finance'}>Manage withdrawals, bank accounts and teaching fulfillment <ArrowUpRight size={16}/></Link></section><p className="fd-note">Balances reflect backend accounting records, not a guarantee of provider cash availability. Estimated earnings are not withdrawable.</p></>)}</div></main></div>;
}
