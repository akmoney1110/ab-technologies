import {useState, useEffect, useRef} from 'react';
import {
    GraduationCap, Clock, ShieldCheck, Flag,
    CheckCircle2, LockKeyhole, AlertCircle,
    ArrowLeft, ArrowRight, RefreshCw
} from 'lucide-react';

import {request} from '../services/professionalApi.js';
import {useAcademySession} from '../../../../security/AcademySessionProvider.jsx';
import '../styles/final-exam.css';

const base = 'final-examination/';

const post = (path, body = {}) => request(path, {
    method: 'POST',
    body: JSON.stringify(body),
});

function normalize(answers) {
    return Object.fromEntries(
        Object.keys(answers || {}).sort()
            .filter(k => answers[k]?.length)
            .map(k => [k, [...answers[k]].sort((a,b)=>a-b)])
    );
}

const same = (a,b) =>
    JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));

function formatTime(seconds) {
    return [
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60,
    ].map(n => String(n).padStart(2,'0')).join(':');
}

function storageKey(reference) {
    const token = localStorage.getItem('access_token');
    const payload = JSON.parse(atob(
        token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')
    ));

    return `fta-final-v1:${payload.user_id}:${reference}`;
}

export default function ProfessionalFinalExam() {
    const security = useAcademySession();

    const [info,setInfo] = useState(null);
    const [session,setSession] = useState(null);
    const [result,setResult] = useState(null);
    const [answers,setAnswers] = useState({});
    const [flags,setFlags] = useState({});
    const [index,setIndex] = useState(0);
    const [busy,setBusy] = useState(false);
    const [error,setError] = useState('');
    const [conflict,setConflict] = useState(false);
    const [saveStatus,setSaveStatus] = useState('');
    const [confirm,setConfirm] = useState('');
    const [remaining,setRemaining] = useState(0);

    const active = useRef(null);
    const draft = useRef({answers:{},revision:0,dirty:false});
    const deadline = useRef(0);
    const running = useRef(null);
    const operation = useRef(false);
    const blocked = useRef(false);
    const mounted = useRef(false);
    const securityState = useRef(security?.state);
    securityState.current = security?.state;

    function available() {
        return mounted.current &&
            securityState.current === 'active';
    }

    function persist() {
        if (!active.current) return;

        try {
            sessionStorage.setItem(
                storageKey(active.current.reference),
                JSON.stringify(draft.current)
            );
        } catch {
            setSaveStatus(
                'Local storage unavailable — keep this page open'
            );
        }
    }

    function updateClock(data) {
        deadline.current = performance.now() + Math.max(
            0,
            Date.parse(data.expires_at) -
            Date.parse(data.server_time)
        );

        setRemaining(Math.max(
            0,
            Math.ceil((deadline.current-performance.now())/1000)
        ));
    }

    function finish(data) {
        try {
            sessionStorage.removeItem(storageKey(data.reference));
        } catch {}

        active.current = null;
        setSession(null);
        setResult(data);
        setConfirm('');
        setConflict(false);
        setSaveStatus('Examination finalized');
    }

    function recover(data, discardLocal = false) {
        if (!available()) return;

        if (data.status !== 'ACTIVE') {
            finish(data);
            return;
        }

        if (!Array.isArray(data.questions)) {
            throw new Error('Examination requires recovery.');
        }

        let local = null;

        try {
            local = JSON.parse(
                sessionStorage.getItem(
                    storageKey(data.reference)
                ) || 'null'
            );
        } catch {}

        const server = normalize(data.answers);
        let next = server;
        let dirty = false;
        let changed = false;

        if (!discardLocal && local?.dirty &&
            !same(local.answers,server)) {

            if (local.revision === data.revision) {
                next = normalize(local.answers);
                dirty = true;
            } else {
                changed = true;
            }
        }

        active.current = data;

        draft.current = {
            answers:next,
            revision:data.revision,
            dirty,
        };

        blocked.current = changed;

        setAnswers(next);
        setConflict(changed);
        setSession(data);
        setResult(null);
        setIndex(0);
        updateClock(data);

        setSaveStatus(
            changed ? 'Newer server answers detected' :
            dirty ? 'Pending answers recovered' :
            'All answers saved'
        );

        if (!changed) persist();
    }

    async function load(signal) {
        const data = await request(base,{signal});

        if (signal?.aborted || !available()) return;

        setInfo(data);

        if (data.active_attempt_reference) {
            const recovered = await post(
                `${base}${data.active_attempt_reference}/resume/`
            );

            if (!signal?.aborted) recover(recovered);

        } else if (data.latest_attempt_reference) {
            const previous = await post(
                `${base}${data.latest_attempt_reference}/resume/`
            );

            if (!signal?.aborted && available()) {
                if (previous.status === 'ACTIVE') {
                    recover(previous);
                } else {
                    finish(previous);
                }
            }
        }
    }

    useEffect(()=>{
        mounted.current = true;

        const controller = new AbortController();

        if (security?.state === 'active') {
            setError('');

            load(controller.signal).catch(e=>{
                if (!controller.signal.aborted)
                    setError(e.message);
            });
        }

        return ()=>{
            mounted.current = false;
            controller.abort();
        };
    },[security?.state]);

    async function flush() {
        if (running.current) return running.current;

        if (!available() || !active.current ||
            blocked.current) return null;

        const reference = active.current.reference;

        running.current = (async()=>{
            while (
                available() &&
                active.current?.reference === reference &&
                draft.current.dirty &&
                !blocked.current &&
                performance.now() < deadline.current
            ) {
                const sending = normalize(draft.current.answers);
                const revision = draft.current.revision;

                setSaveStatus('Saving answers…');

                try {
                    const saved = await request(
                        `${base}${reference}/draft/`,
                        {
                            method:'PUT',
                            body:JSON.stringify({
                                answers:sending,
                                revision,
                            }),
                        }
                    );

                    if (!available()) return null;

                    if (saved.status !== 'ACTIVE') {
                        finish(saved);
                        return saved;
                    }

                    updateClock(saved);

                    draft.current.revision = saved.revision;

                    if (same(draft.current.answers,sending)) {
                        draft.current.answers =
                            normalize(saved.answers);

                        draft.current.dirty = false;

                        setAnswers(draft.current.answers);
                    }

                    persist();

                    setSaveStatus(
                        draft.current.dirty
                            ? 'Saving answers…'
                            : 'All answers saved'
                    );

                } catch(e) {
                    if (e.status === 409) {
                        blocked.current = true;
                        setConflict(true);
                        setSaveStatus('Newer server answers detected');
                    } else {
                        setSaveStatus(
                            'Not synchronized — reconnect to save'
                        );
                    }

                    throw e;
                }
            }

            return draft.current;
        })();

        try {
            return await running.current;
        } finally {
            running.current = null;
        }
    }

    async function resume(discardLocal = false) {
        if (!active.current || !available()) return;

        if (running.current)
            await running.current.catch(()=>{});

        const reference = active.current?.reference;
        if (!reference) return;

        const data = await post(
            `${base}${reference}/resume/`
        );

        recover(data,discardLocal);
    }

    useEffect(()=>{
        if (!session || security?.state !== 'active') return;

        const timer = setInterval(()=>{
            setRemaining(Math.max(
                0,
                Math.ceil(
                    (deadline.current-performance.now())/1000
                )
            ));
        },250);

        const synchronize = ()=>{
            if (!operation.current)
                flush().catch(()=>{});
        };

        const autosave = setInterval(synchronize,1500);

        window.addEventListener('online',synchronize);

        return ()=>{
            clearInterval(timer);
            clearInterval(autosave);
            window.removeEventListener('online',synchronize);
        };
    },[session,security?.state]);

    useEffect(()=>{
        if (!session || remaining !== 0 ||
            security?.state !== 'active') return;

        let stopped = false;

        const finalize = async()=>{
            if (stopped || operation.current) return;

            operation.current = true;
            setBusy(true);

            try {
                await resume();
            } catch {
                if (!stopped) setError(
                    'Time has ended. Reconnecting to retrieve your result.'
                );
            } finally {
                operation.current = false;
                if (!stopped) setBusy(false);
            }
        };

        finalize();

        const timer = setInterval(finalize,5000);

        return ()=>{
            stopped = true;
            clearInterval(timer);
        };
    },[session,remaining,security?.state]);

    async function start() {
        if (operation.current || !available() ||
            !info?.can_start) return;

        operation.current = true;
        setBusy(true);
        setError('');

        try {
            const data = await post(`${base}start/`,{
                assessment_id:info.assessment_id,
            });

            setFlags({});
            recover(data);
            setConfirm('');

        } catch(e) {
            setError(e.message);
        } finally {
            operation.current = false;
            setBusy(false);
        }
    }

    const questions = session?.questions || [];
    const question = questions[index];

    const answered = questions.filter(
        q=>answers[q.id]?.length
    ).length;

    const editable = !busy && !conflict &&
        remaining > 0 && security?.state === 'active';

    function changeAnswer(optionId, clear = false) {
        if (!editable || operation.current ||
            !question || !available()) return;

        const previous = draft.current.answers;
        const selected = previous[question.id] || [];

        const next = normalize({
            ...previous,
            [question.id]:clear ? [] :
                question.type === 'MULTIPLE'
                    ? selected.includes(optionId)
                        ? selected.filter(id=>id!==optionId)
                        : [...selected,optionId]
                    : [optionId],
        });

        draft.current.answers = next;
        draft.current.dirty = true;

        setAnswers(next);
        persist();

        flush().catch(()=>{});
    }

    async function submit() {
        if (!active.current || operation.current ||
            blocked.current || !available()) return;

        operation.current = true;
        setBusy(true);
        setError('');

        try {
            if (performance.now() >= deadline.current) {
                await resume();
                return;
            }

            await flush();

            if (!available() || !active.current) return;

            if (draft.current.dirty) {
                throw new Error(
                    'Pending answers must be saved before submission.'
                );
            }

            const data = await post(
                `${base}${active.current.reference}/submit/`,
                {
                    answers:draft.current.answers,
                    revision:draft.current.revision,
                }
            );

            recover(data);

        } catch(e) {
            if (e.status === 409) {
                blocked.current = true;
                setConflict(true);
            }

            setError(e.message);
        } finally {
            operation.current = false;
            setBusy(false);
        }
    }

    async function reloadSaved() {
        if (operation.current) return;

        if (!window.confirm(
            'Discard unsynchronized changes and recover server-saved answers?'
        )) return;

        operation.current = true;
        setBusy(true);

        try {
            await resume(true);
            setError('');
        } catch(e) {
            setError(e.message);
        } finally {
            operation.current = false;
            setBusy(false);
        }
    }

    async function refresh() {
        if (operation.current) return;

        operation.current = true;
        setBusy(true);
        setError('');

        try {
            await load();
        } catch(e) {
            setError(e.message);
        } finally {
            operation.current = false;
            setBusy(false);
        }
    }

    return (
        <div className="fpe-shell">

            {error && (
                <div className="fpe-alert" role="alert">
                    <AlertCircle size={18}/>
                    <span>{error}</span>
                    <button disabled={busy} onClick={refresh}>
                        Retry
                    </button>
                </div>
            )}

            {session && question ? (
                <>
                    <header className="fpe-header">
                        <div>
                            <small>FIRST TECH ACADEMY</small>
                            <h2>{session.title}</h2>
                            <p>Professional Examination Centre</p>
                        </div>
                        <div className={`fpe-timer ${
                            remaining < 300 ? 'fpe-urgent' : ''
                        }`}>
                            <small><Clock size={14}/> Time remaining</small>
                            <strong>{formatTime(remaining)}</strong>
                        </div>
                    </header>

                    <div className="fpe-save" role="status">
                        <ShieldCheck size={18}/>
                        <span>{saveStatus}</span>

                        {conflict && (
                            <button disabled={busy} onClick={reloadSaved}>
                                Recover saved answers
                            </button>
                        )}
                    </div>

                    <div className="fpe-stats">
                        {[
                            [answered,'Answered'],
                            [questions.length-answered,'Unanswered'],
                            [Object.values(flags).filter(Boolean).length,'Flagged'],
                        ].map(([value,label])=>(
                            <div key={label}>
                                <strong>{value}</strong>
                                <small>{label}</small>
                            </div>
                        ))}
                    </div>

                    <progress value={answered} max={questions.length}/>

                    <div className="fpe-exam-layout">
                        <section className="fpe-card">
                            <div className="fpe-question-heading">
                                <small>
                                    QUESTION {index+1} OF {questions.length}
                                </small>
                                <button
                                    className={flags[question.id]?'fpe-flagged':''}
                                    onClick={()=>setFlags(old=>({
                                        ...old,
                                        [question.id]:!old[question.id],
                                    }))}
                                >
                                    <Flag size={16}/> Review later
                                </button>
                            </div>

                            <h3>{question.prompt}</h3>

                            <p className="fpe-muted">
                                {question.type==='MULTIPLE'
                                    ? 'Select all correct answers.'
                                    : 'Select one correct answer.'}
                            </p>

                            <div className="fpe-options">
                                {question.options.map((option,i)=>{
                                    const selected =
                                        answers[question.id]?.includes(option.id);

                                    return (
                                        <label
                                            key={option.id}
                                            className={selected?'fpe-selected':''}
                                        >
                                            <input
                                                type={question.type==='MULTIPLE'
                                                    ? 'checkbox':'radio'}
                                                name={`final-${question.id}`}
                                                checked={Boolean(selected)}
                                                disabled={!editable}
                                                onChange={()=>changeAnswer(option.id)}
                                            />
                                            <span className="fpe-letter">
                                                {String.fromCharCode(65+i)}
                                            </span>
                                            <span>{option.text}</span>
                                        </label>
                                    );
                                })}
                            </div>

                            <button
                                disabled={!editable}
                                onClick={()=>changeAnswer(null,true)}
                            >
                                Clear answer
                            </button>

                            <div className="fpe-actions">
                                <button
                                    disabled={index===0}
                                    onClick={()=>setIndex(i=>i-1)}
                                >
                                    <ArrowLeft size={16}/> Previous
                                </button>

                                <button
                                    className="fpe-primary"
                                    disabled={index===questions.length-1}
                                    onClick={()=>setIndex(i=>i+1)}
                                >
                                    Next question <ArrowRight size={16}/>
                                </button>
                            </div>
                        </section>

                        <aside className="fpe-card">
                            <h3>Question navigator</h3>

                            <div className="fpe-navigator">
                                {questions.map((q,i)=>(
                                    <button
                                        key={q.id}
                                        aria-label={`Question ${i+1}${
                                            flags[q.id]?', flagged':''
                                        }`}
                                        aria-current={i===index?'step':undefined}
                                        className={[
                                            i===index?'current':'',
                                            answers[q.id]?.length?'answered':'',
                                            flags[q.id]?'flagged':'',
                                        ].join(' ')}
                                        onClick={()=>setIndex(i)}
                                    >
                                        {i+1}
                                    </button>
                                ))}
                            </div>

                            <p className="fpe-muted">
                                Green: answered · Gold border: flagged
                            </p>

                            <button
                                className="fpe-primary fpe-full"
                                disabled={!editable}
                                onClick={()=>setConfirm('submit')}
                            >
                                Review and submit
                            </button>
                        </aside>
                    </div>

                    {remaining===0 && (
                        <div className="fpe-alert">
                            Examination time has ended.
                            Retrieving your server-graded result…
                        </div>
                    )}
                </>
            ) : result ? (
                <section className="fpe-card fpe-result">
                    <GraduationCap size={42}/>
                    <small>PROFESSIONAL ACADEMIC RESULT</small>

                    <h2>{result.academic_threshold_met
                        ? 'Academic requirements met'
                        : 'Academic requirements not met'}</h2>

                    <div className="fpe-total">
                        {result.overall_score ?? '—'}
                        <small> / 100</small>
                    </div>

                    <div className="fpe-stats">
                        {[
                            [result.ca_marks,'/40','Continuous assessment'],
                            [result.final_marks,'/60','Final examination'],
                            [result.score,'%','Examination score'],
                        ].map(([value,max,label])=>(
                            <div key={label}>
                                <strong>{value ?? '—'}{max}</strong>
                                <small>{label}</small>
                            </div>
                        ))}
                    </div>

                    <p>{result.submission_reason==='DEADLINE'
                        ? 'Automatically finalized at the examination deadline.'
                        : 'Examination submitted and graded.'}</p>

                    <div className="fpe-notice">
                        {result.academic_threshold_met
                            ? 'Final project approval is still required before graduation.'
                            : 'Your completed lesson assessments are retained. Retake eligibility is controlled by the academy.'}
                    </div>

                    {info?.retake_available_at && (
                        <p>Retake availability: {
                            new Date(info.retake_available_at)
                                .toLocaleString()
                        }</p>
                    )}

                    <button disabled={busy} onClick={refresh}>
                        <RefreshCw size={16}/> Refresh eligibility
                    </button>

                    {info?.can_start && !result.academic_threshold_met && (
                        <button
                            className="fpe-primary"
                            disabled={busy}
                            onClick={()=>setConfirm('start')}
                        >
                            Start retake examination
                        </button>
                    )}
                </section>
            ) : info ? (
                <>
                    <header className="fpe-header">
                        <div>
                            <small>PROFESSIONAL EDUCATION</small>
                            <h2>Final Examination Centre</h2>
                            <p>{info.programme}</p>
                        </div>
                        <GraduationCap size={42}/>
                    </header>

                    <div className="fpe-stats">
                        <div>
                            <strong>{info.ca_marks}/40</strong>
                            <small>Continuous assessment</small>
                        </div>
                        <div>
                            <strong>{info.completed_assessments}/{
                                info.required_assessments
                            }</strong>
                            <small>Assessments completed</small>
                        </div>
                        <div>
                            <strong>{info.outstanding_assessments}</strong>
                            <small>Outstanding assessments</small>
                        </div>
                    </div>

                    <section className="fpe-card">
                        <h2>{info.can_start
                            ? 'Ready for examination'
                            : 'Examination availability'}</h2>

                        {info.can_start
                            ? <CheckCircle2 size={28}/>
                            : <LockKeyhole size={28}/>}

                        {info.reasons?.map(reason=>(
                            <p className="fpe-notice" key={reason}>
                                {reason}
                            </p>
                        ))}

                        <div className="fpe-stats">
                            <div>
                                <strong>{info.duration_minutes ?? '—'}</strong>
                                <small>Minutes</small>
                            </div>
                            <div>
                                <strong>{info.questions_per_attempt ?? '—'}</strong>
                                <small>Questions</small>
                            </div>
                            <div>
                                <strong>60%</strong>
                                <small>Overall passing score</small>
                            </div>
                        </div>

                        <h3>Examination instructions</h3>

                        <ul className="fpe-instructions">
                            <li>The timer continues even if you close the browser.</li>
                            <li>Answers are saved automatically when connected.</li>
                            <li>Only server-saved answers count at the deadline.</li>
                            <li>Review your answers before submitting.</li>
                            <li>Final examination minimum: {
                                info.passing_score ?? '—'
                            }%.</li>
                            <li>A final project is mandatory for graduation.</li>
                        </ul>

                        <div className="fpe-actions">
                            <button disabled={busy} onClick={refresh}>
                                Refresh eligibility
                            </button>
                            <button
                                className="fpe-primary"
                                disabled={!info.can_start || busy}
                                onClick={()=>setConfirm('start')}
                            >
                                Start examination
                            </button>
                        </div>
                    </section>
                </>
            ) : (
                <p role="status">Loading examination centre…</p>
            )}

            {confirm && (
                <div className="fpe-confirm">
                    <section
                        className="fpe-card"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Examination confirmation"
                    >
                        <h2>{confirm==='start'
                            ? 'Begin your examination?'
                            : 'Submit final examination?'}</h2>

                        <p>{confirm==='start'
                            ? 'Your official examination timer will begin immediately.'
                            : `You have answered ${answered} of ${questions.length} questions.`}</p>

                        {confirm==='submit' && (
                            <p>
                                {questions.length-answered} unanswered
                                questions. Submission cannot be undone.
                            </p>
                        )}

                        <div className="fpe-actions">
                            <button
                                disabled={busy}
                                onClick={()=>setConfirm('')}
                            >
                                Cancel
                            </button>

                            <button
                                className="fpe-primary"
                                disabled={busy || (
                                    confirm==='submit' && conflict
                                )}
                                onClick={confirm==='start'?start:submit}
                            >
                                {busy?'Please wait…':'Confirm'}
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
