import {useEffect, useState} from 'react';

import {
    History,
    FileText,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    Download,
} from 'lucide-react';

import {request} from '../services/professionalApi.js';

import {useAcademySession}
    from '../../../../security/AcademySessionProvider.jsx';

const labels = {
    DRAFT: 'In progress',
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under evaluation',
    REVISION_REQUIRED: 'Corrections required',
    APPROVED: 'Approved',
};

export default function ProfessionalProjectHistory() {

    const security = useAcademySession();

    const [data, setData] = useState(null);
    const [selected, setSelected] = useState(null);
    const [detail, setDetail] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [retry, setRetry] = useState(0);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {

        const controller = new AbortController();

        setData(null);
        setSelected(null);
        setDetail(null);
        setError('');
        setLoading(true);

        if (security?.state !== 'active') {
            return () => controller.abort();
        }

        request('project/history/', {
            signal: controller.signal,
        })
        .then(result => {

            if (controller.signal.aborted) return;

            setData(result);

            setSelected(
                result.revisions.find(item => item.review)?.reference
                || result.current_reference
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

    }, [security?.state, retry]);

    useEffect(() => {

        const controller = new AbortController();

        setDetail(null);

        if (
            !selected ||
            security?.state !== 'active'
        ) {
            return () => controller.abort();
        }

        request(`project/${selected}/`, {
            signal: controller.signal,
        })
        .then(result => {

            if (!controller.signal.aborted) {
                setDetail(result);
            }
        })
        .catch(e => {

            if (!controller.signal.aborted) {
                setError(e.message);
            }
        });

        return () => controller.abort();

    }, [selected, security?.state, retry]);

    async function download(attachment) {

        if (
            downloading ||
            !detail ||
            security?.state !== 'active'
        ) return;

        const token = localStorage.getItem('access_token');

        setDownloading(true);
        setError('');

        try {

            const blob = await request(
                `project/${detail.reference}/attachments/${attachment.reference}/`,
                {responseType: 'blob'}
            );

            if (
                localStorage.getItem('access_token') !== token
            ) return;

            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');

            link.href = url;
            link.download = attachment.name;

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(
                () => URL.revokeObjectURL(url),
                1000
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setDownloading(false);
        }
    }

    const revision = data?.revisions.find(
        item => item.reference === selected
    );

    const review = revision?.review;

    const corrections = review?.criterion_results.filter(
        item => !item.satisfied
    ) || [];

    return (

        <div className="fpp-history">

            <section className="fpp-panel">

                <div className="fpp-section-heading">

                    <div>
                        <p className="fpp-kicker">
                            ACADEMIC RECORDS
                        </p>

                        <h2>Project revision history</h2>

                        <small>
                            {data?.total_revisions || 0}
                            {' '}recorded revisions
                        </small>
                    </div>

                    <button
                        className="fpp-secondary"
                        disabled={loading || downloading}
                        onClick={() => setRetry(v => v + 1)}
                    >
                        <RefreshCw size={16}/>
                        Refresh
                    </button>

                </div>

                {error && (
                    <div className="fpp-error" role="alert">
                        {error}
                    </div>
                )}

                {loading && (
                    <p role="status">
                        Loading project history…
                    </p>
                )}

                {!loading && data?.revisions.length === 0 && (

                    <div className="fpp-empty">

                        <History size={40}/>

                        <h3>No project revisions yet</h3>

                        <p>
                            Your submissions and evaluations
                            will appear here.
                        </p>

                    </div>

                )}

                <div className="fpp-history-list">

                    {data?.revisions.map(item => (

                        <button
                            key={item.reference}
                            className={
                                'fpp-history-item ' +
                                (selected === item.reference
                                    ? 'fpp-history-selected'
                                    : '')
                            }
                            disabled={downloading}
                            aria-pressed={
                                selected === item.reference
                            }
                            onClick={() => {
                                setError('');
                                setSelected(item.reference);
                            }}
                        >

                            <FileText size={25}/>

                            <span>

                                <strong>
                                    Revision {
                                        String(item.revision_number)
                                            .padStart(2, '0')
                                    }
                                </strong>

                                <small>
                                    {labels[item.status]}
                                    {item.is_current
                                        ? ' · Current revision'
                                        : ''}
                                </small>

                            </span>

                            <strong>
                                {item.review
                                    ? `${item.review.score}/100`
                                    : '—'}
                            </strong>

                        </button>

                    ))}

                </div>

            </section>

            {revision && (

                <section className="fpp-panel">

                    <p className="fpp-kicker">
                        REVISION {revision.revision_number}
                        {' · '}READ-ONLY HISTORY
                    </p>

                    <h2>
                        {revision.title || 'Untitled project'}
                    </h2>

                    <p>
                        Status: {labels[revision.status]}
                    </p>

                    {revision.submitted_at && (

                        <p className="fpp-muted">

                            Submitted: {
                                new Date(revision.submitted_at)
                                    .toLocaleString()
                            }

                        </p>

                    )}

                    {review && (

                        <>

                            <div className="fpp-result">

                                <small>Project score</small>

                                <strong>{review.score}/100</strong>

                                <span>{labels[review.decision]}</span>

                            </div>

                            <h3>Examiner feedback</h3>

                            <p className="fpp-prose">
                                {review.feedback}
                            </p>

                            {review.decision === 'REVISION_REQUIRED' && (

                                <div className="fpp-correction-panel">

                                    <h3>Correction guidance</h3>

                                    {corrections.map(item => (

                                        <article
                                            key={item.criterion_id}
                                            className="fpp-correction"
                                        >

                                            <AlertCircle size={20}/>

                                            <div>

                                                <strong>
                                                    {item.title}
                                                </strong>

                                                <small>
                                                    {item.is_mandatory
                                                        ? 'Mandatory correction'
                                                        : 'Improvement required'}
                                                </small>

                                                <p>{item.feedback}</p>

                                            </div>

                                        </article>

                                    ))}

                                    {!corrections.length && (

                                        <p>
                                            Improve the awarded marks
                                            using the examiner feedback
                                            and original project rubric.
                                        </p>

                                    )}

                                </div>

                            )}

                            <h3>Complete evaluation rubric</h3>

                            {review.criterion_results.map(item => (

                                <article
                                    className="fpp-criterion"
                                    key={item.criterion_id}
                                >

                                    <div>

                                        <h3>{item.title}</h3>

                                        <small>
                                            {item.satisfied
                                                ? 'Satisfied'
                                                : 'Improvement required'}
                                        </small>

                                    </div>

                                    <strong>
                                        {item.marks}/{item.maximum_marks}
                                    </strong>

                                    <p>{item.feedback}</p>

                                </article>

                            ))}

                        </>

                    )}

                    {detail?.reference === selected && (

                        <>

                            <h3>Submitted project summary</h3>

                            <p className="fpp-prose">
                                {detail.summary}
                            </p>

                            <h3>Implementation and methodology</h3>

                            <p className="fpp-prose">
                                {detail.implementation_notes}
                            </p>

                            <h3>Supporting evidence</h3>

                            {detail.attachments?.map(item => (

                                <div
                                    className="fpp-attachment"
                                    key={item.reference}
                                >

                                    <FileText size={23}/>

                                    <div>

                                        <strong>{item.name}</strong>

                                        <small>{item.category}</small>

                                    </div>

                                    <button
                                        className="fpp-icon-button"
                                        disabled={downloading}
                                        aria-label={`Download ${item.name}`}
                                        onClick={() => download(item)}
                                    >
                                        <Download size={18}/>
                                    </button>

                                </div>

                            ))}

                        </>

                    )}

                    {revision.status === 'APPROVED' && (

                        <div className="fpp-notice">

                            <CheckCircle2 size={20}/>

                            Project requirement approved.
                            Official graduation remains disabled.

                        </div>

                    )}

                </section>

            )}

        </div>

    );
}
