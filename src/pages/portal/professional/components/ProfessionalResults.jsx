import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
    GraduationCap,
    ClipboardList,
    LockKeyhole,
    FolderCode,
    CheckCircle2,
    Circle,
    ChevronDown,
    ArrowLeft,
    RefreshCw,
} from 'lucide-react';

import {request} from '../services/professionalApi.js';
import '../styles/results.css';

const root = '/portal/academy/professional';

function number(value) {
    return Number(value || 0).toFixed(2);
}

export default function ProfessionalResults() {

    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [retry, setRetry] = useState(0);
    const [expanded, setExpanded] = useState(null);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError('');

        request('results/', {
            signal: controller.signal,
        })
        .then(result => {
            if (controller.signal.aborted) return;

            setData(result);
            setExpanded(
                result.continuous_assessment.modules[0]?.module_id
                ?? null
            );
        })
        .catch(e => {
            if (!controller.signal.aborted) {
                setError(e.message);
            }
        })
        .finally(() => {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        });

        return () => controller.abort();

    }, [retry]);

    if (loading) {
        return (
            <div className="fpr-loading" role="status">
                <RefreshCw size={22}/>
                Loading your academic records…
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="fpr-error" role="alert">
                <h3>Unable to load academic records</h3>
                <p>{error || 'No academic data returned.'}</p>
                <button
                    onClick={() => setRetry(v => v + 1)}
                    className="fp-primary"
                >
                    Try again
                </button>
            </div>
        );
    }

    const ca = data.continuous_assessment;
    const policy = data.grading_policy;

    const progress = Math.min(
        100,
        Math.max(
            0,
            Number(ca.ca_marks) /
            Number(ca.ca_maximum) * 100
        )
    );

    const recordsByModule = {};

    for (const record of ca.records) {
        (recordsByModule[record.module_id] ||= [])
            .push(record);
    }

    return (
        <div className="fpr-page">

            <Link to={root} className="fpr-back">
                <ArrowLeft size={16}/>
                Programme dashboard
            </Link>

            <header className="fpr-heading">
                <div>
                    <p className="fp-kicker">
                        STUDENT ACADEMIC RECORDS
                    </p>
                    <h1>Academic Results</h1>
                    <p>{data.programme}</p>
                </div>

                <button
                    className="fpr-refresh"
                    onClick={() => setRetry(v => v + 1)}
                    aria-label="Refresh academic results"
                >
                    <RefreshCw size={17}/>
                    Refresh
                </button>
            </header>

            <section className="fpr-hero">

                <div className="fpr-hero-top">
                    <span>CONTINUOUS ASSESSMENT</span>

                    <span className="fpr-hero-status">
                        {ca.ca_finalized
                            ? 'Requirements completed'
                            : 'Provisional'}
                    </span>
                </div>

                <div className="fpr-main-score">
                    {number(ca.ca_marks)}
                    <span> / {ca.ca_maximum}</span>
                </div>

                <div
                    className="fpr-progress"
                    role="progressbar"
                    aria-label="Accumulated CA marks"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div style={{width: `${progress}%`}}/>
                </div>

                <p>
                    {ca.ca_finalized
                        ? 'All required continuous assessments have been completed.'
                        : 'Your accumulated marks will increase as you complete assessments.'}
                </p>

            </section>

            <section className="fpr-stats">

                {[
                    [
                        `${ca.completed_assessments}/${ca.required_assessments}`,
                        'Assessments completed',
                    ],
                    [
                        ca.current_average === null
                            ? '—'
                            : `${number(ca.current_average)}%`,
                        'Current assessment average',
                    ],
                    [
                        `${Number(ca.earned_raw_marks)}/${Number(ca.possible_raw_marks)}`,
                        'Raw marks earned',
                    ],
                    [
                        ca.outstanding_assessments,
                        'Outstanding assessments',
                    ],
                ].map(([value, label]) => (
                    <article key={label}>
                        <strong>{value}</strong>
                        <span>{label}</span>
                    </article>
                ))}

            </section>

            <section className="fpr-section">

                <h2>Academic requirements</h2>

                <div className="fpr-requirements">

                    <div className="fpr-requirement">
                        <ClipboardList size={25}/>

                        <div>
                            <strong>Continuous assessment</strong>
                            <small>
                                {policy.continuous_assessment}%
                                of overall result
                            </small>
                        </div>

                        <span className={
                            ca.ca_finalized
                                ? 'fpr-success'
                                : 'fpr-pending'
                        }>
                            {ca.ca_finalized
                                ? 'Completed'
                                : 'In progress'}
                        </span>
                    </div>

                    <div className="fpr-requirement">

                        {ca.final_exam_academic_eligible
                            ? <ClipboardList size={25}/>
                            : <LockKeyhole size={25}/>}

                        <div>
                            <strong>Final examination</strong>
                            <small>
                                {policy.final_examination}%
                                of overall result
                            </small>
                        </div>

                        <span className={
                            ca.final_exam_academic_eligible
                                ? 'fpr-success'
                                : 'fpr-muted'
                        }>
                            {ca.final_exam_academic_eligible
                                ? 'Academically eligible'
                                : 'Locked'}
                        </span>

                    </div>

                    <div className="fpr-requirement">
                        <FolderCode size={25}/>

                        <div>
                            <strong>Final project</strong>
                            <small>
                                Mandatory graduation requirement
                            </small>
                        </div>

                        <span className="fpr-muted">
                            Not available yet
                        </span>
                    </div>

                    <div className="fpr-requirement">
                        <GraduationCap size={25}/>

                        <div>
                            <strong>Overall academic result</strong>
                            <small>
                                Passing threshold:
                                {' '}{policy.overall_passing_score}/100
                            </small>
                        </div>

                        <span className="fpr-muted">
                            Not finalized
                        </span>
                    </div>

                </div>

            </section>

            <section className="fpr-section">

                <h2>Detailed assessment records</h2>

                <p className="fpr-description">
                    Review your assessment marks and academic
                    completion status for each module.
                </p>

                <div className="fpr-modules">

                    {ca.modules.map((module, index) => {

                        const open =
                            expanded === module.module_id;

                        const records =
                            recordsByModule[module.module_id]
                            || [];

                        return (
                            <article
                                className="fpr-module"
                                key={module.module_id}
                            >

                                <button
                                    className="fpr-module-header"
                                    aria-expanded={open}
                                    onClick={() => setExpanded(
                                        open
                                            ? null
                                            : module.module_id
                                    )}
                                >

                                    <span className="fpr-module-number">
                                        {String(index + 1)
                                            .padStart(2, '0')}
                                    </span>

                                    <span className="fpr-module-name">
                                        <strong>
                                            {module.title}
                                        </strong>

                                        <small>
                                            {module.completed_assessments}
                                            {' '}of{' '}
                                            {module.required_assessments}
                                            {' '}assessments submitted
                                        </small>
                                    </span>

                                    <span className="fpr-module-marks">
                                        {Number(module.earned_marks)}
                                        /{Number(module.possible_marks)}
                                    </span>

                                    <ChevronDown
                                        size={18}
                                        className={
                                            open
                                                ? 'fpr-chevron-open'
                                                : ''
                                        }
                                    />

                                </button>

                                {open && (
                                    <div className="fpr-records">

                                        {records.map(record => (

                                            <div
                                                className="fpr-record"
                                                key={record.lesson_id}
                                            >

                                                {record.completed
                                                    ? <CheckCircle2
                                                        size={19}
                                                        className="fpr-success"
                                                    />
                                                    : <Circle
                                                        size={19}
                                                        className="fpr-muted"
                                                    />}

                                                <div className="fpr-record-name">

                                                    <strong>
                                                        {record.lesson_title}
                                                    </strong>

                                                    <small>
                                                        {record.completed
                                                            ? record.status === 'PASSED'
                                                                ? 'Completed · Passed'
                                                                : 'Completed · Below passing score'
                                                            : record.status === 'ASSESSMENT_PENDING'
                                                                ? 'Assessment pending publication'
                                                                : 'Not submitted'}
                                                    </small>

                                                </div>

                                                <div className="fpr-record-score">

                                                    <strong>
                                                        {record.completed
                                                            ? Number(record.earned_marks)
                                                            : '—'}
                                                        /{Number(record.possible_marks)}
                                                    </strong>

                                                    {record.completed && (
                                                        <small>
                                                            {number(record.score)}%
                                                        </small>
                                                    )}

                                                </div>

                                            </div>

                                        ))}

                                        <div className="fpr-module-footer">
                                            <span>
                                                Current module average
                                            </span>

                                            <strong>
                                                {module.average_score === null
                                                    ? '—'
                                                    : `${number(module.average_score)}%`}
                                            </strong>
                                        </div>

                                    </div>
                                )}

                            </article>
                        );
                    })}

                </div>

            </section>

            <footer className="fpr-notice">

                <strong>Understanding your academic results</strong>

                <p>
                    Each required lesson assessment contributes
                    equally to your continuous assessment.
                    Individual assessment scores do not prevent
                    academic progression once the required
                    assessment has been completed.
                </p>

                <p>
                    Your continuous assessment contributes
                    {' '}{policy.continuous_assessment}% and
                    your final examination contributes
                    {' '}{policy.final_examination}% to your
                    overall academic result.
                </p>

                {!ca.ca_finalized && (
                    <p>
                        Current marks are provisional.
                        Maximum raw marks may change while
                        assessment configurations are incomplete.
                    </p>
                )}

            </footer>

        </div>
    );
}
