import { API_BASE_URL } from "../../../../config/site.js";

export async function getIdentity(signal) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please sign in again.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/learning/professional/identity/`,
    {
      signal,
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
      data?.detail || "Unable to retrieve student identity."
    );
  }

  return data;
}
