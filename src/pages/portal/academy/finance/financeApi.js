import { API_BASE_URL } from "../../../../config/site.js";

export async function financeRequest(path, options = {}) {
    const token = localStorage.getItem("access_token");

    if (!token) {
        throw new Error("Please sign in to access financial services.");
    }

    const base = (API_BASE_URL || "").replace(/\/$/, "");

    const response = await fetch(
        `${base}/api/academy-finance/${path}`,
        {
            ...options,
            cache: "no-store",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...options.headers,
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new Error(
            typeof data?.detail === "string"
                ? data.detail
                : Array.isArray(data) ? data.map(String).join("; ") : data && typeof data === "object" ? Object.entries(data).map(([k,v])=>`${k}: ${Array.isArray(v)?v.join("; "):String(v)}`).join("; ") : `Financial request failed (${response.status}).`
        );
    }

    return data;
}
