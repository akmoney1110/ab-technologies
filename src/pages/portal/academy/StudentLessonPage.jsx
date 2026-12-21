import ProtectedTextbookCard, { protectedTextbookURL } from "./ProtectedTextbookCard.jsx";
import LearningStudio from "./LearningStudio";
import { API_BASE_URL } from "../../../config/site.js";
// FTA_LESSON_COMPACT_READER_V8
// FTA_LESSON_NAV_SECURITY_V7
import { useAcademySession } from "../../../security/AcademySessionProvider.jsx";
import { LayoutDashboard, LogOut, ShieldCheck, ListTree } from "lucide-react";
// FTA_LESSON_STICKY_SHARED_V6
// FTA_LESSON_PREMIUM_V4
import LessonDocument from "./LessonDocument";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
    LiveKitRoom,
    VideoConference,
} from "@livekit/components-react";
import StudentLiveClassroom from "./StudentLiveClassroom";
import "@livekit/components-styles";
import {
    Maximize2,
    Minimize2,
    Lock,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Clock3,
    Download,
    ExternalLink,
    File,
    FileAudio,
    FileImage,
    FileText,
    FileVideo,
    FlaskConical,
    GraduationCap,
    Headphones,
    HelpCircle,
    Loader2,
    MessageCircle,
    Radio,
    RefreshCw,
    Sparkles,
    Target,
    Video,
    Volume2,
    Plus,
    Send,
    Star,
    NotebookPen,
    Megaphone,
    MessageSquare,
    ChevronDown,
    ChevronUp,
    Pencil,
    Trash2,
    CornerDownRight,
    UserRound,
    Pin,
    X,
} from "lucide-react";

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

const API_BASE = `${API_URL.replace(/\/$/, "")}/api/learning`;

const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "learn", label: "Learn", icon: BookOpen },
    { id: "video", label: "Video Lessons", icon: Video },
    { id: "resources", label: "Resources", icon: FileText },
    { id: "lab", label: "Practical Lab", icon: FlaskConical },
    { id: "assessment", label: "Assessment", icon: HelpCircle },
    { id: "live", label: "Live Classroom", icon: Radio },
    { id: "discussion", label: "Discussion", icon: MessageCircle },
    { id: "notes", label: "My Notes", icon: NotebookPen },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "announcements", label: "Announcements", icon: Megaphone },
];

/*
|--------------------------------------------------------------------------
| API helpers
|--------------------------------------------------------------------------
*/

function getToken() {
    return (
        localStorage.getItem("access_token") ||
        localStorage.getItem("access")
    );
}

async function apiRequest(path, options = {}) {
    const token = getToken();

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            data.message ||
            data.error ||
            "We couldn't complete your request."
        );
    }

    return data;
}

function getList(data, key) {
    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.results)) return data.results;

    if (Array.isArray(data?.[key])) return data[key];

    return [];
}

function formatDuration(minutes) {
    if (!minutes) return "Self-paced";

    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return remaining
        ? `${hours} hr ${remaining} min`
        : `${hours} hr`;
}

function formatDate(date) {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    return parsed.toLocaleString();
}

/*
|--------------------------------------------------------------------------
| Media helpers
|--------------------------------------------------------------------------
*/

export function normalizeMediaUrl(url) {
    if (!url || typeof url !== "string") return "";

    const value = url.trim();

    if (!value) return "";

    try {
        return new URL(value, `${API_URL.replace(/\/$/, "")}/`).href;
    } catch {
        return value;
    }
}


// FTA_FACTORY_STUDENT_WORKSPACE_V1
// The authorised lesson endpoint issues signed URLs without a file extension.
// Recognise that route, never request a new Gemini generation.
function factoryMediaAddress(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
        const parsed = new URL(normalizeMediaUrl(value));
        if (!["https:", "http:"].includes(parsed.protocol)) return null;
        const match = parsed.pathname.match(/^\/api\/learning\/factory-media\/(academic|professional)\/\d+\/(section|resource)\/\d+\/$/);
        return match ? { url: parsed, kind: match[2] } : null;
    } catch {
        return null;
    }
}

export function lessonMediaUrl(resource) {
    const candidates = [resource?.file, resource?.file_url, resource?.external_url]
        .filter(value => typeof value === "string" && value.trim());
    const secure = candidates.find(value => factoryMediaAddress(value)?.url.searchParams.has("ticket"));
    return normalizeMediaUrl(secure || candidates.find(value => factoryMediaAddress(value)) || candidates[0]);
}

function lessonMediaIdentity(value) {
    const factory = factoryMediaAddress(value);
    return factory ? factory.url.pathname : normalizeMediaUrl(value);
}

// Select the official active video publication, then read its matching sections.
// The previously authored materials remain in the database and legacy renderer.
export function factoryLessonSections(lesson) {
    const sections = Array.isArray(lesson?.sections) ? lesson.sections : [];
    const marker = section => section?.configuration?._fta_factory_publish;
    const videos = sections.filter(section =>
        section.is_published !== false &&
        section.section_type === "VIDEO" &&
        typeof marker(section) === "string" && /^[a-f0-9]{64}$/.test(marker(section)) &&
        Boolean(factoryMediaAddress(lessonMediaUrl(section)))
    );
    const current = videos.find(section =>
        lessonMediaIdentity(lessonMediaUrl(section)) === lessonMediaIdentity(lesson?.video_url)
    ) || (videos.length === 1 ? videos[0] : null);
    if (!current) return [];
    return sections.filter(section =>
        section.is_published !== false && marker(section) === marker(current)
    ).sort((a, b) => Number(a.order || 0) - Number(b.order || 0) || Number(a.id || 0) - Number(b.id || 0));
}

export function lessonVideoItems(lesson, sections) {
    const primary = normalizeMediaUrl(lesson?.video_url);
    const items = [];
    if (primary) items.push({ id: "primary", title: lesson.title, url: primary, content: "" });
    for (const section of sections) {
        const url = lessonMediaUrl(section);
        if (!url) continue;
        const identity = lessonMediaIdentity(url);
        const previous = items.findIndex(item => lessonMediaIdentity(item.url) === identity);
        if (previous >= 0) {
            // Prefer the signed URL on the current registered section.
            if (factoryMediaAddress(url)?.url.searchParams.has("ticket")) items[previous].url = url;
            continue;
        }
        items.push({ id: section.id, title: section.title, url, content: section.content });
    }
    return items;
}

export function FactoryLearn({ sections }) {
    const groups = [];
    for (const section of sections) {
        if (section.section_type === "VIDEO" || section.is_published === false) continue;
        if (section.section_type === "IMAGE" && groups.length && groups[groups.length - 1].topic) {
            groups[groups.length - 1].images.push(section);
        } else if (section.section_type === "IMAGE") {
            groups.push({ id: section.id, topic: null, images: [section] });
        } else {
            groups.push({ id: section.id, topic: section, images: [] });
        }
    }
    return (
        <div className="space-y-6">
            {groups.map(({ id, topic, images }) => (
                <article key={id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1728]">
                    {topic && (
                        <div className="px-5 py-6 sm:px-8">
                            <div className="mb-4 h-1 w-10 rounded-full bg-[#C4A265]" />
                            {topic.title && <h2 className="mb-4 text-xl font-bold tracking-tight text-[#10254C] dark:text-[#E4CA98] sm:text-2xl">{topic.title}</h2>}
                            <SectionContent section={topic} />
                        </div>
                    )}
                    {images.map(image => (
                        <figure key={image.id} className="mx-4 mb-5 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/[0.035] sm:mx-8 sm:mb-8">
                            {lessonMediaUrl(image) ? (
                                <img src={lessonMediaUrl(image)} alt={image.title || "Lesson illustration"} loading="lazy" className="mx-auto block max-h-[680px] w-full object-contain" />
                            ) : <p className="p-6 text-center text-sm text-slate-500">Illustration unavailable. Reload the lesson to try again.</p>}
                            {image.content && <figcaption className="border-t border-slate-200 px-4 py-3 text-center text-xs font-medium text-slate-600 dark:border-white/10 dark:text-slate-300">{image.content}</figcaption>}
                        </figure>
                    ))}
                </article>
            ))}
        </div>
    );
}

function LessonOverviewPanel({ lesson, objectives, hasVideos, onLearn, onVideo }) {
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0b1728]">
            <div className="border-b border-[#C4A265]/40 bg-[#10254C] px-5 py-7 text-white sm:px-8">
                <p className="text-xs font-semibold text-[#E4CA98]">{[lesson.term?.name, lesson.subject?.name, lesson.module?.title].filter(Boolean).join(" · ")}</p>
                <h2 className="mt-3 text-2xl font-bold">{lesson.title}</h2>
            </div>
            <div className="space-y-7 p-5 sm:p-8">
                {lesson.description && <div><h3 className="mb-3 text-lg font-bold">Overview</h3><p className="whitespace-pre-wrap text-base leading-8 text-slate-700 dark:text-slate-300">{lesson.description}</p></div>}
                <div>
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-bold"><Target size={20} className="text-[#98753B]" /> Learning objectives</h3>
                    {objectives.length ? (
                        <ul className="space-y-3">
                            {objectives.map((objective, index) => <li key={objective.id ?? index} className="flex gap-3 rounded-xl border border-slate-200 p-4 dark:border-white/10"><CheckCircle2 className="mt-0.5 shrink-0 text-[#98753B]" size={19} /><div><strong className="text-sm">{objective.title}</strong>{objective.description && <p className="mt-1 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{objective.description}</p>}</div></li>)}
                        </ul>
                    ) : <p className="text-sm text-slate-500">Learning objectives have not been published yet.</p>}
                </div>
                <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
                    <button type="button" onClick={onLearn} className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-bold text-white hover:bg-[#091831]"><BookOpen size={17} /> Start learning <ArrowRight size={16} /></button>
                    {hasVideos && <button type="button" onClick={onVideo} className="inline-flex items-center gap-2 rounded-xl border border-[#C4A265] px-5 py-3 text-sm font-bold text-[#10254C] dark:text-[#E4CA98]"><Video size={17} /> Watch video</button>}
                </div>
            </div>
        </section>
    );
}


function getExtension(url) {
    if (!url) return "";

    try {
        const pathname = new URL(url, window.location.origin).pathname;
        return pathname.split(".").pop()?.toLowerCase() || "";
    } catch {
        return url.split("?")[0].split(".").pop()?.toLowerCase() || "";
    }
}

function getVideoEmbedUrl(url) {
    if (!url) return null;

    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace(/^www\./, "");

        if (host === "youtu.be") {
            const id = parsed.pathname.split("/").filter(Boolean)[0];

            return id
                ? `https://www.youtube-nocookie.com/embed/${id}`
                : null;
        }

        if (
            host === "youtube.com" ||
            host === "m.youtube.com" ||
            host === "youtube-nocookie.com"
        ) {
            const id =
                parsed.searchParams.get("v") ||
                parsed.pathname.match(/\/embed\/([^/]+)/)?.[1] ||
                parsed.pathname.match(/\/shorts\/([^/]+)/)?.[1];

            return id
                ? `https://www.youtube-nocookie.com/embed/${id}`
                : null;
        }

        if (
            host === "vimeo.com" ||
            host === "player.vimeo.com"
        ) {
            const id = parsed.pathname
                .split("/")
                .filter(Boolean)
                .pop();

            if (id && /^\d+$/.test(id)) {
                return `https://player.vimeo.com/video/${id}`;
            }
        }

        return null;
    } catch {
        return null;
    }
}

function getMediaKind(resource) {
    const type = String(
        resource?.resource_type ||
        resource?.section_type ||
        resource?.type ||
        ""
    ).toLowerCase();

    const fileUrl = resource?.file || "";
    const externalUrl = resource?.external_url || "";
    const url = fileUrl || externalUrl;
    const extension = getExtension(url);

    if (
        type.includes("video") ||
        ["mp4", "webm", "ogg", "ogv", "mov", "m4v"].includes(extension)
    ) {
        return "video";
    }

    if (
        type.includes("image") ||
        ["jpg", "jpeg", "png", "gif", "webp", "svg", "avif"].includes(extension)
    ) {
        return "image";
    }

    if (
        type.includes("audio") ||
        ["mp3", "wav", "ogg", "m4a", "aac", "flac"].includes(extension)
    ) {
        return "audio";
    }

    if (type.includes("document") || extension === "pdf") {
        return "pdf";
    }

    if (
        type.includes("link") ||
        type.includes("url")
    ) {
        return "link";
    }

    return "file";
}

function getResourceIcon(kind) {
    switch (kind) {
        case "video":
            return FileVideo;
        case "image":
            return FileImage;
        case "audio":
            return FileAudio;
        case "pdf":
            return FileText;
        case "link":
            return ExternalLink;
        default:
            return File;
    }
}

export function MediaPlayer({
    url,
    title = "Lesson video",
    className = "",
}) {
    const mediaUrl = normalizeMediaUrl(url);
    const embedUrl = getVideoEmbedUrl(mediaUrl);
    const extension = getExtension(mediaUrl);
    const factoryVideo = factoryMediaAddress(mediaUrl)?.kind === "section";
    const [playbackError, setPlaybackError] = useState(false);
    useEffect(() => { setPlaybackError(false); }, [mediaUrl]);

    if (!mediaUrl) return null;

    if (embedUrl) {
        return (
            <div className={`aspect-video overflow-hidden rounded-2xl bg-black ${className}`}>
                <iframe
                    src={embedUrl}
                    title={title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
            </div>
        );
    }

    if (
        factoryVideo || ["mp4", "webm", "ogg", "ogv", "mov", "m4v"].includes(extension)
    ) {
        return (
            <div className={`overflow-hidden rounded-2xl bg-black ${className}`}>
                <video
                    key={mediaUrl}
                    src={mediaUrl}
                    controls
                    playsInline
                    preload="metadata"
                    onError={() => setPlaybackError(true)}
                    className="aspect-video h-full max-h-[650px] w-full"
                >
                    Your browser does not support HTML video playback.
                </video>
                {playbackError && <p role="alert" className="bg-slate-900 px-4 py-3 text-sm text-white">Video could not be played. Reload the lesson to refresh access, then try again.</p>}
            </div>
        );
    }

    return (
        <div className={`flex aspect-video flex-col items-center justify-center gap-3 rounded-2xl bg-slate-950 p-6 text-center text-white ${className}`}>
            <Video size={36} />

            <p className="text-sm font-semibold">
                This video cannot be embedded in the lesson.
            </p>

            <a
                href={mediaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3 text-xs font-bold hover:bg-white/20"
            >
                <ExternalLink size={15} />
                Open video
            </a>
        </div>
    );
}

function ImageViewer({ url, title }) {
    const imageUrl = normalizeMediaUrl(url);

    if (!imageUrl) return null;

    return (
        <a
            href={imageUrl}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/5"
        >
            <img
                src={imageUrl}
                alt={title || "Lesson image"}
                loading="lazy"
                className="max-h-[600px] w-full object-contain"
            />
        </a>
    );
}

function AudioPlayer({ url, title }) {
    const audioUrl = normalizeMediaUrl(url);

    if (!audioUrl) return null;

    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/[0.035]">
            <div className="mb-4 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                    <Volume2 size={21} />
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                        {title || "Audio resource"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        Audio learning material
                    </p>
                </div>
            </div>

            <audio
                key={audioUrl}
                controls
                preload="metadata"
                className="w-full"
            >
                <source src={audioUrl} />
                Your browser does not support audio playback.
            </audio>
        </div>
    );
}

function PdfViewer({ url, title }) {
    const pdfUrl = normalizeMediaUrl(url);

    const [preview, setPreview] = useState(null);
    const [previewError, setPreviewError] = useState("");
    const [requested, setRequested] = useState(false);
    useEffect(() => {
        setPreview(null); setPreviewError("");
        if (!requested || !pdfUrl) return;
        const controller = new AbortController();
        let objectUrl;
        (async () => {
            try {
                const response = await fetch(pdfUrl, { signal: controller.signal });
                if (!response.ok) throw new Error(`Resource unavailable (${response.status}).`);
                const blob = await response.blob();
                const signature = await blob.slice(0, 5).text();
                if (signature !== "%PDF-") throw new Error("This resource is not a PDF document.");
                if (controller.signal.aborted) return;
                objectUrl = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
                setPreview(objectUrl);
            } catch (err) { if (!controller.signal.aborted) setPreviewError(err.message); }
        })();
        return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
    }, [pdfUrl, requested]);

    if (!pdfUrl) return null;

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
            <div className="flex flex-col gap-3 bg-slate-50 p-4 dark:bg-white/[0.035] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                    <FileText className="shrink-0 text-red-500" size={22} />

                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                            {title || "PDF document"}
                        </p>

                        <p className="text-xs text-slate-500">
                            PDF document
                        </p>
                    </div>
                </div>

                <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#10254C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#091831]"
                >
                    <Download size={15} />
                    Open or download
                </a>
            </div>

            {preview ? <iframe src={preview} title={title || "PDF document"} className="h-[650px] w-full bg-white" /> : <div className="p-6 text-center text-sm text-slate-500">
                {previewError ? <p role="alert">Preview unavailable. Use Open or download above. {previewError}</p> : requested ? <p role="status">Loading PDF preview…</p> : <button type="button" onClick={() => setRequested(true)} className="rounded-xl border border-[#C4A265] px-5 py-3 font-bold text-[#10254C] dark:text-[#E4CA98]">Preview document</button>}
            </div>}
        </div>
    );
}

function DownloadResource({ url, title }) {
    const fileUrl = normalizeMediaUrl(url);

    if (!fileUrl) return null;

    return (
        <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#091831]"
        >
            <Download size={16} />
            Open or download
        </a>
    );
}

/*
|--------------------------------------------------------------------------
| Universal resource renderer
|--------------------------------------------------------------------------
*/
function DiscussionAnswer({ answer, depth = 0 }) {
    const message = answer.content || answer.message || "";
    const replies = answer.replies || [];

    return (
        <div
            className={`rounded-xl border border-slate-200 p-4 dark:border-white/10 ${depth > 0 ? "ml-4 mt-3" : "mt-3"
                }`}
        >
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                    {answer.author_name || "Student"}
                </span>

                {answer.is_teacher_response && (
                    <span className="rounded-full bg-[#F8F3E9] px-2 py-1 text-[10px] font-bold text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#E4CA98]">
                        Teacher
                    </span>
                )}

                {answer.is_edited && (
                    <span className="text-[10px] text-slate-400">
                        Edited
                    </span>
                )}
            </div>

            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                {message}
            </p>

            <p className="mt-3 text-[11px] text-slate-400">
                {answer.created_at
                    ? new Date(answer.created_at).toLocaleString()
                    : ""}
            </p>

            {replies.length > 0 && (
                <div className="mt-3 space-y-3 border-l-2 border-slate-200 pl-3 dark:border-white/10">
                    {replies.map((reply) => (
                        <DiscussionAnswer
                            key={reply.id}
                            answer={reply}
                            depth={depth + 1}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
export function ResourceViewer({ resource }) {
    const kind = getMediaKind(resource);

    const url = lessonMediaUrl(resource);

    if (!url) {
        return (
            <p className="rounded-xl bg-amber-50 p-4 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                This resource does not currently have an accessible file or URL.
            </p>
        );
    }

    if (kind === "video") {
        return <MediaPlayer url={url} title={resource.title} />;
    }

    if (kind === "image") {
        return <ImageViewer url={url} title={resource.title} />;
    }

    if (kind === "audio") {
        return <AudioPlayer url={url} title={resource.title} />;
    }

    if (kind === "pdf") {
        return <PdfViewer url={url} title={resource.title} />;
    }

    if (kind === "link") {
        return (
            <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-[#10254C] transition hover:bg-[#F8F3E9] dark:border-white/10 dark:hover:bg-white/5 dark:text-[#E4CA98]"
            >
                <ExternalLink size={16} />
                Open external resource
            </a>
        );
    }

    return <DownloadResource url={url} title={resource.title} />;
}

/*
|--------------------------------------------------------------------------
| Lesson sections
|--------------------------------------------------------------------------
*/

export function SectionContent({ section }) {
    const type = String(section.section_type || "").toUpperCase();

    // FTA: Universal illustrated lesson document
    if (
        type === "TEXT" &&
        section.configuration?.template === "illustrated_document"
    ) {
        return (
            <LessonDocument
                section={section}
                normalizeMediaUrl={normalizeMediaUrl}
            />
        );
    }


    const mediaUrl = lessonMediaUrl(section);

    if (type === "IMAGE") {
        return (
            <ImageViewer
                url={mediaUrl}
                title={section.title || "Lesson illustration"}
            />
        );
    }

    if (type === "VIDEO") {
        return mediaUrl ? (
            <MediaPlayer
                url={mediaUrl}
                title={section.title || "Lesson video"}
            />
        ) : (
            <UnavailableMedia message="This video is not currently available." />
        );
    }

    if (type === "FILE") {
        return (
            <ResourceViewer
                resource={{
                    title: section.title,
                    file: section.file,
                    external_url: section.external_url,
                    resource_type: section.configuration?.resource_type,
                }}
            />
        );
    }

    if (type === "EMBED") {
        const embedUrl = normalizeMediaUrl(section.external_url);

        return embedUrl ? (
            <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
                <iframe
                    src={embedUrl}
                    title={section.title || "Embedded lesson content"}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
                />
            </div>
        ) : null;
    }

    if (type === "CODE") {
        return (
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-emerald-300">
                <code>{section.content || ""}</code>
            </pre>
        );
    }

    if (type === "CALLOUT") {
        return (
            <div className="rounded-2xl border border-[#E4D6BB] bg-[#F8F3E9] p-5 text-sm leading-7 text-[#10254C] dark:border-[#C4A265]/20 dark:bg-[#C4A265]/10 dark:text-[#F8F3E9]">
                {section.content}
            </div>
        );
    }

    return (
        <div className="whitespace-pre-wrap text-base leading-[1.9] text-slate-700 dark:text-slate-300">
            {section.content}
        </div>
    );
}

function UnavailableMedia({ message }) {
    return (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 p-6 text-center dark:border-white/10">
            <Video size={28} className="text-slate-400" />
            <p className="text-sm text-slate-500">{message}</p>
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| Resource card
|--------------------------------------------------------------------------
*/

function OriginalResourceCard({ resource }) {
    const kind = getMediaKind(resource);
    const Icon = getResourceIcon(kind);

    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]">
            <div className="mb-4 flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                    <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold">
                        {resource.title || "Learning resource"}
                    </h3>

                    <p className="mt-1 text-xs capitalize text-slate-500">
                        {resource.resource_type || kind}
                    </p>

                    {resource.description && (
                        <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                            {resource.description}
                        </p>
                    )}
                </div>
            </div>

            <ResourceViewer resource={resource} />
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| Loading and empty states
|--------------------------------------------------------------------------
*/

function LessonPageSkeleton() {
    return (
        <div className="animate-pulse space-y-6">
            <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-white/10" />
            <div className="aspect-video rounded-3xl bg-slate-200 dark:bg-white/10" />
            <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-white/10" />
        </div>
    );
}

function EmptyState({ icon: Icon, title, description }) {
    return (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center dark:border-white/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-white/5">
                <Icon size={22} />
            </div>

            <h3 className="mt-4 text-sm font-extrabold">{title}</h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
                {description}
            </p>
        </div>
    );
}

function AccessNotice({ icon: Icon, title, description, action, onAction }) {
    return <section role="status" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1728]">
        <div className="border-b-4 border-[#C4A265] bg-[#10254C] p-6 text-white sm:p-8"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#E4CA98]"><Icon size={27} /></div><p className="text-xs font-semibold uppercase tracking-widest text-[#E4CA98]">Access information</p><h2 className="mt-2 text-2xl font-bold tracking-tight">{title}</h2></div>
        <div className="p-6 sm:p-8"><p className="max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">{description}</p><button type="button" onClick={onAction} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#091831]">{action}<ArrowRight size={16} /></button></div>
    </section>;
}

function OverviewItem({ icon: Icon, label, value }) {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-300">
                <Icon size={16} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-[11px] text-slate-400">{label}</p>
                <p className="mt-1 text-xs font-bold">{value}</p>
            </div>
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| Course lesson navigation
|--------------------------------------------------------------------------
*/

function CourseLessonNavigation({ groups, currentLessonId, onNavigate, enrollmentData, onRefresh, curriculumError }) {
    const [selectedTermId, setSelectedTermId] = useState(null);
    const [selectedSubjectId, setSelectedSubjectId] = useState(null);
    const [expandedModules, setExpandedModules] = useState({});
    const terms = Array.isArray(enrollmentData?.terms) ? enrollmentData.terms : [];
    const currentTermId = enrollmentData?.current_term?.id;
    const enrollmentId = enrollmentData?.enrollment?.id;
    const same = (a, b) => a != null && b != null && String(a) === String(b);
    const unlocked = term => term.is_unlocked === true;
    // Never silently fall back to First Term: the current term must be
    // resolved from the official enrollment response or the displayed lesson.
    const lessonGroup = groups.find(group =>
        group.lessons.some(item => same(item.id, currentLessonId))
    );
    const displayedLessonTermId = lessonGroup?.termId;
    const effectiveTermId = selectedTermId ?? displayedLessonTermId ?? currentTermId;
    const activeTerm = terms.find(term =>
        same(term.id, effectiveTermId) && unlocked(term)
    ) || null;
    const termGroups = groups.filter(g => same(g.termId, activeTerm?.id));
    const subjects = Array.from(new Map(termGroups.map(g => [String(g.subjectId), g])).values());
    const currentSubjectGroup = termGroups.find(group =>
        group.lessons.some(item => same(item.id, currentLessonId))
    );
    const activeSubject = subjects.find(group => same(group.subjectId, selectedSubjectId))
        || subjects.find(group => same(group.subjectId, currentSubjectGroup?.subjectId))
        || subjects[0];
    const visibleGroups = termGroups.filter(g => same(g.subjectId, activeSubject?.subjectId));
    const lessons = termGroups.flatMap(g => g.lessons);
    const done = lessons.filter(l => l.progress?.completed === true).length;
    const percent = lessons.length ? Math.round(done / lessons.length * 100) : 0;
    const next = lessons.find(l => !l.progress?.completed) || lessons[0];
    useEffect(() => {
        setSelectedTermId(null);
        setSelectedSubjectId(null);
        setExpandedModules({});
    }, [enrollmentId, currentTermId, displayedLessonTermId]);
    const chooseTerm = term => {
        if (!unlocked(term)) return;
        setSelectedTermId(term.id);
        setSelectedSubjectId(null);
        setExpandedModules({});
    };
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1728]" aria-label="Academic curriculum">
            <div className="bg-[#10254C] border-t-4 border-[#C4A265] p-5 text-white">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E4CA98]">Academic workspace</span>
                    <button type="button" onClick={onRefresh} aria-label="Refresh curriculum" className="rounded-lg p-2 text-[#E4CA98] hover:bg-white/10"><RefreshCw size={16} /></button>
                </div>
                <p className="mt-4 text-xs text-slate-300">{enrollmentData?.enrollment?.programme || "Your programme"}</p>
                <h2 className="mt-1 text-xl font-black tracking-tight">{enrollmentData?.enrollment?.level || "Your Form"}</h2>
                <p className="mt-3 text-xs text-[#E4CA98]">{terms.filter(t => t.is_completed).length} of {terms.length || 3} terms finalized</p>
            </div>
            <div className="space-y-4 p-4">
                {curriculumError && <div role="alert" className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">{curriculumError} <button type="button" onClick={onRefresh} className="font-bold underline">Retry</button></div>}
                <div>
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">01 / Select term</h3>
                    <div className="space-y-2">
                        {terms.map(term => {
                            const selected = same(term.id, activeTerm?.id);
                            const Icon = !unlocked(term) ? Lock : term.is_completed ? CheckCircle2 : BookOpen;
                            return <button key={term.id} type="button" disabled={!unlocked(term)} aria-pressed={selected} onClick={() => chooseTerm(term)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selected ? "border-[#C4A265] bg-[#F8F3E9] dark:border-[#C4A265]/50 dark:bg-[#C4A265]/10" : "border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"} disabled:cursor-not-allowed disabled:opacity-60`}>
                                <Icon size={18} className={term.is_completed ? "shrink-0 text-emerald-500" : "shrink-0 text-[#98753B]"} />
                                <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{term.name}</span><span className="block text-[11px] text-slate-500 dark:text-slate-400">{!unlocked(term) ? "Complete previous term" : term.is_completed ? "Completed · Revision available" : term.is_current ? "Current term" : "Available"}</span></span>
                                {selected && <CheckCircle2 size={16} className="shrink-0 text-[#10254C] dark:text-[#E4CA98]" />}
                            </button>;
                        })}
                        {!terms.length && <p className="text-xs text-slate-500">Term information is unavailable. Refresh or check your enrollment API.</p>}
                        {!!terms.length && !activeTerm && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">The selected lesson does not match an unlocked term in your enrollment. Refresh the curriculum or check the lesson's term assignment. No First Term content will be substituted.</p>}
                    </div>
                </div>
                {activeTerm && <>
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">
                        <div className="flex justify-between gap-2 text-xs font-bold"><span>Reading progress</span><span>{done}/{lessons.length}</span></div>
                        <div role="progressbar" aria-label="Term reading progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"><div className="h-full rounded-full bg-[#10254C] transition-all" style={{ width: `${percent}%` }} /></div>
                        <p className="mt-2 text-[11px] text-slate-500">{activeTerm.is_completed ? "Official term result finalized." : "Academic completion requires graded assessments and examination."}</p>
                        {next && <button type="button" onClick={() => onNavigate(next)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#10254C] px-3 py-2.5 text-xs font-bold text-white hover:bg-[#091831]">{activeTerm.is_completed ? "Review lessons" : "Continue learning"}<ArrowRight size={14} /></button>}
                    </div>
                    <div>
                        <label htmlFor="academy-subject" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">02 / Select subject</label>
                        <select id="academy-subject" value={activeSubject ? String(activeSubject.subjectId) : ""} onChange={e => { setSelectedSubjectId(e.target.value); setExpandedModules({}); }} className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold dark:border-white/10 dark:bg-slate-900">
                            {!subjects.length && <option value="">No published subjects</option>}
                            {subjects.map(g => <option key={g.subjectId} value={String(g.subjectId)}>{g.subjectName}</option>)}
                        </select>
                    </div>
                    <div>
                        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">03 / Modules & lessons</h3>
                        <div className="space-y-2">
                            {visibleGroups.map((g, index) => {
                                const key = `${g.subjectId}-${g.moduleId}`;
                                const open = expandedModules[key] ?? (g.lessons.some(l => same(l.id, currentLessonId)) || index === 0);
                                const count = g.lessons.filter(l => l.progress?.completed === true).length;
                                return <div key={key} className="rounded-xl border border-slate-200 dark:border-white/10">
                                    <button type="button" aria-expanded={open} onClick={() => setExpandedModules(prev => ({ ...prev, [key]: !open }))} className="flex w-full items-center gap-2 p-3 text-left"><BookOpen size={16} className="shrink-0 text-[#98753B]" /><span className="min-w-0 flex-1 text-xs font-bold">{g.moduleName}<span className="mt-1 block text-[10px] font-normal text-slate-500">{count}/{g.lessons.length} lessons read</span></span>{open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}</button>
                                    {open && <div className="space-y-1 border-t border-slate-100 p-2 dark:border-white/10">{g.lessons.map((l, i) => {
                                        const current = same(l.id, currentLessonId);
                                        const complete = l.progress?.completed === true;
                                        return <button key={l.id} type="button" aria-current={current ? "page" : undefined} onClick={() => onNavigate(l)} className={`flex w-full items-start gap-2 rounded-lg p-2.5 text-left ${current ? "bg-[#F8F3E9] dark:bg-[#C4A265]/10" : "hover:bg-slate-50 dark:hover:bg-white/5"}`}>
                                            {complete ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" /> : <span className="mt-0.5 w-4 shrink-0 text-center text-xs text-slate-400">{i + 1}</span>}
                                            <span className="min-w-0 flex-1 text-xs font-semibold leading-5">{l.title}<span className="block text-[10px] font-normal text-slate-500">{complete ? "Reading completed" : l.progress?.started ? "In progress" : "Not started"} · {formatDuration(l.duration_minutes)}{current ? " · Viewing" : ""}</span></span>
                                        </button>;
                                    })}</div>}
                                </div>;
                            })}
                            {!visibleGroups.length && <p className="p-3 text-xs text-slate-500">No published modules in this subject.</p>}
                        </div>
                    </div>
                </>}
            </div>
        </section>
    );
}

function RecordedAssessmentCard({ assessment, enrollmentId, onOpen }) {
    const [record, setRecord] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const refresh = useCallback(async () => {
        setLoading(true); setError("");
        try {
            const suffix = enrollmentId ? `?enrollment_id=${encodeURIComponent(enrollmentId)}` : "";
            setRecord(await apiRequest(`/student/assessments/${assessment.id}/status/${suffix}`));
        } catch (err) { setError(err.message); }
        finally { setLoading(false); }
    }, [assessment.id, enrollmentId]);
    useEffect(() => {
        refresh();
        window.addEventListener("focus", refresh);
        window.addEventListener("academy:assessment-completed", refresh);
        return () => { window.removeEventListener("focus", refresh); window.removeEventListener("academy:assessment-completed", refresh); };
    }, [refresh]);
    const pending = record?.awaiting_grading || record?.state === "AWAITING_GRADING";
    const done = record?.completed || record?.state === "COMPLETED";
    const label = pending ? "Awaiting grading" : done ? "Done" : record?.can_resume ? "In progress" : record?.can_start ? "Available" : "Unavailable";
    return <article className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold">{assessment.title}</h3><p className="mt-1 text-xs text-slate-500">{assessment.description || "Lesson assessment"}</p></div>{done && !pending && <CheckCircle2 size={21} className="shrink-0 text-emerald-500" />}</div>
        <p className="mt-3 text-xs text-slate-500">{assessment.total_marks} marks{assessment.time_limit_minutes ? ` · ${assessment.time_limit_minutes} minutes` : ""}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
            <div aria-live="polite" className="text-xs font-semibold">{loading ? "Checking record…" : error ? "Status unavailable" : label}{!loading && !error && done && !pending && record?.attempt?.score != null && <span className="ml-2 text-emerald-600">{record.attempt.score}/{record.attempt.total_marks ?? assessment.total_marks}</span>}</div>
            {error ? <button type="button" onClick={refresh} className="text-xs font-bold text-[#10254C] dark:text-[#E4CA98]">Retry status</button> : <button type="button" disabled={loading || !(done || pending || record?.can_start || record?.can_resume)} onClick={onOpen} className="rounded-xl bg-[#10254C] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50">{pending ? "View submission" : done ? "View recorded result" : record?.can_resume ? "Resume" : "Open assessment"}</button>}
        </div>
        {!loading && (error || (!done && !pending && !record?.can_start && !record?.can_resume)) && <p className="mt-2 text-xs text-slate-500">{error || record?.detail || record?.message}</p>}
    </article>;
}

/*
|--------------------------------------------------------------------------
| Threaded answer component
|--------------------------------------------------------------------------
*/

function LearningBoardAnswer({
    answer,
    questionId,
    onReply,
    depth = 0,
}) {
    const [showReply, setShowReply] = useState(false);
    const [replyText, setReplyText] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const submitReply = async (event) => {
        event.preventDefault();

        if (!replyText.trim() || sending) return;

        setSending(true);
        setError("");

        try {
            await onReply(questionId, replyText.trim(), answer.id);

            setReplyText("");
            setShowReply(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <div
            className={`mt-4 ${depth > 0
                ? "ml-4 border-l-2 border-slate-200 pl-4 dark:border-white/10 sm:ml-6"
                : ""
                }`}
        >
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.035]">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                        <UserRound size={15} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-xs font-bold">
                            {answer.author_name ||
                                answer.student_name ||
                                answer.user_name ||
                                "Student"}
                        </p>

                        <p className="text-[10px] text-slate-400">
                            {formatDate(answer.created_at)}
                        </p>
                    </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {answer.content}
                </p>

                <button
                    type="button"
                    onClick={() => setShowReply((previous) => !previous)}
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#10254C] hover:text-[#10254C] dark:text-[#C4A265]"
                >
                    <CornerDownRight size={13} />
                    Reply
                </button>

                {showReply && (
                    <form onSubmit={submitReply} className="mt-3">
                        <textarea
                            rows={2}
                            value={replyText}
                            onChange={(event) => setReplyText(event.target.value)}
                            placeholder="Write your reply..."
                            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-[#0b1728]"
                        />

                        {error && (
                            <p className="mt-2 text-xs text-red-500">
                                {error}
                            </p>
                        )}

                        <div className="mt-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={sending || !replyText.trim()}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                            >
                                {sending ? (
                                    <Loader2 size={13} className="animate-spin" />
                                ) : (
                                    <Send size={13} />
                                )}
                                Send reply
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {Array.isArray(answer.replies) &&
                answer.replies.map((reply) => (
                    <LearningBoardAnswer
                        key={reply.id}
                        answer={reply}
                        questionId={questionId}
                        onReply={onReply}
                        depth={depth + 1}
                    />
                ))}
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| Learning board
|--------------------------------------------------------------------------
*/

function LearningBoard({ lessonId }) {
    const [questions, setQuestions] = useState([]);
    const [questionText, setQuestionText] = useState("");
    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);
    const [replyTexts, setReplyTexts] = useState({});
    const [expandedQuestions, setExpandedQuestions] = useState({});
    const [error, setError] = useState("");

    const loadQuestions = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest(
                `/student/lessons/${lessonId}/questions/`
            );

            setQuestions(getList(result, "questions"));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        loadQuestions();
    }, [loadQuestions]);

    const submitQuestion = async (event) => {
        event.preventDefault();

        if (!questionText.trim() || posting) return;

        setPosting(true);
        setError("");

        try {
            await apiRequest(
                `/student/lessons/${lessonId}/questions/`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        content: questionText.trim(),
                    }),
                }
            );

            setQuestionText("");
            await loadQuestions();
        } catch (err) {
            setError(err.message);
        } finally {
            setPosting(false);
        }
    };

    const submitAnswer = async (
        questionId,
        content,
        parentId = null
    ) => {
        await apiRequest(
            `/student/questions/${questionId}/answers/`,
            {
                method: "POST",
                body: JSON.stringify({
                    content,
                    ...(parentId ? { parent: parentId } : {}),
                }),
            }
        );

        await loadQuestions();
    };

    const toggleQuestion = (id) => {
        setExpandedQuestions((previous) => ({
            ...previous,
            [id]: !previous[id],
        }));
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <MessageSquare className="text-[#10254C] dark:text-[#E4CA98]" size={21} />

                        <h2 className="text-lg font-extrabold">
                            Learning Board
                        </h2>
                    </div>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                        Ask questions, share what you understand and learn
                        from other students.
                    </p>
                </div>

                <span className="rounded-full bg-[#F8F3E9] px-3 py-1.5 text-[10px] font-bold text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                    {questions.length} questions
                </span>
            </div>

            <form onSubmit={submitQuestion} className="mt-6">
                <label className="mb-2 block text-xs font-bold">
                    Ask the learning community
                </label>

                <textarea
                    rows={3}
                    value={questionText}
                    onChange={(event) => setQuestionText(event.target.value)}
                    placeholder="What would you like to understand better about this lesson?"
                    className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm outline-none transition focus:border-[#C4A265] focus:bg-white dark:border-white/10 dark:bg-white/[0.035] dark:focus:bg-[#0b1728]"
                />

                <div className="mt-3 flex justify-end">
                    <button
                        type="submit"
                        disabled={posting || !questionText.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#091831] disabled:opacity-50"
                    >
                        {posting ? (
                            <Loader2 size={15} className="animate-spin" />
                        ) : (
                            <Send size={15} />
                        )}
                        Post question
                    </button>
                </div>
            </form>

            {error && (
                <p role="alert" className="mt-4 text-xs text-red-500">
                    {error}
                </p>
            )}

            <div className="mt-7 space-y-5">
                {loading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="animate-spin text-[#10254C] dark:text-[#E4CA98]" />
                    </div>
                ) : questions.length ? (
                    questions.map((question) => (
                        <article
                            key={question.id}
                            className="rounded-2xl border border-slate-200 p-4 dark:border-white/10 sm:p-5"
                        >
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8F3E9] text-[#98753B] dark:bg-[#C4A265]/10">
                                    <UserRound size={18} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="text-sm font-extrabold">
                                            {question.author_name ||
                                                question.student_name ||
                                                "Student"}
                                        </p>

                                        {question.is_resolved && (
                                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-600 dark:bg-emerald-500/10">
                                                RESOLVED
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-1 text-[10px] text-slate-400">
                                        {formatDate(question.created_at)}
                                    </p>
                                </div>
                            </div>

                            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-300">
                                {question.content}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-white/5">
                                <span className="text-[11px] text-slate-400">
                                    {question.answers?.length || 0} replies
                                </span>

                                <button
                                    type="button"
                                    onClick={() => toggleQuestion(question.id)}
                                    className="inline-flex items-center gap-2 text-xs font-bold text-[#10254C] dark:text-[#C4A265]"
                                >
                                    {expandedQuestions[question.id]
                                        ? "Hide replies"
                                        : "View and reply"}

                                    {expandedQuestions[question.id] ? (
                                        <ChevronUp size={15} />
                                    ) : (
                                        <ChevronDown size={15} />
                                    )}
                                </button>
                            </div>

                            {expandedQuestions[question.id] && (
                                <div className="mt-4">
                                    {Array.isArray(question.answers) &&
                                        question.answers.map((answer) => (
                                            <LearningBoardAnswer
                                                key={answer.id}
                                                answer={answer}
                                                questionId={question.id}
                                                onReply={submitAnswer}
                                            />
                                        ))}

                                    <form
                                        onSubmit={async (event) => {
                                            event.preventDefault();

                                            const content =
                                                replyTexts[question.id]?.trim();

                                            if (!content) return;

                                            try {
                                                await submitAnswer(
                                                    question.id,
                                                    content
                                                );

                                                setReplyTexts((previous) => ({
                                                    ...previous,
                                                    [question.id]: "",
                                                }));
                                            } catch (err) {
                                                setError(err.message);
                                            }
                                        }}
                                        className="mt-5 rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.035]"
                                    >
                                        <textarea
                                            rows={2}
                                            value={replyTexts[question.id] || ""}
                                            onChange={(event) =>
                                                setReplyTexts((previous) => ({
                                                    ...previous,
                                                    [question.id]: event.target.value,
                                                }))
                                            }
                                            placeholder="Write an answer to this question..."
                                            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-[#0b1728]"
                                        />

                                        <div className="mt-2 flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={!replyTexts[question.id]?.trim()}
                                                className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                                            >
                                                <Send size={13} />
                                                Post answer
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </article>
                    ))
                ) : (
                    <EmptyState
                        icon={MessageSquare}
                        title="Start the conversation"
                        description="There are no questions yet. Be the first student to ask something about this lesson."
                    />
                )}
            </div>
        </section>
    );
}

/*
|--------------------------------------------------------------------------
| Personal lesson notes
|--------------------------------------------------------------------------
*/

function LessonNotes({ lessonId }) {
    const [notes, setNotes] = useState([]);
    const [content, setContent] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editingContent, setEditingContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const loadNotes = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest(
                `/student/lessons/${lessonId}/notes/`
            );

            setNotes(getList(result, "notes"));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        loadNotes();
    }, [loadNotes]);

    const saveNote = async (event) => {
        event.preventDefault();

        if (!content.trim() || saving) return;

        setSaving(true);
        setError("");

        try {
            await apiRequest(
                `/student/lessons/${lessonId}/notes/`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        content: content.trim(),
                    }),
                }
            );

            setContent("");
            await loadNotes();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const updateNote = async (noteId) => {
        if (!editingContent.trim()) return;

        setSaving(true);
        setError("");

        try {
            await apiRequest(`/student/notes/${noteId}/`, {
                method: "PATCH",
                body: JSON.stringify({
                    content: editingContent.trim(),
                }),
            });

            setEditingId(null);
            setEditingContent("");
            await loadNotes();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const deleteNote = async (noteId) => {
        if (!window.confirm("Delete this note?")) return;

        setError("");

        try {
            await apiRequest(`/student/notes/${noteId}/`, {
                method: "DELETE",
            });

            setNotes((previous) =>
                previous.filter((note) => note.id !== noteId)
            );
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
            <div className="flex items-center gap-3">
                <NotebookPen className="text-[#10254C] dark:text-[#E4CA98]" size={22} />

                <div>
                    <h2 className="text-xl font-extrabold">
                        My lesson notes
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Your private notes for this lesson.
                    </p>
                </div>
            </div>

            <form onSubmit={saveNote} className="mt-6">
                <textarea
                    rows={5}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write down important ideas, explanations and things you want to remember..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-white/[0.035]"
                />

                <div className="mt-3 flex justify-end">
                    <button
                        type="submit"
                        disabled={saving || !content.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-xs font-bold text-white disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 size={15} className="animate-spin" />
                        ) : (
                            <Plus size={15} />
                        )}
                        Save note
                    </button>
                </div>
            </form>

            {error && (
                <p role="alert" className="mt-3 text-xs text-red-500">
                    {error}
                </p>
            )}

            <div className="mt-7 space-y-4">
                {loading ? (
                    <Loader2 className="mx-auto animate-spin text-[#10254C] dark:text-[#E4CA98]" />
                ) : notes.length ? (
                    notes.map((note) => (
                        <article
                            key={note.id}
                            className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                        >
                            {editingId === note.id ? (
                                <>
                                    <textarea
                                        rows={5}
                                        value={editingContent}
                                        onChange={(event) =>
                                            setEditingContent(event.target.value)
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-7 outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-white/[0.035]"
                                    />

                                    <div className="mt-3 flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingId(null);
                                                setEditingContent("");
                                            }}
                                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold dark:border-white/10"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            disabled={saving || !editingContent.trim()}
                                            onClick={() => updateNote(note.id)}
                                            className="rounded-lg bg-[#10254C] px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                                        >
                                            Save changes
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                                        {note.content}
                                    </p>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-white/5">
                                        <span className="text-[10px] text-slate-400">
                                            {formatDate(
                                                note.updated_at || note.created_at
                                            )}
                                        </span>

                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(note.id);
                                                    setEditingContent(note.content || "");
                                                }}
                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10254C] dark:text-[#E4CA98]"
                                            >
                                                <Pencil size={13} />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteNote(note.id)}
                                                className="inline-flex items-center gap-1 text-[11px] font-bold text-red-500"
                                            >
                                                <Trash2 size={13} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </article>
                    ))
                ) : (
                    <EmptyState
                        icon={NotebookPen}
                        title="Your notebook is empty"
                        description="Save your first note above. Your notes are private to your account."
                    />
                )}
            </div>
        </section>
    );
}

/*
|--------------------------------------------------------------------------
| Lesson reviews
|--------------------------------------------------------------------------
*/

function LessonReviews({ lessonId }) {
    const [reviews, setReviews] = useState([]);
    const [statistics, setStatistics] = useState({
        average_rating: 0,
        total_reviews: 0,
        rating_distribution: {},
    });

    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [myReviewId, setMyReviewId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [votingId, setVotingId] = useState(null);

    const loadReviews = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest(
                `/student/lessons/${lessonId}/reviews/`
            );

            const items = Array.isArray(result.results)
                ? result.results
                : [];

            setReviews(items);

            setStatistics({
                average_rating: Number(
                    result.statistics?.average_rating || 0
                ),
                total_reviews: Number(
                    result.statistics?.total_reviews || 0
                ),
                rating_distribution:
                    result.statistics?.rating_distribution || {},
            });

            const ownReview = result.my_review;

            if (ownReview) {
                setMyReviewId(ownReview.id);

                if (!editingId) {
                    setRating(Number(ownReview.rating || 5));
                    setTitle(ownReview.title || "");
                    setContent(ownReview.review || "");
                }
            } else {
                setMyReviewId(null);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId, editingId]);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    const submitReview = async (event) => {
        event.preventDefault();

        if (!content.trim() || saving) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = {
                rating,
                title: title.trim(),
                review: content.trim(),
            };

            if (editingId || myReviewId) {
                const reviewId = editingId || myReviewId;

                await apiRequest(
                    `/student/reviews/${reviewId}/`,
                    {
                        method: "PATCH",
                        body: JSON.stringify(payload),
                    }
                );

                setSuccess("Your review has been updated.");
            } else {
                await apiRequest(
                    `/student/lessons/${lessonId}/reviews/`,
                    {
                        method: "POST",
                        body: JSON.stringify(payload),
                    }
                );

                setSuccess("Your lesson review has been submitted.");
            }

            setEditingId(null);

            await loadReviews();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const beginEditing = (review) => {
        setEditingId(review.id);
        setMyReviewId(review.id);
        setRating(Number(review.rating || 5));
        setTitle(review.title || "");
        setContent(review.review || "");

        setError("");
        setSuccess("");
    };

    const cancelEditing = () => {
        setEditingId(null);
        setError("");

        const ownReview = reviews.find((review) => review.is_mine);

        if (ownReview) {
            setRating(Number(ownReview.rating || 5));
            setTitle(ownReview.title || "");
            setContent(ownReview.review || "");
        } else {
            setRating(5);
            setTitle("");
            setContent("");
        }
    };

    const deleteReview = async () => {
        if (!myReviewId || saving) return;

        if (!window.confirm(
            "Are you sure you want to delete your lesson review?"
        )) {
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            await apiRequest(
                `/student/reviews/${myReviewId}/`,
                {
                    method: "DELETE",
                }
            );

            setMyReviewId(null);
            setEditingId(null);
            setRating(5);
            setTitle("");
            setContent("");

            setSuccess("Your review has been deleted.");

            await loadReviews();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleHelpful = async (reviewId) => {
        if (votingId) return;

        setVotingId(reviewId);
        setError("");

        try {
            const result = await apiRequest(
                `/student/reviews/${reviewId}/helpful/`,
                {
                    method: "POST",
                }
            );

            setReviews((previous) =>
                previous.map((review) =>
                    review.id === reviewId
                        ? {
                            ...review,
                            is_helpful: result.is_helpful,
                            helpful_count: result.helpful_count,
                        }
                        : review
                )
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setVotingId(null);
        }
    };

    const averageRating = Number(
        statistics.average_rating || 0
    ).toFixed(1);

    const totalReviews = statistics.total_reviews;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">

            {/* Header */}
            <div className="flex items-center gap-3">
                <Star className="text-amber-500" size={22} />

                <div>
                    <h2 className="text-xl font-extrabold">
                        Lesson reviews
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Share your experience and help improve learning.
                    </p>
                </div>
            </div>

            {/* Rating statistics */}
            <div className="mt-6 grid gap-5 rounded-2xl bg-amber-50 p-5 dark:bg-amber-500/10 sm:grid-cols-[auto_1fr]">

                <div className="flex flex-col items-center justify-center border-b border-amber-200 pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-6 dark:border-amber-400/20">
                    <Star
                        className="fill-amber-400 text-amber-400"
                        size={27}
                    />

                    <p className="mt-2 text-3xl font-black text-amber-700 dark:text-amber-300">
                        {averageRating}
                    </p>

                    <div className="mt-1 flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <Star
                                key={index}
                                size={12}
                                className={
                                    index < Math.round(Number(averageRating))
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-amber-300"
                                }
                            />
                        ))}
                    </div>

                    <p className="mt-2 text-[10px] text-amber-700/70 dark:text-amber-300/70">
                        {totalReviews} student reviews
                    </p>
                </div>

                <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((value) => {
                        const count = Number(
                            statistics.rating_distribution?.[String(value)] || 0
                        );

                        const percentage = totalReviews
                            ? (count / totalReviews) * 100
                            : 0;

                        return (
                            <div
                                key={value}
                                className="flex items-center gap-3"
                            >
                                <span className="w-3 text-xs font-bold text-amber-800 dark:text-amber-300">
                                    {value}
                                </span>

                                <Star
                                    size={12}
                                    className="fill-amber-400 text-amber-400"
                                />

                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-200 dark:bg-white/10">
                                    <div
                                        className="h-full rounded-full bg-amber-400 transition-all"
                                        style={{
                                            width: `${percentage}%`,
                                        }}
                                    />
                                </div>

                                <span className="w-7 text-right text-[10px] text-amber-800 dark:text-amber-300">
                                    {count}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Review form */}
            <form
                onSubmit={submitReview}
                className="mt-6 rounded-2xl bg-slate-50 p-5 dark:bg-white/[0.035]"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-sm font-extrabold">
                        {editingId
                            ? "Edit your review"
                            : myReviewId
                                ? "Your review"
                                : "Share your experience"}
                    </label>

                    {myReviewId && (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/10">
                            REVIEW SUBMITTED
                        </span>
                    )}
                </div>

                {/* Star rating */}
                <p className="mt-4 text-xs font-semibold text-slate-500">
                    How would you rate this lesson?
                </p>

                <div className="mt-3 flex gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            aria-label={`Rate ${value} stars`}
                            className="transition hover:scale-110"
                        >
                            <Star
                                size={29}
                                className={
                                    value <= rating
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-slate-300 dark:text-slate-600"
                                }
                            />
                        </button>
                    ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                    {rating === 5
                        ? "Excellent"
                        : rating === 4
                            ? "Very good"
                            : rating === 3
                                ? "Good"
                                : rating === 2
                                    ? "Fair"
                                    : "Poor"}
                </p>

                {/* Optional title */}
                <input
                    type="text"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    maxLength={200}
                    placeholder="Review title (optional)"
                    className="mt-5 w-full rounded-xl border border-slate-200 bg-white p-4 text-sm outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-[#0b1728]"
                />

                {/* Review text */}
                <textarea
                    rows={5}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    maxLength={5000}
                    placeholder="What did you think about this lesson? What did you learn? What could be improved?"
                    className="mt-3 w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-[#0b1728]"
                />

                <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                    <span>Your feedback helps improve the learning experience.</span>
                    <span>{content.length}/5000</span>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400"
                    >
                        {error}
                    </p>
                )}

                {success && (
                    <p
                        role="status"
                        className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                    >
                        {success}
                    </p>
                )}

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                    {editingId && (
                        <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={saving}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold dark:border-white/10"
                        >
                            Cancel
                        </button>
                    )}

                    {myReviewId && (
                        <button
                            type="button"
                            onClick={deleteReview}
                            disabled={saving}
                            className="rounded-xl border border-red-200 px-4 py-3 text-xs font-bold text-red-600 dark:border-red-400/20"
                        >
                            Delete review
                        </button>
                    )}

                    <button
                        type="submit"
                        disabled={
                            saving ||
                            !content.trim() ||
                            (myReviewId && !editingId)
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#091831] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 size={15} className="animate-spin" />
                        ) : (
                            <Send size={15} />
                        )}

                        {saving
                            ? "Saving..."
                            : editingId
                                ? "Update review"
                                : myReviewId
                                    ? "Review submitted"
                                    : "Submit review"}
                    </button>
                </div>
            </form>

            {/* Reviews list */}
            <div className="mt-8">
                <div className="mb-5 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-extrabold">
                        Student feedback
                    </h3>

                    <span className="text-[10px] text-slate-400">
                        {totalReviews} reviews
                    </span>
                </div>

                {loading ? (
                    <div className="flex justify-center py-10">
                        <Loader2 className="animate-spin text-[#10254C] dark:text-[#E4CA98]" />
                    </div>
                ) : reviews.length ? (
                    <div className="space-y-4">
                        {reviews.map((review) => (
                            <article
                                key={review.id}
                                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                            >
                                {/* Reviewer */}
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                                            <UserRound size={18} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-sm font-bold">
                                                {review.student_name || "Student"}
                                            </p>

                                            <p className="mt-1 text-[10px] text-slate-400">
                                                {formatDate(review.created_at)}
                                                {review.edited_at && " · Edited"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-0.5">
                                        {Array.from({ length: 5 }).map((_, index) => (
                                            <Star
                                                key={index}
                                                size={13}
                                                className={
                                                    index < Number(review.rating || 0)
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "text-slate-300"
                                                }
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Review title */}
                                {review.title && (
                                    <h4 className="mt-4 text-sm font-extrabold">
                                        {review.title}
                                    </h4>
                                )}

                                {/* Review content */}
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                                    {review.review}
                                </p>

                                {/* Teacher response */}
                                {review.teacher_response && (
                                    <div className="mt-5 rounded-xl border-l-4 border-[#C4A265] bg-[#F8F3E9] p-4 dark:bg-[#C4A265]/10">
                                        <div className="flex items-center gap-2">
                                            <GraduationCap
                                                size={16}
                                                className="text-[#10254C] dark:text-[#C4A265]"
                                            />

                                            <p className="text-xs font-extrabold text-[#10254C] dark:text-[#E4CA98]">
                                                Teacher's response
                                            </p>
                                        </div>

                                        <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-600 dark:text-slate-300">
                                            {review.teacher_response}
                                        </p>

                                        {review.responded_at && (
                                            <p className="mt-2 text-[10px] text-slate-400">
                                                {formatDate(review.responded_at)}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Footer */}
                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/5">
                                    <button
                                        type="button"
                                        onClick={() => toggleHelpful(review.id)}
                                        disabled={
                                            votingId === review.id ||
                                            review.is_mine
                                        }
                                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-bold transition ${review.is_helpful
                                            ? "bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]"
                                            : "text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5"
                                            } disabled:cursor-not-allowed disabled:opacity-50`}
                                    >
                                        {votingId === review.id ? (
                                            <Loader2
                                                size={13}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <CheckCircle2 size={14} />
                                        )}

                                        Helpful ({review.helpful_count || 0})
                                    </button>

                                    {review.is_mine && (
                                        <button
                                            type="button"
                                            onClick={() => beginEditing(review)}
                                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#10254C] hover:text-[#10254C] dark:text-[#C4A265]"
                                        >
                                            <Pencil size={13} />
                                            Edit review
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={Star}
                        title="No reviews yet"
                        description="Be the first to share your experience with this lesson."
                    />
                )}
            </div>
        </section>
    );
}


/*
|--------------------------------------------------------------------------
| Lesson announcements
|--------------------------------------------------------------------------
*/

function LessonAnnouncements({ lessonId }) {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAnnouncements = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest(
                `/student/lessons/${lessonId}/announcements/`
            );

            setAnnouncements(getList(result, "announcements"));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        loadAnnouncements();
    }, [loadAnnouncements]);

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
            <div className="flex items-center gap-3">
                <Megaphone className="text-[#10254C] dark:text-[#E4CA98]" size={22} />

                <div>
                    <h2 className="text-xl font-extrabold">
                        Announcements
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Important updates from your teachers and school.
                    </p>
                </div>
            </div>

            {error && (
                <p role="alert" className="mt-4 text-xs text-red-500">
                    {error}
                </p>
            )}

            <div className="mt-7 space-y-4">
                {loading ? (
                    <Loader2 className="mx-auto animate-spin text-[#10254C] dark:text-[#E4CA98]" />
                ) : announcements.length ? (
                    announcements.map((announcement) => (
                        <article
                            key={announcement.id}
                            className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                        >
                            <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]">
                                    {announcement.is_pinned ? (
                                        <Pin size={18} />
                                    ) : (
                                        <Megaphone size={18} />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-extrabold">
                                            {announcement.title}
                                        </h3>

                                        {announcement.is_pinned && (
                                            <span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-600 dark:bg-amber-500/10">
                                                PINNED
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-1 text-[10px] text-slate-400">
                                        {announcement.author_name ||
                                            "School administration"}

                                        {announcement.published_at
                                            ? ` · ${formatDate(announcement.published_at)}`
                                            : ""}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                                {announcement.content}
                            </div>
                        </article>
                    ))
                ) : (
                    <EmptyState
                        icon={Megaphone}
                        title="No announcements"
                        description="There are no announcements for this lesson at the moment."
                    />
                )}
            </div>
        </section>
    );
}

/*
|--------------------------------------------------------------------------
| Main student lesson page
|--------------------------------------------------------------------------
*/

// Teaching reader: local reading position is not an official academic result.
function TeachingFlow({ steps }) {
    const [step, setStep] = useState(0);
    const [playing, setPlaying] = useState(false);
    useEffect(() => {
        if (!playing) return;
        const timer = setTimeout(() => {
            if (step >= steps.length - 1) setPlaying(false);
            else setStep(step + 1);
        }, 1800);
        return () => clearTimeout(timer);
    }, [playing, step, steps.length]);
    return <div className="fta-flow">
        <div className="fta-eyebrow">Interactive demonstration</div>
        <div className="fta-flow-track">{steps.map((item, i) => <button type="button" key={i} aria-pressed={step === i} onClick={() => { setPlaying(false); setStep(i); }} className={step === i ? "is-current" : ""}><span>{String(i + 1).padStart(2, "0")}</span>{item.title}</button>)}</div>
        <div className="fta-flow-description" aria-live="polite"><strong>{steps[step]?.title}</strong><p>{steps[step]?.description}</p></div>
        <div className="fta-controls"><button type="button" disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }}><ArrowLeft size={16} /> Previous</button><button type="button" onClick={() => { if (playing) setPlaying(false); else { if (step === steps.length - 1) setStep(0); setPlaying(true); } }}>{playing ? "Pause" : "Play demonstration"}</button><button type="button" disabled={step === steps.length - 1} onClick={() => { setPlaying(false); setStep(step + 1); }}>Next <ArrowRight size={16} /></button></div>
    </div>;
}
function TeachingReader({ lesson, objectives, sections }) {
    const root = useRef(null);
    const [active, setActive] = useState(0);
    const [percent, setPercent] = useState(0);
    const [large, setLarge] = useState(false);
    const chapters = [...(objectives.length ? [{ title: "Learning objectives", kind: "objectives" }] : []), ...(lesson.content ? [{ title: "Core concepts", kind: "text" }] : []), ...sections.map((section, i) => ({ title: section.title || `Topic ${i + 1}`, kind: "section", section }))];
    useEffect(() => {
        let frame = 0;
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const el = root.current;
                if (!el) return;
                const toolbar = el.querySelector('.fta-reader-tools');
                const scroller = el.closest('.fta-tab-scroll');
                const line = Math.max(0, (scroller?.getBoundingClientRect().top || 0) + (scroller ? parseFloat(getComputedStyle(scroller).getPropertyValue('--fta-control-height')) || 0 : 0), toolbar?.getBoundingClientRect().bottom || 0) + 12;
                const nodes = [...el.querySelectorAll('[data-teaching-chapter]')];
                let index = 0;
                nodes.forEach((node, i) => { if (node.getBoundingClientRect().top <= line) index = i; });
                setActive(index);
                if (nodes.length) { const first = nodes[0].getBoundingClientRect().top; const last = nodes[nodes.length - 1].getBoundingClientRect().bottom; setPercent(Math.round(Math.max(0, Math.min(1, (line - first) / Math.max(1, last - first))) * 100)); }
            });
        };
        window.addEventListener('scroll', update, true); window.addEventListener('resize', update); update();
        return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update, true); window.removeEventListener('resize', update); };
    }, [lesson.id, chapters.length, large]);
    const jump = i => {
        const node = root.current?.querySelector(`[data-teaching-chapter="${i}"]`);
        const scroller = root.current?.closest('.fta-tab-scroll');
        if (!node || !scroller) return;
        scroller.scrollTo({ top: scroller.scrollTop + node.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (parseFloat(getComputedStyle(scroller).getPropertyValue("--fta-control-height")) || 0) - 12, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    return <div ref={root} className={`fta-reader ${large ? 'fta-large' : ''}`}>
        <style>{` .fta-reader{--ink:#10254C;--paper:#fff;--muted:#526176;--line:#e3e7ed;--soft:#F8F3E9;min-width:0;color:var(--ink)} .dark .fta-reader{--ink:#e8edf5;--paper:#0b1728;--muted:#aab9cc;--line:#29394d;--soft:#233047} .fta-reader-tools{position:relative;background:var(--paper);border:1px solid var(--line);border-radius:8px;padding:4px 8px;margin-bottom:8px} .fta-compact-reader-row{display:flex;align-items:center;gap:8px;min-width:0} .fta-compact-reader-row select{flex:1;min-width:0;width:0;background:var(--paper);color:var(--ink);font-size:12px;padding:4px;border:0} .fta-compact-reader-row button{padding:4px 8px;min-height:28px;flex-shrink:0} .fta-tool-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;min-width:0} .fta-tool-row>div{min-width:0;overflow:hidden} .fta-tool-row>.fta-reader-actions{display:flex;gap:6px;flex-shrink:0;overflow:visible} .fta-reader-actions button:last-child{background:#10254C;color:white;border-color:#C4A265} .fta-reader-actions button:last-child:hover{background:#091831;color:white} .fta-tool-row strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .fta-eyebrow{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#98753b;margin-bottom:7px} .dark .fta-eyebrow{color:#e4ca98} .fta-reader button{display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:12px;font-weight:700;border:1px solid var(--line);border-radius:8px;padding:9px 12px;background:var(--paper);color:var(--ink);cursor:pointer} .fta-reader button:hover,.fta-reader button[aria-pressed=true]{background:var(--soft);border-color:#C4A265} .fta-reader button:disabled{opacity:.4;cursor:not-allowed} .fta-reader button:focus-visible,.fta-reader select:focus-visible{outline:2px solid #C4A265;outline-offset:3px} .fta-reading-track{height:3px;background:var(--line);margin:3px 0 0;border-radius:4px;overflow:hidden} .fta-reading-track>div{height:100%;background:#C4A265;transition:width .15s} .fta-tool-row select{min-width:0;max-width:70%;background:var(--paper);color:var(--ink);font-size:12px;border:1px solid var(--line);border-radius:6px;padding:5px} .fta-position{color:var(--muted);white-space:nowrap;font-size:10px} .fta-paper{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:clamp(18px,4vw,48px);overflow-wrap:anywhere} .fta-intro{padding-bottom:28px;border-bottom:2px solid #C4A265} .fta-intro h2{font-size:clamp(25px,3vw,38px);font-weight:800;line-height:1.2;margin:10px 0} .fta-intro p,.fta-end p{color:var(--muted);font-size:14px;line-height:1.8} .fta-chapter{padding:36px 0 24px;border-bottom:1px solid var(--line);scroll-margin-top:12px} .fta-chapter h3{font-size:clamp(21px,2vw,27px);font-weight:750;margin:0 0 20px;line-height:1.35} .fta-prose,.fta-chapter .whitespace-pre-wrap{white-space:pre-wrap;font-size:17px;line-height:1.95;color:var(--muted);max-width:76ch} .fta-large .fta-prose,.fta-large .fta-chapter .whitespace-pre-wrap{font-size:20px} .fta-objectives{background:var(--soft);padding:20px;border-radius:12px;display:grid;gap:18px} .fta-objectives>div{display:flex;gap:12px;align-items:flex-start} .fta-objectives svg{flex-shrink:0;color:#98753b} .fta-objectives p{font-size:14px;line-height:1.8;color:var(--muted);margin-top:5px} .fta-chapter-footer{display:flex;align-items:center;justify-content:space-between;margin-top:26px;color:var(--muted);font-size:11px} .fta-end{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:28px;padding:20px;background:var(--soft);border-radius:12px} .fta-end>div{flex:1;min-width:150px} .fta-flow{margin-top:24px;padding:20px;border:1px solid var(--line);border-radius:12px;background:var(--soft)} .fta-flow-track{display:flex;flex-wrap:wrap;gap:8px} .fta-flow-track button{flex:1;flex-direction:column;min-width:90px;transition:background .3s,transform .3s} .fta-flow-track button.is-current{background:#10254C;color:white;border-color:#C4A265;transform:translateY(-3px)} .fta-flow-track span{color:#98753b} .fta-flow-track .is-current span{color:#E4CA98} .fta-flow-description{padding:20px 0;min-height:100px} .fta-flow-description p{margin-top:8px;line-height:1.7;color:var(--muted)} .fta-controls{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between} @media(max-width:640px){.fta-reader-tools{padding:4px 6px}.fta-tool-row button span{display:none}.fta-paper{padding:18px}.fta-chapter{padding-top:28px}} @media(prefers-reduced-motion:reduce){.fta-reader *{transition:none!important;animation:none!important}} `}</style>
        <div className="fta-reader-tools">
            <div className="fta-compact-reader-row">
                <select aria-label="Jump to topic" value={active} disabled={!chapters.length} onChange={e => jump(Number(e.target.value))}>
                    {!chapters.length && <option value={0}>Lesson material</option>}
                    {chapters.map((c, i) => <option key={i} value={i}>{i + 1}. {c.title}</option>)}
                </select>
                <span className="fta-position" title="Reading position, not official completion">{percent}%</span>
                <button type="button" aria-label="Toggle larger text" title="Text size" aria-pressed={large} onClick={() => setLarge(v => !v)}>{large ? 'A−' : 'A+'}</button>
            </div>
            <div className="fta-reading-track" role="progressbar" aria-label="Reading position, not official completion" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div style={{ width: `${percent}%` }} /></div>
        </div>
        <article className="fta-paper"><header className="fta-intro"><div className="fta-eyebrow">First Tech Academy · Study material</div><h2>{lesson.title}</h2><p>Explore each topic in order, observe the illustrations and take time to understand the concepts.</p></header>
            {!chapters.length && <p>No teaching material has been published yet.</p>}
            {chapters.map((chapter, i) => <section key={chapter.section?.id ?? chapter.kind} data-teaching-chapter={i} className="fta-chapter"><div className="fta-eyebrow">Topic {String(i + 1).padStart(2, '0')}</div><h3>{chapter.title}</h3>
                {chapter.kind === 'objectives' ? <div className="fta-objectives">{objectives.map((o, j) => <div key={o.id ?? j}><CheckCircle2 size={21} /><div><strong>{o.title}</strong>{o.description && <p>{o.description}</p>}</div></div>)}</div> : chapter.kind === 'text' ? <div className="fta-prose">{lesson.content}</div> : <><SectionContent section={chapter.section} />{Array.isArray(chapter.section.configuration?.steps) && chapter.section.configuration.steps.length > 0 && chapter.section.configuration.steps.every(x => x && typeof x.title === 'string' && typeof x.description === 'string') && <TeachingFlow steps={chapter.section.configuration.steps} />}</>}
                <div className="fta-chapter-footer"><span>{i + 1} of {chapters.length} topics</span>{i < chapters.length - 1 && <button type="button" onClick={() => jump(i + 1)}>Next topic <ArrowRight size={16} /></button>}</div></section>)}
        </article>
    </div>;
}

export default function StudentLessonPage() {
    const security = useAcademySession();
    const headerRef = useRef(null);
    const controlsRef = useRef(null);
    const boardRef = useRef(null);
    const curriculumRef = useRef(null);
    const { lessonId } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const enrollmentId = searchParams.get("enrollment_id");
    const formCycleId = searchParams.get("form_cycle_id");
    const queryContext = useMemo(() => {
        const params = new URLSearchParams();
        if (enrollmentId) params.set("enrollment_id", enrollmentId);
        if (formCycleId) params.set("form_cycle_id", formCycleId);
        const query = params.toString();
        return query ? `?${query}` : "";
    }, [enrollmentId, formCycleId]);
    const withContext = useCallback((path) => `${path}${queryContext}`, [queryContext]);
    const isHistoricalRequest = Boolean(enrollmentId);

    const [data, setData] = useState(null);
    const [curriculumData, setCurriculumData] = useState([]);
    const [enrollmentData, setEnrollmentData] = useState(null);
    const [curriculumError, setCurriculumError] = useState("");
    const refreshCurriculum = useCallback(async () => {
        try {
            const result = await apiRequest("/student/my-enrollment/");
            const currentId = result?.enrollment?.id;
            if (enrollmentId && currentId != null && String(enrollmentId) !== String(currentId)) {
                // The active enrollment must NEVER be used as a historical Form sidebar.
                const journey = await apiRequest("/student/academic-journey/");
                const forms = Array.isArray(journey) ? journey : (journey.forms || journey.academic_journey || []);
                const previous = forms.find(form => String(form.enrollment_id ?? form.enrollment?.id ?? form.id) === String(enrollmentId));
                if (!previous || !Array.isArray(previous.curriculum) || !Array.isArray(previous.terms)) {
                    setEnrollmentData(null);
                    setCurriculumData([]);
                    setCurriculumError("Historical Form curriculum is not available from the academic-journey API. The lesson itself can still be reviewed.");
                    return;
                }
                setEnrollmentData({ ...previous, enrollment: previous.enrollment || { id: enrollmentId, level: previous.level_name || previous.level }, curriculum: previous.curriculum, terms: previous.terms });
                setCurriculumData(previous.curriculum);
            } else {
                setEnrollmentData(result);
                setCurriculumData(result.curriculum || []);
            }
            setCurriculumError("");
        } catch (err) { setCurriculumError(err.message); }
    }, [enrollmentId]);
    useEffect(() => {
        window.addEventListener("focus", refreshCurriculum);
        window.addEventListener("academy:assessment-completed", refreshCurriculum);
        return () => { window.removeEventListener("focus", refreshCurriculum); window.removeEventListener("academy:assessment-completed", refreshCurriculum); };
    }, [refreshCurriculum]);

    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [completing, setCompleting] = useState(false);
    const [completed, setCompleted] = useState(false);

    const loadLesson = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest(
                withContext(`/student/lessons/${lessonId}/`)
            );

            setData(result);

            setCompleted(
                result.lesson?.progress?.completed === true
            );

            /*
             * Load the student's curriculum and other lessons.
             * A curriculum error should not prevent the current
             * lesson itself from loading.
             */
            await refreshCurriculum();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId, refreshCurriculum, withContext]);

    useEffect(() => {
        loadLesson();
    }, [loadLesson]);

    const lesson = data?.lesson;
    const isRevision = Boolean(data?.read_only);
    const rawMode = enrollmentData?.enrollment?.learning_mode ?? data?.enrollment?.learning_mode ?? enrollmentData?.learning_mode;
    const learningMode = String(typeof rawMode === "object" ? rawMode?.code || rawMode?.value || rawMode?.name || "" : rawMode || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
    const selfPaced = ["SELF_PACED", "SELFPACED"].includes(learningMode);
    const liveEligible = ["LIVE_TEACHER", "LIVE", "LIVE_CLASSROOM"].includes(learningMode);
    const assessmentLocked = !completed || completing;


    /*
    |--------------------------------------------------------------------------
    | Build subject, module and lesson navigation
    |--------------------------------------------------------------------------
    */

    const lessonGroups = useMemo(() => {
        let subjects = Array.isArray(curriculumData)
            ? curriculumData
            : curriculumData?.subjects || [];

        if (
            Array.isArray(subjects) &&
            subjects.some((item) => Array.isArray(item?.subjects))
        ) {
            subjects = subjects.flatMap((item) => (item.subjects || []).map(subject => ({ ...subject, term_id: subject.term_id ?? item.id })));
        }

        return subjects.flatMap((subject) => {
            const modules =
                subject.modules ||
                subject.academic_modules ||
                [];

            return modules.filter(module => module?.is_published !== false)
                .map((module) => ({
                    termId: subject.term_id ?? subject.term?.id ?? module.term_id ?? module.term?.id ?? null,
                    subjectId: subject.id,
                    subjectName: subject.name || subject.title || "Subject",
                    moduleId: module.id,
                    moduleName: module.title || module.name || "Module",
                    lessons: (module.lessons || module.academic_lessons || [])
                        .filter(lesson => lesson?.is_published !== false),
                })).filter(group => group.lessons.length > 0);
        });
    }, [curriculumData]);

    /*
    |--------------------------------------------------------------------------
    | Lesson content collections
    |--------------------------------------------------------------------------
    */

    const objectives = lesson?.objectives || [];
    const sections = lesson?.sections || [];
    const publishedFactorySections = factoryLessonSections(lesson);
    const isFactoryLesson = publishedFactorySections.length > 0;
    const resources = [...(lesson?.resources || [])].sort((a, b) =>
        Number(factoryMediaAddress(lessonMediaUrl(b))?.kind === "resource") -
        Number(factoryMediaAddress(lessonMediaUrl(a))?.kind === "resource"));
    const exercises = lesson?.lab_exercises || [];
    const assessments = useMemo(() => (
        Array.isArray(lesson?.assessments) ? lesson.assessments : []
    ).filter(item =>
        String(item.scope || "LESSON").toUpperCase() === "LESSON" &&
        String(item.assessment_type || item.type || "").toUpperCase() !== "PRACTICAL"
    ), [lesson?.assessments]);
    const discussions = lesson?.discussions || [];

    const progress = lesson?.progress;

    const completionPercentage = useMemo(() => {
        if (completed) return 100;

        return Math.max(
            0,
            Math.min(
                100,
                Number(progress?.progress_percentage || 0)
            )
        );
    }, [completed, progress]);

    const isVideoSection = (section) => {
        const type = String(section.section_type || "").toUpperCase();
        const url = lessonMediaUrl(section);
        return type === "VIDEO" || Boolean(getVideoEmbedUrl(url)) ||
            (["FILE", "EMBED"].includes(type) && getMediaKind({ ...section, resource_type: section.configuration?.resource_type }) === "video");
    };
    const selectedSections = isFactoryLesson ? publishedFactorySections : sections;
    const videoSections = selectedSections.filter(section => isVideoSection(section) && section.is_published !== false && Boolean(lessonMediaUrl(section)));
    const readingSections = selectedSections.filter(section => section.is_published !== false && !isVideoSection(section));
    const videos = lessonVideoItems(lesson, videoSections);
    const videoCount = videos.length;
    const hasVideos = videoCount > 0;
    const visibleTab = activeTab;
    const tabScrollRef = useRef(null);
    const [focusMode, setFocusMode] = useState(false);
    useEffect(() => {
        const sync = () => setFocusMode(Boolean(tabScrollRef.current) && document.fullscreenElement === tabScrollRef.current);
        document.addEventListener("fullscreenchange", sync);
        return () => document.removeEventListener("fullscreenchange", sync);
    }, []);
    const toggleFocus = async () => {
        try {
            if (Boolean(tabScrollRef.current) && document.fullscreenElement === tabScrollRef.current) await document.exitFullscreen();
            else if (focusMode) setFocusMode(false);
            else if (tabScrollRef.current?.requestFullscreen) await tabScrollRef.current.requestFullscreen();
            else setFocusMode(v => !v);
        } catch { setFocusMode(v => !v); }
    };
    useEffect(() => {
        if (!focusMode) return;
        const escape = e => { if (e.key === "Escape" && !document.fullscreenElement) setFocusMode(false); };
        window.addEventListener("keydown", escape);
        return () => window.removeEventListener("keydown", escape);
    }, [focusMode]);
    useEffect(() => { setFocusMode(false); if (Boolean(tabScrollRef.current) && document.fullscreenElement === tabScrollRef.current) document.exitFullscreen().catch(() => { }); }, [lessonId, visibleTab]);
    useEffect(() => {
        if (tabScrollRef.current) tabScrollRef.current.scrollTop = 0;
    }, [visibleTab, lessonId]);


    /*
    |--------------------------------------------------------------------------
    | Navigate to another lesson
    |--------------------------------------------------------------------------
    */

    const openLesson = (selectedLesson) => {
        if (!selectedLesson?.id) return;

        if (String(selectedLesson.id) === String(lessonId)) return;

        setActiveTab("overview");

        navigate(withContext(`/portal/academy/lessons/${selectedLesson.id}`));
    };

    /*
    |--------------------------------------------------------------------------
    | Mark lesson complete
    |--------------------------------------------------------------------------
    */

    const markComplete = async () => {
        if (data?.read_only || completed || completing) return;

        setCompleting(true);
        setError("");

        try {
            await apiRequest(
                `/student/lessons/${lessonId}/progress/`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        progress_percentage: 100,
                        completed: true,
                        last_position_seconds:
                            progress?.last_position_seconds || 0,
                        time_spent_seconds: 0,
                    }),
                }
            );

            setCompleted(true);
            await refreshCurriculum();

            setData((previous) => ({
                ...previous,
                lesson: {
                    ...previous.lesson,
                    progress: {
                        ...previous.lesson.progress,
                        completed: true,
                        progress_percentage: 100,
                    },
                },
            }));

            // Update the lesson status in the sidebar immediately.
            setCurriculumData((previous) => {
                const subjects = Array.isArray(previous)
                    ? previous
                    : previous?.subjects || [];

                const updatedSubjects = subjects.map((subject) => ({
                    ...subject,
                    modules: (subject.modules || []).map((module) => ({
                        ...module,
                        lessons: (module.lessons || []).map((item) =>
                            String(item.id) === String(lessonId)
                                ? {
                                    ...item,
                                    progress: {
                                        ...item.progress,
                                        completed: true,
                                        progress_percentage: 100,
                                    },
                                }
                                : item
                        ),
                    })),
                }));

                return Array.isArray(previous)
                    ? updatedSubjects
                    : {
                        ...previous,
                        subjects: updatedSubjects,
                    };
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setCompleting(false);
        }
    };

    const group = lessonGroups.find(g => g.lessons.some(l => String(l.id) === String(lessonId)));
    const termAvailable = enrollmentData?.terms?.some(t => String(t.id) === String(group?.termId) && t.is_unlocked === true);
    const sequence = termAvailable ? lessonGroups.filter(g => String(g.termId) === String(group.termId) && String(g.subjectId) === String(group.subjectId)).flatMap(g => g.lessons) : [];
    const index = sequence.findIndex(l => String(l.id) === String(lessonId));
    const previousLesson = index > 0 ? sequence[index - 1] : null;
    const nextLesson = index >= 0 ? sequence[index + 1] : null;
    const leaveFocus = async () => {
        setFocusMode(false);
        if (document.fullscreenElement) await document.exitFullscreen().catch(() => { });
    };
    useEffect(() => {
        if (security?.state !== "active") {
            setFocusMode(false);
            tabScrollRef.current?.querySelectorAll("video,audio").forEach(media => media.pause());
        }
    }, [security?.state]);
    const lockWorkspace = () => { setFocusMode(false); void security?.lock(); };
    const signOut = async () => {
        if (!window.confirm("Sign out of your academy session? Unsaved work may be lost.")) return;
        await leaveFocus();
        try { await security?.logout(); } catch { /* Central provider handles recovery. */ }
    };
    const jumpTo = async (ref) => {
        await leaveFocus();
        requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "start", behavior: "auto" }));
    };
    useEffect(() => {
        const head = headerRef.current;
        const controls = controlsRef.current;
        const root = head?.parentElement;
        const update = () => {
            if (head && root) root.style.setProperty("--academy-header-height", `${head.offsetHeight}px`);
            if (controls && tabScrollRef.current) tabScrollRef.current.style.setProperty("--fta-control-height", `${controls.offsetHeight + 12}px`);
        };
        update();
        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
        if (head) observer?.observe(head);
        if (controls) observer?.observe(controls);
        return () => observer?.disconnect();
    }, [loading, lesson?.id, focusMode]);
    const navButton = "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C4A265] disabled:opacity-40 disabled:cursor-not-allowed";
    const header = <header ref={headerRef} className="sticky top-0 z-40 border-b-2 border-[#C4A265] bg-[#10254C] text-white shadow-sm" aria-label="Academy navigation">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
            <button type="button" onClick={() => navigate("/portal/academy")} className="flex min-w-0 items-center gap-3 text-left">
                <img src={`${import.meta.env.BASE_URL}branding/83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`} alt="" className="h-11 w-14 rounded-md bg-white object-contain p-1" />
                <span><span className="block text-sm font-extrabold tracking-wide">First Tech Academy</span><span className="block text-[10px] text-[#E4CA98]">Student learning workspace</span></span>
            </button>
            <div className="flex items-center gap-1">
                <button type="button" className={navButton + " border border-[#C4A265] text-[#E4CA98]"} disabled={!security} onClick={lockWorkspace}><Lock size={17} /> Lock<span className="hidden sm:inline"> workspace</span></button>
                <button type="button" className={navButton} disabled={!security} onClick={signOut} title="Sign out securely" aria-label="Sign out securely"><LogOut size={17} /><span className="hidden sm:inline">Sign out</span></button>
            </div>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-white/10 px-3 py-1 sm:px-6" aria-label="Learning shortcuts">
            <button type="button" className={navButton} onClick={() => navigate("/portal/academy")}><LayoutDashboard size={16} /> Dashboard</button>
            <button type="button" className={navButton} onClick={() => navigate(withContext("/portal/academy/lessons"))}><BookOpen size={16} /> My lessons</button>
            <button type="button" className={navButton} disabled={!lesson || loading} onClick={() => jumpTo(curriculumRef)}><ListTree size={16} /> Curriculum</button>
            <button type="button" className={navButton} disabled={!lesson || loading} onClick={() => setActiveTab("notes")}><NotebookPen size={16} /> Notes</button>
            <button type="button" className={navButton} disabled={!lesson || loading} onClick={() => jumpTo(boardRef)}><MessageSquare size={16} /> Ask a question</button>
        </nav>
    </header>;

    /*
    |--------------------------------------------------------------------------
    | Loading state
    |--------------------------------------------------------------------------
    */

    if (loading) {
        return <>{header}<LessonPageSkeleton /></>;
    }

    /*
    |--------------------------------------------------------------------------
    | Error state
    |--------------------------------------------------------------------------
    */

    if (error && (!lesson || String(lesson.id) !== String(lessonId))) {
        return (
            <>{header}<div className="mx-auto max-w-2xl py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
                    <BookOpen size={28} />
                </div>

                <h2 className="mt-5 text-xl font-extrabold">
                    We couldn't load your lesson
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    {error}
                </p>

                <button
                    onClick={loadLesson}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-bold text-white"
                >
                    <RefreshCw size={16} />
                    Try again
                </button>
            </div></>
        );
    }

    if (!lesson || String(lesson.id) !== String(lessonId)) return <>{header}<LessonPageSkeleton /></>;

    return (
        <div className="mx-auto max-w-[1600px] [--academy-header-height:112px] rounded-2xl bg-[#F3F5F8] text-[#10254C] dark:bg-[#091831] dark:text-slate-100">

            {header}
            {isRevision && <div className="border-b border-amber-200 bg-amber-50 px-6 py-3 text-sm font-semibold text-amber-900">Revision mode · Historical Form · Read-only</div>}
            {/* Lesson header */}
            <div className="border-t-4 border-[#C4A265] bg-[#10254C] px-5 py-6 text-white sm:px-8 sm:py-8">
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                    <div className="min-w-0">
                        <div className="mb-3 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#E4CA98]">
                            <span>
                                {enrollmentData?.enrollment?.level || "My Form"} · {lesson.term?.name || "Term"} · {lesson.subject?.name || lesson.module?.subject?.name || "My subject"}
                            </span>

                            <span>›</span>

                            <span>
                                {lesson.module?.title || "Learning module"}
                            </span>
                        </div>

                        <h1 className="max-w-4xl text-2xl font-black tracking-tight text-white sm:text-3xl">
                            {lesson.title}
                        </h1>

                        {lesson.description && (
                            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-200">
                                {lesson.description}
                            </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-200">
                            <span className="inline-flex items-center gap-1.5">
                                <Clock3 size={15} />
                                {formatDuration(lesson.duration_minutes)}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                                <GraduationCap size={15} />
                                Academy lesson
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 size={15} />
                                {completed ? "Completed" : "In progress"}
                            </span>
                        </div>
                    </div>

                    <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/[0.07] p-5 lg:w-64">
                        <div className="flex items-center justify-between text-xs font-bold">
                            <span>Lesson progress</span>

                            <span className="text-[#E4CA98]">
                                {completionPercentage}%
                            </span>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
                            <div
                                className="h-full rounded-full bg-[#C4A265] transition-all"
                                style={{
                                    width: `${completionPercentage}%`,
                                }}
                            />
                        </div>

                        <p className="mt-2 text-xs text-slate-300">
                            Your progress is saved to your learning record.
                        </p>
                    </div>
                </div>
            </div>

            {/* Lesson navigation tabs */}
            <div className="sticky top-[var(--academy-header-height,76px)] z-20 overflow-x-auto border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1728]/95 sm:px-8">
                <div className="flex min-w-max items-center gap-1 py-2">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const active = visibleTab === tab.id;
                        const locked = (tab.id === "assessment" && (assessmentLocked || isRevision)) || (tab.id === "live" && (!liveEligible || isRevision));

                        return (
                            <button
                                key={tab.id}
                                aria-pressed={active}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 rounded-lg border-b-2 px-3 py-3 text-xs font-bold transition ${active
                                    ? "border-[#C4A265] bg-[#10254C] text-white"
                                    : "border-transparent text-slate-600 hover:bg-[#F8F3E9] dark:text-slate-300 dark:hover:bg-white/10"
                                    }`}
                            >
                                <Icon size={16} />
                                {tab.label}
                                {locked && <Lock size={12} aria-label="Restricted access" />}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Main lesson workspace */}
            <div className="grid grid-cols-1 gap-5 px-3 py-5 sm:px-5 xl:grid-cols-[minmax(0,1fr)_310px]">

                <div className="min-w-0">
                    <style>{`
                        .fta-nav-action {display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 12px;border:1px solid #C4A26566;border-radius:8px;font-size:12px;font-weight:700;} .fta-nav-action:hover{background:#C4A26522;} .fta-nav-action:disabled{opacity:.45;cursor:not-allowed;} .fta-compact-controls .fta-nav-action{min-height:32px;padding:5px 8px;flex-shrink:0;white-space:nowrap;font-size:11px;} .fta-nav-primary{background:#10254C;color:white;} .fta-nav-primary:hover{background:#091831;} .fta-tab-scroll { max-height: max(360px, calc(100dvh - var(--academy-header-height, 76px) - 100px)); overflow-y: auto; overscroll-behavior-y: contain; scrollbar-width: thin; scrollbar-color: #C4A265 transparent; scrollbar-gutter: stable; padding: 2px 8px 16px 2px; }
                        .fta-premium-workspace > section, .fta-premium-workspace > article { box-shadow: 0 3px 14px rgba(16,37,76,.045); }
                        .fta-premium-workspace article { overflow-wrap: anywhere; }
                        .fta-premium-workspace button:focus-visible, .fta-premium-workspace a:focus-visible, .fta-premium-workspace textarea:focus-visible { outline: 2px solid #C4A265; outline-offset: 3px; }
                        .fta-premium-workspace textarea { line-height: 1.75; }
                        .fta-tab-scroll.fta-focus { position:fixed; inset:0; z-index:2147483000; max-height:none; height:100dvh; width:100%; background:#F3F5F8; padding:16px max(16px,calc((100vw - 1100px)/2)); } .dark .fta-tab-scroll.fta-focus { background:#091831; }
                        .fta-tab-scroll::-webkit-scrollbar { width: 7px; }
                        .fta-tab-scroll::-webkit-scrollbar-thumb { background: #C4A265; border-radius: 8px; }
                        .fta-tab-scroll:focus-visible { outline: 2px solid #C4A265; outline-offset: 2px; }
                        @media(max-width: 640px) { .fta-tab-scroll:not(.fta-focus) { max-height: max(280px, calc(100dvh - 160px)); padding-right: 4px; } }
                    `}</style>
                    <div ref={tabScrollRef} className={`fta-tab-scroll fta-premium-workspace ${focusMode ? "fta-focus" : ""}`} role="region" aria-label={`${tabs.find(t => t.id === visibleTab)?.label || 'Lesson'} content`} tabIndex={0}>
                        <div ref={controlsRef} className="fta-compact-controls sticky top-0 z-20 mb-2 flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#0b1728]" aria-label="Lesson controls">
                            <button type="button" disabled={!previousLesson || completing} onClick={() => openLesson(previousLesson)} className="fta-nav-action"><ArrowLeft size={16} /> Previous</button>
                            <button type="button" disabled={!nextLesson || completing} onClick={() => openLesson(nextLesson)} className="fta-nav-action">Next lesson <ArrowRight size={16} /></button>
                            <div className="flex-1" />
                            <button type="button" onClick={toggleFocus} className="fta-nav-action">{focusMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />} {focusMode ? "Exit full screen" : "Full screen"}</button>
                            <button type="button" disabled={!security} onClick={lockWorkspace} className="fta-nav-action" aria-label="Lock workspace"><Lock size={16} /> Lock</button>
                            <button type="button" disabled={isRevision || completed || completing} onClick={markComplete} className="fta-nav-action fta-nav-primary"><CheckCircle2 size={16} />{completed ? "Completed" : completing ? "Saving…" : "Mark complete"}</button>
                        </div>
                        {/* OVERVIEW */}
                        {visibleTab === "overview" && (
                            <LessonOverviewPanel lesson={lesson} objectives={objectives} hasVideos={hasVideos} onLearn={() => setActiveTab("learn")} onVideo={() => setActiveTab("video")} />
                        )}

                        {/* LEARN */}
                        {visibleTab === "learn" && (
                            <div className="space-y-6">
                                {isFactoryLesson ? (
                                    <FactoryLearn key={lessonId} sections={readingSections} />
                                ) : (
                                    <LearningStudio key={lessonId} lesson={lesson} objectives={objectives} sections={readingSections} renderSection={section => <SectionContent section={section} />} normalizeMediaUrl={normalizeMediaUrl} />
                                )}
                            </div>
                        )}

                        {/* VIDEO LESSONS */}
                        {visibleTab === "video" && !hasVideos && (
                            <EmptyState
                                icon={Video}
                                title="No video lessons published"
                                description="Recorded instruction for this lesson will appear here when published."
                            />
                        )}

                        {hasVideos && visibleTab === "video" && (
                            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0b1728]">
                                <div className="border-b border-slate-200 p-5 dark:border-white/10 sm:p-7">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#C4A265]"><Video size={23} /></div>
                                        <div className="min-w-0 flex-1">
                                            <h2 className="text-xl font-extrabold">Video Lessons</h2>
                                            <p className="mt-1 text-xs text-slate-500">Recorded instruction · Watch at your own pace</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-7 p-4 sm:p-7">
                                    {videos.map((item, index) => (
                                        <article key={item.id ?? index} className="space-y-3">
                                            <h3 className="text-base font-bold">{item.title || `Video ${index + 1}`}</h3>
                                            <MediaPlayer url={item.url} title={item.title || "Lesson video"} />
                                            {item.content && <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{item.content}</p>}
                                        </article>
                                    ))}
                                    <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-white/10">
                                        <button type="button" onClick={() => setActiveTab("learn")} className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-3 text-xs font-bold text-white hover:bg-[#091831]"><BookOpen size={16} /> Return to lesson material <ArrowRight size={15} /></button>
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* RESOURCES */}
                        {activeTab === "resources" && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <div>
                                    <h2 className="text-xl font-extrabold">
                                        Learning resources
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Watch videos, view documents, listen to audio and access your learning materials.
                                    </p>
                                </div>

                                <div className="mt-6 space-y-5">
                                    {resources.length ? (
                                        resources.map((resource) => (
                                            <ResourceCard
                                                key={resource.id}
                                                resource={resource}
                                            />
                                        ))
                                    ) : (
                                        <EmptyState
                                            icon={FileText}
                                            title="No resources published"
                                            description="Your teacher has not added resources to this lesson yet."
                                        />
                                    )}
                                </div>
                            </section>
                        )}

                        {/* PRACTICAL LAB */}
                        {activeTab === "lab" && data?.read_only && (
                            <div className="mx-5 my-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Historical Form revision is read-only. Lab launch is disabled to protect your official records.</div>
                        )}
                        {activeTab === "lab" && !data?.read_only && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <h2 className="text-xl font-extrabold">
                                    Practical learning laboratory
                                </h2>

                                <p className="mt-2 text-sm leading-7 text-slate-500">
                                    Apply what you have learned through guided practical exercises.
                                </p>

                                {exercises.length > 0 && !lesson?.term?.id && (
                                    <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                                        The term for this lesson is unavailable. Refresh the lesson before opening its practical laboratory.
                                    </p>
                                )}

                                <div className="mt-6 grid gap-4 md:grid-cols-2">
                                    {exercises.length ? (
                                        exercises.map((exercise) => (
                                            <div
                                                key={exercise.id}
                                                className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                                            >
                                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#98753B] dark:bg-[#C4A265]/10">
                                                    <FlaskConical size={20} />
                                                </div>

                                                <h3 className="mt-4 font-extrabold">
                                                    {exercise.title}
                                                </h3>

                                                <p className="mt-2 line-clamp-3 text-xs leading-6 text-slate-500">
                                                    {exercise.instructions}
                                                </p>

                                                <button
                                                    type="button"
                                                    disabled={!lesson?.term?.id || !exercise?.id}
                                                    onClick={() => {
                                                        const termId = lesson?.term?.id;

                                                        if (!termId || !exercise?.id) return;

                                                        navigate(
                                                            `/portal/academy/practical-labs/terms/${termId}/exercises/${exercise.id}`,
                                                            { state: { originLessonId: lesson.id } }
                                                        );
                                                    }}
                                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    Open practical lab
                                                    <ArrowRight size={15} />
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <EmptyState
                                            icon={FlaskConical}
                                            title="No practical exercises yet"
                                            description="Practical activities will appear here when your teacher publishes them."
                                        />
                                    )}
                                </div>
                            </section>
                        )}

                        {/* ASSESSMENTS */}
                        {activeTab === "assessment" && !isRevision && assessmentLocked && (
                            <AccessNotice icon={Lock} title="Complete this lesson to unlock assessments" description="Your lesson completion must be recorded before you can begin its assessment. Return to Learn, study the material and select Mark as complete." action="Return to lesson" onAction={() => setActiveTab("learn")} />
                        )}
                        {activeTab === "assessment" && data?.read_only && (
                            <div className="mx-5 my-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Historical assessments cannot be restarted from revision mode.</div>
                        )}
                        {activeTab === "assessment" && !data?.read_only && !assessmentLocked && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <h2 className="text-xl font-extrabold">
                                    Lesson assessments
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Test your understanding of this lesson. Normal assessments and midterm tests contribute to your official academic marks.
                                </p>

                                <button type="button" onClick={() => navigate("/portal/academy/examinations")}
                                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E4D6BB] px-4 py-3 text-xs font-bold text-[#10254C] dark:border-[#C4A265]/30 dark:text-[#E4CA98]">
                                    <GraduationCap size={17} /> Open examination center
                                </button>
                                <div className="mt-6 space-y-3">
                                    {assessments.length ? (
                                        assessments.map((assessment) => (
                                            <RecordedAssessmentCard key={`${enrollmentData?.enrollment?.id}-${assessment.id}`} assessment={assessment} enrollmentId={enrollmentData?.enrollment?.id} onOpen={() => { if (!assessmentLocked && !isRevision) navigate(`/portal/academy/assessments/${assessment.id}`); }} />
                                        ))
                                    ) : (
                                        <EmptyState
                                            icon={HelpCircle}
                                            title="No assessment available"
                                            description="There are no published assessments attached to this lesson."
                                        />
                                    )}
                                </div>
                            </section>
                        )}

                        {/* LIVE CLASSROOM */}
                        {activeTab === "live" && data?.read_only && (
                            <div className="mx-5 my-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                                Historical live classroom cannot be restarted from revision mode.
                            </div>
                        )}

                        {activeTab === "live" && !data?.read_only && !liveEligible && (
                            <AccessNotice icon={Radio} title={selfPaced ? "Live Classroom is not included in your plan" : "Live Classroom access could not be confirmed"} description={selfPaced ? "You are enrolled in Self-Paced learning and are not subscribed to Live Classroom. Your recorded lessons, learning materials and practical labs remain available. Switch to the Live Teacher learning mode to attend instructor-led classes." : "We could not verify your learning mode. Refresh your enrollment information before joining a live class."} action={selfPaced ? "Continue learning" : "Refresh enrollment"} onAction={selfPaced ? () => setActiveTab("learn") : refreshCurriculum} />
                        )}
                        {activeTab === "live" && !data?.read_only && liveEligible && (
                            <StudentLiveClassroom />
                        )}
                        {/* LESSON DISCUSSIONS */}
                        {activeTab === "discussion" && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">

                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-xl font-extrabold">
                                            Lesson discussions
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-500">
                                            Ask questions, explore ideas and learn with your teacher
                                            and fellow students.
                                        </p>
                                    </div>

                                    <span className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                                        {discussions.length} discussions
                                    </span>
                                </div>

                                <div className="mt-6 space-y-5">

                                    {discussions.length > 0 ? (
                                        discussions.map((discussion) => {
                                            const question =
                                                discussion.content || discussion.message || "";

                                            const answers =
                                                discussion.answers || discussion.replies || [];

                                            return (
                                                <article
                                                    key={discussion.id}
                                                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-white/10 dark:bg-white/[0.025]"
                                                >
                                                    {/* QUESTION HEADER */}
                                                    <div className="flex flex-wrap items-center justify-between gap-3">

                                                        <div className="flex flex-wrap items-center gap-2">

                                                            {discussion.is_pinned && (
                                                                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                                                                    Pinned
                                                                </span>
                                                            )}

                                                            {discussion.is_resolved ||
                                                                discussion.status === "RESOLVED" ? (
                                                                <span className="rounded-full bg-green-100 px-2.5 py-1 text-[10px] font-bold text-green-700 dark:bg-green-500/10 dark:text-green-300">
                                                                    Resolved
                                                                </span>
                                                            ) : (
                                                                <span className="rounded-full bg-[#F8F3E9] px-2.5 py-1 text-[10px] font-bold text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#E4CA98]">
                                                                    Open discussion
                                                                </span>
                                                            )}
                                                        </div>

                                                        <span className="text-xs text-slate-400">
                                                            {discussion.created_at
                                                                ? new Date(
                                                                    discussion.created_at
                                                                ).toLocaleString()
                                                                : ""}
                                                        </span>
                                                    </div>

                                                    {/* QUESTION TITLE */}
                                                    {discussion.title && (
                                                        <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                                                            {discussion.title}
                                                        </h3>
                                                    )}

                                                    {/* QUESTION CONTENT */}
                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">
                                                        {question}
                                                    </p>

                                                    {/* QUESTION AUTHOR */}
                                                    <div className="mt-4 flex items-center gap-2 border-b border-slate-200 pb-4 dark:border-white/10">

                                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                                                            {(discussion.author_name || "S")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <div>
                                                            <p className="text-xs font-bold text-slate-800 dark:text-white">
                                                                {discussion.author_name || "Student"}
                                                            </p>

                                                            <p className="text-[10px] text-slate-400">
                                                                Asked this question
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* ANSWERS */}
                                                    <div className="mt-4">

                                                        <div className="flex items-center gap-2">
                                                            <MessageCircle
                                                                size={16}
                                                                className="text-indigo-500"
                                                            />

                                                            <h4 className="text-sm font-extrabold">
                                                                Answers ({answers.length})
                                                            </h4>
                                                        </div>

                                                        {answers.length > 0 ? (
                                                            <div className="mt-2 space-y-3">
                                                                {answers.map((answer) => (
                                                                    <DiscussionAnswer
                                                                        key={answer.id}
                                                                        answer={answer}
                                                                    />
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5">
                                                                No answers yet. Be the first to
                                                                contribute to this discussion.
                                                            </p>
                                                        )}

                                                    </div>
                                                </article>
                                            );
                                        })
                                    ) : (
                                        <EmptyState
                                            icon={MessageCircle}
                                            title="No discussions yet"
                                            description="There are no questions or discussions for this lesson yet."
                                        />
                                    )}

                                </div>
                            </section>
                        )}

                        {/* PERSONAL NOTES */}
                        {activeTab === "notes" && (
                            <LessonNotes lessonId={lessonId} />
                        )}

                        {/* LESSON REVIEWS */}
                        {activeTab === "reviews" && (
                            <LessonReviews lessonId={lessonId} />
                        )}

                        {/* OFFICIAL ANNOUNCEMENTS */}
                        {activeTab === "announcements" && (
                            <LessonAnnouncements lessonId={lessonId} />
                        )}

                        {/* Error display */}
                        {error && (
                            <p
                                role="alert"
                                className="mt-5 text-sm text-red-500"
                            >
                                {error}
                            </p>
                        )}

                        {/* Completion action */}
                        <div className="mt-7 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728] sm:flex-row sm:items-center">
                            <div>
                                <p className="font-extrabold">
                                    {completed
                                        ? "Lesson completed"
                                        : "Finished studying?"}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    {completed
                                        ? "Your lesson completion has been recorded."
                                        : "Mark this lesson as complete when you are ready to unlock its assessments."}
                                </p>
                            </div>

                            <button
                                onClick={markComplete}
                                disabled={Boolean(data?.read_only) || completed || completing}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#091831] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {completing ? (
                                    <Loader2
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <CheckCircle2 size={16} />
                                )}

                                {completed
                                    ? "Completed"
                                    : "Mark as complete"}
                            </button>
                        </div>
                        <div ref={boardRef} className="mt-6 scroll-mt-28">
                            <LearningBoard key={lessonId} lessonId={lessonId} />
                        </div>
                    </div>{/* End independent tab scroll area */}
                </div>

                {/* Right information panel */}
                <aside ref={curriculumRef} className="scroll-mt-40 min-w-0 space-y-4 xl:sticky xl:top-[calc(var(--academy-header-height,76px)+76px)] xl:max-h-[calc(100dvh-var(--academy-header-height,76px)-92px)] xl:self-start xl:overflow-y-auto xl:overscroll-contain">

                    {/* Other lessons navigation */}
                    <CourseLessonNavigation
                        groups={lessonGroups}
                        enrollmentData={enrollmentData}
                        curriculumError={curriculumError}
                        onRefresh={refreshCurriculum}
                        currentLessonId={lessonId}
                        onNavigate={openLesson}
                    />

                    {/* Lesson overview */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728]">
                        <h3 className="text-sm font-extrabold">
                            Lesson overview
                        </h3>

                        <div className="mt-5 space-y-4">
                            <OverviewItem
                                icon={Clock3}
                                label="Duration"
                                value={formatDuration(lesson.duration_minutes)}
                            />

                            <OverviewItem
                                icon={Target}
                                label="Learning objectives"
                                value={`${objectives.length} objectives`}
                            />

                            <OverviewItem
                                icon={FileText}
                                label="Resources"
                                value={`${resources.length} materials`}
                            />

                            <OverviewItem
                                icon={FlaskConical}
                                label="Practical exercises"
                                value={`${exercises.length} activities`}
                            />

                            <OverviewItem
                                icon={HelpCircle}
                                label="Assessments"
                                value={assessmentLocked ? `${assessments.length} · Locked` : `${assessments.length} available`}
                            />
                        </div>
                    </div>

                    {/* Learning guide */}
                    <details className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728]">
                        <summary className="cursor-pointer text-sm font-bold">Learning guide</summary>
                        <div className="flex items-center gap-2">
                            <Sparkles
                                size={17}
                                className="text-[#98753B]"
                            />

                            <h3 className="text-sm font-extrabold">
                                Your learning guide
                            </h3>
                        </div>

                        <p className="mt-3 text-xs leading-7 text-slate-500 dark:text-slate-400">
                            Take your time with each topic. Read the material,
                            watch the lesson, practise what you learn and
                            complete the available assessments.
                        </p>
                    </details>

                    {/* Learning tip */}
                    <details className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728]">
                        <summary className="cursor-pointer text-sm font-bold">Learning tip</summary>
                        <h3 className="text-sm font-extrabold">
                            Learning tip
                        </h3>

                        <div className="mt-4 flex gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10">
                                <Headphones size={17} />
                            </div>

                            <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
                                Avoid rushing through lessons. Understanding
                                the concepts and practising them is more
                                important than simply completing a lesson.
                            </p>
                        </div>
                    </details>
                </aside>
            </div>
        </div>
    );
}

// PROTECTED_TEXTBOOK_RESOURCE_CARD_V1
export function ResourceCard(props) {
    if (factoryMediaAddress(lessonMediaUrl(props.resource))?.kind === "resource") {
        return <OriginalResourceCard {...props} />;
    }

    if (protectedTextbookURL(props.resource)) {

        return <ProtectedTextbookCard {...props}/>;

    }

    return <OriginalResourceCard {...props}/>;
}
