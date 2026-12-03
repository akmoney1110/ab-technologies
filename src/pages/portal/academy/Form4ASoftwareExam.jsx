import React, { useState, useRef, useEffect } from 'react';
import './Form4ASoftwareExam.css';
const bytes = s => new TextEncoder().encode(s).length;
export default function Form4ASoftwareExam({ exam, busy, remaining, onAction }) {
    const w = exam.workspace;
    const [draft, setDraft] = useState(() => ({ ...w?.code }));
    const [id, setId] = useState('q1');
    const [inputs, setInputs] = useState({});
    const [outputs, setOutputs] = useState({});
    const [working, setWorking] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [paper, setPaper] = useState(true);
    const [message, setMessage] = useState('');
    const lock = useRef(false), editor = useRef(null), gutter = useRef(null);
    const dirty = w && Object.keys(draft).some(k => draft[k] !== w.code[k]);
    const disabled = busy || working || remaining <= 0 || !w;
    const task = w?.questions.find(q => q.id === id);
    const modern = Boolean(task?.hint);
    const code = draft[id] ?? '';
    async function perform(kind) {
        if (lock.current || disabled) return;
        lock.current = true; setWorking(true); setMessage('');
        try {
            let current = exam;
            for (const [key, value] of Object.entries(draft)) {
                if (!current.workspace) return;
                if (value === current.workspace.code[key]) continue;
                const next = await onAction('action', { revision: current.workspace.revision, action: 'save_code', args: { task_id: key, code: value } });
                if (!next) { setMessage('Save not confirmed. Retry before submitting.'); return; }
                current = next;
            }
            if (!current.workspace) return;
            if (kind === 'run') {
                const next = await onAction('run', { revision: current.workspace.revision, task_id: id, stdin: inputs[id] || '' });
                if (next?.execution) setOutputs(prev => ({ ...prev, [id]: next.execution }));
            } else if (kind === 'submit') {
                const next = await onAction('submit'); if (next) setConfirm(false);
            }
        } finally { lock.current = false; setWorking(false); }
    }
    useEffect(() => {
        if (!dirty || disabled || confirm) return;
        const timer = setTimeout(() => perform('save'), 1200);
        return () => clearTimeout(timer);
    }, [draft, w?.revision, disabled, confirm]);
    useEffect(() => {
        if (!dirty) return;
        const warn = e => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);
    function edit(value) { if (bytes(value) <= 10000) setDraft(prev => ({ ...prev, [id]: value })); }
    function keydown(e) {
        if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const el = e.currentTarget, a = el.selectionStart, b = el.selectionEnd; edit(code.slice(0, a) + '    ' + code.slice(b)); requestAnimationFrame(() => el.setSelectionRange(a + 4, a + 4)); }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); perform('save'); }
    }
    if (!w) return <div className="f4ide f4waiting" role="status"><h2>{['SUBMITTED', 'GRADING'].includes(exam.grading_status) ? 'Examination submitted' : 'Workspace unavailable'}</h2><p>{exam.grading_status === 'GRADING' ? 'Official grading in progress.' : exam.grading_status === 'SUBMITTED' ? 'Your submission is awaiting official grading.' : 'Checking examination status.'}</p><button disabled={busy} onClick={() => onAction('status')}>Refresh status</button></div>;
    if (modern) return <div className="f4ide f4fund" data-build="form4a-fundamentals-v3">
        <header className="f4head"><div><small>FIRST TECH ACADEMY / ADMISSIONS</small><h2>Python Fundamentals</h2><span>Form 4A · Entrance examination · 100 marks</span></div><strong className="f4time">{String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</strong></header>
        <div className="f4fundbody"><nav className="f4fundnav" aria-label="Questions">{w.questions.map((q, i) => <button key={q.id} className={id === q.id ? 'selected' : ''} onClick={() => setId(q.id)} aria-current={id === q.id ? 'step' : undefined}>{i + 1}<small>{q.marks} marks</small></button>)}</nav>
            <div className="f4fundgrid"><article className="f4fundpaper"><small>QUESTION {w.questions.indexOf(task) + 1} / 5 · {task.topic}</small><h2>{task.title}</h2><p>{task.prompt}</p><h3>Information provided</h3><ul>{task.data.map(line => <li key={line}>{line}</li>)}</ul><h3>Example of expected behaviour</h3><pre>{task.example}</pre><div className="f4hint"><strong>Hint</strong><p>{task.hint}</p></div></article>
                <div className="f4fundwork"><div className="f4toolbar"><strong>Your Python program</strong><button disabled={disabled || !dirty} onClick={() => perform('save')}>Save</button><button disabled={disabled} onClick={() => perform('run')}>▶ Run Python</button></div><div className="f4editor"><pre ref={gutter} aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre><textarea key={id} ref={editor} aria-label="Your Python program" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={code} disabled={disabled} onChange={e => edit(e.target.value)} onKeyDown={keydown} onScroll={e => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }} /></div><div className="f4fundoutput"><div className="f4terminalhead">PROGRAM OUTPUT <button onClick={() => setOutputs(prev => ({ ...prev, [id]: undefined }))}>Clear</button></div><pre aria-live="polite">{outputs[id] ? (outputs[id].stdout || '') + (outputs[id].stderr ? '\n' + outputs[id].stderr : '') || '(No output)' : 'Run your program to view its output.'}</pre></div></div></div>
            <div className="f4fundbottom"><button disabled={id === 'q1'} onClick={() => setId(w.questions[w.questions.indexOf(task) - 1].id)}>← Previous</button><span role="status">{message || (working ? 'Processing…' : dirty ? 'Unsaved changes' : 'All changes saved')}</span><button disabled={id === 'q5'} onClick={() => setId(w.questions[w.questions.indexOf(task) + 1].id)}>Next →</button></div></div>
        <footer className="f4foot">{confirm ? <div role="group" aria-label="Confirm submission"><p>Submit all five programs for official grading? You cannot edit them afterward.</p><button onClick={() => setConfirm(false)} disabled={working}>Continue examination</button><button className="f4gold" disabled={disabled} onClick={() => perform('submit')}>Confirm submission</button></div> : <button className="f4gold" disabled={disabled} onClick={() => setConfirm(true)}>Submit examination</button>}</footer></div>;
    return <div className="f4ide" data-build="form4a-ide-v1">
        <header className="f4head"><div><small>FIRST TECH ACADEMY / ADMISSIONS</small><h2>Software Development Entrance Examination</h2><span>Form 4A · Python · 100 marks</span></div><strong className="f4time">{String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}</strong></header>
        <div className="f4toolbar"><button onClick={() => setPaper(!paper)}>{paper ? 'Hide' : 'Show'} examination paper</button><span role="status">{working ? 'Processing…' : dirty ? 'Unsaved changes' : 'All changes saved'}</span><button disabled={disabled || !dirty} onClick={() => perform('save')}>Save all</button><button disabled={disabled} onClick={() => perform('run')}>▶ Run Python</button></div>
        {remaining === 0 && <p role="status">Time elapsed. Checking submission status.</p>}
        <div className={'f4layout' + (paper ? '' : ' f4nopaper')}>
            {paper && <aside className="f4paper"><small>OFFICIAL EXAMINATION PAPER</small><h3>Questions</h3>{w.questions.map((q, i) => <article key={q.id} className={id === q.id ? 'selected' : ''}><button onClick={() => setId(q.id)}>{i + 1}. {q.title} <span>{q.marks} marks</span></button><p>{q.prompt}</p></article>)}</aside>}
            <div className="f4work"><nav className="f4files" aria-label="Python files">{w.questions.map((q, i) => <button key={q.id} className={id === q.id ? 'selected' : ''} onClick={() => setId(q.id)}>question_{i + 1}.py{draft[q.id] !== w.code[q.id] ? ' •' : ''}</button>)}</nav>
                <div className="f4editor"><pre ref={gutter} aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre><textarea key={id} ref={editor} aria-label={task?.title + ' Python code'} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={code} disabled={disabled} onChange={e => edit(e.target.value)} onKeyDown={keydown} onScroll={e => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }} /></div>
                <div className="f4console"><label>STANDARD INPUT<textarea aria-label="Standard input" spellCheck={false} disabled={disabled} value={inputs[id] || ''} onChange={e => { if (bytes(e.target.value) <= 4096) setInputs(prev => ({ ...prev, [id]: e.target.value })); }} /></label><div><div className="f4terminalhead">TERMINAL OUTPUT <button onClick={() => setOutputs(prev => ({ ...prev, [id]: undefined }))}>Clear</button></div><pre aria-live="polite">{outputs[id] ? (outputs[id].stdout || '') + (outputs[id].stderr ? '\n' + outputs[id].stderr : '') || '(No output)' : 'Ready.'}</pre></div></div>
            </div>
        </div>
        <footer className="f4foot"><span>{message || `${bytes(code)} / 10000 bytes`}</span>{confirm ? <div role="group" aria-label="Confirm submission"><p>Submit all five programs for official grading? You cannot edit them afterward.</p><button onClick={() => setConfirm(false)} disabled={working}>Continue examination</button><button className="f4gold" disabled={disabled} onClick={() => perform('submit')}>Confirm submission</button></div> : <button className="f4gold" disabled={disabled} onClick={() => setConfirm(true)}>Submit examination</button>}</footer>
    </div>;
}
