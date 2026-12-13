import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from "react";

import { facultyRequest } from "./facultyApi";

function formatCountdown(milliseconds) {
    const seconds = Math.max(
        0,
        Math.ceil(milliseconds / 1000)
    );

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
        return `${hours}h ${minutes}m ${remaining}s`;
    }

    return `${minutes}m ${remaining}s`;
}

export default function useOfficialClassroomAvailability(
    programme
) {
    const [snapshot, setSnapshot] = useState(null);
    const [tick, setTick] = useState(0);

    const active = useRef(false);
    const pending = useRef(false);
    const boundary = useRef("");

    const refresh = useCallback(async () => {
        if (pending.current || !active.current) return;

        pending.current = true;

        try {
            const response = await facultyRequest(
                "timetable/"
            );

            const payload = response?.data ?? response;

            const serverTime = Date.parse(
                payload.server_time
            );

            if (
                !Number.isFinite(serverTime) ||
                !Array.isArray(payload.occurrences)
            ) {
                throw new Error(
                    "Invalid official timetable response."
                );
            }

            if (active.current) {
                setSnapshot({
                    serverTime,
                    receivedAt: performance.now(),
                    occurrences: payload.occurrences,
                });
            }
        } catch {
            if (active.current) {
                setSnapshot(null);
            }
        } finally {
            pending.current = false;
        }
    }, []);

    useEffect(() => {
        active.current = true;

        refresh();

        const clock = window.setInterval(() => {
            setTick(value => value + 1);
        }, 1000);

        const polling = window.setInterval(
            refresh,
            15000
        );

        const onVisible = () => {
            if (!document.hidden) refresh();
        };

        document.addEventListener(
            "visibilitychange",
            onVisible
        );

        window.addEventListener("focus", refresh);

        return () => {
            active.current = false;

            window.clearInterval(clock);
            window.clearInterval(polling);

            document.removeEventListener(
                "visibilitychange",
                onVisible
            );

            window.removeEventListener(
                "focus",
                refresh
            );
        };
    }, [refresh]);

    const now = snapshot
        ? snapshot.serverTime +
          (performance.now() - snapshot.receivedAt)
        : null;

    const fresh = Boolean(
        snapshot &&
        performance.now() - snapshot.receivedAt < 30000
    );

    useEffect(() => {
        if (!snapshot || now === null) return;

        const reached = snapshot.occurrences
            .filter(item =>
                item.programme === programme &&
                now >= Date.parse(item.scheduled_start) &&
                now < Date.parse(item.scheduled_end)
            )
            .map(item => item.id)
            .sort()
            .join(",");

        if (reached !== boundary.current) {
            boundary.current = reached;
            refresh();
        }
    }, [tick, snapshot, now, programme, refresh]);

    function availability(session) {
        const unavailable = {
            canStart: false,
            canJoin: false,
            label: "Verifying official schedule",
            countdown: "",
        };

        if (!fresh || now === null) {
            return unavailable;
        }

        const item = snapshot.occurrences.find(
            occurrence =>
                occurrence.programme === programme &&
                String(occurrence.session_id) ===
                String(session.id)
        );

        if (!item) {
            return {
                ...unavailable,
                label: "Classroom unavailable",
            };
        }

        const start = Date.parse(item.scheduled_start);
        const end = Date.parse(item.scheduled_end);

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            end <= start
        ) {
            return unavailable;
        }

        if (now >= end) {
            return {
                ...unavailable,
                label: "Classroom closed",
            };
        }

        if (
            !["SCHEDULED", "LIVE"].includes(item.status)
        ) {
            return {
                ...unavailable,
                label: "Classroom unavailable",
            };
        }

        if (now < start) {
            return {
                ...unavailable,
                label: "Awaiting scheduled time",
                countdown: formatCountdown(start - now),
            };
        }

        const canStart =
            item.can_start === true &&
            item.session_status === "SCHEDULED" &&
            session.status === "SCHEDULED";

        const canJoin =
            item.can_join === true &&
            item.session_status === "LIVE" &&
            session.status === "LIVE";

        return {
            canStart,
            canJoin,
            label: canStart
                ? "Ready to start"
                : canJoin
                    ? "Live classroom"
                    : "Awaiting authorization",
            countdown: "",
        };
    }

    return {
        availability,
        refresh,
    };
}
