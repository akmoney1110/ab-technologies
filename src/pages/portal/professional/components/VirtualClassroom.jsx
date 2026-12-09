import { useEffect, useRef, useState } from "react";

import {
    LiveKitRoom,
    VideoConference,
    useConnectionState,
    useParticipants,
} from "@livekit/components-react";

import {
    GraduationCap,
    Maximize,
    Minimize,
    Users,
    PhoneOff,
    ShieldCheck,
    MicOff,
    VideoOff,
} from "lucide-react";

import "@livekit/components-styles";
import "../styles/virtual-classroom.css";

function RoomStatus() {
    const state = useConnectionState();
    const participants = useParticipants();

    return (
        <div className="fvc-room-status">
            <span data-state={state}>
                <i />
                {state === "connected"
                    ? "Connected"
                    : state === "reconnecting"
                    ? "Reconnecting"
                    : state === "connecting"
                    ? "Connecting"
                    : "Disconnected"}
            </span>

            <span>
                <Users size={15}/>
                {participants.length} participants
            </span>
        </div>
    );
}

export default function VirtualClassroom({
    connection,
    onLeave,
    onError,
}) {
    const roomRef = useRef(null);

    const [fullscreen, setFullscreen] = useState(false);
    const [notice, setNotice] = useState("");

    const permissions = connection.permissions || {};

    useEffect(() => {
        const element = roomRef.current;

        function sync() {
            setFullscreen(
                document.fullscreenElement === element
            );
        }

        document.addEventListener(
            "fullscreenchange",
            sync
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                sync
            );

            if (document.fullscreenElement === element) {
                document.exitFullscreen?.().catch(() => {});
            }
        };
    }, []);

    async function toggleFullscreen() {
        setNotice("");

        try {
            if (
                document.fullscreenElement === roomRef.current
            ) {
                await document.exitFullscreen();
            } else if (roomRef.current?.requestFullscreen) {
                await roomRef.current.requestFullscreen();
            } else {
                setNotice(
                    "Full screen is unavailable in this browser."
                );
            }
        } catch {
            setNotice(
                "Unable to enter or exit full screen."
            );
        }
    }

    function leave() {
        if (
            window.confirm(
                "Do you want to leave this classroom?"
            )
        ) {
            onLeave();
        }
    }

    return (
        <section
            ref={roomRef}
            className="fvc-room"
            data-lk-theme="default"
        >
            <LiveKitRoom
                serverUrl={
                    connection.server_url ||
                    connection.serverUrl
                }
                token={connection.token}
                connect={true}
                audio={false}
                video={false}
                onDisconnected={onLeave}
                onError={err => onError?.(err.message)}
                className="fvc-livekit"
            >
                <header className="fvc-room-header">

                    <div className="fvc-brand">
                        <div className="fvc-brand-icon">
                            <GraduationCap size={27}/>
                        </div>

                        <div>
                            <strong>First Tech Academy</strong>
                            <small>VIRTUAL CLASSROOM</small>
                        </div>
                    </div>

                    <RoomStatus/>

                    <div className="fvc-room-actions">
                        <button
                            type="button"
                            onClick={toggleFullscreen}
                            title={
                                fullscreen
                                    ? "Exit full screen"
                                    : "Full screen"
                            }
                            aria-label={
                                fullscreen
                                    ? "Exit full screen"
                                    : "Full screen"
                            }
                        >
                            {fullscreen
                                ? <Minimize size={19}/>
                                : <Maximize size={19}/>}
                        </button>

                        <button
                            type="button"
                            className="fvc-leave"
                            onClick={leave}
                        >
                            <PhoneOff size={17}/>
                            <span>Leave</span>
                        </button>
                    </div>

                </header>

                <div className="fvc-session-heading">
                    <div>
                        <small>INSTRUCTOR-LED SESSION</small>
                        <h2>{connection.title}</h2>
                    </div>

                    <span className="fvc-secure">
                        <ShieldCheck size={16}/>
                        Authenticated classroom
                    </span>
                </div>

                {notice && (
                    <div className="fvc-room-notice" role="status">
                        {notice}
                    </div>
                )}

                <div className="fvc-media-stage">
                    <VideoConference
                        chat={permissions.chat === true}
                    />
                </div>

                <footer className="fvc-room-footer">
                    <span>
                        <ShieldCheck size={14}/>
                        Classroom access is controlled by the academy.
                    </span>

                    <span>Education. simplified.</span>
                </footer>

            </LiveKitRoom>
        </section>
    );
}

export function ClassroomPreJoin({
    session,
    busy,
    onJoin,
    onCancel,
}) {
    return (
        <section className="fvc-prejoin">
            <div className="fvc-preview">
                <div className="fvc-preview-avatar">
                    <GraduationCap size={45}/>
                </div>

                <strong>Ready to learn?</strong>

                <div className="fvc-preview-controls">
                    <span><MicOff size={19}/></span>
                    <span><VideoOff size={19}/></span>
                </div>

                <small>
                    You will join with microphone and camera off.
                </small>
            </div>

            <div className="fvc-prejoin-copy">
                <small>VIRTUAL CLASSROOM</small>
                <h2>{session.title}</h2>

                <p>
                    Prepare to join your instructor and fellow
                    students in this live teaching session.
                </p>

                {session.teacher_name && (
                    <p>
                        Instructor: <strong>{session.teacher_name}</strong>
                    </p>
                )}

                <div className="fvc-guidance">
                    <ShieldCheck size={20}/>

                    <span>
                        Microphone, camera, screen sharing and chat
                        are subject to classroom permissions.
                    </span>
                </div>

                <button
                    className="fvc-primary"
                    disabled={busy}
                    onClick={onJoin}
                >
                    {busy ? "Connecting..." : "Join classroom"}
                </button>

                <button
                    className="fvc-secondary"
                    disabled={busy}
                    onClick={onCancel}
                >
                    Return to classroom schedule
                </button>
            </div>
        </section>
    );
}
