export const CORPORATE_HOST = "abtechbridge.com";

export const ACADEMY_HOST =
    "firsttechacademy.abtechbridge.com";

export const CORPORATE_URL =
    `https://${CORPORATE_HOST}`;

export const ACADEMY_URL =
    `https://${ACADEMY_HOST}`;

export const IS_ACADEMY_SITE =
    typeof window !== "undefined" &&
    window.location.hostname === ACADEMY_HOST;

export const IS_PRODUCTION_SITE =
    typeof window !== "undefined" &&
    [
        CORPORATE_HOST,
        `www.${CORPORATE_HOST}`,
        ACADEMY_HOST,
    ].includes(window.location.hostname);

export const API_BASE_URL = (
    IS_PRODUCTION_SITE
        ? window.location.origin
        : import.meta.env.VITE_API_URL ||
          "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export function academyUrl(path = "/") {
    return new URL(path, ACADEMY_URL).href;
}

export function corporateUrl(path = "/") {
    return new URL(path, CORPORATE_URL).href;
}

/* ============================================================
   ACADEMY DOMAIN ROUTING
   ============================================================ */

export const ACADEMY_PUBLIC_URL =
    "https://firsttechacademy.com";

export function isAcademyPath(pathname) {
    const path = pathname.replace(/\/+$/, "") || "/";

    return (
        path === "/teacher" ||
        path.startsWith("/teacher/") ||
        path === "/referral" ||
        path.startsWith("/referral/") ||
        path === "/academy" ||
        path.startsWith("/academy/") ||
        path === "/portal/academy" ||
        path.startsWith("/portal/academy/") ||
        path === "/enroll" ||
        path === "/verify-document"
    );
}

export function enforceSiteDomain() {
    if (typeof window === "undefined") return false;
    if (!IS_PRODUCTION_SITE) return false;

    const { pathname, search, hash } = window.location;

    const fullPath = pathname + search + hash;

    const academyPath = isAcademyPath(pathname);

    // Redirect old academy links to the academy subdomain.
    if (!IS_ACADEMY_SITE && academyPath) {
        window.location.replace(ACADEMY_URL + fullPath);
        return true;
    }

    // Academy subdomain root opens the academy login.
    if (IS_ACADEMY_SITE && pathname === "/") {
        window.location.replace(
            ACADEMY_URL + "/academy/login" + search + hash
        );
        return true;
    }

    // Corporate pages remain on the corporate domain.
    if (IS_ACADEMY_SITE && !academyPath) {
        window.location.replace(CORPORATE_URL + fullPath);
        return true;
    }

    return false;
}
