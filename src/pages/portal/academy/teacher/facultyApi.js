import { API_BASE_URL } from "../../../../config/site.js";

const base = (
    API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function facultyRequest(
    path = "overview/",
    options = {}
) {
    const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("access");

    if (!token) {
        throw new Error("Please sign in to your teacher account.");
    }

    const response = await fetch(
        `${base}/api/learning/faculty/${path}`,
        {
            ...options,
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token}`,
                ...(options.body &&
                    !(options.body instanceof FormData)
                    ? {"Content-Type": "application/json"}
                    : {}),
                ...options.headers,
            },
        }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            `Faculty request failed (${response.status}).`
        );
    }

    return data;
}
