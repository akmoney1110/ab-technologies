import { API_BASE_URL } from "../../../../config/site.js";

export async function portalRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please sign in again.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/learning/professional/${path}`,
    {
      ...options,
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || `Request failed (${response.status}).`
    );
  }

  return data;
}
