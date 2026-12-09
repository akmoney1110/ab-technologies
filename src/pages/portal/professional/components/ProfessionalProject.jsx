// FTA_PROJECT_REVISION_HISTORY_V1
import ProfessionalProjectHistory from './ProfessionalProjectHistory.jsx';
import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';

import {
    LockKeyhole,
    FolderCode,
    ClipboardCheck,
    GraduationCap,
    Clock,
    Upload,
    Download,
    Trash2,
    CheckCircle2,
    AlertCircle,
    FileText,
    Save,
    Send,
    RefreshCw,
} from 'lucide-react';

import {request} from '../services/professionalApi.js';

import {useAcademySession}
    from '../../../../security/AcademySessionProvider.jsx';

import '../styles/project.css';

const root = '/portal/academy/professional';

const categories = [
    ['SOURCE_CODE', 'Source code'],
    ['DOCUMENTATION', 'Documentation'],
    ['REPORT', 'Project report'],
    ['IMAGE', 'Image'],
    ['VIDEO', 'Video'],
    ['DESIGN', 'Design'],
    ['SIMULATION', 'Simulation'],
    ['OTHER', 'Other evidence'],
];

const labels = {
    DRAFT: 'In progress',
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under evaluation',
    REVISION_REQUIRED: 'Corrections required',
    APPROVED: 'Approved',
};

function draftFrom(submission) {

    return {
        title: submission?.title || '',
        summary: submission?.summary || '',
        implementation_notes:
            submission?.implementation_notes || '',
        repository_url: submission?.repository_url || '',
        demonstration_url: submission?.demonstration_url || '',
        originality_declared:
            Boolean(submission?.originality_declared),
    };
}

function formatSize(bytes) {

    if (bytes >= 1024 * 1024) {
        return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    }

    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function ProfessionalProject() {

    const security = useAcademySession();

    const [data, setData] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [draft, setDraft] = useState(draftFrom(null));

    const [tab, setTab] = useState('overview');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [dirty, setDirty] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    const [file, setFile] = useState(null);
    const [category, setCategory] = useState('SOURCE_CODE');

    const [confirm, setConfirm] = useState(false);

    const fileInput = useRef(null);
    const operation = useRef(false);
    const generation = useRef(0);
    const active = useRef(false);

    active.current = security?.state === 'active';

    function acceptSubmission(value) {

        setSubmission(value);
        setDraft(draftFrom(value));
        setDirty(false);
    }

    async function load(signal, version) {

        const result = await request('project/', {signal});

        if (
            signal?.aborted ||
            version !== generation.current ||
            !active.current
        ) return;

        setData(result);
        acceptSubmission(result.submission);
    }

    useEffect(() => {

        const controller = new AbortController();
        const version = ++generation.current;

        setData(null);
        setSubmission(null);
        setDraft(draftFrom(null));
        setDirty(false);
        setError('');
        setNotice('');
        setConfirm(false);
        setFile(null);
        setBusy(false);
        setLoading(true);

        if (!active.current) {

            return () => {
                controller.abort();
                generation.current++;
            };
        }

        load(controller.signal, version)
            .catch(e => {

                if (
                    !controller.signal.aborted &&
                    version === generation.current
                ) {
                    setError(e.message);
                }
            })
            .finally(() => {

                if (
                    !controller.signal.aborted &&
                    version === generation.current
                ) {
                    setLoading(false);
                }
            });

        return () => {
            controller.abort();
            generation.current++;
        };

    }, [security?.state]);

    useEffect(() => {

        if (!dirty) return;

        const warn = event => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', warn);

        return () => {
            window.removeEventListener('beforeunload', warn);
        };

    }, [dirty]);

    function update(field, value) {

        setDraft(previous => ({
            ...previous,
            [field]: value,
        }));

        setDirty(true);
        setNotice('');
    }

    async function perform(action) {

        if (operation.current || !active.current) return;

        operation.current = true;

        const version = generation.current;

        const valid = () =>
            active.current &&
            generation.current === version;

        setBusy(true);
        setError('');
        setNotice('');

        try {

            await action(valid);

        } catch (e) {

            if (valid()) {

                setError(
                    e.status === 409
                        ? 'The project has changed. Refresh the workspace before continuing.'
                        : e.message
                );
            }

        } finally {

            operation.current = false;

            if (valid()) {
                setBusy(false);
            }
        }
    }

    function refresh() {

        if (
            dirty &&
            !window.confirm(
                'Discard unsaved changes and refresh?'
            )
        ) return;

        perform(async valid => {

            const result = await request('project/');

            if (!valid()) return;

            setData(result);
            acceptSubmission(result.submission);
            setLoading(false);
            setNotice('Project status refreshed.');
        });
    }

    function start() {

        perform(async valid => {

            const result = await request('project/start/', {
                method: 'POST',
                body: JSON.stringify({}),
            });

            if (!valid()) return;

            acceptSubmission(result);
            setTab('workspace');
            setNotice('Your project workspace is ready.');
        });
    }

    async function persistDraft() {

        if (!submission || submission.status !== 'DRAFT') {
            throw new Error('This project is not editable.');
        }

        return request(
            `project/${submission.reference}/`,
            {
                method: 'PUT',
                body: JSON.stringify({
                    ...draft,
                    updated_at: submission.updated_at,
                }),
            }
        );
    }

    function save() {

        perform(async valid => {

            const result = await persistDraft();

            if (!valid()) return;

            acceptSubmission(result);
            setNotice('Project draft saved successfully.');
        });
    }

    function upload() {

        if (!file) {
            setError('Select a file first.');
            return;
        }

        if (file.size > 100 * 1024 * 1024) {
            setError('Maximum file size is 100 MB.');
            return;
        }

        perform(async valid => {

            let current = submission;

            if (dirty) {

                current = await persistDraft();

                if (!valid()) return;

                acceptSubmission(current);
            }

            const form = new FormData();

            form.append('file', file);
            form.append('category', category);

            const result = await request(
                `project/${current.reference}/attachments/`,
                {
                    method: 'POST',
                    body: form,
                }
            );

            if (!valid()) return;

            acceptSubmission(result.submission);
            setFile(null);

            if (fileInput.current) {
                fileInput.current.value = '';
            }

            setNotice('Supporting file uploaded.');
        });
    }

    function remove(attachment) {

        if (!window.confirm(
            `Remove ${attachment.name}?`
        )) return;

        perform(async valid => {

            let current = submission;

            if (dirty) {

                current = await persistDraft();

                if (!valid()) return;

                acceptSubmission(current);
            }

            const result = await request(
                `project/${current.reference}/attachments/${attachment.reference}/`,
                {method: 'DELETE'}
            );

            if (!valid()) return;

            acceptSubmission(result);
            setNotice('Attachment removed.');
        });
    }

    function download(attachment) {

        perform(async valid => {

            const blob = await request(
                `project/${submission.reference}/attachments/${attachment.reference}/`,
                {responseType: 'blob'}
            );

            if (!valid()) return;

            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = attachment.name;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 1000);
        });
    }

    function submit() {

        if (!draft.originality_declared) {

            setError(
                'You must complete the originality declaration.'
            );

            return;
        }

        if (!submission?.attachments?.length) {

            setError(
                'Upload at least one supporting file.'
            );

            return;
        }

        setConfirm(true);
    }

    function confirmSubmission() {

        setConfirm(false);

        perform(async valid => {

            let current = submission;

            if (dirty) {

                current = await persistDraft();

                if (!valid()) return;

                acceptSubmission(current);
            }

            const result = await request(
                `project/${current.reference}/submit/`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        updated_at: current.updated_at,
                    }),
                }
            );

            if (!valid()) return;

            acceptSubmission(result);
            setTab('evaluation');

            setNotice(
                'Your final project has been submitted for evaluation.'
            );
        });
    }

    function revise() {

        if (!window.confirm(
            'Start a new project revision? Your previous submission will remain in the academic record.'
        )) return;

        perform(async valid => {

            const result = await request(
                'project/revision/',
                {
                    method: 'POST',
                    body: JSON.stringify({}),
                }
            );

            if (!valid()) return;

            acceptSubmission(result);
            setTab('workspace');

            setNotice(
                'Revision created. Review your previous examiner feedback in Revision history and upload your corrected evidence before resubmitting.'
            );
        });
    }

    const eligibility = data?.eligibility;

    const assignment =
        submission?.project || data?.assignment;

    const status = submission?.status;
    const editable = status === 'DRAFT';
    const review = submission?.review;

    const attachments = submission?.attachments || [];

    if (loading) {

        return (
            <section className="fpp-panel">
                <p role="status">
                    Loading your final project…
                </p>
            </section>
        );
    }

    if (!data) {

        return (
            <section className="fpp-panel">

                <h2>Project unavailable</h2>

                <p role="alert">{error}</p>

                <button
                    className="fpp-primary"
                    onClick={refresh}
                    disabled={busy}
                >
                    Retry
                </button>

            </section>
        );
    }

    return (

        <div className="fpp-page">

            <header className="fpp-header">

                <span>PROFESSIONAL EDUCATION</span>

                <h1>Final Project</h1>

                <p>
                    Demonstrate your knowledge through
                    professional practical work.
                </p>

                <small>{data.programme}</small>

            </header>

            <div className="fpp-preview">
                Development preview — no official graduation
                or certificate is awarded.
            </div>

            {error && (
                <div className="fpp-error" role="alert">
                    <AlertCircle size={19}/>
                    <span>{error}</span>
                </div>
            )}

            {notice && (
                <div className="fpp-notice" role="status">
                    <CheckCircle2 size={19}/>
                    <span>{notice}</span>
                </div>
            )}

            <div className="fpp-stats">

                <section>
                    <GraduationCap/>
                    <small>Academic examination</small>
                    <strong>
                        {eligibility.academic_threshold_met
                            ? 'Requirement met'
                            : 'Incomplete'}
                    </strong>
                </section>

                <section>
                    <FolderCode/>
                    <small>Project status</small>
                    <strong>
                        {labels[status] ||
                            (eligibility.eligible
                                ? 'Available'
                                : 'Locked')}
                    </strong>
                </section>

                <section>
                    <ClipboardCheck/>
                    <small>Project requirement</small>
                    <strong>
                        {status === 'APPROVED'
                            ? 'Approved'
                            : 'Mandatory'}
                    </strong>
                </section>

            </div>

            {!eligibility.eligible ? (

                <section className="fpp-panel fpp-locked">

                    <div className="fpp-lock-icon">
                        <LockKeyhole size={34}/>
                    </div>

                    <h2>Your final project is locked</h2>

                    <p>
                        Complete the outstanding academic
                        requirements before starting your
                        final project.
                    </p>

                    <div className="fpp-reasons">

                        {eligibility.reasons.map((reason, i) => (
                            <p key={i}>
                                <AlertCircle size={17}/>
                                {reason}
                            </p>
                        ))}

                    </div>

                    <div className="fpp-actions">

                        <Link
                            className="fpp-primary"
                            to={`${root}/final-examination`}
                        >
                            Final examination
                        </Link>

                        <Link
                            className="fpp-secondary"
                            to={`${root}/results`}
                        >
                            Academic results
                        </Link>

                        <button
                            className="fpp-secondary"
                            onClick={refresh}
                            disabled={busy}
                        >
                            Refresh status
                        </button>

                    </div>

                </section>

            ) : (

                <>

                    <nav
                        className="fpp-tabs"
                        aria-label="Project sections"
                    >

                        {[
                            ['overview', 'Overview'],
                            ['requirements', 'Requirements'],
                            ['workspace', 'Workspace'],
                            ['evaluation', 'Evaluation'],
                            ['history', 'Revision history'],
                        ].map(([key, label]) => (

                            <button
                                key={key}
                                className={
                                    tab === key
                                        ? 'fpp-tab-active'
                                        : ''
                                }
                                onClick={() => setTab(key)}
                                aria-pressed={tab === key}
                            >
                                {label}
                            </button>

                        ))}

                    </nav>

                    {tab === 'overview' && (

                        <section className="fpp-panel">

                            <p className="fpp-kicker">
                                CAPSTONE PROJECT
                            </p>

                            <h2>{assignment?.title}</h2>

                            <p className="fpp-prose">
                                {assignment?.description}
                            </p>

                            <div className="fpp-facts">

                                <span>
                                    <Clock size={18}/>
                                    {assignment?.estimated_hours} hours
                                </span>

                                <span>
                                    <ClipboardCheck size={18}/>
                                    100 marks
                                </span>

                                <span>
                                    <CheckCircle2 size={18}/>
                                    {assignment?.passing_score}% pass
                                </span>

                            </div>

                            <h3>Project milestones</h3>

                            <div className="fpp-milestones">

                                {[
                                    ['Academic requirements completed',
                                        eligibility.academic_threshold_met],
                                    ['Project assignment available',
                                        Boolean(assignment)],
                                    ['Project workspace created',
                                        Boolean(submission)],
                                    ['Final project submitted',
                                        Boolean(submission?.submitted_at)],
                                    ['Examiner evaluation completed',
                                        Boolean(review)],
                                    ['Project approved',
                                        status === 'APPROVED'],
                                ].map(([label, done]) => (

                                    <div key={label}>

                                        <span className={
                                            done
                                                ? 'fpp-step-done'
                                                : 'fpp-step-pending'
                                        }>
                                            {done ? '✓' : '○'}
                                        </span>

                                        {label}

                                    </div>

                                ))}

                            </div>

                            <div className="fpp-actions">

                                {!submission ? (

                                    <button
                                        className="fpp-primary"
                                        onClick={start}
                                        disabled={
                                            busy ||
                                            !eligibility.can_start
                                        }
                                    >
                                        Start final project
                                    </button>

                                ) : (

                                    <button
                                        className="fpp-primary"
                                        onClick={() => setTab(
                                            editable
                                                ? 'workspace'
                                                : 'evaluation'
                                        )}
                                    >
                                        {editable
                                            ? 'Continue project'
                                            : 'View submission status'}
                                    </button>

                                )}

                                <button
                                    className="fpp-secondary"
                                    onClick={refresh}
                                    disabled={busy}
                                >
                                    <RefreshCw size={16}/>
                                    Refresh
                                </button>

                            </div>

                        </section>

                    )}

                    {tab === 'requirements' && (

                        <>

                            <section className="fpp-panel">

                                <h2>Project instructions</h2>

                                <p className="fpp-prose">
                                    {assignment?.instructions}
                                </p>

                                <h3>Learning objectives</h3>

                                <ul className="fpp-list">

                                    {assignment?.objectives?.map(
                                        (item, i) => (
                                            <li key={i}>{item}</li>
                                        )
                                    )}

                                </ul>

                                <h3>Required deliverables</h3>

                                <ul className="fpp-list">

                                    {assignment?.deliverables?.map(
                                        (item, i) => (
                                            <li key={i}>{item}</li>
                                        )
                                    )}

                                </ul>

                            </section>

                            <section className="fpp-panel">

                                <h2>Evaluation rubric</h2>

                                {assignment?.criteria?.map(
                                    criterion => (

                                        <article
                                            className="fpp-criterion"
                                            key={criterion.id}
                                        >

                                            <div>

                                                <h3>{criterion.title}</h3>

                                                {criterion.is_mandatory && (
                                                    <small>
                                                        Mandatory requirement
                                                    </small>
                                                )}

                                            </div>

                                            <strong>
                                                {criterion.maximum_marks} marks
                                            </strong>

                                            <p>
                                                {criterion.description}
                                            </p>

                                        </article>

                                    )
                                )}

                                <div className="fpp-rubric-total">
                                    <strong>Total available marks</strong>
                                    <strong>100</strong>
                                </div>

                            </section>

                        </>

                    )}

                    {tab === 'workspace' && (

                        !submission ? (

                            <section className="fpp-panel">

                                <h2>Start your project</h2>

                                <p>
                                    Create your workspace to begin
                                    documenting your practical work.
                                </p>

                                <button
                                    className="fpp-primary"
                                    disabled={
                                        busy ||
                                        !eligibility.can_start
                                    }
                                    onClick={start}
                                >
                                    Start project
                                </button>

                            </section>

                        ) : (

                            <>

                                <section className="fpp-panel">

                                    <div className="fpp-section-heading">

                                        <div>

                                            <h2>Project information</h2>

                                            <small>
                                                Revision {submission.revision_number}
                                            </small>

                                        </div>

                                        <span className="fpp-status">
                                            {labels[status]}
                                        </span>

                                    </div>

                                    <fieldset disabled={!editable || busy}>

                                        <label>
                                            Project title

                                            <input
                                                value={draft.title}
                                                maxLength={255}
                                                onChange={e =>
                                                    update('title', e.target.value)
                                                }
                                            />

                                        </label>

                                        <label>
                                            Project summary

                                            <textarea
                                                rows={5}
                                                maxLength={20000}
                                                value={draft.summary}
                                                onChange={e =>
                                                    update('summary', e.target.value)
                                                }
                                            />

                                        </label>

                                        <label>
                                            Implementation and methodology

                                            <textarea
                                                rows={10}
                                                maxLength={50000}
                                                value={draft.implementation_notes}
                                                onChange={e =>
                                                    update(
                                                        'implementation_notes',
                                                        e.target.value
                                                    )
                                                }
                                            />

                                        </label>

                                        <label>
                                            Source repository URL (optional)

                                            <input
                                                type="url"
                                                maxLength={1000}
                                                value={draft.repository_url}
                                                onChange={e =>
                                                    update(
                                                        'repository_url',
                                                        e.target.value
                                                    )
                                                }
                                            />

                                        </label>

                                        <label>
                                            Demonstration URL (optional)

                                            <input
                                                type="url"
                                                maxLength={1000}
                                                value={draft.demonstration_url}
                                                onChange={e =>
                                                    update(
                                                        'demonstration_url',
                                                        e.target.value
                                                    )
                                                }
                                            />

                                        </label>

                                    </fieldset>

                                    {editable && (

                                        <div className="fpp-actions">

                                            <button
                                                className="fpp-secondary"
                                                onClick={save}
                                                disabled={busy || !dirty}
                                            >
                                                <Save size={17}/>
                                                Save draft
                                            </button>

                                            <small>
                                                {dirty
                                                    ? 'Unsaved changes'
                                                    : 'No unsaved changes'}
                                            </small>

                                        </div>

                                    )}

                                </section>

                                <section className="fpp-panel">

                                    <h2>Supporting evidence</h2>

                                    <p className="fpp-muted">
                                        Maximum 20 files,
                                        100 MB per file,
                                        500 MB total.
                                    </p>

                                    {editable && (

                                        <div className="fpp-upload">

                                            <Upload size={30}/>

                                            <label>
                                                Evidence category

                                                <select
                                                    value={category}
                                                    disabled={busy}
                                                    onChange={e =>
                                                        setCategory(e.target.value)
                                                    }
                                                >

                                                    {categories.map(
                                                        ([value, label]) => (
                                                            <option
                                                                key={value}
                                                                value={value}
                                                            >
                                                                {label}
                                                            </option>
                                                        )
                                                    )}

                                                </select>

                                            </label>

                                            <input
                                                ref={fileInput}
                                                type="file"
                                                disabled={busy}
                                                aria-label="Supporting file"
                                                onChange={e =>
                                                    setFile(e.target.files?.[0] || null)
                                                }
                                            />

                                            <button
                                                className="fpp-primary"
                                                disabled={busy || !file}
                                                onClick={upload}
                                            >
                                                Upload supporting file
                                            </button>

                                        </div>

                                    )}

                                    {attachments.map(attachment => (

                                        <div
                                            className="fpp-attachment"
                                            key={attachment.reference}
                                        >

                                            <FileText size={24}/>

                                            <div>

                                                <strong>
                                                    {attachment.name}
                                                </strong>

                                                <small>
                                                    {attachment.category}
                                                    {' · '}
                                                    {formatSize(attachment.size_bytes)}
                                                </small>

                                            </div>

                                            <button
                                                className="fpp-icon-button"
                                                aria-label={`Download ${attachment.name}`}
                                                disabled={busy}
                                                onClick={() => download(attachment)}
                                            >
                                                <Download size={19}/>
                                            </button>

                                            {editable && (

                                                <button
                                                    className="fpp-icon-button fpp-delete"
                                                    aria-label={`Remove ${attachment.name}`}
                                                    disabled={busy}
                                                    onClick={() => remove(attachment)}
                                                >
                                                    <Trash2 size={19}/>
                                                </button>

                                            )}

                                        </div>

                                    ))}

                                    {!attachments.length && (
                                        <p>No supporting files uploaded.</p>
                                    )}

                                </section>

                                {editable && (

                                    <section className="fpp-panel">

                                        <h2>Originality declaration</h2>

                                        <label className="fpp-checkbox">

                                            <input
                                                type="checkbox"
                                                disabled={busy}
                                                checked={draft.originality_declared}
                                                onChange={e =>
                                                    update(
                                                        'originality_declared',
                                                        e.target.checked
                                                    )
                                                }
                                            />

                                            <span>
                                                I declare that this project
                                                represents my own work and
                                                that all external sources
                                                have been appropriately
                                                acknowledged.
                                            </span>

                                        </label>

                                        <button
                                            className="fpp-primary"
                                            disabled={busy}
                                            onClick={submit}
                                        >
                                            <Send size={17}/>
                                            Submit final project
                                        </button>

                                    </section>

                                )}

                            </>

                        )

                    )}

                    {tab === 'history' && (
                        <ProfessionalProjectHistory/>
                    )}

                    {tab === 'evaluation' && (

                        <section className="fpp-panel">

                            <div className="fpp-section-heading">

                                <h2>Project evaluation</h2>

                                <button
                                    className="fpp-secondary"
                                    disabled={busy}
                                    onClick={refresh}
                                >
                                    <RefreshCw size={16}/>
                                    Refresh
                                </button>

                            </div>

                            {review ? (

                                <>

                                    <div className="fpp-result">

                                        <small>Final project score</small>

                                        <strong>
                                            {review.score}/100
                                        </strong>

                                        <span>
                                            {labels[review.decision]}
                                        </span>

                                        <progress
                                            value={Number(review.score)}
                                            max={100}
                                        />

                                    </div>

                                    <h3>Examiner feedback</h3>

                                    <p className="fpp-prose">
                                        {review.feedback}
                                    </p>

                                    {review.criterion_results.map(
                                        criterion => (

                                            <article
                                                key={criterion.criterion_id}
                                                className="fpp-criterion"
                                            >

                                                <div>

                                                    <h3>
                                                        {criterion.title}
                                                    </h3>

                                                    <small>
                                                        {criterion.satisfied
                                                            ? 'Requirement satisfied'
                                                            : 'Improvement required'}
                                                    </small>

                                                </div>

                                                <strong>
                                                    {criterion.marks}
                                                    /{criterion.maximum_marks}
                                                </strong>

                                                <p>
                                                    {criterion.feedback}
                                                </p>

                                            </article>

                                        )
                                    )}

                                    {status === 'REVISION_REQUIRED' && (

                                        <button
                                            className="fpp-primary"
                                            disabled={busy}
                                            onClick={revise}
                                        >
                                            Start corrected revision
                                        </button>

                                    )}

                                    {status === 'APPROVED' && (

                                        <div className="fpp-notice">

                                            <CheckCircle2 size={22}/>

                                            Your final project requirement
                                            has been approved. Official
                                            graduation is not yet enabled.

                                        </div>

                                    )}

                                </>

                            ) : (

                                <div className="fpp-empty">

                                    <ClipboardCheck size={42}/>

                                    <h3>
                                        {status === 'UNDER_REVIEW'
                                            ? 'Your project is under evaluation'
                                            : status === 'SUBMITTED'
                                                ? 'Awaiting examiner evaluation'
                                                : 'No evaluation available yet'}
                                    </h3>

                                    <p>
                                        Your marks and examiner feedback
                                        will appear here after evaluation.
                                    </p>

                                </div>

                            )}

                        </section>

                    )}

                </>

            )}

            {busy && (
                <p className="fpp-processing" role="status">
                    Processing your request…
                </p>
            )}

            {confirm && (

                <div className="fpp-modal-backdrop">

                    <section
                        className="fpp-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="fpp-confirm-title"
                    >

                        <AlertCircle size={34}/>

                        <h2 id="fpp-confirm-title">
                            Submit your final project?
                        </h2>

                        <p>
                            Your submission will become read-only
                            and will be sent for examiner evaluation.
                            You cannot edit it unless a revision
                            is requested.
                        </p>

                        <div className="fpp-actions">

                            <button
                                className="fpp-secondary"
                                onClick={() => setConfirm(false)}
                            >
                                Continue editing
                            </button>

                            <button
                                className="fpp-primary"
                                onClick={confirmSubmission}
                            >
                                Confirm submission
                            </button>

                        </div>

                    </section>

                </div>

            )}

        </div>

    );
}
