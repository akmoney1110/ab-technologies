import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { API_BASE_URL } from "../config/site.js";

import {
    sessionIdentity,
    sessionRequest,
    renewSession,
    clearSession,
} from "./academySession";

const API = (
    API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function readUser() {
    try {
        return JSON.parse(
            localStorage.getItem("ab_user") || "{}"
        );
    } catch {
        return {};
    }
}

export default function AcademyGuestGuard({ children }) {
    const location = useLocation();

    const [result, setResult] = useState({
        state: "checking",
        destination: null,
    });

    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        const sid = sessionIdentity();

        const valid = () =>
            active && sessionIdentity() === sid;

        const finish = (state, destination = null) => {
            if (active) {
                setResult({ state, destination });
            }
        };

        async function verify() {
            finish("checking");

            if (!sid) {
                finish("guest");
                return;
            }

            const user = readUser();
            const role = String(user.role || "").toUpperCase();

            try {
                const session = await sessionRequest("status");

                if (!valid()) return;

                if (session.session_id !== sid) {
                    finish("connection");
                    return;
                }

                if (session.state === "LOCKED") {
                    if (role === "REFERRAL_PARTNER") {
                        finish(
                            "redirect",
                            "/portal/academy/referral"
                        );
                    } else if (role === "STUDENT") {
                        finish("redirect", "/portal/academy");
                    } else {
                        finish("connection");
                    }
                    return;
                }

                if (session.state !== "ACTIVE") {
                    clearSession();
                    finish("guest");
                    return;
                }

                // FTA_PARTNER_GUEST_GUARD_V1
                if (role === "REFERRAL_PARTNER") {
                    finish(
                        "redirect",
                        "/portal/academy/referral"
                    );
                    return;
                }

                if (role === "TEACHER") {
                    finish(
                        "redirect",
                        "/portal/academy/teacher"
                    );
                    return;
                }

                if (role === "SUPER_ADMIN") {
                    finish("redirect", "/portal/academy/director");
                    return;
                }

                if (role === "ADMIN") {
                    finish("redirect", "/portal/dashboard");
                    return;
                }

                if (role !== "STUDENT") {
                    finish("connection");
                    return;
                }

                const token = await renewSession();

                if (!valid()) return;

                const timeout = setTimeout(
                    () => controller.abort(),
                    20000
                );

                let response;

                try {
                    const professional = await fetch(
                        `${API}/api/learning/professional/preview/`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                            signal: controller.signal,
                            cache: "no-store",
                        }
                    );

                    if (!valid()) return;

                    if (professional.ok) {
                        const preview = await professional.json();

                        if (!valid()) return;

                        if (preview.preview === true) {
                            finish(
                                "redirect",
                                "/portal/academy/professional"
                            );
                        } else {
                            finish("connection");
                        }
                        return;
                    }

                    if (professional.status === 423) {
                        finish("redirect", "/portal/academy");
                        return;
                    }

                    if (professional.status !== 404) {
                        finish("connection");
                        return;
                    }

                    response = await fetch(
                        `${API}/api/learning/student/my-enrollment/`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                            signal: controller.signal,
                            cache: "no-store",
                        }
                    );
                } finally {
                    clearTimeout(timeout);
                }

                if (!valid()) return;

                if (response.status === 423) {
                    finish("redirect", "/portal/academy");
                    return;
                }

                if (response.status === 404) {
                    finish("redirect", "/academy/enroll");
                    return;
                }

                if (!response.ok) {
                    finish("connection");
                    return;
                }

                const data = await response.json();

                if (!valid()) return;

                finish(
                    "redirect",
                    data.enrolled === true && data.enrollment
                        ? "/portal/academy"
                        : "/academy/enroll"
                );

            } catch (error) {
                if (!valid()) return;

                if (error.status === 401) {
                    clearSession();
                    finish("guest");
                } else if (
                    error.status === 423 &&
                    role === "STUDENT"
                ) {
                    finish("redirect", "/portal/academy");
                } else {
                    finish("connection");
                }
            }
        }

        verify();

        return () => {
            active = false;
            controller.abort();
        };

    }, [location.key, revision]);

    useEffect(() => {
        function recheck() {
            setRevision(value => value + 1);
        }

        function onStorage(event) {
            if (
                event.key === "access_token" ||
                event.key === "fta_session_signal" ||
                event.key === null
            ) {
                recheck();
            }
        }

        function onSession(event) {
            if (
                event.detail?.type === "expired" ||
                event.detail?.type === "locked"
            ) {
                recheck();
            }
        }

        window.addEventListener("storage", onStorage);
        window.addEventListener("online", recheck);
        window.addEventListener("pageshow", recheck);
        window.addEventListener("fta:session", onSession);

        return () => {
            window.removeEventListener("storage", onStorage);
            window.removeEventListener("online", recheck);
            window.removeEventListener("pageshow", recheck);
            window.removeEventListener("fta:session", onSession);
        };
    }, []);

    if (result.state === "redirect") {
        return (
            <Navigate
                to={result.destination}
                replace
            />
        );
    }

    if (result.state === "guest" && !sessionIdentity()) {
        return children;
    }

    const connection = result.state === "connection";

    return (
        <main className="min-h-screen flex items-center justify-center bg-[#F3F5F8] px-6">
            <div className="w-full max-w-md rounded-2xl border border-[#E8DDC7] bg-white p-10 text-center shadow-sm">

                <img
                    src={`${import.meta.env.BASE_URL}branding/83AFE3E8-538C-4555-83CD-5DF49CDB5705.PNG`}
                    alt="First Tech Academy"
                    className="mx-auto mb-6 h-20 w-20 object-contain"
                />

                <p className="mb-5 text-xs font-bold tracking-widest text-[#A88749]">
                    FIRST TECH ACADEMY
                </p>

                {!connection && (
                    <div className="mx-auto mb-6 h-9 w-9 animate-spin rounded-full border-2 border-[#E8DDC7] border-t-[#10254C]" />
                )}

                <h1 className="text-xl font-bold text-[#10254C]">
                    {connection
                        ? "Unable to verify your session"
                        : "Verifying your session"}
                </h1>

                <p
                    role="status"
                    className="mt-3 text-sm leading-relaxed text-slate-500"
                >
                    {connection
                        ? "Your existing session has been preserved. Please check your connection and try again."
                        : "Please wait while we securely verify your academic access."}
                </p>

                {connection && (
                    <button
                        type="button"
                        onClick={() =>
                            setRevision(value => value + 1)
                        }
                        className="mt-6 w-full rounded-lg bg-[#10254C] px-5 py-3 text-sm font-semibold text-white"
                    >
                        Try again
                    </button>
                )}

                <p className="mt-8 text-xs text-[#A88749]">
                    Education. Simplified.
                </p>
            </div>
        </main>
    );
}
