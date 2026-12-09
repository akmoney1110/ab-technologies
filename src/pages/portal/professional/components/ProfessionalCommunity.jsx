import {useEffect, useState, useRef} from 'react';
import {
    MessageSquare, Star, Megaphone,
    Send, Pin, Plus, X
} from 'lucide-react';
import {request} from '../services/professionalApi.js';
import '../styles/community.css';

const date = value => new Date(value).toLocaleString();

function useCommunity(endpoint) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const pending = useRef(false);

    async function load(signal) {
        try {
            const result = await request(endpoint, {signal});
            if (!signal?.aborted) {
                setData(result);
                setError('');
            }
        } catch (e) {
            if (!signal?.aborted) setError(e.message);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [endpoint]);

    async function mutate(path, method, body) {
        if (pending.current) return false;

        pending.current = true;
        setBusy(true);
        setError('');

        try {
            await request(path, {
                method,
                body: JSON.stringify(body),
            });

            await load();
            return true;
        } catch (e) {
            setError(e.message);
            return false;
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    return {data, error, busy, load, mutate};
}

function ErrorMessage({error, retry}) {
    return error ? (
        <div className="fp-error" role="alert">
            {error}
            <button onClick={() => retry()}>Retry loading</button>
        </div>
    ) : null;
}

function Empty({Icon, title, description}) {
    return (
        <div className="fpc-empty">
            <Icon size={34}/>
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    );
}

export function ProfessionalDiscussions({lessonId}) {
    const base = `lessons/${lessonId}/discussions/`;
    const {data, error, busy, load, mutate} = useCommunity(base);

    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [replyTo, setReplyTo] = useState(null);
    const [reply, setReply] = useState('');

    async function publish(e) {
        e.preventDefault();

        if (await mutate(base, 'POST', {
            title: title.trim(),
            content: content.trim(),
        })) {
            setTitle('');
            setContent('');
            setOpen(false);
        }
    }

    async function publishReply(e, id) {
        e.preventDefault();

        if (await mutate(
            `${base}${id}/replies/`,
            'POST',
            {content: reply.trim()}
        )) {
            setReply('');
            setReplyTo(null);
        }
    }

    return (
        <div className="fpc-shell">
            <header className="fpc-heading">
                <div>
                    <small>COLLABORATIVE LEARNING</small>
                    <h3>Lesson discussions</h3>
                    <p>Ask questions and learn with your classmates.</p>
                </div>
                <button
                    className="fp-primary"
                    disabled={busy}
                    onClick={() => setOpen(v => !v)}
                >
                    {open ? <X size={17}/> : <Plus size={17}/>}
                    {open ? 'Cancel' : 'Start discussion'}
                </button>
            </header>

            <ErrorMessage error={error} retry={load}/>

            {open && (
                <form className="fpc-editor" onSubmit={publish}>
                    <label htmlFor="fpc-title">Discussion title</label>
                    <input
                        id="fpc-title"
                        required
                        maxLength={200}
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="What would you like to discuss?"
                    />

                    <label htmlFor="fpc-content">Your question</label>
                    <textarea
                        id="fpc-content"
                        required
                        maxLength={10000}
                        rows={5}
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Explain your question clearly..."
                    />

                    <button
                        className="fp-primary"
                        disabled={busy || !title.trim() || !content.trim()}
                    >
                        <Send size={16}/> Publish discussion
                    </button>
                </form>
            )}

            {!data && !error && <p>Loading discussions…</p>}

            {data?.length === 0 && (
                <Empty
                    Icon={MessageSquare}
                    title="Start the conversation"
                    description="Be the first to ask a question about this lesson."
                />
            )}

            {data?.map(item => (
                <article className="fpc-post" key={item.id}>
                    <div className="fpc-author">
                        <span className="fpc-avatar">
                            {item.author.charAt(0).toUpperCase()}
                        </span>
                        <div>
                            <strong>{item.author}</strong>
                            <small>{date(item.created_at)}</small>
                        </div>
                    </div>

                    <h4>{item.title}</h4>
                    <p className="fpc-body">{item.content}</p>

                    <button
                        className="fpc-secondary"
                        disabled={busy}
                        onClick={() => {
                            setReplyTo(item.id);
                            setReply('');
                        }}
                    >
                        <MessageSquare size={16}/>
                        Reply · {item.replies.length}
                    </button>

                    {item.replies.map(r => (
                        <div className="fpc-reply" key={r.id}>
                            <strong>{r.author}</strong>
                            <p className="fpc-body">{r.content}</p>
                            <small>{date(r.created_at)}</small>
                        </div>
                    ))}

                    {replyTo === item.id && (
                        <form
                            className="fpc-editor"
                            onSubmit={e => publishReply(e, item.id)}
                        >
                            <textarea
                                required
                                maxLength={10000}
                                rows={3}
                                aria-label="Your reply"
                                value={reply}
                                onChange={e => setReply(e.target.value)}
                                placeholder="Write a helpful response..."
                            />
                            <button
                                className="fp-primary"
                                disabled={busy || !reply.trim()}
                            >
                                Send reply
                            </button>
                            <button
                                type="button"
                                className="fpc-secondary"
                                onClick={() => setReplyTo(null)}
                            >
                                Cancel
                            </button>
                        </form>
                    )}
                </article>
            ))}
        </div>
    );
}

export function ProfessionalReviews({lessonId}) {
    const base = `lessons/${lessonId}/reviews/`;
    const {data, error, busy, load, mutate} = useCommunity(base);

    const [rating, setRating] = useState(0);
    const [content, setContent] = useState('');

    useEffect(() => {
        if (data) {
            setRating(data.my_review?.rating || 0);
            setContent(data.my_review?.content || '');
        }
    }, [data]);

    return (
        <div className="fpc-shell">
            <header className="fpc-heading">
                <div>
                    <small>LEARNING EXPERIENCE</small>
                    <h3>Lesson reviews</h3>
                    <p>Help us improve the quality of your education.</p>
                </div>
            </header>

            <ErrorMessage error={error} retry={load}/>

            {!data && !error && <p>Loading reviews…</p>}

            {data && (
                <>
                    <div className="fpc-rating-summary">
                        <Star size={30} fill="#c4a265" color="#c4a265"/>
                        <strong>{Number(data.average).toFixed(1)}</strong>
                        <span>out of 5 · {data.count} reviews</span>
                    </div>

                    <form
                        className="fpc-editor"
                        onSubmit={e => {
                            e.preventDefault();
                            mutate(base, 'PUT', {rating, content});
                        }}
                    >
                        <h4>Your learning experience</h4>

                        <div className="fpc-stars">
                            {[1,2,3,4,5].map(n => (
                                <button
                                    key={n}
                                    type="button"
                                    disabled={busy}
                                    aria-label={`${n} stars`}
                                    aria-pressed={rating === n}
                                    onClick={() => setRating(n)}
                                >
                                    <Star
                                        size={32}
                                        fill={n <= rating ? '#c4a265' : 'none'}
                                        color={n <= rating ? '#98753b' : '#94a3b8'}
                                    />
                                </button>
                            ))}
                        </div>

                        <textarea
                            rows={5}
                            maxLength={5000}
                            aria-label="Review comments"
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            placeholder="Tell us about your experience..."
                        />

                        <button
                            className="fp-primary"
                            disabled={busy || !rating}
                        >
                            {busy ? 'Saving…' :
                                data.my_review ? 'Update review' : 'Submit review'}
                        </button>
                    </form>

                    {data.reviews.map(item => (
                        <article className="fpc-post" key={item.id}>
                            <strong>{item.author}</strong>
                            <div className="fpc-review-stars">
                                {'★'.repeat(item.rating)}
                                {'☆'.repeat(5-item.rating)}
                            </div>
                            <p className="fpc-body">{item.content}</p>
                            <small>{date(item.updated_at)}</small>
                        </article>
                    ))}
                </>
            )}
        </div>
    );
}

export function ProfessionalAnnouncements({lessonId}) {
    const {data, error, load} = useCommunity(
        `lessons/${lessonId}/announcements/`
    );

    return (
        <div className="fpc-shell">
            <header className="fpc-heading">
                <div>
                    <small>ACADEMY COMMUNICATIONS</small>
                    <h3>Announcements</h3>
                    <p>Important updates about your professional programme.</p>
                </div>
            </header>

            <ErrorMessage error={error} retry={load}/>

            {!data && !error && <p>Loading announcements…</p>}

            {data?.length === 0 && (
                <Empty
                    Icon={Megaphone}
                    title="You're all caught up"
                    description="New academy announcements will appear here."
                />
            )}

            {data?.map(item => (
                <article
                    className={`fpc-post ${item.is_pinned ? 'fpc-pinned' : ''}`}
                    key={item.id}
                >
                    <div className="fpc-announcement-label">
                        <Megaphone size={17}/>
                        {item.lesson_id ? 'Lesson update' : 'Programme update'}
                        {item.is_pinned && <Pin size={15}/>}
                    </div>

                    <h4>{item.title}</h4>
                    <p className="fpc-body">{item.content}</p>
                    <small>{date(item.created_at)}</small>
                </article>
            ))}
        </div>
    );
}
