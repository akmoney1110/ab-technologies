import AnnouncementInbox from "../pages/portal/academy/director/AnnouncementInbox";
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    useCallback
} from "react";

import {
    useLocation,
    useNavigate
} from "react-router-dom";

import AcademyScreenLock from "./AcademyScreenLock";

import {
    IDLE_MS,
    sessionIdentity,
    sessionRequest,
    renewSession,
    logoutSession,
    clearSession,
    installAcademyFetch
} from "./academySession";

const AcademySessionContext = createContext(null);

export function useAcademySession() {
    return useContext(AcademySessionContext);
}

function isStudentWorkspace(path) {
    const inside =
        path === "/portal/academy" ||
        path.startsWith("/portal/academy/");

    // FTA_TEACHER_SESSION_PROTECTION_V1
    const excluded =
        path === "/portal/academy/enroll";

    return inside && !excluded;
}

function closeProtectedSurfaces() {
    document.querySelectorAll("dialog[open]").forEach(dialog => {
        try {
            dialog.close();
        } catch {}
    });

    if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
    }
}

installAcademyFetch();

export default function AcademySessionProvider({ children }) {
    const location = useLocation();
    const navigate = useNavigate();

    const protectedRoute = isStudentWorkspace(location.pathname);

    const [state, setState] = useState("checking");
    const [authorizedSid, setAuthorizedSid] = useState(null);

    const stateRef = useRef("checking");
    const protectedRef = useRef(protectedRoute);
    const lastActivity = useRef(Date.now());
    const idleMs = useRef(IDLE_MS);
    const lastHeartbeat = useRef(0);
    const checking = useRef(null);
    const generation = useRef(0);
    const pendingLock = useRef(false);
    const workspace = useRef(null);

    protectedRef.current = protectedRoute;

    const transition = useCallback((next) => {
        stateRef.current = next;
        setState(next);

        if (next !== "active") {
            closeProtectedSurfaces();
        }
    }, []);

    const expire = useCallback(() => {
        generation.current += 1;
        pendingLock.current = false;
        setAuthorizedSid(null);
        transition("checking");

        clearSession();

        navigate(
            window.location.pathname.startsWith("/portal/academy/director")
                ? "/academy/director/login"
                : window.location.pathname.startsWith("/portal/academy/teacher") ? "/teacher/login"
                : window.location.pathname.startsWith("/portal/academy/referral") ? "/referral/login" : "/academy/login", {
            replace: true
        });
    }, [navigate, transition]);

    const verify = useCallback(async () => {
        if (!protectedRef.current) return;

        if (checking.current) {
            return checking.current;
        }

        const sid = sessionIdentity();

        if (!sid) {
            expire();
            return;
        }

        const version = generation.current;

        const valid = () =>
            generation.current === version &&
            protectedRef.current &&
            sessionIdentity() === sid;

        const operation = async () => {
            try {
                if (pendingLock.current) {
                    await sessionRequest("lock", {});
                    if (!valid()) return;
                    pendingLock.current = false;
                }

                const result = await sessionRequest("status");

                if (!valid()) return;

                if (result.session_id !== sid) {
                    expire();
                    return;
                }

                setAuthorizedSid(sid);

                if (result.state === "LOCKED") {
                    transition("locked");
                    return;
                }

                if (result.state !== "ACTIVE") {
                    expire();
                    return;
                }

                if ([60,300,600,900,1800].includes(result.idle_seconds)) idleMs.current = result.idle_seconds * 1000;
                const serverActivity =
                    Date.parse(result.last_activity_at);

                const serverTime =
                    Date.parse(result.server_time);

                if (
                    Number.isFinite(serverActivity) &&
                    Number.isFinite(serverTime)
                ) {
                    const idleAge = Math.max(
                        0,
                        serverTime - serverActivity
                    );

                    lastActivity.current = Math.max(
                        lastActivity.current,
                        Date.now() - idleAge
                    );
                }

                transition("active");

            } catch (error) {
                if (!valid()) return;

                if (error.status === 401) {
                    expire();
                } else if (error.status === 423) {
                    transition("locked");
                } else {
                    transition("connection");
                }
            }
        };

        checking.current = operation().finally(() => {
            checking.current = null;
        });

        return checking.current;

    }, [expire, transition]);

    const lock = useCallback(async () => {
        if (!protectedRef.current || !sessionIdentity()) {
            return;
        }

        generation.current += 1;
        pendingLock.current = true;

        transition("checking");

        try {
            await sessionRequest("lock", {});

            pendingLock.current = false;

            transition("locked");

            localStorage.setItem(
                "fta_session_signal",
                JSON.stringify({
                    sid: sessionIdentity(),
                    type: "locked",
                    at: Date.now()
                })
            );

        } catch (error) {
            if (error.status === 401) {
                expire();
            } else {
                transition("connection");
            }
        }
    }, [expire, transition]);

    const unlock = useCallback(async (pin) => {
        const sid = sessionIdentity();

        try {
            const result = await sessionRequest(
                "unlock",
                { pin }
            );

            if (
                !result.ok ||
                result.state !== "ACTIVE" ||
                sessionIdentity() !== sid
            ) {
                throw new Error("Unlock not confirmed.");
            }

            pendingLock.current = false;
            lastActivity.current = Date.now();
            lastHeartbeat.current = Date.now();

            await verify();

            localStorage.setItem(
                "fta_session_signal",
                JSON.stringify({
                    sid,
                    type: "unlocked",
                    at: Date.now()
                })
            );

        } catch (error) {
            if (error.status === 401) {
                expire();
            }

            throw error;
        }
    }, [expire, verify]);

    const logout = useCallback(async () => {
        generation.current += 1;

        transition("checking");

        try {
            await logoutSession();

            setAuthorizedSid(null);

            navigate(
            window.location.pathname.startsWith("/portal/academy/director")
                ? "/academy/director/login"
                : window.location.pathname.startsWith("/portal/academy/teacher") ? "/teacher/login"
                : window.location.pathname.startsWith("/portal/academy/referral") ? "/referral/login" : "/academy/login", {
                replace: true
            });

        } catch (error) {
            if (error.status === 401) {
                expire();
                return;
            }

            transition("connection");
            throw error;
        }
    }, [expire, navigate, transition]);

    useEffect(() => {
        if (!protectedRoute) {
            generation.current += 1;
            setAuthorizedSid(null);
            transition("checking");
            return;
        }

        transition("checking");
        lastActivity.current = Date.now();

        verify();

    }, [protectedRoute, verify, transition]);

    useEffect(() => {
        if (!protectedRoute) return;

        function activity(event) {
            if (
                stateRef.current !== "active" ||
                !event.isTrusted
            ) {
                return;
            }

            const now = Date.now();

            if (now - lastActivity.current >= idleMs.current) {
                lock();
                return;
            }

            lastActivity.current = now;

            if (now - lastHeartbeat.current < 30000) {
                return;
            }

            lastHeartbeat.current = now;

            sessionRequest("activity", {}).catch(error => {
                if (error.status === 423) {
                    transition("locked");
                } else if (error.status === 401) {
                    verify();
                } else {
                    transition("connection");
                }
            });
        }

        const events = [
            "pointerdown",
            "pointermove",
            "keydown",
            "touchstart",
            "wheel"
        ];

        events.forEach(event => {
            window.addEventListener(
                event,
                activity,
                { passive: true }
            );
        });

        const timer = setInterval(() => {
            if (stateRef.current !== "active") return;

            if (
                Date.now() - lastActivity.current >= idleMs.current
            ) {
                lock();
                return;
            }

            renewSession().catch(() => {
                transition("checking");
                verify();
            });
        }, 5000);

        const statusTimer = setInterval(
            verify,
            30000
        );

        function resume() {
            if (document.visibilityState !== "visible") {
                return;
            }

            if (
                stateRef.current === "active" &&
                Date.now() - lastActivity.current >= idleMs.current
            ) {
                lock();
            } else {
                verify();
            }
        }

        function sessionEvent(event) {
            const type = event.detail?.type;
            if (type === "account-preferences") { verify(); return; }

            if (type === "expired") {
                setAuthorizedSid(null);
                transition("checking");

                navigate(
            window.location.pathname.startsWith("/portal/academy/director")
                ? "/academy/director/login"
                : window.location.pathname.startsWith("/portal/academy/teacher") ? "/teacher/login"
                : window.location.pathname.startsWith("/portal/academy/referral") ? "/referral/login" : "/academy/login", {
                    replace: true
                });

            } else if (
                type === "locked" ||
                (
                    type === "renewed" &&
                    event.detail?.state === "LOCKED"
                )
            ) {
                transition("locked");

            } else if (
                type === "verify" ||
                type === "connection"
            ) {
                transition("checking");
                verify();
            }
        }

        function storageEvent(event) {
            if (
                event.key === "access_token" &&
                !event.newValue
            ) {
                expire();
                return;
            }

            if (
                event.key === "access_token" ||
                event.key === "fta_session_signal"
            ) {
                if (event.key === "fta_session_signal") {
                    try {
                        const signal = JSON.parse(
                            event.newValue || "{}"
                        );

                        if (
                            signal.sid === sessionIdentity() &&
                            signal.type === "locked"
                        ) {
                            transition("locked");
                        }
                    } catch {}
                }

                verify();
            }
        }

        window.addEventListener("fta:session", sessionEvent);
        window.addEventListener("storage", storageEvent);
        window.addEventListener("online", verify);
        window.addEventListener("focus", resume);

        document.addEventListener(
            "visibilitychange",
            resume
        );

        return () => {
            clearInterval(timer);
            clearInterval(statusTimer);

            events.forEach(event => {
                window.removeEventListener(event, activity);
            });

            window.removeEventListener("fta:session", sessionEvent);
            window.removeEventListener("storage", storageEvent);
            window.removeEventListener("online", verify);
            window.removeEventListener("focus", resume);

            document.removeEventListener(
                "visibilitychange",
                resume
            );
        };

    }, [
        protectedRoute,
        expire,
        lock,
        navigate,
        transition,
        verify
    ]);

    const authorized =
        authorizedSid &&
        authorizedSid === sessionIdentity();

    const blocked =
        protectedRoute &&
        (!authorized || state !== "active");

    useEffect(() => {
        if (workspace.current) {
            workspace.current.inert = Boolean(blocked);
        }

        if (blocked) {
            closeProtectedSurfaces();
        }
    }, [blocked]);

    return (
        <AcademySessionContext.Provider
            value={{
                state,
                lock,
                unlock,
                logout,
                verify
            }}
        >
            <div
                ref={workspace}
                hidden={blocked}
                style={blocked ? { display: "none" } : undefined}
                aria-hidden={blocked ? true : undefined}
            >
                {protectedRoute && authorized && !blocked && location.pathname.startsWith("/portal/academy") && !location.pathname.startsWith("/portal/academy/director") && <AnnouncementInbox/>}
                {(!protectedRoute || authorized)
                    ? children
                    : null}
            </div>

            {blocked && (
                <AcademyScreenLock
                    state={state}
                    onUnlock={unlock}
                    onRetry={verify}
                    onLogout={logout}
                />
            )}
        </AcademySessionContext.Provider>
    );
}
