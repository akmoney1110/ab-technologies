import { API_BASE_URL } from "../../../../config/site.js";
const API_URL = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api/learning`;

// ============================================================
// AUTHENTICATION
// ============================================================

export function getLabAccessToken() {
    return (
        localStorage.getItem("access_token") ||
        localStorage.getItem("access") ||
        ""
    );
}

// ============================================================
// API REQUEST
// ============================================================

export async function practicalLabRequest(
    path,
    options = {}
) {
    const token = getLabAccessToken();

    const response = await fetch(
        `${API_BASE}${path}`,
        {
            ...options,

            headers: {
                Accept: "application/json",

                ...(options.body
                    ? {
                        "Content-Type": "application/json",
                    }
                    : {}),

                ...(token
                    ? {
                        Authorization: `Bearer ${token}`,
                    }
                    : {}),

                ...options.headers,
            },
        }
    );

    const raw = await response.text();

    let data = {};

    if (raw) {
        try {
            data = JSON.parse(raw);
        } catch {
            data = {
                detail: raw,
            };
        }
    }

    if (!response.ok) {
        const error = new Error(
            data?.detail ||
            data?.message ||
            `Request failed (${response.status}).`
        );

        error.status = response.status;
        error.data = data;

        throw error;
    }

    return data;
}

// ============================================================
// LABORATORY ENDPOINTS
// ============================================================

export const practicalLabApi = {

    // All laboratories for the student's enrolled Form.

    getLaboratories(signal) {
        return practicalLabRequest(
            "/student/labs/",
            { signal }
        );
    },

    // Dedicated term laboratory.

    getTermLaboratory(termId, signal) {
        return practicalLabRequest(
            `/student/labs/terms/${encodeURIComponent(termId)}/`,
            { signal }
        );
    },

    // Individual practical exercise.

    getExercise(termId, exerciseId, signal) {
        return practicalLabRequest(
            `/student/labs/terms/${encodeURIComponent(termId)}/exercises/${encodeURIComponent(exerciseId)}/`,
            { signal }
        );
    },

    // Create or resume a practical session.

    launchExercise(exerciseId) {
        return practicalLabRequest(
            `/student/labs/${encodeURIComponent(exerciseId)}/launch/`,
            {
                method: "POST",
            }
        );
    },

    // Save practical workspace.

    saveWorkspace(sessionId, workspaceState) {
        return practicalLabRequest(
            `/student/labs/sessions/${encodeURIComponent(sessionId)}/workspace/`,
            {
                method: "PATCH",

                body: JSON.stringify({
                    workspace_state: workspaceState,
                }),
            }
        );
    },

    // Submit completed practical work.

    submitExercise(sessionId, submittedData) {
        return practicalLabRequest(
            `/student/labs/sessions/${encodeURIComponent(sessionId)}/submit/`,
            {
                method: "POST",

                body: JSON.stringify({
                    submitted_data: submittedData,
                }),
            }
        );
    },
};