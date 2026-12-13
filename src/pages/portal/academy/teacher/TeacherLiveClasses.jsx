// FTA_OFFICIAL_CLASSROOM_START_WINDOW_V1
import useOfficialClassroomAvailability from "./useOfficialClassroomAvailability";
import "./officialClassroomAvailability.css";
import { API_BASE_URL } from "../../../../config/site.js";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { createPortal } from "react-dom";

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

import {
    Video,
    VideoOff,
    Mic,
    MicOff,
    MonitorUp,
    MonitorOff,
    MessageCircle,
    RefreshCw,
    X,
    Radio,
    CalendarDays,
    Clock,
    BookOpen,
    GraduationCap,
    AlertCircle,
    ShieldCheck,
    Wifi,
    CircleStop,
    CircleCheck,
    Loader2,
} from "lucide-react";

import LiveClassChat from "../LiveClassChat";

import "@livekit/components-styles";

// ============================================================
// API CONFIGURATION
// ============================================================

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

const API_BASE =
    `${API_URL.replace(/\/$/, "")}/api/learning`;

// ============================================================
// AUTHENTICATION
// ============================================================

function getToken() {
    let token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("access");

    if (!token) {
        try {
            const user = JSON.parse(
                localStorage.getItem("ab_user") || "null"
            );

            token =
                user?.access_token ||
                user?.access ||
                user?.token;
        } catch {
            // Ignore invalid stored user data.
        }
    }

    return token;
}

// ============================================================
// API REQUEST
// ============================================================

async function apiRequest(path, options = {}) {
    const token = getToken();

    if (!token) {
        throw new Error(
            "Your login session could not be verified. Please log in again."
        );
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            data.message ||
            data.error ||
            `Request failed (${response.status}).`
        );
    }

    return data;
}

// ============================================================
// FORMATTERS
// ============================================================

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-NG", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

function formatTime(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-NG", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

function getStatusStyle(status) {
    switch (status) {
        case "LIVE":
            return "bg-red-500/10 text-red-500 border-red-500/20";

        case "SCHEDULED":
            return "bg-blue-500/10 text-blue-500 border-blue-500/20";

        case "COMPLETED":
            return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";

        case "CANCELLED":
            return "bg-slate-500/10 text-slate-500 border-slate-500/20";

        default:
            return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
}

function getRelationLabel(value, fallback) {
    if (value && typeof value === "object") {
        return (
            value.name ||
            value.title ||
            value.label ||
            value.id ||
            fallback
        );
    }

    if (value) {
        return `${fallback} #${value}`;
    }

    return fallback;
}

// ============================================================
// RECORDING HELPERS
// ============================================================

const RECORDING_ACTIVE_STATES = [
    "REQUESTED",
    "STARTING",
    "RECORDING",
];

const RECORDING_BUSY_STATES = [
    "REQUESTED",
    "STARTING",
    "RECORDING",
    "PROCESSING",
];

function getRecordingStatusLabel(status) {
    const labels = {
        NOT_STARTED: "Not recording",
        REQUESTED: "Recording requested",
        STARTING: "Starting recording",
        RECORDING: "Recording",
        PROCESSING: "Processing recording",
        READY: "Recording ready",
        FAILED: "Recording failed",
    };

    return labels[status] || "Status unavailable";
}

function getRecordingStatusStyle(status) {
    switch (status) {
        case "RECORDING":
            return "border-red-500/20 bg-red-500/10 text-red-400";

        case "REQUESTED":
        case "STARTING":
            return "border-amber-500/20 bg-amber-500/10 text-amber-400";

        case "PROCESSING":
            return "border-blue-500/20 bg-blue-500/10 text-blue-400";

        case "READY":
            return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

        case "FAILED":
            return "border-red-500/20 bg-red-500/10 text-red-400";

        default:
            return "border-slate-500/20 bg-slate-500/10 text-slate-400";
    }
}

function getLatestRecordingStatus(data) {
    if (!data) return null;

    if (data.recording_status) {
        return data.recording_status;
    }

    if (data.session?.recording_status) {
        return data.session.recording_status;
    }

    const recordings = Array.isArray(data)
        ? data
        : Array.isArray(data.recordings)
            ? data.recordings
            : [];

    if (recordings.length > 0) {
        return recordings[0]?.status || null;
    }

    return null;
}

// ============================================================
// REUSABLE ALERT
// ============================================================

function Alert({
    type = "error",
    children,
    onClose,
}) {
    const styles =
        type === "success"
            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";

    return (
        <div
            className={`mb-5 flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${styles}`}
            role="alert"
        >
            <div>{children}</div>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    className="shrink-0 font-bold"
                    aria-label="Dismiss notification"
                >
                    <X size={16} />
                </button>
            )}
        </div>
    );
}

// ============================================================
// CLASSROOM MEDIA STAGE
// Must be rendered inside LiveKitRoom.
// ============================================================

function ClassroomMediaStage({
    permissions = {},
    sessionId,
    session = {},
}) {
    const tracks = useTracks(
        [
            Track.Source.Camera,
            Track.Source.ScreenShare,
        ],
        {
            onlySubscribed: false,
        }
    );

    const { localParticipant } = useLocalParticipant();
    const participants = useParticipants();

    // --------------------------------------------------------
    // MEDIA STATE
    // --------------------------------------------------------

    const [micEnabled, setMicEnabled] = useState(false);
    const [cameraEnabled, setCameraEnabled] = useState(false);
    const [screenEnabled, setScreenEnabled] = useState(false);

    const [mediaError, setMediaError] = useState("");
    const [busyControl, setBusyControl] = useState("");

    const [chatVisible, setChatVisible] = useState(true);

    // --------------------------------------------------------
    // RECORDING STATE
    // --------------------------------------------------------

    const [recordingStatus, setRecordingStatus] = useState(
        session.recording_status || "NOT_STARTED"
    );

    const [recordingBusy, setRecordingBusy] = useState(false);
    const [recordingError, setRecordingError] = useState("");
    const [recordingMessage, setRecordingMessage] = useState("");

    const [latestRecording, setLatestRecording] = useState(null);

    const recordingEnabled =
        session.recording_enabled !== false;

    const isRecordingActive =
        RECORDING_ACTIVE_STATES.includes(recordingStatus);

    const isRecordingProcessing =
        recordingStatus === "PROCESSING";

    // --------------------------------------------------------
    // PERMISSIONS
    // --------------------------------------------------------

    const canUseMic =
        permissions.microphone !== false;

    const canUseCamera =
        permissions.camera !== false;

    const canShareScreen =
        permissions.screen_share !== false;

    const canChat =
        permissions.chat !== false;

    // --------------------------------------------------------
    // REFRESH RECORDING INFORMATION
    // --------------------------------------------------------

    const refreshRecordingStatus = useCallback(async () => {
        try {
            const data = await apiRequest(
                `/teacher/live-sessions/${sessionId}/recordings/`
            );

            const nextStatus =
                getLatestRecordingStatus(data);

            if (nextStatus) {
                setRecordingStatus(nextStatus);
            }

            const recordings = Array.isArray(data)
                ? data
                : Array.isArray(data.recordings)
                    ? data.recordings
                    : [];

            if (recordings.length > 0) {
                setLatestRecording(recordings[0]);
            }

        } catch (error) {
            console.warn(
                "Unable to refresh recording status:",
                error
            );
        }
    }, [sessionId]);

    // --------------------------------------------------------
    // AUTOMATIC RECORDING STATUS POLLING
    // --------------------------------------------------------

    useEffect(() => {
        refreshRecordingStatus();

        const interval = setInterval(() => {
            refreshRecordingStatus();
        }, 5000);

        return () => clearInterval(interval);
    }, [refreshRecordingStatus]);

    // --------------------------------------------------------
    // START RECORDING
    // --------------------------------------------------------

    const startRecording = async () => {
        if (
            recordingBusy ||
            RECORDING_BUSY_STATES.includes(recordingStatus) ||
            !recordingEnabled
        ) {
            return;
        }

        const confirmed = window.confirm(
            "Start recording this live classroom? The recording will be saved to the Academy's private recording storage."
        );

        if (!confirmed) return;

        setRecordingBusy(true);
        setRecordingError("");
        setRecordingMessage("");

        try {
            const data = await apiRequest(
                `/teacher/live-sessions/${sessionId}/recording/start/`,
                {
                    method: "POST",
                }
            );

            const nextStatus =
                data.recording?.status ||
                data.recording_status ||
                data.status ||
                "STARTING";

            setRecordingStatus(nextStatus);

            setRecordingMessage(
                data.detail ||
                data.message ||
                "Recording request submitted successfully."
            );

            await refreshRecordingStatus();

        } catch (error) {
            setRecordingError(error.message);
        } finally {
            setRecordingBusy(false);
        }
    };

    // --------------------------------------------------------
    // STOP RECORDING
    // --------------------------------------------------------

    const stopRecording = async () => {
        if (
            recordingBusy ||
            !isRecordingActive
        ) {
            return;
        }

        const confirmed = window.confirm(
            "Stop recording this classroom? The recording will then be processed."
        );

        if (!confirmed) return;

        setRecordingBusy(true);
        setRecordingError("");
        setRecordingMessage("");

        try {
            const data = await apiRequest(
                `/teacher/live-sessions/${sessionId}/recording/stop/`,
                {
                    method: "POST",
                }
            );

            // The webhook is responsible for confirming
            // completion and moving the recording to READY.

            const nextStatus =
                data.recording?.status ||
                data.recording_status ||
                data.status ||
                "PROCESSING";

            setRecordingStatus(nextStatus);

            setRecordingMessage(
                data.detail ||
                data.message ||
                "Recording stopped. Processing is in progress."
            );

            await refreshRecordingStatus();

        } catch (error) {
            setRecordingError(error.message);
        } finally {
            setRecordingBusy(false);
        }
    };

    // --------------------------------------------------------
    // SYNC LOCAL MEDIA STATE
    // --------------------------------------------------------

    useEffect(() => {
        if (!localParticipant) return;

        setMicEnabled(
            Boolean(localParticipant.isMicrophoneEnabled)
        );

        setCameraEnabled(
            Boolean(localParticipant.isCameraEnabled)
        );

        setScreenEnabled(
            Boolean(localParticipant.isScreenShareEnabled)
        );
    }, [localParticipant]);

    // --------------------------------------------------------
    // MICROPHONE
    // --------------------------------------------------------

    const toggleMicrophone = async () => {
        if (
            !localParticipant ||
            !canUseMic ||
            busyControl
        ) {
            return;
        }

        const nextValue = !micEnabled;

        setBusyControl("microphone");
        setMediaError("");

        try {
            await localParticipant.setMicrophoneEnabled(
                nextValue
            );

            setMicEnabled(nextValue);
        } catch (error) {
            setMediaError(
                error.message ||
                "Unable to change microphone settings. Check your browser permissions."
            );
        } finally {
            setBusyControl("");
        }
    };

    // --------------------------------------------------------
    // CAMERA
    // --------------------------------------------------------

    const toggleCamera = async () => {
        if (
            !localParticipant ||
            !canUseCamera ||
            busyControl
        ) {
            return;
        }

        const nextValue = !cameraEnabled;

        setBusyControl("camera");
        setMediaError("");

        try {
            await localParticipant.setCameraEnabled(
                nextValue
            );

            setCameraEnabled(nextValue);
        } catch (error) {
            setMediaError(
                error.message ||
                "Unable to change camera settings. Check your browser permissions."
            );
        } finally {
            setBusyControl("");
        }
    };

    // --------------------------------------------------------
    // SCREEN SHARING
    // --------------------------------------------------------

    const toggleScreenShare = async () => {
        if (
            !localParticipant ||
            !canShareScreen ||
            busyControl
        ) {
            return;
        }

        const nextValue = !screenEnabled;

        setBusyControl("screen");
        setMediaError("");

        try {
            await localParticipant.setScreenShareEnabled(
                nextValue
            );

            setScreenEnabled(nextValue);
        } catch (error) {
            setMediaError(
                error.message ||
                "Unable to share your screen. Check your browser permissions."
            );
        } finally {
            setBusyControl("");
        }
    };

    // --------------------------------------------------------
    // CONTROL STYLES
    // --------------------------------------------------------

    const controlClass = (active) =>
        `flex min-w-[76px] flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${active
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-white/10 text-white hover:bg-white/20"
        }`;

    // --------------------------------------------------------
    // RENDER
    // --------------------------------------------------------

    return (
        <div className="flex h-full min-h-0 flex-col bg-[#07111f] text-white">

            {/* CLASSROOM HEADER */}

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                        <Radio size={19} />
                    </div>

                    <div className="min-w-0">

                        <div className="flex items-center gap-2">

                            <p className="text-sm font-bold">
                                Live classroom
                            </p>

                            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

                        </div>

                        <p className="text-xs text-slate-400">
                            {participants.length} participant
                            {participants.length === 1 ? "" : "s"} connected
                        </p>

                    </div>

                </div>

                <div className="flex flex-wrap items-center gap-2">

                    {/* RECORDING STATUS */}

                    <span
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${getRecordingStatusStyle(recordingStatus)}`}
                    >

                        <span
                            className={`h-2 w-2 rounded-full ${recordingStatus === "RECORDING"
                                    ? "animate-pulse bg-red-500"
                                    : "bg-current"
                                }`}
                        />

                        {getRecordingStatusLabel(recordingStatus)}

                    </span>

                    {/* START / STOP RECORDING */}

                    {isRecordingActive ? (

                        <button
                            type="button"
                            onClick={stopRecording}
                            disabled={recordingBusy}
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >

                            {recordingBusy
                                ? <Loader2 size={15} className="animate-spin" />
                                : <CircleStop size={15} />
                            }

                            {recordingBusy
                                ? "Stopping..."
                                : "Stop recording"
                            }

                        </button>

                    ) : (

                        <button
                            type="button"
                            onClick={startRecording}
                            disabled={
                                recordingBusy ||
                                RECORDING_BUSY_STATES.includes(recordingStatus) ||
                                !recordingEnabled
                            }
                            title={
                                !recordingEnabled
                                    ? "Recording is disabled for this session"
                                    : isRecordingProcessing
                                        ? "Wait for the recording to finish processing"
                                        : "Start classroom recording"
                            }
                            className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >

                            {recordingBusy
                                ? <Loader2 size={15} className="animate-spin" />
                                : <Radio size={15} />
                            }

                            {recordingBusy
                                ? "Please wait..."
                                : isRecordingProcessing
                                    ? "Processing..."
                                    : "Start recording"
                            }

                        </button>

                    )}

                    {/* CONNECTION STATUS */}

                    <div className="hidden items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 sm:flex">
                        <Wifi size={14} />
                        Connected
                    </div>

                    {/* CHAT TOGGLE */}

                    <button
                        type="button"
                        onClick={() => setChatVisible(value => !value)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${chatVisible
                                ? "bg-blue-600 text-white"
                                : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                    >

                        <MessageCircle size={15} />

                        {chatVisible
                            ? "Hide chat"
                            : "Show chat"
                        }

                    </button>

                </div>

            </div>

            {/* RECORDING NOTIFICATIONS */}

            {(recordingError || recordingMessage) && (

                <div className="shrink-0 space-y-2 px-4 pt-3">

                    {recordingError && (

                        <div className="flex items-start justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">

                            <div className="flex items-start gap-2">
                                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                                <span>{recordingError}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setRecordingError("")}
                                aria-label="Dismiss recording error"
                            >
                                <X size={15} />
                            </button>

                        </div>

                    )}

                    {recordingMessage && !recordingError && (

                        <div className="flex items-start justify-between gap-3 rounded-lg border border-blue-500/20 bg-blue-500/10 p-3 text-xs text-blue-300">

                            <div className="flex items-start gap-2">
                                <CircleCheck size={15} className="mt-0.5 shrink-0" />
                                <span>{recordingMessage}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setRecordingMessage("")}
                                aria-label="Dismiss recording notification"
                            >
                                <X size={15} />
                            </button>

                        </div>

                    )}

                </div>

            )}

            {/* FAILED RECORDING NOTICE */}

            {recordingStatus === "FAILED" && (

                <div className="mx-4 mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">

                    The previous recording failed. You can try starting a new recording if the session is still live.

                    {latestRecording?.error_message && (
                        <p className="mt-2 text-red-400">
                            {latestRecording.error_message}
                        </p>
                    )}

                </div>

            )}

            {/* MEDIA AND CHAT */}

            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">

                {/* VIDEO AREA */}

                <div className="flex min-h-[300px] min-w-0 flex-1 flex-col">

                    {mediaError && (

                        <div className="m-3 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">

                            <AlertCircle
                                size={15}
                                className="mt-0.5 shrink-0"
                            />

                            <span>{mediaError}</span>

                        </div>

                    )}

                    {/* VIDEO GRID */}

                    <div className="min-h-0 flex-1 p-3">

                        <div className="h-full min-h-[260px] overflow-hidden rounded-xl bg-black">

                            <GridLayout
                                tracks={tracks}
                                style={{ height: "100%" }}
                            >
                                <ParticipantTile />
                            </GridLayout>

                        </div>

                    </div>

                    {/* MEDIA CONTROLS */}

                    <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-white/10 px-3 py-3">

                        {/* MICROPHONE */}

                        <button
                            type="button"
                            onClick={toggleMicrophone}
                            disabled={!canUseMic || Boolean(busyControl)}
                            className={controlClass(micEnabled)}
                            title={
                                canUseMic
                                    ? "Toggle microphone"
                                    : "Microphone permission is disabled"
                            }
                        >

                            {micEnabled
                                ? <Mic size={18} />
                                : <MicOff size={18} />
                            }

                            <span>
                                {busyControl === "microphone"
                                    ? "Please wait"
                                    : micEnabled
                                        ? "Mute"
                                        : "Unmute"
                                }
                            </span>

                        </button>

                        {/* CAMERA */}

                        <button
                            type="button"
                            onClick={toggleCamera}
                            disabled={!canUseCamera || Boolean(busyControl)}
                            className={controlClass(cameraEnabled)}
                            title={
                                canUseCamera
                                    ? "Toggle camera"
                                    : "Camera permission is disabled"
                            }
                        >

                            {cameraEnabled
                                ? <Video size={18} />
                                : <VideoOff size={18} />
                            }

                            <span>
                                {busyControl === "camera"
                                    ? "Please wait"
                                    : cameraEnabled
                                        ? "Camera off"
                                        : "Camera on"
                                }
                            </span>

                        </button>

                        {/* SCREEN SHARING */}

                        <button
                            type="button"
                            onClick={toggleScreenShare}
                            disabled={!canShareScreen || Boolean(busyControl)}
                            className={controlClass(screenEnabled)}
                            title={
                                canShareScreen
                                    ? "Share your screen"
                                    : "Screen sharing is disabled"
                            }
                        >

                            {screenEnabled
                                ? <MonitorOff size={18} />
                                : <MonitorUp size={18} />
                            }

                            <span>
                                {busyControl === "screen"
                                    ? "Please wait"
                                    : screenEnabled
                                        ? "Stop sharing"
                                        : "Share screen"
                                }
                            </span>

                        </button>

                    </div>

                </div>

                {/* DJANGO CLASSROOM CHAT */}

                {chatVisible && (

                    <aside className="flex h-[420px] shrink-0 flex-col border-t border-white/10 lg:h-auto lg:w-[340px] lg:border-l lg:border-t-0 xl:w-[380px]">

                        <LiveClassChat
                            key={sessionId}
                            sessionId={sessionId}
                            endpoint={`/teacher/live-sessions/${sessionId}/chat/`}
                            canSend={canChat}
                            title="Classroom discussion"
                        />

                    </aside>

                )}

            </div>

            {/* LIVEKIT AUDIO */}

            <RoomAudioRenderer />

            <StartAudio />

        </div>
    );
}

// ============================================================
// TEACHER CLASSROOM MODAL
// ============================================================

function TeacherClassroomModal({
    connection,
    actionSessionId,
    onEnd,
    onDisconnected,
}) {
    useEffect(() => {
        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow =
                previousOverflow;
        };
    }, []);

    const isEnding =
        actionSessionId === connection.sessionId;

    return createPortal(

        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 p-0 backdrop-blur-sm md:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Teacher live classroom"
        >

            <div className="flex h-full w-full flex-col overflow-hidden bg-[#07111f] text-white md:h-[94vh] md:max-w-[1600px] md:rounded-2xl md:border md:border-white/10 md:shadow-2xl">

                {/* MODAL HEADER */}

                <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-6 md:py-4">

                    <div className="min-w-0">

                        <div className="mb-1 flex items-center gap-2">

                            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />

                            <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                                Classroom live
                            </span>

                        </div>

                        <h2 className="truncate text-base font-bold md:text-xl">
                            {connection.session?.title || "Live Classroom"}
                        </h2>

                        <p className="mt-1 text-xs text-slate-400">
                            You are connected as the teacher
                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={() => onEnd(connection.sessionId)}
                        disabled={isEnding}
                        className="flex shrink-0 items-center gap-2 rounded-xl bg-red-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 md:px-5 md:py-3 md:text-sm"
                    >

                        <X size={16} />

                        {isEnding
                            ? "Ending classroom..."
                            : "End Classroom"
                        }

                    </button>

                </header>

                {/* CLASSROOM CONTENT */}

                <main className="min-h-0 flex-1 p-2 md:p-4">

                    <div className="h-full overflow-hidden rounded-xl border border-white/10 bg-black">

                        <LiveKitRoom
                            serverUrl={connection.serverUrl}
                            token={connection.token}
                            connect={true}
                            audio={false}
                            video={false}
                            onDisconnected={onDisconnected}
                            className="h-full"
                            data-lk-theme="default"
                        >

                            <ClassroomMediaStage
                                permissions={connection.permissions || {}}
                                sessionId={connection.sessionId}
                                session={connection.session || {}}
                            />

                        </LiveKitRoom>

                    </div>

                </main>

            </div>

        </div>,

        document.body
    );
}

// ============================================================
// MAIN TEACHER LIVE CLASSES
// ============================================================

export default function TeacherLiveClasses() {
    const { availability: officialAvailability, refresh: refreshOfficialAvailability } = useOfficialClassroomAvailability("ACADEMIC");


    const [sessions, setSessions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [actionSessionId, setActionSessionId] = useState(null);

    const [activeConnection, setActiveConnection] = useState(null);

    const [activeFilter, setActiveFilter] = useState("ALL");

    const actionRef = useRef(false);

    const activeConnectionRef = useRef(null);

    const intentionalDisconnectRef = useRef(false);

    // --------------------------------------------------------
    // KEEP ACTIVE CONNECTION REF IN SYNC
    // --------------------------------------------------------

    useEffect(() => {
        activeConnectionRef.current = activeConnection;
    }, [activeConnection]);

    // --------------------------------------------------------
    // LOAD SESSIONS
    // --------------------------------------------------------

    const loadSessions = useCallback(async (silent = false) => {
        try {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const data = await apiRequest(
                "/teacher/live-sessions/"
            );

            setSessions(
                Array.isArray(data.sessions)
                    ? data.sessions
                    : []
            );

            setError("");

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // --------------------------------------------------------
    // INITIAL LOAD AND PERIODIC REFRESH
    // --------------------------------------------------------

    useEffect(() => {
        loadSessions();

        const interval = setInterval(() => {
            if (!activeConnectionRef.current) {
                loadSessions(true);
            }
        }, 20000);

        return () => clearInterval(interval);
    }, [loadSessions]);

    // --------------------------------------------------------
    // CONNECT TO A SESSION
    // --------------------------------------------------------

    const connectToSession = useCallback(async (sessionId) => {
        const data = await apiRequest(
            `/teacher/live-sessions/${sessionId}/join/`,
            {
                method: "POST",
            }
        );

        if (
            !data.connection?.server_url ||
            !data.connection?.token
        ) {
            throw new Error(
                "The server did not return valid LiveKit connection details."
            );
        }

        const connection = {
            sessionId,
            serverUrl: data.connection.server_url,
            token: data.connection.token,
            session: data.session || {},
            participant: data.participant,
            permissions: data.permissions || {},
        };

        intentionalDisconnectRef.current = false;

        activeConnectionRef.current = connection;

        setActiveConnection(connection);

        return connection;
    }, []);

    // --------------------------------------------------------
    // JOIN CLASSROOM
    // --------------------------------------------------------

    const joinClassroom = async (sessionId) => {
        if (
            actionRef.current ||
            activeConnectionRef.current
        ) {
            return;
        }

        actionRef.current = true;

        setActionSessionId(sessionId);

        setError("");
        setSuccess("");

        try {
            await connectToSession(sessionId);

            setSuccess(
                "You have joined the classroom."
            );

        } catch (err) {
            setError(err.message);

        } finally {
            actionRef.current = false;
            setActionSessionId(null);
        }
    };

    // --------------------------------------------------------
    // START CLASSROOM AND CONNECT TEACHER
    // --------------------------------------------------------

    const startClassroom = async (session) => {

        if (!officialAvailability(session).canStart) {
            refreshOfficialAvailability();
            return;
        }

        if (
            actionRef.current ||
            activeConnectionRef.current
        ) {
            return;
        }

        actionRef.current = true;

        setActionSessionId(session.id);

        setError("");
        setSuccess("");

        try {
            await apiRequest(
                `/teacher/live-sessions/${session.id}/start/`,
                {
                    method: "POST",
                }
            );

            await loadSessions(true);

            // Starting and joining are separate operations.
            await connectToSession(session.id);

            setSuccess(
                "Classroom started. You are now connected."
            );

        } catch (err) {
            setError(err.message);

            await loadSessions(true);

        } finally {
            actionRef.current = false;
            setActionSessionId(null);
        }
    };

    // --------------------------------------------------------
    // END CLASSROOM
    // --------------------------------------------------------

    const endClassroom = async (sessionId) => {
        if (actionRef.current) return;

        const confirmed = window.confirm(
            "Are you sure you want to end this classroom? All connected participants will be disconnected."
        );

        if (!confirmed) return;

        actionRef.current = true;

        setActionSessionId(sessionId);

        setError("");
        setSuccess("");

        try {
            await apiRequest(
                `/teacher/live-sessions/${sessionId}/end/`,
                {
                    method: "POST",
                }
            );

            // Mark this as an intentional disconnect.
            intentionalDisconnectRef.current = true;

            activeConnectionRef.current = null;

            setActiveConnection(null);

            setSuccess(
                "Classroom ended successfully."
            );

            await loadSessions(true);

        } catch (err) {
            setError(err.message);

        } finally {
            actionRef.current = false;
            setActionSessionId(null);
        }
    };

    // --------------------------------------------------------
    // HANDLE LIVEKIT DISCONNECTION
    // --------------------------------------------------------

    const handleDisconnected = useCallback(() => {
        const connection =
            activeConnectionRef.current;

        if (!connection) return;

        activeConnectionRef.current = null;

        setActiveConnection(null);

        if (!intentionalDisconnectRef.current) {
            setError(
                "Your connection to the classroom was interrupted. You can try joining again."
            );
        }

        loadSessions(true);

    }, [loadSessions]);

    // --------------------------------------------------------
    // FILTER SESSIONS
    // --------------------------------------------------------

    const filteredSessions = sessions.filter((session) => {
        return (
            activeFilter === "ALL" ||
            session.status === activeFilter
        );
    });

    // --------------------------------------------------------
    // STATISTICS
    // --------------------------------------------------------

    const statistics = {
        total: sessions.length,

        scheduled: sessions.filter(
            item => item.status === "SCHEDULED"
        ).length,

        live: sessions.filter(
            item => item.status === "LIVE"
        ).length,

        completed: sessions.filter(
            item => item.status === "COMPLETED"
        ).length,
    };

    // --------------------------------------------------------
    // MAIN PAGE
    // --------------------------------------------------------

    return (
        <>

            <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 dark:bg-[#07111f] dark:text-white md:px-8 md:py-8">

                <div className="mx-auto max-w-7xl">

                    {/* PAGE HEADER */}

                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                        <div>

                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-500">
                                <span>ACADEMY</span>
                                <span>/</span>
                                <span>LIVE CLASSROOM</span>
                            </div>

                            <h1 className="text-2xl font-bold md:text-3xl">
                                Live Classes
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
                                Manage your scheduled classes, start live lessons
                                and interact with your students.
                            </p>

                        </div>

                        <button
                            type="button"
                            onClick={() => loadSessions(true)}
                            disabled={refreshing}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-slate-100 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                        >

                            <RefreshCw
                                size={16}
                                className={refreshing ? "animate-spin" : ""}
                            />

                            {refreshing
                                ? "Refreshing..."
                                : "Refresh"
                            }

                        </button>

                    </div>

                    {/* ALERTS */}

                    {error && (
                        <Alert onClose={() => setError("")}>
                            {error}
                        </Alert>
                    )}

                    {success && (
                        <Alert
                            type="success"
                            onClose={() => setSuccess("")}
                        >
                            {success}
                        </Alert>
                    )}

                    {/* STATISTICS */}

                    <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

                        {[
                            {
                                label: "Total Sessions",
                                value: statistics.total,
                                icon: BookOpen,
                            },
                            {
                                label: "Scheduled",
                                value: statistics.scheduled,
                                icon: CalendarDays,
                            },
                            {
                                label: "Currently Live",
                                value: statistics.live,
                                icon: Radio,
                            },
                            {
                                label: "Completed",
                                value: statistics.completed,
                                icon: GraduationCap,
                            },
                        ].map((item) => {

                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]"
                                >

                                    <div className="mb-4 flex items-center justify-between">

                                        <span className="text-sm text-slate-500 dark:text-slate-400">
                                            {item.label}
                                        </span>

                                        <Icon
                                            size={20}
                                            className="text-blue-500"
                                        />

                                    </div>

                                    <div className="text-3xl font-bold">
                                        {item.value}
                                    </div>

                                </div>
                            );
                        })}

                    </div>

                    {/* FILTERS */}

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                        <h2 className="text-lg font-bold">
                            Your Classrooms
                        </h2>

                        <div className="flex flex-wrap gap-2">

                            {[
                                "ALL",
                                "SCHEDULED",
                                "LIVE",
                                "COMPLETED",
                                "CANCELLED",
                            ].map((filter) => (

                                <button
                                    type="button"
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${activeFilter === filter
                                            ? "bg-blue-600 text-white"
                                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
                                        }`}
                                >

                                    {filter === "ALL"
                                        ? "All"
                                        : filter.charAt(0) +
                                        filter.slice(1).toLowerCase()
                                    }

                                </button>

                            ))}

                        </div>

                    </div>

                    {/* LOADING */}

                    {loading && (

                        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-white/10 dark:bg-white/[0.04]">

                            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-500/20 border-t-blue-500" />

                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Loading your classrooms...
                            </p>

                        </div>

                    )}

                    {/* EMPTY STATE */}

                    {!loading && filteredSessions.length === 0 && (

                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/10 dark:bg-white/[0.03]">

                            <div className="mb-4 flex justify-center text-blue-500">
                                <Radio size={38} />
                            </div>

                            <h3 className="text-lg font-bold">
                                No classrooms found
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">

                                {activeFilter === "ALL"
                                    ? "You don't have any live classroom sessions yet."
                                    : `There are no ${activeFilter.toLowerCase()} classrooms.`
                                }

                            </p>

                        </div>

                    )}

                    {/* SESSION CARDS */}

                    {!loading && filteredSessions.length > 0 && (

                        <div className="grid gap-5 lg:grid-cols-2">

                            {filteredSessions.map((session) => {

                                const isLive =
                                    session.status === "LIVE";

                                const isScheduled =
                                    session.status === "SCHEDULED";

                                const isBusy =
                                    actionSessionId === session.id;

                                return (

                                    <article
                                        key={session.id}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-white/[0.04]"
                                    >

                                        {/* CARD HEADER */}

                                        <div className="border-b border-slate-100 p-5 dark:border-white/10">

                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

                                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                    Session #{session.id}
                                                </span>

                                                <span
                                                    className={`rounded-full border px-3 py-1 text-xs font-bold ${getStatusStyle(session.status)}`}
                                                >
                                                    {session.status || "UNKNOWN"}
                                                </span>

                                            </div>

                                            <h3 className="text-lg font-bold">
                                                {session.title || "Untitled session"}
                                            </h3>

                                            {session.description && (

                                                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                                    {session.description}
                                                </p>

                                            )}

                                        </div>

                                        {/* CLASS DETAILS */}

                                        <div className="grid grid-cols-2 gap-4 p-5">

                                            <div>
                                                <p className="mb-1 text-xs text-slate-400">
                                                    Class
                                                </p>

                                                <p className="text-sm font-semibold">
                                                    {getRelationLabel(
                                                        session.academic_class,
                                                        "Class"
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="mb-1 text-xs text-slate-400">
                                                    Level
                                                </p>

                                                <p className="text-sm font-semibold">
                                                    {getRelationLabel(
                                                        session.level,
                                                        "Level"
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="mb-1 text-xs text-slate-400">
                                                    Subject
                                                </p>

                                                <p className="text-sm font-semibold">
                                                    {getRelationLabel(
                                                        session.subject,
                                                        "Subject"
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="mb-1 text-xs text-slate-400">
                                                    Lesson
                                                </p>

                                                <p className="text-sm font-semibold">
                                                    {getRelationLabel(
                                                        session.lesson,
                                                        "General lesson"
                                                    )}
                                                </p>
                                            </div>

                                        </div>

                                        {/* SCHEDULE */}

                                        <div className="mx-5 rounded-xl bg-slate-50 p-4 dark:bg-white/[0.04]">

                                            <div className="mb-3 flex items-center gap-2">

                                                <Clock
                                                    size={16}
                                                    className="text-blue-500"
                                                />

                                                <span className="text-sm font-bold">
                                                    Session Schedule
                                                </span>

                                            </div>

                                            <div className="grid grid-cols-2 gap-4">

                                                <div>

                                                    <p className="text-xs text-slate-400">
                                                        Starts
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold">
                                                        {formatDate(session.scheduled_start)}
                                                    </p>

                                                    <p className="text-xs text-slate-500">
                                                        {formatTime(session.scheduled_start)}
                                                    </p>

                                                </div>

                                                <div>

                                                    <p className="text-xs text-slate-400">
                                                        Ends
                                                    </p>

                                                    <p className="mt-1 text-sm font-semibold">
                                                        {formatDate(session.scheduled_end)}
                                                    </p>

                                                    <p className="text-xs text-slate-500">
                                                        {formatTime(session.scheduled_end)}
                                                    </p>

                                                </div>

                                            </div>

                                        </div>

                                        {/* SESSION ACTIONS */}

                                        <div className="flex flex-wrap gap-3 p-5">

                                            {isScheduled && (

                                                <>

        <div className={
            "fta-classroom-availability" +
            (officialAvailability(session).canStart
                ? " ready"
                : "")
        }>
            <strong>
                {officialAvailability(session).label}
            </strong>

            {officialAvailability(session).countdown && (
                <small>
                    Opens in{" "}
                    {officialAvailability(session).countdown}
                </small>
            )}

            <small>
                Official academy timetable
            </small>
        </div>
    
<button
title={officialAvailability(session).label}
                                                    type="button"
                                                    onClick={() => startClassroom(session)}
                                                    disabled={
    !officialAvailability(session).canStart ||
                                                        isBusy ||
                                                        Boolean(actionSessionId) ||
                                                        Boolean(activeConnection)
                                                    }
                                                    className="fta-official-start-button flex-1 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >

                                                    {isBusy
                                                        ? "Starting classroom..."
                                                        : officialAvailability(session).canStart
    ? "Start Classroom"
    : officialAvailability(session).label
                                                    }

                                                </button>
</>

                                            )}

                                            {isLive && (

                                                <>

                                                    <button
                                                        type="button"
                                                        onClick={() => joinClassroom(session.id)}
                                                        disabled={
                                                            isBusy ||
                                                            Boolean(actionSessionId) ||
                                                            Boolean(activeConnection)
                                                        }
                                                        className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                                    >

                                                        {isBusy
                                                            ? "Connecting..."
                                                            : "Join Classroom"
                                                        }

                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => endClassroom(session.id)}
                                                        disabled={
                                                            isBusy ||
                                                            Boolean(actionSessionId)
                                                        }
                                                        className="rounded-xl border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
                                                    >
                                                        End
                                                    </button>

                                                </>

                                            )}

                                            {session.status === "COMPLETED" && (

                                                <div className="w-full rounded-xl bg-emerald-500/10 px-4 py-3 text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                                    Classroom completed
                                                </div>

                                            )}

                                            {session.status === "CANCELLED" && (

                                                <div className="w-full rounded-xl bg-slate-500/10 px-4 py-3 text-center text-sm font-semibold text-slate-500">
                                                    This session was cancelled
                                                </div>

                                            )}

                                        </div>

                                    </article>

                                );
                            })}

                        </div>

                    )}

                    {/* INFORMATION */}

                    <div className="mt-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">

                        <div className="flex items-start gap-3">

                            <ShieldCheck
                                size={21}
                                className="mt-0.5 shrink-0 text-blue-500"
                            />

                            <div>

                                <h3 className="text-sm font-bold">
                                    Classroom information
                                </h3>

                                <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Starting a classroom changes its status to
                                    live. The teacher then joins through the
                                    classroom connection endpoint. Students who
                                    are eligible to attend can join while the
                                    session remains live. Video, audio and screen
                                    sharing are handled by LiveKit, while
                                    classroom messages are stored by the Academy
                                    backend.
                                </p>

                                <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Classroom recording is optional and manually
                                    controlled by the teacher. Recordings are
                                    stored privately and become available after
                                    processing is complete.
                                </p>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* CLASSROOM MODAL */}

            {activeConnection && (

                <TeacherClassroomModal
                    connection={activeConnection}
                    actionSessionId={actionSessionId}
                    onEnd={endClassroom}
                    onDisconnected={handleDisconnected}
                />

            )}

        </>
    );
}
