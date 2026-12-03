import { API_BASE_URL } from "../../../config/site.js";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { createPortal } from "react-dom";

import LiveClassChat from "./LiveClassChat";

import {
    LiveKitRoom,
    GridLayout,
    ParticipantTile,
    RoomAudioRenderer,
    StartAudio,
    useTracks,
    useLocalParticipant,
    useParticipants,
} from "@livekit/components-react";

import { Track } from "livekit-client";

import "@livekit/components-styles";

import {
    Video,
    VideoOff,
    MessageCircle,
    Users,
    Clock,
    CalendarDays,
    BookOpen,
    GraduationCap,
    Radio,
    RefreshCw,
    AlertCircle,
    Mic,
    MicOff,
    ShieldCheck,
    X,
    ChevronRight,
    MonitorPlay,
    MonitorUp,
    PhoneOff,
    Wifi,
    WifiOff,
} from "lucide-react";

// ============================================================
// CONFIGURATION
// ============================================================

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

const API_BASE = `${API_URL.replace(/\/$/, "")}/api/learning`;

const SESSION_POLL_INTERVAL = 20000;

// ============================================================
// AUTHENTICATION
// ============================================================

function getAccessToken() {
    const directToken =
        localStorage.getItem("access_token") ||
        localStorage.getItem("access");

    if (directToken) return directToken;

    try {
        const userData = JSON.parse(
            localStorage.getItem("ab_user") || "{}"
        );

        return (
            userData.access_token ||
            userData.access ||
            userData.token ||
            null
        );
    } catch {
        return null;
    }
}

// ============================================================
// API REQUEST
// ============================================================

async function apiRequest(path, options = {}) {
    const token = getAccessToken();

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body instanceof FormData
                ? {}
                : { "Content-Type": "application/json" }),
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            data.message ||
            `Request failed (${response.status})`
        );
    }

    return data;
}

// ============================================================
// FORMATTERS
// ============================================================

function formatDate(value) {
    if (!value) return "Not scheduled";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not scheduled";
    }

    return date.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatTime(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
    });
}

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function StatusBadge({ live }) {
    return (
        <span
            className={`
                inline-flex items-center gap-2
                rounded-full px-3 py-1.5
                text-xs font-bold
                ${live
                    ? "bg-green-100 text-green-700"
                    : "bg-blue-50 text-blue-700"
                }
            `}
        >
            {live && (
                <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
                </span>
            )}

            {live ? "LIVE NOW" : "SCHEDULED"}
        </span>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    color = "blue",
}) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-green-50 text-green-600",
        purple: "bg-purple-50 text-purple-600",
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-3">
                <div
                    className={`
                        h-10 w-10 rounded-xl
                        flex items-center justify-center
                        ${colors[color]}
                    `}
                >
                    <Icon size={19} />
                </div>

                <div>
                    <p className="text-xs text-slate-500">
                        {label}
                    </p>

                    <p className="text-xl font-bold text-slate-900">
                        {value}
                    </p>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// CLASSROOM HEADER
// ============================================================

function ClassroomModalHeader({
    title,
    leaving,
    connected,
    onClose,
}) {
    return (
        <header className="relative z-20 shrink-0 bg-slate-950 border-b border-white/10 px-4 sm:px-6 py-3">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                        <Radio size={21} />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-white font-bold text-sm sm:text-base truncate">
                            {title || "Live Classroom"}
                        </h2>

                        <p className="text-xs text-slate-400 mt-0.5">
                            Interactive learning session
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <span
                        className={`
                            hidden sm:inline-flex items-center gap-2
                            text-xs px-3 py-2 rounded-full
                            ${connected
                                ? "text-green-400 bg-green-500/10"
                                : "text-amber-400 bg-amber-500/10"
                            }
                        `}
                    >
                        {connected ? (
                            <Wifi size={14} />
                        ) : (
                            <WifiOff size={14} />
                        )}

                        {connected ? "Connected" : "Connecting"}
                    </span>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={leaving}
                        className="h-10 px-3 flex items-center justify-center gap-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 transition disabled:opacity-50"
                        title="Leave classroom"
                        aria-label="Leave classroom"
                    >
                        {leaving ? (
                            <RefreshCw
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <PhoneOff size={17} />
                        )}

                        <span className="hidden sm:inline text-xs font-semibold">
                            Leave
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
}

// ============================================================
// MEDIA CONTROL BUTTON
// ============================================================

function MediaButton({
    icon: Icon,
    active,
    disabled,
    label,
    onClick,
    danger = false,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            title={label}
            aria-label={label}
            className={`
                flex flex-col items-center justify-center gap-1
                min-w-[66px] px-3 py-2 rounded-xl
                transition disabled:opacity-30 disabled:cursor-not-allowed
                ${danger
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : active
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                }
            `}
        >
            <Icon size={19} />

            <span className="text-[10px] font-semibold whitespace-nowrap">
                {label}
            </span>
        </button>
    );
}

// ============================================================
// CUSTOM LIVEKIT MEDIA STAGE
//
// This replaces VideoConference.
// It deliberately does not include a second chat.
// ============================================================

function ClassroomMediaStage({
    permissions = {},
    onLeave,
}) {
    const {
        localParticipant,
    } = useLocalParticipant();

    const participants = useParticipants();

    const tracks = useTracks(
        [
            Track.Source.Camera,
            Track.Source.ScreenShare,
        ]
    );

    const [microphoneEnabled, setMicrophoneEnabled] =
        useState(false);

    const [cameraEnabled, setCameraEnabled] =
        useState(false);

    const [screenShareEnabled, setScreenShareEnabled] =
        useState(false);

    const [mediaError, setMediaError] = useState("");

    const [mediaBusy, setMediaBusy] = useState(false);

    useEffect(() => {
        setMicrophoneEnabled(
            Boolean(localParticipant.isMicrophoneEnabled)
        );

        setCameraEnabled(
            Boolean(localParticipant.isCameraEnabled)
        );

        setScreenShareEnabled(
            Boolean(localParticipant.isScreenShareEnabled)
        );
    }, [
        localParticipant,
    ]);

    const toggleMicrophone = async () => {
        if (!permissions.microphone || mediaBusy) return;

        setMediaBusy(true);
        setMediaError("");

        try {
            const next = !localParticipant.isMicrophoneEnabled;

            await localParticipant.setMicrophoneEnabled(next);

            setMicrophoneEnabled(next);
        } catch (error) {
            setMediaError(
                error.message || "Unable to change microphone."
            );
        } finally {
            setMediaBusy(false);
        }
    };

    const toggleCamera = async () => {
        if (!permissions.camera || mediaBusy) return;

        setMediaBusy(true);
        setMediaError("");

        try {
            const next = !localParticipant.isCameraEnabled;

            await localParticipant.setCameraEnabled(next);

            setCameraEnabled(next);
        } catch (error) {
            setMediaError(
                error.message || "Unable to change camera."
            );
        } finally {
            setMediaBusy(false);
        }
    };

    const toggleScreenShare = async () => {
        if (!permissions.screen_share || mediaBusy) return;

        setMediaBusy(true);
        setMediaError("");

        try {
            const next = !localParticipant.isScreenShareEnabled;

            await localParticipant.setScreenShareEnabled(next);

            setScreenShareEnabled(next);
        } catch (error) {
            setMediaError(
                error.message || "Unable to share your screen."
            );
        } finally {
            setMediaBusy(false);
        }
    };

    const screenTracks = tracks.filter(
        (track) =>
            track.source === Track.Source.ScreenShare
    );

    const cameraTracks = tracks.filter(
        (track) =>
            track.source === Track.Source.Camera
    );

    const visibleTracks = [
        ...screenTracks,
        ...cameraTracks,
    ];

    return (
        <div className="flex h-full min-h-0 flex-col bg-slate-950">
            <RoomAudioRenderer />

            <StartAudio label="Enable classroom audio" />

            {/* MEDIA STAGE */}

            <div className="relative flex-1 min-h-0 overflow-hidden p-2 sm:p-4">
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                    <div className="absolute w-72 h-72 bg-blue-600/30 blur-[100px] rounded-full top-1/4 left-1/4" />
                    <div className="absolute w-72 h-72 bg-purple-600/20 blur-[100px] rounded-full bottom-1/4 right-1/4" />
                </div>

                {visibleTracks.length > 0 ? (
                    <div className="relative h-full min-h-0 overflow-hidden rounded-2xl border border-white/10 bg-black">
                        <GridLayout
                            tracks={visibleTracks}
                            className="h-full w-full"
                        >
                            <ParticipantTile />
                        </GridLayout>
                    </div>
                ) : (
                    <div className="relative h-full min-h-[220px] flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-900 text-center p-6">
                        <div className="h-20 w-20 rounded-3xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-5">
                            <VideoOff size={35} />
                        </div>

                        <h3 className="text-white text-lg font-bold">
                            Waiting for video
                        </h3>

                        <p className="max-w-sm text-sm text-slate-400 mt-2">
                            Your teacher and other participants will appear here when their cameras or screen sharing are active.
                        </p>

                        <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                            <Users size={15} />
                            {participants.length} participant
                            {participants.length === 1 ? "" : "s"} connected
                        </div>
                    </div>
                )}

                {mediaError && (
                    <div className="absolute left-4 right-4 bottom-4 z-10 rounded-xl border border-red-500/30 bg-red-950/90 px-4 py-3 text-xs text-red-200 flex items-start gap-2">
                        <AlertCircle size={16} className="shrink-0" />

                        <span className="flex-1">
                            {mediaError}
                        </span>

                        <button
                            type="button"
                            onClick={() => setMediaError("")}
                            aria-label="Dismiss media error"
                        >
                            <X size={15} />
                        </button>
                    </div>
                )}
            </div>

            {/* MEDIA CONTROL BAR */}

            <div className="relative z-10 shrink-0 border-t border-white/10 bg-slate-950 px-3 py-3 sm:px-5">
                <div className="flex items-center justify-center gap-2 sm:gap-3">
                    <MediaButton
                        icon={microphoneEnabled ? Mic : MicOff}
                        active={microphoneEnabled}
                        disabled={!permissions.microphone || mediaBusy}
                        label={
                            !permissions.microphone
                                ? "Mic disabled"
                                : microphoneEnabled
                                    ? "Mute"
                                    : "Unmute"
                        }
                        onClick={toggleMicrophone}
                    />

                    <MediaButton
                        icon={cameraEnabled ? Video : VideoOff}
                        active={cameraEnabled}
                        disabled={!permissions.camera || mediaBusy}
                        label={
                            !permissions.camera
                                ? "Camera disabled"
                                : cameraEnabled
                                    ? "Camera off"
                                    : "Camera on"
                        }
                        onClick={toggleCamera}
                    />

                    <MediaButton
                        icon={MonitorUp}
                        active={screenShareEnabled}
                        disabled={
                            !permissions.screen_share || mediaBusy
                        }
                        label={
                            !permissions.screen_share
                                ? "Sharing disabled"
                                : screenShareEnabled
                                    ? "Stop sharing"
                                    : "Share screen"
                        }
                        onClick={toggleScreenShare}
                    />

                    <MediaButton
                        icon={PhoneOff}
                        danger
                        label="Leave class"
                        onClick={onLeave}
                    />
                </div>

                <p className="text-center text-[10px] text-slate-500 mt-3">
                    {participants.length} connected participant
                    {participants.length === 1 ? "" : "s"}
                </p>
            </div>
        </div>
    );
}

// ============================================================
// MAIN STUDENT CLASSROOM
// ============================================================

export default function StudentLiveClassroom() {
    // ========================================================
    // SESSION STATE
    // ========================================================

    const [sessions, setSessions] = useState([]);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");

    const sessionsRequestRef = useRef(false);

    // ========================================================
    // CLASSROOM STATE
    // ========================================================

    const [activeConnection, setActiveConnection] = useState(null);

    const [joining, setJoining] = useState(false);

    const [leaving, setLeaving] = useState(false);

    const [chatOpen, setChatOpen] = useState(true);

    const activeConnectionRef = useRef(null);

    const joiningRef = useRef(false);

    const leaveStartedRef = useRef(false);

    // ========================================================
    // BODY SCROLL LOCK
    // ========================================================

    useEffect(() => {
        if (!activeConnection) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [activeConnection]);

    // ========================================================
    // LOAD SESSIONS
    // ========================================================

    const loadSessions = useCallback(async (silent = false) => {
        if (sessionsRequestRef.current) return;

        sessionsRequestRef.current = true;

        try {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const data = await apiRequest(
                "/student/live-sessions/"
            );

            setSessions(
                Array.isArray(data.sessions)
                    ? data.sessions
                    : []
            );

            setError("");
        } catch (err) {
            setError(
                err.message || "Unable to load classrooms."
            );
        } finally {
            sessionsRequestRef.current = false;
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadSessions();

        const interval = setInterval(() => {
            if (!activeConnectionRef.current) {
                loadSessions(true);
            }
        }, SESSION_POLL_INTERVAL);

        return () => clearInterval(interval);
    }, [loadSessions]);

    // ========================================================
    // JOIN CLASSROOM
    // ========================================================

    const joinClassroom = useCallback(async (session) => {
        if (
            joiningRef.current ||
            activeConnectionRef.current ||
            session.status !== "LIVE"
        ) {
            return;
        }

        joiningRef.current = true;

        setJoining(true);

        setError("");

        try {
            const data = await apiRequest(
                `/student/live-sessions/${session.id}/join/`,
                {
                    method: "POST",
                }
            );

            if (
                !data.connection?.server_url ||
                !data.connection?.token
            ) {
                throw new Error(
                    "The classroom connection details are incomplete."
                );
            }

            const connection = {
                sessionId: session.id,

                session: data.session || session,

                participant: data.participant,

                permissions: data.permissions || {},

                serverUrl: data.connection.server_url,

                token: data.connection.token,
            };

            leaveStartedRef.current = false;

            activeConnectionRef.current = connection;

            setChatOpen(true);

            setActiveConnection(connection);
        } catch (err) {
            setError(
                err.message || "Unable to join this classroom."
            );
        } finally {
            joiningRef.current = false;
            setJoining(false);
        }
    }, []);

    // ========================================================
    // COMPLETE LOCAL CLASSROOM CLEANUP
    // ========================================================

    const clearClassroom = useCallback(() => {
        activeConnectionRef.current = null;

        setActiveConnection(null);

        setChatOpen(true);

        setLeaving(false);

        loadSessions(true);
    }, [loadSessions]);

    // ========================================================
    // LEAVE CLASSROOM
    //
    // The ref prevents a manual leave and LiveKit disconnect
    // from making duplicate attendance requests.
    // ========================================================

    const leaveClassroom = useCallback(async () => {
        const connection = activeConnectionRef.current;

        if (!connection || leaveStartedRef.current) {
            return;
        }

        leaveStartedRef.current = true;

        setLeaving(true);

        try {
            await apiRequest(
                `/student/live-sessions/${connection.sessionId}/leave/`,
                {
                    method: "POST",
                }
            );
        } catch (err) {
            console.error(
                "Unable to update classroom attendance:",
                err
            );
        } finally {
            clearClassroom();
        }
    }, [clearClassroom]);

    // ========================================================
    // LIVEKIT DISCONNECTION
    // ========================================================

    const handleDisconnected = useCallback(() => {
        const connection = activeConnectionRef.current;

        if (!connection || leaveStartedRef.current) {
            return;
        }

        leaveStartedRef.current = true;

        setLeaving(true);

        apiRequest(
            `/student/live-sessions/${connection.sessionId}/leave/`,
            {
                method: "POST",
            }
        )
            .catch((err) => {
                console.error(
                    "Attendance update failed:",
                    err
                );
            })
            .finally(() => {
                clearClassroom();
            });
    }, [clearClassroom]);

    // ========================================================
    // ESCAPE KEY
    // ========================================================

    useEffect(() => {
        if (!activeConnection) return;

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                event.preventDefault();
                leaveClassroom();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [activeConnection, leaveClassroom]);

    // ========================================================
    // CHAT API CALLBACKS
    //
    // Both use the same Django conversation model as teachers.
    // LiveClassChat handles message loading and polling.
    // ========================================================



    // ========================================================
    // SESSION GROUPS
    // ========================================================

    const liveSessions = sessions.filter(
        (session) => session.status === "LIVE"
    );

    const scheduledSessions = sessions.filter(
        (session) => session.status === "SCHEDULED"
    );

    // ========================================================
    // CLASSROOM PORTAL
    // ========================================================

    const classroomModal = activeConnection
        ? createPortal(
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Live classroom"
                className="fixed inset-0 z-[10000] h-[100dvh] w-screen overflow-hidden bg-slate-950"
            >
                <div className="flex h-full w-full flex-col overflow-hidden">
                    <ClassroomModalHeader
                        title={activeConnection.session?.title}
                        leaving={leaving}
                        connected={true}
                        onClose={leaveClassroom}
                    />

                    {/* CLASSROOM ERROR */}

                    {error && (
                        <div className="shrink-0 px-4 py-2 bg-red-500/10 border-b border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                            <AlertCircle size={16} />

                            <span className="flex-1">
                                {error}
                            </span>

                            <button
                                type="button"
                                onClick={() => setError("")}
                                aria-label="Dismiss error"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}

                    {/* LIVE CLASSROOM */}

                    <div className="flex flex-1 min-h-0 min-w-0 flex-col lg:flex-row overflow-hidden">
                        {/* LIVEKIT VIDEO AREA */}

                        <main className="relative flex-1 min-w-0 min-h-0 bg-slate-950">
                            <LiveKitRoom
                                serverUrl={activeConnection.serverUrl}
                                token={activeConnection.token}
                                connect={true}
                                audio={Boolean(
                                    activeConnection.permissions.microphone
                                )}
                                video={Boolean(
                                    activeConnection.permissions.camera
                                )}
                                onDisconnected={handleDisconnected}
                                className="h-full w-full"
                                data-lk-theme="default"
                            >
                                <ClassroomMediaStage
                                    permissions={activeConnection.permissions}
                                    onLeave={leaveClassroom}
                                />
                            </LiveKitRoom>
                        </main>

                        {/* SINGLE SHARED CHAT */}

                        <aside
                            className={`
                                ${chatOpen
                                    ? "flex"
                                    : "hidden"
                                }
                                lg:flex
                                flex-col
                                w-full lg:w-[350px] xl:w-[390px]
                                h-[42dvh] max-h-[42dvh]
                                lg:h-full lg:max-h-none
                                min-h-0 shrink-0
                                bg-white
                                border-t lg:border-t-0 lg:border-l
                                border-slate-200
                            `}
                        >
                            <div className="flex-1 min-h-0">
                                <LiveClassChat
                                    key={activeConnection.sessionId}
                                    sessionId={activeConnection.sessionId}
                                    endpoint={`/student/live-sessions/${activeConnection.sessionId}/chat/`}
                                    canSend={
                                        activeConnection.permissions.chat !== false &&
                                        activeConnection.permissions.student_chat !== false
                                    }
                                    title="Classroom discussion"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => setChatOpen(false)}
                                className="lg:hidden shrink-0 flex items-center justify-center gap-2 border-t border-slate-200 py-2 text-xs font-semibold text-slate-500"
                            >
                                <X size={14} />
                                Close chat
                            </button>
                        </aside>
                    </div>

                    {/* MOBILE CHAT BUTTON */}

                    {!chatOpen && (
                        <button
                            type="button"
                            onClick={() => setChatOpen(true)}
                            className="lg:hidden fixed bottom-5 right-5 z-[10002] h-14 w-14 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center"
                            title="Open classroom chat"
                            aria-label="Open classroom chat"
                        >
                            <MessageCircle size={23} />
                        </button>
                    )}
                </div>
            </div>,
            document.body
        )
        : null;

    // ========================================================
    // NORMAL SESSION LIST PAGE
    // ========================================================

    return (
        <>
            <div className="w-full space-y-7">
                {/* PAGE INTRODUCTION */}

                <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 text-blue-600 mb-2">
                            <MonitorPlay size={17} />

                            <span className="text-xs font-bold uppercase tracking-wider">
                                Student learning
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                            Live classrooms
                        </h1>

                        <p className="text-sm text-slate-500 mt-2 max-w-xl">
                            Join your teacher for live lessons, ask questions,
                            participate in discussions and learn together.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => loadSessions(true)}
                        disabled={refreshing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={
                                refreshing ? "animate-spin" : ""
                            }
                        />

                        Refresh classes
                    </button>
                </section>

                {/* ERROR */}

                {error && !activeConnection && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3 text-red-700">
                        <AlertCircle
                            size={19}
                            className="shrink-0 mt-0.5"
                        />

                        <p className="text-sm flex-1">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* LOADING */}

                {loading ? (
                    <div className="min-h-[350px] flex flex-col items-center justify-center">
                        <RefreshCw
                            size={32}
                            className="animate-spin text-blue-600"
                        />

                        <p className="text-sm text-slate-500 mt-4">
                            Loading your available classrooms...
                        </p>
                    </div>
                ) : (
                    <>
                        {/* SUMMARY */}

                        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <StatCard
                                icon={BookOpen}
                                label="Available classrooms"
                                value={sessions.length}
                            />

                            <StatCard
                                icon={Radio}
                                label="Live now"
                                value={liveSessions.length}
                                color="green"
                            />

                            <StatCard
                                icon={CalendarDays}
                                label="Scheduled"
                                value={scheduledSessions.length}
                                color="purple"
                            />
                        </section>

                        {/* LIVE CLASSES */}

                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        Live now
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Classes currently being conducted by your teachers.
                                    </p>
                                </div>

                                <span className="text-xs font-semibold text-green-700 bg-green-100 rounded-full px-3 py-1">
                                    {liveSessions.length} active
                                </span>
                            </div>

                            {liveSessions.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                                    <div className="h-14 w-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
                                        <VideoOff size={25} />
                                    </div>

                                    <h3 className="font-semibold text-slate-800 mt-4">
                                        No active classroom right now
                                    </h3>

                                    <p className="text-sm text-slate-500 mt-1">
                                        Your scheduled classes will appear below.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {liveSessions.map((session) => {
                                        const settings = session.settings || {};

                                        return (
                                            <article
                                                key={session.id}
                                                className="rounded-2xl border border-green-200 bg-white overflow-hidden shadow-sm"
                                            >
                                                <div className="h-1.5 bg-green-500" />

                                                <div className="p-5">
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="min-w-0">
                                                            <StatusBadge live />

                                                            <h3 className="text-lg font-bold text-slate-900 mt-3 break-words">
                                                                {session.title}
                                                            </h3>

                                                            {session.description && (
                                                                <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                                                    {session.description}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="h-12 w-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                                                            <Video size={23} />
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                                            <GraduationCap
                                                                size={17}
                                                                className="text-slate-400"
                                                            />

                                                            <span className="truncate">
                                                                {session.level || "Level not specified"}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                                            <BookOpen
                                                                size={17}
                                                                className="text-slate-400"
                                                            />

                                                            <span className="truncate">
                                                                {session.subject || "Subject not specified"}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                                            <Users
                                                                size={17}
                                                                className="text-slate-400"
                                                            />

                                                            <span className="truncate">
                                                                {session.teacher || "Teacher"}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                                            <Clock
                                                                size={17}
                                                                className="text-slate-400"
                                                            />

                                                            <span>
                                                                Started {formatTime(session.actual_started_at)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {session.lesson && (
                                                        <div className="mt-4 rounded-xl bg-slate-50 p-3">
                                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                                Lesson
                                                            </p>

                                                            <p className="text-sm font-semibold text-slate-700 mt-1">
                                                                {session.lesson.title}
                                                            </p>
                                                        </div>
                                                    )}

                                                    <div className="flex flex-wrap gap-3 mt-4 text-xs text-slate-500">
                                                        {settings.microphone && (
                                                            <span className="flex items-center gap-1.5">
                                                                <Mic size={14} />
                                                                Microphone
                                                            </span>
                                                        )}

                                                        {settings.camera && (
                                                            <span className="flex items-center gap-1.5">
                                                                <Video size={14} />
                                                                Camera
                                                            </span>
                                                        )}

                                                        {settings.chat && (
                                                            <span className="flex items-center gap-1.5">
                                                                <MessageCircle size={14} />
                                                                Chat
                                                            </span>
                                                        )}

                                                        {settings.screen_share && (
                                                            <span className="flex items-center gap-1.5">
                                                                <MonitorUp size={14} />
                                                                Screen sharing
                                                            </span>
                                                        )}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => joinClassroom(session)}
                                                        disabled={joining}
                                                        className="mt-5 w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm py-3.5 flex items-center justify-center gap-2 disabled:opacity-50 transition"
                                                    >
                                                        {joining ? (
                                                            <>
                                                                <RefreshCw
                                                                    size={17}
                                                                    className="animate-spin"
                                                                />
                                                                Connecting...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Video size={18} />
                                                                Join classroom
                                                                <ChevronRight size={17} />
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* SCHEDULED CLASSES */}

                        <section className="space-y-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Upcoming classes
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    These classrooms will become available when your teacher starts them.
                                </p>
                            </div>

                            {scheduledSessions.length === 0 ? (
                                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
                                    <CalendarDays
                                        size={27}
                                        className="mx-auto text-slate-400"
                                    />

                                    <p className="text-sm font-semibold text-slate-700 mt-3">
                                        No upcoming classes
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {scheduledSessions.map((session) => (
                                        <article
                                            key={session.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-5"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <StatusBadge live={false} />

                                                    <h3 className="font-bold text-slate-900 mt-3 break-words">
                                                        {session.title}
                                                    </h3>

                                                    {session.description && (
                                                        <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                                                            {session.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="h-11 w-11 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                                    <CalendarDays size={21} />
                                                </div>
                                            </div>

                                            <div className="mt-4 space-y-3">
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <GraduationCap
                                                        size={16}
                                                        className="text-slate-400"
                                                    />
                                                    {session.level || "Level not specified"}
                                                </div>

                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <BookOpen
                                                        size={16}
                                                        className="text-slate-400"
                                                    />
                                                    {session.subject || "Subject not specified"}
                                                </div>

                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Users
                                                        size={16}
                                                        className="text-slate-400"
                                                    />
                                                    {session.teacher || "Teacher"}
                                                </div>

                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <CalendarDays
                                                        size={16}
                                                        className="text-slate-400"
                                                    />
                                                    {formatDate(session.scheduled_start)}
                                                </div>

                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Clock
                                                        size={16}
                                                        className="text-slate-400"
                                                    />

                                                    {formatTime(session.scheduled_start)}

                                                    {session.scheduled_end && (
                                                        <>
                                                            {" "}–{" "}
                                                            {formatTime(session.scheduled_end)}
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {session.lesson && (
                                                <div className="mt-4 rounded-xl bg-slate-50 p-3">
                                                    <p className="text-[10px] font-bold uppercase text-slate-400">
                                                        Lesson
                                                    </p>

                                                    <p className="text-sm font-medium text-slate-700 mt-1">
                                                        {session.lesson.title}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="mt-5 rounded-xl bg-slate-50 text-slate-500 text-xs px-4 py-3 flex items-center gap-2">
                                                <Clock size={15} />
                                                Waiting for teacher to start this classroom.
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </div>

            {classroomModal}
        </>
    );
}
