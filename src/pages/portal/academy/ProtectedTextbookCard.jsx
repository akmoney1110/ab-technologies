import React, { useState } from "react";

import {
    BookOpen,
    Download,
    ShieldCheck,
    Loader2,
    AlertCircle,
    CheckCircle2
} from "lucide-react";

import { API_BASE_URL } from "../../../config/site.js";

import {
    accessToken
} from "../../../security/academySession.js";

import {
    downloadProtectedResource,
    isProtectedResource
} from "../../../security/protectedResourceDownload.js";


export function protectedTextbookURL(resource) {

    return [
        resource?.file,
        resource?.file_url,
        resource?.external_url
    ].find(isProtectedResource) || "";
}


export default function ProtectedTextbookCard({
    resource,
    enrollmentId,
    formCycleId
}) {

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [completed, setCompleted] = useState(false);

    const url = protectedTextbookURL(resource);

    async function download() {

        if (busy || resource.is_downloadable === false) {
            return;
        }

        setBusy(true);
        setError("");
        setCompleted(false);

        try {

            const token = accessToken();

            if (!token) {
                throw new Error("Please sign in again.");
            }

            const query = new URLSearchParams(
                window.location.search
            );

            await downloadProtectedResource({

                url,

                apiOrigin: API_BASE_URL ||
                    "http://127.0.0.1:8000",

                filename: resource.title ||
                    "First Tech Academy textbook",

                enrollmentId:
                    enrollmentId ||
                    query.get("enrollment_id"),

                formCycleId:
                    formCycleId ||
                    query.get("form_cycle_id"),

                authenticatedFetch: (target, options) => {

                    const headers = new Headers(
                        options.headers || {}
                    );

                    headers.set(
                        "Authorization",
                        `Bearer ${token}`
                    );

                    return window.fetch(target, {
                        ...options,
                        headers
                    });
                }
            });

            setCompleted(true);

        } catch (error) {

            setError(
                error.message ||
                "Unable to download the textbook."
            );

        } finally {

            setBusy(false);
        }
    }

    return (

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0b1728]">

            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">

                <div className="flex h-28 w-20 shrink-0 flex-col items-center justify-center rounded-lg border-l-4 border-[#D5B36A] bg-[#10254C] p-2 text-center shadow-md">

                    <BookOpen
                        size={30}
                        className="text-[#D5B36A]"
                    />

                    <span className="mt-3 text-[8px] font-bold tracking-wider text-white">
                        FIRST TECH ACADEMY
                    </span>

                </div>

                <div className="min-w-0 flex-1">

                    <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#98753B]">

                        <ShieldCheck size={15}/>

                        Official educational textbook

                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">

                        {resource.title}

                    </h3>

                    {resource.description && (

                        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">

                            {resource.description}

                        </p>

                    )}

                    <p className="mt-3 text-xs text-slate-500">

                        PDF document · Protected learning resource

                    </p>

                </div>

                <button
                    type="button"
                    disabled={
                        busy ||
                        resource.is_downloadable === false
                    }
                    onClick={download}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-bold text-white hover:bg-[#091831] disabled:cursor-not-allowed disabled:opacity-50"
                >

                    {busy
                        ? <Loader2 size={18} className="animate-spin"/>
                        : <Download size={18}/>
                    }

                    {busy
                        ? "Downloading..."
                        : "Download PDF"
                    }

                </button>

            </div>

            {error && (

                <div
                    role="alert"
                    className="flex items-center gap-2 border-t border-red-100 bg-red-50 p-4 text-sm text-red-700"
                >

                    <AlertCircle size={18}/>

                    {error}

                </div>

            )}

            {completed && (

                <div
                    role="status"
                    className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700"
                >

                    <CheckCircle2 size={18}/>

                    Your textbook download has started.

                </div>

            )}

        </article>
    );
}
