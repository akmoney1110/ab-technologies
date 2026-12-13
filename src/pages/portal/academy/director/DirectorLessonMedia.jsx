import { useEffect, useState, useRef } from "react";

import {
  Video,
  FileText,
  UploadCloud,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Eye,
  X,
} from "lucide-react";

import { API_BASE_URL } from "../../../../config/site.js";
import { financeRequest } from "../finance/financeApi";

import "./director-media.css";

function mediaUrl(value) {
  if (!value) return "";

  try {
    const url = new URL(value, API_BASE_URL);

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function youtubeEmbed(value) {
  try {
    const url = new URL(value);

    let id = "";

    if (url.hostname === "youtu.be") {
      id = url.pathname.split("/")[1];
    } else if (
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "www.youtube-nocookie.com",
      ].includes(url.hostname)
    ) {
      id =
        url.searchParams.get("v") ||
        url.pathname.match(
          /^\/(?:embed|shorts)\/([^/]+)/
        )?.[1];
    }

    return /^[A-Za-z0-9_-]{11}$/.test(id || "")
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : "";
  } catch {
    return "";
  }
}

export default function DirectorLessonMedia({
  lessonId,
  onUpdated,
  readOnly = false,
}) {
  const [media, setMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [revision, refresh] = useState(0);

  const [action, setAction] = useState("");
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");

  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");

  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [preview, setPreview] = useState("");

  const xhrRef = useRef(null);

  const endpoint =
    `director/curriculum/lessons/${lessonId}/media/`;

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    financeRequest(endpoint, {
      signal: controller.signal,
    })
      .then(data => {
        if (!controller.signal.aborted) {
          setMedia(data);
          setVideoUrl(data.video_url || "");
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [endpoint, revision]);

  useEffect(() => {
    return () => {
      xhrRef.current?.abort();
    };
  }, []);

  function chooseAction(value) {
    if (uploading || readOnly) return;

    setAction(value);
    setFile(null);
    setReason("");
    setPin("");
    setError("");
    setSuccess("");
    setProgress(0);
  }

  function selectFile(event) {
    const selected = event.target.files?.[0];

    setError("");
    setFile(null);

    if (!selected) return;

    const pdf = action === "UPLOAD_PDF";

    const limit =
      (pdf
        ? media.pdf_limit_mb
        : media.video_limit_mb) * 1024 * 1024;

    const validExtension = pdf
      ? /\.pdf$/i.test(selected.name)
      : /\.(mp4|webm)$/i.test(selected.name);

    if (!validExtension) {
      setError("Unsupported file format.");
      return;
    }

    if (selected.size > limit) {
      setError("The selected file exceeds the upload limit.");
      return;
    }

    setFile(selected);
  }

  function submit(event) {
    event.preventDefault();

    if (
      uploading ||
      readOnly ||
      !action ||
      reason.trim().length < 10 ||
      !/^\d{6}$/.test(pin)
    ) return;

    if (
      action === "UPLOAD_VIDEO" &&
      !media.direct_video_upload_enabled
    ) return;

    if (action.startsWith("UPLOAD_") && !file) {
      setError("Please select a file.");
      return;
    }

    if (
      action === "SET_VIDEO_URL" &&
      !/^https:\/\//i.test(videoUrl.trim())
    ) {
      setError("Enter a valid HTTPS video URL.");
      return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
      setError("Your session has expired. Please log in.");
      return;
    }

    const body = new FormData();

    body.append("action", action);
    body.append("reason", reason.trim());
    body.append("pin", pin);

    if (action.startsWith("UPLOAD_")) {
      body.append("file", file);
    }

    if (action === "SET_VIDEO_URL") {
      body.append("video_url", videoUrl.trim());
    }

    const xhr = new XMLHttpRequest();

    xhrRef.current = xhr;

    xhr.open(
      "POST",
      `${API_BASE_URL.replace(/\/$/, "")}/api/academy-finance/${endpoint}`
    );

    xhr.setRequestHeader(
      "Authorization",
      `Bearer ${token}`
    );

    xhr.setRequestHeader("Accept", "application/json");

    setUploading(true);
    setProgress(0);
    setError("");
    setSuccess("");

    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        setProgress(
          Math.round(event.loaded / event.total * 100)
        );
      }
    };

    xhr.onload = () => {
      let result;

      try {
        result = JSON.parse(xhr.responseText);
      } catch {
        result = null;
      }

      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        result?.media
      ) {
        setMedia(result.media);
        setVideoUrl(result.media.video_url || "");

        setSuccess(
          result.message || "Media saved successfully."
        );

        setAction("");
        setFile(null);
        setReason("");
        setPreview("");

        onUpdated?.(result.media);
      } else {
        const detail = result?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : result
              ? JSON.stringify(result)
              : `Upload failed: HTTP ${xhr.status}`
        );
      }

      setUploading(false);
      setPin("");
      xhrRef.current = null;
    };

    xhr.onerror = () => {
      setError("Network error. Please check your connection.");
      setUploading(false);
      setPin("");
      xhrRef.current = null;
    };

    xhr.onabort = () => {
      setUploading(false);
      setPin("");
      xhrRef.current = null;
    };

    xhr.send(body);
  }

  if (loading) {
    return <p>Loading lesson media...</p>;
  }

  if (!media) {
    return (
      <div className="dcm">
        <p className="dcm-error">
          {error || "Unable to load lesson media."}
        </p>
        <button onClick={() => refresh(v => v + 1)}>
          Retry
        </button>
      </div>
    );
  }

  const video = mediaUrl(media.video_url);
  const resource = mediaUrl(media.resource_url);
  const embed = youtubeEmbed(video);

  return (
    <section className="dcm">

      <header className="dcm-header">
        <div>
          <small>ACADEMIC CONTENT MANAGEMENT</small>
          <h2>Lesson Media Centre</h2>
          <p>{media.title}</p>
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => refresh(v => v + 1)}
        >
          <RefreshCw size={17}/>
        </button>
      </header>

      {readOnly && (
        <div className="dcm-notice">
          Historical curriculum — media is read-only.
        </div>
      )}

      <div className="dcm-grid">

        <article className="dcm-panel">

          <Video size={28}/>

          <h3>Educational video</h3>

          <p>
            {media.has_video
              ? "A video is attached to this lesson."
              : "No video has been attached."}
          </p>

          {video && (
            <div className="dcm-preview">

              {embed ? (
                <iframe
                  src={embed}
                  title="Educational video"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : /\.(mp4|webm)(?:[?#]|$)/i.test(video) ? (
                <video
                  src={video}
                  controls
                  preload="metadata"
                />
              ) : (
                <a
                  href={video}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open existing video
                  <ExternalLink size={15}/>
                </a>
              )}

            </div>
          )}

          <button
            type="button"
            className="dcm-primary"
            disabled={readOnly || uploading}
            onClick={() => chooseAction("SET_VIDEO_URL")}
          >
            <Video size={17}/>
            {media.has_video
              ? "Replace video link"
              : "Attach video link"}
          </button>

          <button
            type="button"
            disabled={
              readOnly ||
              uploading ||
              !media.direct_video_upload_enabled
            }
            onClick={() => chooseAction("UPLOAD_VIDEO")}
          >
            <UploadCloud size={17}/>
            Upload MP4 / WebM
          </button>

          {!media.direct_video_upload_enabled && (
            <small>
              Direct video storage is not yet enabled.
            </small>
          )}

          {media.has_video && (
            <button
              type="button"
              className="dcm-danger"
              disabled={readOnly || uploading}
              onClick={() => chooseAction("REMOVE_VIDEO")}
            >
              <Trash2 size={16}/>
              Remove video
            </button>
          )}

        </article>

        <article className="dcm-panel">

          <FileText size={28}/>

          <h3>Learning resource</h3>

          <div className="dcm-document">
            <FileText size={44}/>

            <strong>
              {media.resource_name || "No PDF attached"}
            </strong>

            <small>PDF learning material</small>
          </div>

          {resource && (
            <>

              <button
                type="button"
                onClick={() => setPreview(resource)}
              >
                <Eye size={17}/>
                Preview PDF
              </button>

              <a
                href={resource}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open resource
                <ExternalLink size={15}/>
              </a>

            </>
          )}

          <button
            type="button"
            className="dcm-primary"
            disabled={readOnly || uploading}
            onClick={() => chooseAction("UPLOAD_PDF")}
          >
            <UploadCloud size={17}/>
            {media.has_resource
              ? "Replace learning PDF"
              : "Upload learning PDF"}
          </button>

          <small>
            Maximum PDF size: {media.pdf_limit_mb} MB
          </small>

          {media.has_resource && (
            <button
              type="button"
              className="dcm-danger"
              disabled={readOnly || uploading}
              onClick={() => chooseAction("REMOVE_RESOURCE")}
            >
              <Trash2 size={16}/>
              Remove resource
            </button>
          )}

        </article>

      </div>

      {action && (

        <form
          className="dcm-authorization"
          onSubmit={submit}
        >

          <div className="dcm-header">
            <h3>{action.replaceAll("_", " ")}</h3>

            <button
              type="button"
              disabled={uploading}
              onClick={() => setAction("")}
            >
              <X size={18}/>
            </button>
          </div>

          {action.startsWith("UPLOAD_") && (
            <label className="dcm-dropzone">

              <UploadCloud size={38}/>

              <strong>
                {file?.name || "Select learning material"}
              </strong>

              {file && (
                <small>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </small>
              )}

              <input
                type="file"
                disabled={uploading}
                accept={
                  action === "UPLOAD_PDF"
                    ? ".pdf,application/pdf"
                    : ".mp4,.webm,video/mp4,video/webm"
                }
                onChange={selectFile}
              />

            </label>
          )}

          {action === "SET_VIDEO_URL" && (
            <label>
              Educational video URL

              <input
                type="url"
                required
                disabled={uploading}
                value={videoUrl}
                placeholder="https://www.youtube.com/watch?v=..."
                onChange={e => setVideoUrl(e.target.value)}
              />
            </label>
          )}

          {action.startsWith("REMOVE_") && (
            <div className="dcm-notice">
              This material will be detached from the lesson.
              Previously stored files are not automatically deleted.
            </div>
          )}

          <label>
            Reason for this change

            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={3}
              disabled={uploading}
              value={reason}
              onChange={e => setReason(e.target.value)}
            />
          </label>

          <label>
            Director security PIN

            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              required
              pattern="[0-9]{6}"
              maxLength={6}
              disabled={uploading}
              value={pin}
              onChange={e =>
                setPin(
                  e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                )
              }
            />
          </label>

          {uploading && (
            <div className="dcm-upload-progress">

              <div>
                <strong>
                  {progress === 100
                    ? "Server processing..."
                    : "Uploading material"}
                </strong>

                <span>{progress}%</span>
              </div>

              <progress value={progress} max={100}/>

            </div>
          )}

          <button
            type="submit"
            className="dcm-primary"
            disabled={
              uploading ||
              pin.length !== 6 ||
              reason.trim().length < 10 ||
              (action.startsWith("UPLOAD_") && !file)
            }
          >
            <ShieldCheck size={18}/>

            {uploading
              ? "Processing..."
              : "Authorize and save media"}
          </button>

        </form>

      )}

      {error && (
        <div className="dcm-error">{error}</div>
      )}

      {success && (
        <div className="dcm-success">
          <CheckCircle2 size={18}/>
          {success}
        </div>
      )}

      {preview && (
        <div
          className="dcm-fullscreen"
          role="dialog"
          aria-modal="true"
          aria-label="Learning resource preview"
        >

          <header>
            <strong>{media.resource_name}</strong>

            <button
              type="button"
              onClick={() => setPreview("")}
            >
              <X size={22}/>
              Close
            </button>
          </header>

          <iframe
            src={preview}
            title="Learning resource PDF"
            sandbox=""
          />

        </div>
      )}

    </section>
  );
}
