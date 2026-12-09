import {useEffect, useState, useRef} from 'react';
import {NotebookPen, Plus, Pencil, Trash2} from 'lucide-react';
import {request} from '../services/professionalApi.js';
import '../styles/notes.css';

export default function ProfessionalNotes({lessonId}) {
    const base = `lessons/${lessonId}/notes/`;

    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editor, setEditor] = useState(null);
    const [busy, setBusy] = useState(false);
    const pending = useRef(false);

    async function load(signal) {
        setLoading(true);
        setError('');

        try {
            const data = await request(base, {signal});
            if (!signal?.aborted) setNotes(data);
        } catch (e) {
            if (!signal?.aborted) setError(e.message);
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);
        return () => controller.abort();
    }, [lessonId]);

    async function save(e) {
        e.preventDefault();

        if (pending.current || !editor) return;

        pending.current = true;
        setBusy(true);
        setError('');

        try {
            const saved = await request(
                editor.id ? `${base}${editor.id}/` : base,
                {
                    method: editor.id ? 'PATCH' : 'POST',
                    body: JSON.stringify({
                        title: editor.title.trim(),
                        content: editor.content.trim(),
                    }),
                }
            );

            setNotes(previous => [
                saved,
                ...previous.filter(n => n.id !== saved.id),
            ]);

            setEditor(null);
        } catch (e) {
            setError(e.message);
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    async function remove(note) {
        if (pending.current) return;
        if (!window.confirm('Permanently delete this note?')) return;

        pending.current = true;
        setBusy(true);
        setError('');

        try {
            await request(`${base}${note.id}/`, {
                method: 'DELETE',
            });

            setNotes(previous =>
                previous.filter(n => n.id !== note.id)
            );

            if (editor?.id === note.id) setEditor(null);
        } catch (e) {
            setError(e.message);
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    return (
        <div className="fp-notes">
            <header className="fp-notes-header">
                <div>
                    <small>PERSONAL LEARNING WORKSPACE</small>
                    <h3>My lesson notes</h3>
                    <p>Your notes are private and saved to your account.</p>
                </div>

                <button
                    className="fp-primary"
                    disabled={busy || !!editor}
                    onClick={() => setEditor({
                        title: '',
                        content: '',
                    })}
                >
                    <Plus size={17}/> New note
                </button>
            </header>

            {error && (
                <div role="alert" className="fp-error">
                    {error}
                    <button disabled={busy} onClick={() => load()}>
                        Retry loading
                    </button>
                </div>
            )}

            {editor && (
                <form className="fp-note-editor" onSubmit={save}>
                    <label>Note title</label>
                    <input
                        required
                        maxLength={200}
                        disabled={busy}
                        value={editor.title}
                        onChange={e => setEditor({
                            ...editor,
                            title: e.target.value,
                        })}
                        placeholder="Give your note a title"
                    />

                    <label>Your notes</label>
                    <textarea
                        required
                        maxLength={50000}
                        rows={10}
                        disabled={busy}
                        value={editor.content}
                        onChange={e => setEditor({
                            ...editor,
                            content: e.target.value,
                        })}
                        placeholder="Write important concepts, ideas and reminders..."
                    />

                    <div className="fp-note-actions">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setEditor(null)}
                        >
                            Cancel
                        </button>

                        <button
                            className="fp-primary"
                            disabled={busy ||
                                !editor.title.trim() ||
                                !editor.content.trim()}
                        >
                            {busy ? 'Saving…' : 'Save note'}
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <p role="status">Loading your notes…</p>
            ) : !error && !notes.length && !editor ? (
                <div className="fp-notes-empty">
                    <NotebookPen size={34}/>
                    <h3>No notes yet</h3>
                    <p>Create your first personal note for this lesson.</p>
                </div>
            ) : (
                <div className="fp-note-list">
                    {notes.map(note => (
                        <article key={note.id} className="fp-note">
                            <header>
                                <strong>{note.title}</strong>
                                <div className="fp-note-actions">
                                    <button
                                        title="Edit note"
                                        aria-label="Edit note"
                                        disabled={busy || !!editor}
                                        onClick={() => setEditor({...note})}
                                    >
                                        <Pencil size={16}/>
                                    </button>

                                    <button
                                        title="Delete note"
                                        aria-label="Delete note"
                                        disabled={busy}
                                        onClick={() => remove(note)}
                                    >
                                        <Trash2 size={16}/>
                                    </button>
                                </div>
                            </header>

                            <p>{note.content}</p>

                            <small>
                                Updated {new Date(
                                    note.updated_at
                                ).toLocaleString()}
                            </small>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
