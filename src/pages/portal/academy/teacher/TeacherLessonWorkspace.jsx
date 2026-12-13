// FTA_FACULTY_PRACTICAL_TAB_V1
import TeacherLessonPracticals from "./TeacherLessonPracticals";
import { FlaskConical } from "lucide-react";
import { useState, useEffect, useCallback } from "react";

import {
    ArrowLeft,
    BookOpen,
    UploadCloud,
    MessageSquare,
    FileText,
    Download,
    Send,
    RefreshCw,
    Users,
    GraduationCap,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";
import "./teacherLessonWorkspace.css";

function DiscussionReply({ reply }) {
    return (
        <div className="tlw-reply">
            <strong>{reply.author_name}</strong>

            {reply.is_teacher_response && (
                <span className="tlw-teacher-label">
                    Academy Teacher
                </span>
            )}

            <p>{reply.content || reply.message}</p>

            <small>
                {new Date(reply.created_at).toLocaleString()}
            </small>

            {(reply.replies || []).map(child => (
                <DiscussionReply key={child.id} reply={child} />
            ))}
        </div>
    );
}

export default function TeacherLessonWorkspace({
    lessonId,
    onBack,
}) {
    const [data, setData] = useState(null);
    const [tab, setTab] = useState("lesson");
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [replies, setReplies] = useState({});

    // FTA_TEACHER_DISCUSSION_COMPOSER_V1

    const [discussionTitle, setDiscussionTitle] = useState("");
    const [discussionContent, setDiscussionContent] = useState("");


    const endpoint = `academic/lessons/${lessonId}/`;

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await facultyRequest(endpoint);
            setData(result);
        } catch (err) {
            setData(null);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        load();
    }, [load]);

    async function uploadResource(event) {
        event.preventDefault();

        if (busy) return;

        const form = event.currentTarget;
        const body = new FormData(form);

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await facultyRequest(
                `${endpoint}resources/`,
                {
                    method: "POST",
                    body,
                }
            );

            form.reset();

            setNotice(
                "Resource uploaded and published successfully."
            );

            await load();

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function publishDiscussion(event) {

        event.preventDefault();

        if (
            busy ||
            !discussionTitle.trim() ||
            !discussionContent.trim()
        ) return;

        setBusy(true);
        setError("");
        setNotice("");

        try {

            const result = await facultyRequest(
                `${endpoint}discussions/`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        title: discussionTitle.trim(),
                        content: discussionContent.trim(),
                    }),
                }
            );

            setDiscussionTitle("");
            setDiscussionContent("");

            setNotice(
                `Discussion published to ${result.recipient_count} assigned student(s).`
            );

            await load();

        } catch (err) {

            setError(err.message);

        } finally {

            setBusy(false);

        }
    }

    async function sendReply(questionId) {
        const content = (replies[questionId] || "").trim();

        if (!content || busy) return;

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await facultyRequest(
                `${endpoint}discussions/${questionId}/reply/`,
                {
                    method: "POST",
                    body: JSON.stringify({ content }),
                }
            );

            setReplies(previous => ({
                ...previous,
                [questionId]: "",
            }));

            setNotice("Your response has been published.");

            await load();

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="tlw">

            <div className="tlw-toolbar">
                <button onClick={onBack}>
                    <ArrowLeft size={17} />
                    Back to curriculum
                </button>

                <button onClick={load} disabled={busy || loading}>
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="tlw-error" role="alert">
                    {error}
                </div>
            )}

            {notice && (
                <div className="tlw-notice" role="status">
                    {notice}
                </div>
            )}

            {loading ? (
                <section className="tlw-panel">
                    Loading lesson workspace...
                </section>
            ) : data && (
                <>
                    <header className="tlw-hero">
                        <small>
                            FIRST TECH ACADEMY · FACULTY
                        </small>

                        <h1>{data.lesson.title}</h1>

                        <p>
                            {data.lesson.form} · Term {data.lesson.term}
                            {" · "}
                            {data.lesson.subject}
                        </p>

                        <p>{data.lesson.module}</p>

                        <div className="tlw-hero-meta">
                            <Users size={17} />
                            {data.student_count} assigned students
                        </div>
                    </header>

                    <nav className="tlw-tabs">
                        {[
                            ["lesson", "Lesson Content", BookOpen],
                            ["resources", "Resources", FileText],
                            ["discussions", "Discussions", MessageSquare],
                            ["practicals", "Practical Laboratories", FlaskConical],
                        ].map(([id, label, Icon]) => (
                            <button
                                key={id}
                                className={tab === id ? "active" : ""}
                                onClick={() => setTab(id)}
                            >
                                <Icon size={18} />
                                {label}

                                {Array.isArray(data[id]) && (
                                    <span>{data[id].length}</span>
                                )}
                            </button>
                        ))}
                    </nav>

                    {tab === "lesson" && (
                        <section className="tlw-panel">
                            <h2>Official teaching content</h2>

                            <p>{data.lesson.description}</p>

                            <div className="tlw-reading">
                                {data.lesson.content}
                            </div>

                            {data.lesson.sections.map(section => (
                                <article
                                    className="tlw-section"
                                    key={section.id}
                                >
                                    <h3>{section.title}</h3>

                                    <div className="tlw-reading">
                                        {section.content}
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}

                    {tab === "resources" && (
                        <>
                            <section className="tlw-panel">
                                <div className="tlw-heading">
                                    <UploadCloud size={26} />
                                    <div>
                                        <h2>Upload learning resource</h2>
                                        <p>
                                            Add supplementary materials
                                            to this lesson.
                                        </p>
                                    </div>
                                </div>

                                <form
                                    className="tlw-form"
                                    onSubmit={uploadResource}
                                >
                                    <label>
                                        Resource title
                                        <input
                                            name="title"
                                            required
                                            maxLength={200}
                                            placeholder="Enter resource title"
                                        />
                                    </label>

                                    <label>
                                        Description
                                        <textarea
                                            name="description"
                                            rows={3}
                                            placeholder="Describe this learning material"
                                        />
                                    </label>

                                    <label>
                                        Resource category
                                        <select
                                            name="resource_type"
                                            required
                                        >
                                            <option value="">
                                                Select category
                                            </option>

                                            {data.resource_types.map(type => (
                                                <option
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="tlw-upload">
                                        <UploadCloud size={30} />

                                        <strong>Select PDF document</strong>

                                        <small>Maximum file size: 25 MB</small>

                                        <input
                                            type="file"
                                            name="file"
                                            accept=".pdf,application/pdf"
                                            required
                                        />
                                    </label>

                                    <button
                                        className="tlw-primary"
                                        disabled={busy}
                                        type="submit"
                                    >
                                        <UploadCloud size={17} />

                                        {busy
                                            ? "Uploading..."
                                            : "Upload and publish"}
                                    </button>
                                </form>
                            </section>

                            <section className="tlw-panel">
                                <h2>Published resources</h2>

                                {data.resources.length === 0 && (
                                    <p>No published resources yet.</p>
                                )}

                                {data.resources.map(resource => (
                                    <article
                                        className="tlw-resource"
                                        key={resource.id}
                                    >
                                        <FileText size={24} />

                                        <div>
                                            <strong>{resource.title}</strong>
                                            <p>{resource.description}</p>
                                            <small>{resource.resource_type}</small>
                                        </div>

                                        {(resource.file || resource.external_url) && (
                                            <a
                                                href={resource.file || resource.external_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <Download size={18} />
                                                Open
                                            </a>
                                        )}
                                    </article>
                                ))}
                            </section>
                        </>
                    )}

                    {tab === "practicals" && (
                        <TeacherLessonPracticals
                            key={lessonId}
                            lessonId={lessonId}
                        />
                    )}

                    {tab === "discussions" && (
                        <section className="tlw-panel">
                            <h2>Lesson Discussion Centre</h2>

                            <div className="tlw-discussion-composer">

                                <div className="tlw-heading">
                                    <MessageSquare size={25} />

                                    <div>
                                        <h3>Start a discussion</h3>
                                        <p>
                                            Share explanations, ask questions
                                            and engage your assigned students.
                                        </p>
                                    </div>
                                </div>

                                <form
                                    className="tlw-form"
                                    onSubmit={publishDiscussion}
                                >
                                    <label>
                                        Discussion title

                                        <input
                                            value={discussionTitle}
                                            onChange={event =>
                                                setDiscussionTitle(event.target.value)
                                            }
                                            placeholder="Enter a discussion topic"
                                            maxLength={255}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Your message

                                        <textarea
                                            value={discussionContent}
                                            onChange={event =>
                                                setDiscussionContent(event.target.value)
                                            }
                                            placeholder="Write your teaching explanation, question or comment..."
                                            rows={5}
                                            maxLength={10000}
                                            required
                                        />
                                    </label>

                                    <div className="tlw-discussion-footer">

                                        <span>
                                            <Users size={16} />
                                            {data.student_count} assigned students
                                        </span>

                                        <button
                                            className="tlw-primary"
                                            type="submit"
                                            disabled={
                                                busy ||
                                                !discussionTitle.trim() ||
                                                !discussionContent.trim() ||
                                                !data.student_count
                                            }
                                        >
                                            <Send size={17} />
                                            {busy
                                                ? "Publishing..."
                                                : "Publish discussion"}
                                        </button>

                                    </div>
                                </form>
                            </div>

                            <h2>Discussion feed</h2>

                            <p>
                                Answer questions from your assigned students.
                            </p>

                            {!data.discussions.length && (
                                <div className="tlw-empty">
                                    <MessageSquare size={34} />
                                    <h3>No discussions yet</h3>
                                    <p>
                                        Student questions will appear here.
                                    </p>
                                </div>
                            )}

                            {data.discussions.map(question => (
                                <article
                                    key={question.id}
                                    className="tlw-question"
                                >
                                    <div className="tlw-question-meta">
                                        <strong>
                                            {question.author_name || "Student"}
                                        </strong>

                                        <small>
                                            {new Date(
                                                question.created_at
                                            ).toLocaleString()}
                                        </small>
                                    </div>

                                    <h3>{question.title}</h3>

                                    <p>
                                        {question.content || question.message}
                                    </p>

                                    {(question.answers || []).map(reply => (
                                        <DiscussionReply
                                            key={reply.id}
                                            reply={reply}
                                        />
                                    ))}

                                    <div className="tlw-answer-form">
                                        <label>
                                            <GraduationCap size={18} />
                                            Write a comment or teacher response
                                        </label>

                                        <textarea
                                            rows={4}
                                            maxLength={10000}
                                            value={replies[question.id] || ""}
                                            onChange={event =>
                                                setReplies(previous => ({
                                                    ...previous,
                                                    [question.id]: event.target.value,
                                                }))
                                            }
                                            placeholder="Write a clear and helpful answer..."
                                        />

                                        <button
                                            className="tlw-primary"
                                            disabled={
                                                busy ||
                                                !(replies[question.id] || "").trim()
                                            }
                                            onClick={() => sendReply(question.id)}
                                        >
                                            <Send size={16} />
                                            Post comment
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </section>
                    )}
                </>
            )}
        </div>
    );
}
