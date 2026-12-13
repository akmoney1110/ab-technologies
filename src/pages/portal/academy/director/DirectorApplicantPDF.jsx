import { useState, useEffect } from "react";
import {
  FileText, Download, Maximize2, Eye, X
} from "lucide-react";

import { API_BASE_URL } from "../../../../config/site.js";

export default function DirectorApplicantPDF({
  applicationId,
  available
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    setRequested(false);
    setExpanded(false);
    setUrl("");
    setError("");
  }, [applicationId]);

  useEffect(() => {
    if (!requested || !available) return;

    const controller = new AbortController();
    let objectUrl;

    async function loadPDF() {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          throw new Error("Director authentication required.");
        }

        const base = API_BASE_URL.replace(/\/+$/, "");

        const response = await fetch(
          `${base}/api/academy-finance/director/recruitment/${applicationId}/cv/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/pdf, application/octet-stream"
            },
            cache: "no-store",
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error(
            `Unable to retrieve submitted PDF (${response.status}).`
          );
        }

        const file = await response.blob();
        const signature = await file.slice(0, 5).text();

        if (signature !== "%PDF-") {
          throw new Error("Submitted document is not a valid PDF.");
        }

        if (controller.signal.aborted) return;

        objectUrl = URL.createObjectURL(
          new Blob([file], { type: "application/pdf" })
        );

        setUrl(objectUrl);

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
          setRequested(false);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPDF();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [applicationId, available, requested]);

  useEffect(() => {
    if (!expanded) return;

    function close(event) {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    }

    window.addEventListener("keydown", close);

    return () => {
      window.removeEventListener("keydown", close);
    };
  }, [expanded]);

  return (
    <section className="dac-panel">
      <div className="dac-heading">
        <div>
          <h2>
            <FileText size={22} />
            Submitted curriculum vitae
          </h2>

          <p>
            Original document submitted by the applicant.
          </p>
        </div>

        <span className="dac-status">
          PDF DOCUMENT
        </span>
      </div>

      {!available ? (
        <p>No CV was submitted.</p>
      ) : (
        <>
          <div className="dac-actions">

            {!url && (
              <button
                className="dac-primary"
                disabled={loading}
                onClick={() => setRequested(true)}
              >
                <Eye size={18} />
                {loading ? "Loading PDF…" : "View submitted PDF"}
              </button>
            )}

            {url && (
              <>
                <a
                  className="dac-pdf-download"
                  href={url}
                  download={`teacher-${applicationId}-cv.pdf`}
                >
                  <Download size={18} />
                  Download original PDF
                </a>

                <button onClick={() => setExpanded(true)}>
                  <Maximize2 size={18} />
                  Full screen
                </button>

                <button onClick={() => {
                  setRequested(false);
                  setUrl("");
                }}>
                  <X size={18} />
                  Close preview
                </button>
              </>
            )}
          </div>

          {error && (
            <div className="dac-error" role="alert">
              {error}
            </div>
          )}

          {url && (
            <div className={
              expanded
                ? "dac-pdf-fullscreen"
                : "dac-pdf-preview"
            }>
              {expanded && (
                <div className="dac-pdf-toolbar">
                  <strong>Applicant CV — PDF viewer</strong>

                  <button onClick={() => setExpanded(false)}>
                    <X size={20} />
                    Close full screen
                  </button>
                </div>
              )}

              <iframe
                src={url}
                title="Original submitted curriculum vitae"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
