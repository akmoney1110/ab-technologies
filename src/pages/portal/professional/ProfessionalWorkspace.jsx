// FTA_PROFESSIONAL_PROFILE_V1
import ProfessionalProfile from './pages/ProfessionalProfile.jsx';
import { UserRound as ProfileUserIcon } from 'lucide-react';

// FTA_PREMIUM_HEADER_V1
import ProfessionalHeader from
    './navigation/ProfessionalHeader.jsx';

// FTA_SIGNATURE_DASHBOARD_V1
import SignatureDashboard from './pages/SignatureDashboard.jsx';

import {
    LayoutDashboard,
    Compass,
    BookOpen,
    Video,
    PlayCircle,
    ChartNoAxesColumn,
    ClipboardCheck,
    FolderKanban,
    Award,
} from 'lucide-react';

// FTA_CLASSROOM_WORKSPACE_V1
import ProfessionalClassroomDashboard from
    './components/ProfessionalClassroomDashboard.jsx';

// FTA_GRADUATION_WORKSPACE_V1
import ProfessionalGraduation from './components/ProfessionalGraduation.jsx';
// FTA_FINAL_PROJECT_WORKSPACE_V1
import ProfessionalProject from './components/ProfessionalProject.jsx';
// FTA_FINAL_EXAM_WORKSPACE_V1
import ProfessionalFinalExam from './components/ProfessionalFinalExam.jsx';
import ProfessionalResults from './components/ProfessionalResults.jsx';
import {hasStudyMaterials} from './components/ProfessionalTeaching.jsx';
import ProfessionalLesson from './components/ProfessionalLesson.jsx';
import {useEffect,useState,useRef} from 'react';
import {Link,useParams,useLocation} from 'react-router-dom';
import {useAcademySession} from '../../../security/AcademySessionProvider.jsx';
import {request} from './services/professionalApi.js';
import './styles/portal.css';
const root='/portal/academy/professional';
const lessonUrl=id=>`${root}/lessons/${id}`;
const loadGraduation=()=>request('graduation/');
// FTA_ACADEMIC_PROGRESS_V1
function Modules({modules,lessonId}) {
    return (
        <div className="fp-modules">
            {modules.map((m,i)=>(
                <details
                    key={m.id}
                    open={
                        m.lessons.some(
                            l=>String(l.id)===lessonId
                        ) || undefined
                    }
                    className={
                        m.unlocked ? '' : 'fp-module-locked'
                    }
                >
                    <summary>
                        <span className="fp-number">
                            {String(i+1).padStart(2,'0')}
                        </span>

                        <span>
                            {m.title}
                            <small>
                                {m.completed_lessons} of
                                {' '}{m.total_lessons} completed
                            </small>
                        </span>

                        <span className={
                            `fp-module-state ${
                                m.completed
                                    ? 'fp-state-completed'
                                    : ''
                            }`
                        }>
                            {m.completed
                                ? 'Completed'
                                : m.unlocked
                                    ? 'Unlocked'
                                    : 'Locked'}
                        </span>
                    </summary>

                    {m.unlocked && (
                        <div className="fp-module-progress">
                            <progress
                                value={Number(m.academic_progress)}
                                max={100}
                            />
                            <small>
                                {Number(m.academic_progress)}%
                                completed
                            </small>
                        </div>
                    )}

                    {m.lessons.map(l=>l.unlocked?(
                        <Link
                            aria-current={
                                String(l.id)===lessonId
                                    ? 'page'
                                    : undefined
                            }
                            key={l.id}
                            to={lessonUrl(l.id)}
                        >
                            <span>
                                {l.completed?'✓':'○'}
                            </span>
                            <span>
                                {l.title}
                                <small>
                                    {l.completed
                                        ? 'Completed'
                                        : l.status==='ASSESSMENT_REQUIRED'
                                            ? 'Assessment required'
                                            : l.status==='ASSESSMENT_PENDING'
                                                ? 'Assessment pending publication'
                                                : l.progress>0
                                                    ? 'In progress'
                                                    : 'Not started'}
                                </small>
                            </span>
                        </Link>
                    ):(
                        <div
                            className="fp-locked-lesson"
                            key={l.id}
                            aria-disabled="true"
                        >
                            <span>🔒</span>
                            <span>{l.title}</span>
                        </div>
                    ))}
                </details>
            ))}
        </div>
    );
}

export default function ProfessionalWorkspace(){
 const {lessonId}=useParams();
 const location=useLocation();
 const page=location.pathname.replace(/\/$/,'');
 const classroomPage =
     page === root &&
     new URLSearchParams(location.search)
         .get('view') === 'classrooms';

 const signatureView =
     new URLSearchParams(location.search).get('view')
     || 'overview';

 const signaturePage =
     page === root &&
     ['overview','explore'].includes(signatureView);

 const finalPage=page===`${root}/final-examination`;
 const projectPage=page===`${root}/project`;
 const graduationPage=page===`${root}/graduation`;
 const resultsPage=page===`${root}/results`; const security=useAcademySession();
 const [data,setData]=useState(null),[lesson,setLesson]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0),[menu,setMenu]=useState(false),[tab,setTab]=useState('overview');
 const current=useRef(null); current.current=lessonId; const saving=useRef(false);
 useEffect(()=>{const c=new AbortController();setData(null);setLesson(null);setError('');setMenu(false);if(security?.state!=='active')return ()=>c.abort();Promise.all([request('',{signal:c.signal}),lessonId?request(`lessons/${lessonId}/`,{signal:c.signal}):null]).then(([d,l])=>{if(!c.signal.aborted){setData(d);setLesson(l)}}).catch(e=>{if(!c.signal.aborted)setError(e.message)});return ()=>c.abort()},[lessonId,retry,security?.state]);
 const all=data?.modules.flatMap(m=>m.lessons)||[];
 const read=data?.reading_completed||0;
 const completed=data?.completed_lessons||0;
 const percent=Number(data?.academic_progress||0);
 const index=all.findIndex(l=>String(l.id)===lessonId);
 const next=all.find(
     l=>l.id===data?.next_lesson_id && l.unlocked
 );

 async function refreshProgress(){
     const id=lessonId;

     try {
         const fresh=await request('');

         if(current.current!==id)return;

         setData(fresh);

         const currentLesson=fresh.modules
             .flatMap(m=>m.lessons)
             .find(l=>String(l.id)===id);

         if(currentLesson){
             setLesson(previous=>previous?{
                 ...previous,
                 ...currentLesson,
                 academic_status:currentLesson.status,
             }:previous);
         }
     }catch(e){
         if(current.current===id)setError(e.message);
     }
 }

 async function save(){if(saving.current||!hasStudyMaterials(lesson))return; saving.current=true;setBusy(true);setError('');const id=lessonId;try{const p=await request(`lessons/${id}/`,{method:'PUT',body:JSON.stringify({progress:100})});if(current.current===id){setLesson(l=>l?{...l,...p}:l);setData(d=>d?{...d,modules:d.modules.map(m=>({...m,lessons:m.lessons.map(l=>String(l.id)===id?{...l,...p}:l)}))}:d);await refreshProgress()}}catch(e){setError(e.message)}finally{saving.current=false;setBusy(false)}}
 return <div className={`fp-shell ${lessonId ? 'fls-lesson-route' : ''}`}>
<ProfessionalHeader
    data={data}
    security={security}
    menu={menu}
    setMenu={setMenu}
    onError={setError}
/>
<div className="fp-body"><aside className={`fp-sidebar ${menu?'fp-open':''}`}>
<small>PERSONAL WORKSPACE</small>

<Link
    to={root}
    aria-current={
        signaturePage && signatureView==='overview'
            ? 'page' : undefined
    }
    onClick={()=>setMenu(false)}
>
    <LayoutDashboard size={18}/> Overview
</Link>

<Link
    to={`${root}?view=programme`}
    aria-current={
        page===root && signatureView==='programme'
            ? 'page' : undefined
    }
    onClick={()=>{
        setTab('programme');
        setMenu(false);
    }}
>
    <BookOpen size={18}/> My learning
</Link>

<Link
    to={`${root}?view=explore`}
    aria-current={
        signatureView==='explore' && page===root
            ? 'page' : undefined
    }
    onClick={()=>setMenu(false)}
>
    <Compass size={18}/> Discover courses
</Link>

{next && (
    <Link
        to={lessonUrl(next.id)}
        onClick={()=>setMenu(false)}
    >
        <PlayCircle size={18}/> Continue learning
    </Link>
)}

<Link
    to={`${root}?view=classrooms`}
    aria-current={classroomPage?'page':undefined}
    onClick={()=>setMenu(false)}
>
    <Video size={18}/> Live classroom
</Link>

<small>ACADEMIC CENTRE</small>

<Link
    to={`${root}/results`}
    aria-current={resultsPage?'page':undefined}
    onClick={()=>setMenu(false)}
>
    <ChartNoAxesColumn size={18}/> Academic performance
</Link>

<Link
    to={`${root}/final-examination`}
    aria-current={finalPage?'page':undefined}
    onClick={()=>setMenu(false)}
>
    <ClipboardCheck size={18}/> Examinations
</Link>

<Link
    to={`${root}/project`}
    aria-current={projectPage?'page':undefined}
    onClick={()=>setMenu(false)}
>
    <FolderKanban size={18}/> Professional project
</Link>

<Link
    to={`${root}/graduation`}
    aria-current={graduationPage?'page':undefined}
    onClick={()=>setMenu(false)}
>
    <Award size={18}/> Qualifications
</Link>

<small>ACCOUNT & SECURITY</small>

<Link
    to={`${root}?view=profile`}
    aria-current={
        page===root && signatureView==='profile'
            ? 'page' : undefined
    }
    onClick={()=>setMenu(false)}
>
    <ProfileUserIcon size={18}/> My profile
</Link>
<div className="fp-account"><button onClick={()=>security?.lock()}>Lock screen</button><button onClick={()=>security?.logout().catch(e=>setError(e.message))}>Sign out</button></div></aside><main className="fp-main">{error&&<div role="alert" className="fp-error">{error} <button onClick={()=>setRetry(v=>v+1)}>Retry</button></div>}{!data&&!error&&<p role="status">Loading your programme…</p>}{page === root &&
      signatureView === 'profile' &&
      security?.state === 'active' && (
        <ProfessionalProfile
          data={data}
          security={security}
        />
      )}

      {data&&signatureView!=='profile'&&(signaturePage
        ? <SignatureDashboard
            key={signatureView}
            data={data}
            next={next}
            all={all}
            view={signatureView}
          />
        : classroomPage
        ? <ProfessionalClassroomDashboard
            accessibleLessonId={
                all.find(l=>l.unlocked)?.id
            }
          />
        : graduationPage
        ? <ProfessionalGraduation loadGraduation={loadGraduation}/>
        : projectPage?<ProfessionalProject/>:finalPage?<ProfessionalFinalExam/>:resultsPage?<ProfessionalResults/>:lessonId?<ProfessionalLesson key={lessonId} {...{data,lesson,lessonId,all,index,busy,save,Modules,refreshProgress}}/>:<><p className="fp-kicker">PROFESSIONAL STUDENT PORTAL</p><h1>{tab==='programme'?'My programme':`Welcome back, ${data.name}`}</h1><section className="fp-hero"><small>{data.department}</small><h2>{data.title}</h2><p>Build your expertise, one lesson at a time.</p><div className="fp-progress-label"><span>Academic progress</span><strong>{percent}%</strong></div><progress value={percent} max={100}/>{next&&<Link className="fp-primary" to={lessonUrl(next.id)}>Continue learning →</Link>}</section><div className="fp-stats">{[[data.modules.length,'Modules'],[all.length,'Lessons'],[completed,'Lessons completed'],[`${percent}%`,'Academic progress']].map(([n,t])=><section key={t}><strong>{n}</strong><small>{t}</small></section>)}</div><section className="fp-academic-summary">
        <div>
            <small>Modules completed</small>
            <strong>{data.completed_modules}/{data.total_modules}</strong>
        </div>
        <div>
            <small>Reading progress</small>
            <strong>{data.reading_progress}%</strong>
        </div>
        <div>
            <small>Final examination</small>
            <strong>
                {data.final_exam_academic_eligible
                    ? 'Academic requirements met'
                    : 'Locked'}
            </strong>
        </div>
    </section>
    <h2>Programme curriculum</h2><Modules modules={data.modules}/></>)}</main></div></div>
}
