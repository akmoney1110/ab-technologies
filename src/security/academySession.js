import { API_BASE_URL } from "../config/site.js";
const API = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "");

const BASE = `${API}/api/auth/academy/session/`;

export const IDLE_MS = 15 * 60 * 1000;
export const RENEW_BEFORE_MS = 5 * 60 * 1000;

const originalFetch = window.fetch.bind(window);

let refreshPromise = null;

export function tokenPayload(token) {
    try {
        const part = token.split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        return JSON.parse(atob(part));
    } catch {
        return null;
    }
}

export function accessToken() {
    return localStorage.getItem("access_token");
}

export function sessionIdentity() {
    return tokenPayload(accessToken())?.academy_sid || null;
}

export function notifySession(type, detail = {}) {
    window.dispatchEvent(
        new CustomEvent("fta:session", {
            detail: { type, ...detail }
        })
    );
}

export function clearSession() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("ab_user");
    notifySession("expired");
}

export class SessionError extends Error {
    constructor(code, status = 0, data = {}) {
        super(code);
        this.code = code;
        this.status = status;
        this.data = data;
    }
}

async function request(endpoint, body, token) {
    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        20000
    );

    try {
        const response = await originalFetch(
            BASE + endpoint + "/",
            {
                method: body === undefined ? "GET" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token
                        ? { Authorization: `Bearer ${token}` }
                        : {})
                },
                ...(body === undefined
                    ? {}
                    : { body: JSON.stringify(body) }),
                signal: controller.signal,
                cache: "no-store"
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new SessionError(
                data.code || "REQUEST_FAILED",
                response.status,
                data
            );
        }

        return data;
    } finally {
        clearTimeout(timeout);
    }
}

export async function renewSession(force = false) {
    if (refreshPromise) return refreshPromise;

    const renew = async () => {
        const current = accessToken();
        const payload = tokenPayload(current);

        if (!payload?.academy_sid) {
            throw new SessionError("SESSION_REQUIRED", 401);
        }

        if (
            !force &&
            payload.exp * 1000 - Date.now() > RENEW_BEFORE_MS
        ) {
            return current;
        }

        const refresh = localStorage.getItem("refresh_token");

        if (!refresh) {
            throw new SessionError("SESSION_REQUIRED", 401);
        }

        const sid = payload.academy_sid;

        const data = await request(
            "refresh",
            { refresh }
        );

        if (
            sessionIdentity() !== sid ||
            localStorage.getItem("refresh_token") !== refresh
        ) {
            throw new SessionError("SESSION_CHANGED", 409);
        }

        if (
            !data.access ||
            !data.refresh ||
            tokenPayload(data.access)?.academy_sid !== sid
        ) {
            throw new SessionError("INVALID_SESSION_RESPONSE");
        }

        localStorage.setItem("refresh_token", data.refresh);
        localStorage.setItem("access_token", data.access);

        notifySession("renewed", {
            state: data.state,
            revision: data.revision
        });

        return data.access;
    };

    refreshPromise = (
        navigator.locks
            ? navigator.locks.request(
                "fta-academy-token-refresh",
                renew
            )
            : renew()
    ).finally(() => {
        refreshPromise = null;
    });

    return refreshPromise;
}

export async function sessionRequest(endpoint, body) {
    const token = await renewSession();

    return request(endpoint, body, token);
}

export async function logoutSession() {
    await sessionRequest("logout", {});
    clearSession();
}

export function installAcademyFetch() {
    if (window.__ftaSecureFetchInstalled) return;

    window.__ftaSecureFetchInstalled = true;

    window.fetch = async function(input, init) {
        const req = new Request(input, init);
        const url = new URL(req.url);

        const apiOrigin = new URL(
            API,
            window.location.origin
        ).origin;

        const authorization =
            req.headers.get("Authorization") || "";

        const suppliedToken = authorization.startsWith("Bearer ")
            ? authorization.slice(7)
            : null;

        const payload = tokenPayload(suppliedToken);

        const managed =
            url.origin === apiOrigin &&
            url.pathname.startsWith("/api/") &&
            !url.pathname.startsWith(
                "/api/auth/academy/session/"
            ) &&
            payload?.academy_sid &&
            payload.academy_sid === sessionIdentity();

        if (!managed) {
            return originalFetch(req);
        }

        let token;

        try {
            token = await renewSession();
        } catch (error) {
            notifySession(
                error.status === 401
                    ? "verify"
                    : "connection"
            );
            throw error;
        }

        const headers = new Headers(req.headers);

        headers.set(
            "Authorization",
            `Bearer ${token}`
        );

        const response = await originalFetch(
            new Request(req, { headers })
        );

        if (response.status === 423) {
            notifySession("locked");
        }

        if (response.status === 401) {
            notifySession("verify");
        }

        return response;
    };
}
