import {useEffect, useState, useRef} from 'react';
import {request} from '../services/professionalApi.js';
import '../styles/assessment.css';
import {createDraftManager} from '../services/assessmentDraft.js';
import {useAcademySession} from '../../../../security/AcademySessionProvider.jsx';

export default function ProfessionalAssessment({
    lessonId,
    onCompleted,
}) {
    const base = `lessons/${lessonId}/assessment/`;

    const [info, setInfo] = useState(null);
    const [attempt, setAttempt] = useState(null);
    const [answers, setAnswers] = useState({});
    const [index, setIndex] = useState(0);
    const [result, setResult] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [confirm, setConfirm] = useState(false);
    const [now, setNow] = useState(Date.now());
    const pending = useRef(false);

    // FTA_AUTOSAVE_V1
    const security = useAcademySession();
    const manager = useRef(null);
    const answerRef = useRef({});
    const mounted = useRef(true);
    const sessionState = useRef(security?.state);
    sessionState.current = security?.state;

    const [saveStatus, setSaveStatus] = useState('');
    const [conflict, setConflict] = useState(false);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    async function synchronize() {
        const draft = manager.current;

        if (
            !draft ||
            sessionState.current !== 'active' ||
            draft.current().conflict ||
            !draft.current().dirty
        ) return;

        if (mounted.current) {
            setSaveStatus('Saving answers…');
        }

        try {
            await draft.flush();

            if (mounted.current) {
                setSaveStatus('All answers saved');
            }
        } catch (e) {
            if (!mounted.current) return;

            if (e.status === 409) {
                setConflict(true);
                setSaveStatus('Newer saved answers detected');
            } else {
                setSaveStatus(
                    draft.current().storageAvailable
                        ? 'Not synchronized — answers retained in this tab'
                        : 'Not synchronized — keep this page open'
                );
            }
        }
    }

    useEffect(() => {
        if (
            !attempt ||
            result ||
            security?.state !== 'active'
        ) return;

        const timer = setInterval(synchronize, 1500);

        window.addEventListener('online', synchronize);

        synchronize();

        return () => {
            clearInterval(timer);
            window.removeEventListener('online', synchronize);
        };
    }, [attempt, result, security?.state]);

    async function reloadSavedAnswers() {
        if (!manager.current || pending.current) return;

        if (!window.confirm(
            'Replace unsynchronized selections with the latest server-saved answers?'
        )) return;

        pending.current = true;
        setBusy(true);

        try {
            const restored = await manager.current.reloadServer();

            answerRef.current = restored.answers;
            setAnswers(restored.answers);
            setConflict(false);
            setConfirm(false);
            setError('');
            setSaveStatus('Latest saved answers recovered');

        } catch (e) {
            setError(e.message);
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    async function load(signal) {
        const data = await request(base, {signal});

        if (signal?.aborted) return;

        setInfo(data);

        if (data.result) {
            setResult(data.result);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        load(controller.signal).catch(e => {
            if (!controller.signal.aborted) {
                setError(e.message);
            }
        });

        return () => controller.abort();
    }, [lessonId]);

    useEffect(() => {
        if (!attempt || result) return;

        const timer = setInterval(
            () => setNow(Date.now()), 1000
        );

        return () => clearInterval(timer);
    }, [attempt, result]);

    const remaining = attempt?.expires_at
        ? Math.max(
            0,
            Math.ceil(
                (Date.parse(attempt.expires_at) - now) / 1000
            )
        )
        : null;

    const expired = remaining === 0;
    const questions = attempt?.questions || [];
    const question = questions[index];

    const answered = questions.filter(
        q => answers[q.id]?.length
    ).length;

    const clock = remaining === null
        ? 'No time limit'
        : `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;

    async function start() {
        if (pending.current) return;

        pending.current = true;
        setBusy(true);
        setError('');

        try {
            const data = await request(`${base}start/`, {
                method: 'POST',
                body: JSON.stringify({}),
            });

            if (data.status === 'IN_PROGRESS') {
                const draft = createDraftManager(
                    base, data.attempt_id
                );

                const restored = await draft.restore();

                manager.current = draft;
                answerRef.current = restored.answers;

                setAnswers(restored.answers);
                setConflict(restored.conflict);
                setIndex(0);
                setNow(Date.now());
                setAttempt(data);

                setSaveStatus(
                    restored.conflict
                        ? 'Newer saved answers detected'
                        : restored.dirty
                            ? 'Pending answers recovered'
                            : 'All answers saved'
                );
            } else {
                setResult(data);
            }
        } catch (e) {
            setError(e.message);
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    function select(optionId) {
        if (
            !question || busy || expired || conflict ||
            sessionState.current !== 'active' ||
            !manager.current
        ) return;

        const previous = answerRef.current;
        const selected = previous[question.id] || [];

        const next = {
            ...previous,
            [question.id]: question.type === 'MULTIPLE'
                ? selected.includes(optionId)
                    ? selected.filter(id => id !== optionId)
                    : [...selected, optionId]
                : [optionId],
        };

        try {
            manager.current.update(next);

            answerRef.current = next;
            setAnswers(next);

            setSaveStatus('Saving answers…');
            synchronize();
        } catch (e) {
            setError(e.message);
        }
    }

    async function submit() {
        if (
            pending.current || !attempt ||
            conflict || !manager.current ||
            sessionState.current !== 'active'
        ) return;

        pending.current = true;
        setBusy(true);
        setError('');

        try {
            const draft = manager.current;

            const saved = expired
                ? draft.current()
                : await draft.flush();

            if (sessionState.current !== 'active') {
                throw new Error(
                    'Unlock your academy session before submitting.'
                );
            }

            const data = await request(
                `${base}${attempt.attempt_id}/submit/`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        answers: saved.answers,
                        revision: saved.revision,
                    }),
                }
            );

            draft.clear();
            setResult(data);
            setConfirm(false);
            setSaveStatus('Assessment finalized');

            if (data.lesson_completed && !data.expired) {
                onCompleted?.(data);
            }
        } catch (e) {
            if (e.status === 409) {
                setConflict(true);
                setSaveStatus('Newer saved answers detected');
            }

            setError(e.message);
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    async function retryExpired() {
        setBusy(true);
        setError('');

        try {
            manager.current?.clear();
            manager.current = null;
            answerRef.current = {};
            setConflict(false);
            setSaveStatus('');
            setResult(null);
            setAttempt(null);
            setAnswers({});
            setIndex(0);
            await load();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="fpa-shell">

            {error && (
                <div className="fpa-error" role="alert">
                    {error}
                    {!info && (
                        <button
                            onClick={() => {
                                setError('');
                                load().catch(e => setError(e.message));
                            }}
                        >
                            Retry
                        </button>
                    )}
                </div>
            )}

            {result ? (
                <section className="fpa-result">
                    <div className="fpa-eyebrow">
                        ASSESSMENT RESULT
                    </div>

                    {result.expired ? (
                        <>
                            <h2>Assessment expired</h2>
                            <p>
                                The time limit has ended.
                                This attempt did not complete
                                your lesson.
                            </p>
                            <button
                                className="fpa-primary"
                                disabled={busy}
                                onClick={retryExpired}
                            >
                                Check assessment availability
                            </button>
                        </>
                    ) : (
                        <>
                            <h2>Assessment completed</h2>

                            <div className="fpa-score-grid">
                                <div>
                                    <small>Assessment score</small>
                                    <strong>
                                        {Number(result.score).toFixed(2)}%
                                    </strong>
                                </div>
                                <div>
                                    <small>Marks earned</small>
                                    <strong>
                                        {Number(result.marks_awarded)}
                                        /{Number(result.total_marks)}
                                    </strong>
                                </div>
                            </div>

                            <div className={
                                result.status === 'PASSED'
                                    ? 'fpa-passed'
                                    : 'fpa-failed'
                            }>
                                {result.status === 'PASSED'
                                    ? 'Assessment passed'
                                    : 'Below assessment passing score'}
                            </div>

                            <div className="fpa-completed">
                                <strong>✓ Lesson completed</strong>
                                <p>
                                    Your assessment has been graded.
                                    Your marks will contribute to
                                    your continuous assessment.
                                </p>
                                <p>
                                    You may continue learning
                                    regardless of this individual score.
                                </p>
                            </div>
                        </>
                    )}
                </section>

            ) : attempt && question ? (
                <>
                    <header className="fpa-exam-header">
                        <div>
                            <div className="fpa-eyebrow">
                                FIRST TECH ACADEMY
                            </div>
                            <h3>{info?.title}</h3>
                        </div>

                        <div className={
                            remaining !== null && remaining < 60
                                ? 'fpa-clock fpa-urgent'
                                : 'fpa-clock'
                        }>
                            <small>Time remaining</small>
                            <strong>{clock}</strong>
                        </div>
                    </header>

                    <div
                        className="fpa-save-status"
                        role="status"
                    >
                        <span>{saveStatus}</span>
                        {conflict && (
                            <button
                                className="fpa-secondary"
                                disabled={busy}
                                onClick={reloadSavedAnswers}
                            >
                                Reload saved answers
                            </button>
                        )}
                    </div>

                    <div className="fpa-progress">
                        <span>
                            {answered} of {questions.length}
                            {' '}answered
                        </span>
                        <progress
                            value={answered}
                            max={questions.length}
                        />
                    </div>

                    <div className="fpa-exam-grid">
                        <section className="fpa-question">
                            <div className="fpa-question-label">
                                QUESTION {index + 1}
                                {' '}OF {questions.length}
                            </div>

                            <h3>{question.prompt}</h3>

                            <p className="fpa-muted">
                                {question.type === 'MULTIPLE'
                                    ? 'Select all correct answers.'
                                    : 'Select one correct answer.'}
                            </p>

                            <div className="fpa-options">
                                {question.options.map((option, i) => {
                                    const selected =
                                        (answers[question.id] || [])
                                        .includes(option.id);

                                    return (
                                        <label
                                            key={option.id}
                                            className={
                                                `fpa-option ${selected
                                                    ? 'fpa-selected'
                                                    : ''}`
                                            }
                                        >
                                            <input
                                                type={
                                                    question.type === 'MULTIPLE'
                                                        ? 'checkbox'
                                                        : 'radio'
                                                }
                                                name={`question-${question.id}`}
                                                checked={selected}
                                                disabled={busy || expired || conflict}
                                                onChange={() => select(option.id)}
                                            />
                                            <span className="fpa-letter">
                                                {String.fromCharCode(65 + i)}
                                            </span>
                                            <span>{option.text}</span>
                                        </label>
                                    );
                                })}
                            </div>

                            <div className="fpa-actions">
                                <button
                                    className="fpa-secondary"
                                    disabled={index === 0 || busy}
                                    onClick={() => setIndex(i => i - 1)}
                                >
                                    ← Previous
                                </button>

                                {index < questions.length - 1 ? (
                                    <button
                                        className="fpa-primary"
                                        disabled={busy}
                                        onClick={() => setIndex(i => i + 1)}
                                    >
                                        Next question →
                                    </button>
                                ) : (
                                    <button
                                        className="fpa-primary"
                                        disabled={busy}
                                        onClick={() => setConfirm(true)}
                                    >
                                        Review submission
                                    </button>
                                )}
                            </div>
                        </section>

                        <aside className="fpa-navigation">
                            <h4>Question navigator</h4>

                            <div className="fpa-numbers">
                                {questions.map((q, i) => (
                                    <button
                                        key={q.id}
                                        aria-label={`Question ${i + 1}`}
                                        aria-current={
                                            i === index ? 'step' : undefined
                                        }
                                        className={[
                                            i === index ? 'fpa-current' : '',
                                            answers[q.id]?.length
                                                ? 'fpa-answered' : '',
                                        ].join(' ')}
                                        onClick={() => setIndex(i)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <p className="fpa-muted">
                                Green indicates an answered question.
                            </p>

                            <button
                                className="fpa-primary fpa-full"
                                disabled={busy}
                                onClick={() => setConfirm(true)}
                            >
                                Submit assessment
                            </button>
                        </aside>
                    </div>

                    {expired && (
                        <div className="fpa-error">
                            Time has ended. Answers are locked.
                            Submit to finalize the expired attempt.
                        </div>
                    )}

                    {confirm && (
                        <div className="fpa-confirm" role="region">
                            <h3>Confirm your submission</h3>

                            <p>
                                You have answered {answered} of
                                {' '}{questions.length} questions.
                            </p>

                            {answered < questions.length && (
                                <p className="fpa-warning">
                                    {questions.length - answered}
                                    {' '}unanswered questions will
                                    receive zero marks.
                                </p>
                            )}

                            <p>
                                Once submitted, your assessment
                                result cannot be changed.
                            </p>

                            <div className="fpa-actions">
                                <button
                                    className="fpa-secondary"
                                    disabled={busy}
                                    onClick={() => setConfirm(false)}
                                >
                                    Continue assessment
                                </button>

                                <button
                                    className="fpa-primary"
                                    disabled={busy || conflict}
                                    onClick={submit}
                                >
                                    {busy
                                        ? 'Submitting…'
                                        : 'Confirm submission'}
                                </button>
                            </div>
                        </div>
                    )}
                </>

            ) : info ? (
                <section className="fpa-introduction">
                    <div className="fpa-eyebrow">
                        PROFESSIONAL LESSON ASSESSMENT
                    </div>

                    <h2>{info.title || 'Lesson assessment'}</h2>

                    {!info.available ? (
                        <p>
                            {info.message ||
                                'Assessment is not available yet.'}
                        </p>
                    ) : (
                        <>
                            <p>{info.description}</p>

                            <div className="fpa-details">
                                <div>
                                    <small>Questions</small>
                                    <strong>
                                        {info.questions_per_attempt}
                                    </strong>
                                </div>
                                <div>
                                    <small>Total marks</small>
                                    <strong>{info.total_marks}</strong>
                                </div>
                                <div>
                                    <small>Duration</small>
                                    <strong>
                                        {info.time_limit_minutes
                                            ? `${info.time_limit_minutes} min`
                                            : 'Unlimited'}
                                    </strong>
                                </div>
                            </div>

                            <div className="fpa-instructions">
                                <h3>Assessment instructions</h3>
                                <ol>
                                    <li>Read every question carefully.</li>
                                    <li>Select the appropriate answers.</li>
                                    <li>Review your answers before submitting.</li>
                                    <li>
                                        Your timer continues if you
                                        leave the assessment.
                                    </li>
                                    <li>
                                        Your score contributes to
                                        continuous assessment.
                                    </li>
                                </ol>
                            </div>

                            {info.active_attempt_id && (
                                <p className="fpa-warning">
                                    An assessment is already in progress.
                                    Your saved answers will be recovered
                                    when you resume.
                                </p>
                            )}

                            <button
                                className="fpa-primary"
                                disabled={busy || !info.can_start}
                                onClick={start}
                            >
                                {busy
                                    ? 'Please wait…'
                                    : info.active_attempt_id
                                        ? 'Resume assessment'
                                        : 'Begin assessment →'}
                            </button>

                            {!info.can_start && (
                                <p className="fpa-muted">
                                    No further attempts are currently available.
                                </p>
                            )}
                        </>
                    )}
                </section>
            ) : (
                !error && <p>Loading assessment…</p>
            )}
        </div>
    );
}
