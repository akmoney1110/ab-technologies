import { API_BASE_URL } from "../../../config/site.js";

const API_URL = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API_BASE =
    `${API_URL}/api/learning`;

// ============================================================
// ACCESS TOKEN
// ============================================================

export function getToken() {
    return (
        localStorage.getItem("access_token") ||
        localStorage.getItem("access") ||
        ""
    );
}

// ============================================================
// ERROR MESSAGE
// ============================================================

function getErrorMessage(data, status) {

    if (typeof data?.detail === "string") {
        return data.detail;
    }

    if (typeof data?.message === "string") {
        return data.message;
    }

    if (typeof data?.error === "string") {
        return data.error;
    }

    if (Array.isArray(data?.detail)) {
        return data.detail.join(" ");
    }

    if (status === 401) {
        return (
            "Your session has expired. " +
            "Please sign in again."
        );
    }

    if (status === 403) {
        return (
            "You do not have permission " +
            "to access this academic resource."
        );
    }

    if (status === 404) {
        return (
            "The requested academic API endpoint " +
            "was not found."
        );
    }

    if (status >= 500) {
        return (
            "The academic server encountered " +
            "an error. Check your Django terminal."
        );
    }

    return `Request failed (${status}).`;
}

// ============================================================
// AUTHENTICATED API REQUEST
// ============================================================

export async function academyRequest(
    path,
    options = {}
) {

    const token = getToken();

    if (!token) {

        throw new Error(
            "Please sign in to access " +
            "your academic records."
        );
    }

    const headers = new Headers(
        options.headers || {}
    );

    headers.set(
        "Authorization",
        `Bearer ${token}`
    );

    headers.set(
        "Accept",
        "application/json"
    );

    if (
        options.body !== undefined &&
        options.body !== null &&
        !(options.body instanceof FormData) &&
        !headers.has("Content-Type")
    ) {

        headers.set(
            "Content-Type",
            "application/json"
        );
    }

    const normalizedPath =
        path.startsWith("/")
            ? path
            : `/${path}`;

    const url =
        `${API_BASE}${normalizedPath}`;

    let response;

    try {

        response = await fetch(
            url,
            {
                ...options,
                headers,
            }
        );

    } catch (networkError) {

        if (
            networkError.name === "AbortError"
        ) {
            throw networkError;
        }

        throw new Error(
            "Unable to connect to the academic server. " +
            "Ensure Django is running and the API URL " +
            "is configured correctly."
        );
    }

    const raw = await response.text();

    let data = {};

    if (raw) {

        try {

            data = JSON.parse(raw);

        } catch {

            if (response.ok) {

                throw new Error(
                    "The server returned an unexpected " +
                    "response instead of JSON. " +
                    "Check the Django API URL."
                );
            }
        }
    }

    if (!response.ok) {

        const error = new Error(
            getErrorMessage(
                data,
                response.status
            )
        );

        error.status = response.status;

        error.data = data;

        error.url = url;

        console.error(
            "Academic API request failed:",
            {
                url,
                status: response.status,
                data,
            }
        );

        throw error;
    }

    return data;
}

// ============================================================
// FRONTEND ROUTES
// ============================================================

export const assessmentPath = (
    assessmentId
) => (
    `/portal/academy/assessments/${encodeURIComponent(assessmentId)
    }`
);

export const examinationCenterPath =
    "/portal/academy/examinations";

// ============================================================
// BACKEND ROUTES
// ============================================================

export const performancePath = (
    enrollmentId
) => (
    `/student/enrollments/${encodeURIComponent(enrollmentId)
    }/academic-performance/`
);

export const startPath = (
    assessmentId
) => (
    `/student/assessments/${encodeURIComponent(assessmentId)
    }/start/`
);

export const submitPath = (
    attemptId
) => (
    `/student/assessments/attempts/${encodeURIComponent(attemptId)
    }/submit/`
);

export const eligibilityPath = (
    enrollmentId
) => (
    `/student/enrollments/${encodeURIComponent(enrollmentId)
    }/eligibility/`
);
