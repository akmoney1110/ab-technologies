import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { request } from "../services/professionalApi.js";

import VirtualClassroom, {
    ClassroomPreJoin,
} from "./VirtualClassroom.jsx";

import ClassroomLobby from "./ClassroomLobby.jsx";

export default function ClassroomCentre({
    lessonId,
    accessibleLessonId,
}) {
    const [sessions, setSessions] = useState([]);
    const [courseName, setCourseName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState(null);
    const [connection, setConnection] = useState(null);
    const [joining, setJoining] = useState(null);

    const mounted = useRef(false);
    const fetching = useRef(false);
    const joiningRef = useRef(false);

    const endpoint = lessonId
        ? `lessons/${lessonId}/classrooms/`
        : "classrooms/";

    const load = useCallback(async () => {
        if (fetching.current) return;

        fetching.current = true;

        try {
            const result = await request(endpoint);

            if (!mounted.current) return;

            const items = Array.isArray(result)
                ? result
                : result.classrooms;

            if (!Array.isArray(items)) {
                throw new Error(
                    "Invalid classroom schedule response."
                );
            }

            setSessions(items);
            setCourseName(result.course_name || "");
            setError("");

        } catch (err) {
            if (mounted.current) {
                setError(
                    err.message ||
                    "Unable to retrieve classrooms."
                );
            }
        } finally {
            fetching.current = false;

            if (mounted.current) {
                setLoading(false);
            }
        }
    }, [endpoint]);

    useEffect(() => {
        mounted.current = true;
        load();

        const timer = setInterval(load, 15000);

        return () => {
            mounted.current = false;
            clearInterval(timer);
        };
    }, [load]);

    useEffect(() => {
        if (!connection) return;

        const current = sessions.find(
            item => item.id === connection.sessionId
        );

        if (!current?.can_join) {
            setConnection(null);
            setError(
                "This classroom is no longer available."
            );
        }
    }, [sessions, connection]);

    useEffect(() => {
        if (!selected) return;

        const current = sessions.find(
            item => item.id === selected.id
        );

        if (!current?.can_join) {
            setSelected(null);
        }
    }, [sessions, selected]);

    async function join() {
        if (!selected || joiningRef.current) return;

        const item = selected;

        const targetLesson =
            lessonId ||
            item.lesson_id ||
            accessibleLessonId;

        if (!targetLesson) {
            setError(
                "No accessible lesson is available for this classroom."
            );

            setSelected(null);
            return;
        }

        joiningRef.current = true;
        setJoining(item.id);
        setError("");

        try {
            const result = await request(
                `lessons/${targetLesson}/classrooms/${item.id}/join/`,
                { method: "POST" }
            );

            if (!result.server_url || !result.token) {
                throw new Error(
                    "The classroom connection is unavailable."
                );
            }

            if (mounted.current) {
                setConnection({
                    ...result,
                    sessionId: item.id,
                    title: item.title,
                });

                setSelected(null);
            }

        } catch (err) {
            if (mounted.current) {
                setError(
                    err.message || "Unable to join classroom."
                );

                setSelected(null);
            }
        } finally {
            joiningRef.current = false;

            if (mounted.current) {
                setJoining(null);
            }
        }
    }

    const leave = useCallback(() => {
        if (!mounted.current) return;

        setConnection(null);
        setSelected(null);
        load();
    }, [load]);

    if (connection) {
        return (
            <>
                {error && (
                    <div className="fvc-error" role="alert">
                        {error}
                    </div>
                )}

                <VirtualClassroom
                    key={connection.sessionId}
                    connection={connection}
                    onLeave={leave}
                    onError={setError}
                />
            </>
        );
    }

    if (selected) {
        return (
            <ClassroomPreJoin
                session={selected}
                busy={joining !== null}
                onJoin={join}
                onCancel={() => setSelected(null)}
            />
        );
    }

    return (
        <ClassroomLobby
            sessions={sessions}
            courseName={courseName}
            loading={loading}
            error={error}
            joining={joining}
            onRefresh={load}
            onSelect={setSelected}
        />
    );
}
