import { useEffect, useRef, useState } from "react";

import {
  UploadCloud, FileText, Image, Link2,
  Eye, EyeOff, Pencil, RefreshCw,
  Download, X, ShieldCheck, Files,
  CheckCircle2, AlertCircle, Save
} from "lucide-react";

import { API_BASE_URL } from "../../../../config/site.js";
import { financeRequest } from "../finance/financeApi";

import "./director-resources.css";

const MAX_FILE = 25 * 1024 * 1024;
const MAX_BATCH = 100 * 1024 * 1024;

const formatSize = bytes =>
  `${(bytes / 1024 / 1024).toFixed(2)} MB`;

function mediaUrl(value) {
  if (!value) return "";

  try {
    const url = new URL(
      value,
      `${API_BASE_URL.replace(/\/+$/, "")}/`
    );

    return ["http:", "https:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function uploadRequest(path, body, onProgress, requestRef) {

  return new Promise((resolve, reject) => {

    const token = localStorage.getItem("access_token");

    if (!token) {
      reject(new Error("Your session has expired."));
      return;
    }

    const xhr = new XMLHttpRequest();

    requestRef.current = xhr;

    xhr.open(
      "POST",
      `${API_BASE_URL.replace(/\/+$/, "")}/api/academy-finance/${path}`
    );

    xhr.setRequestHeader(
      "Authorization",
      `Bearer ${token}`
    );

    xhr.setRequestHeader("Accept", "application/json");

    xhr.timeout = 300000;

    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        onProgress(
          Math.round(event.loaded / event.total * 100)
        );
      }
    };

    xhr.onload = () => {

      let data;

      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = {};
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject(new Error(
          typeof data.detail === "string"
            ? data.detail
            : Object.keys(data).length
              ? JSON.stringify(data)
              : `Upload failed: HTTP ${xhr.status}`
        ));
      }
    };

    xhr.onerror = () =>
      reject(new Error("Network connection failed."));

    xhr.ontimeout = () =>
      reject(new Error("Upload timed out."));

    xhr.onabort = () =>
      reject(new Error("Upload cancelled."));

    xhr.onloadend = () => {
      if (requestRef.current === xhr) {
        requestRef.current = null;
      }
    };

    xhr.send(body);

  });

}

export default function DirectorResourceManager({
  programme,
  lessonId,
  onChanged
}) {

  const endpoint =
    `director/resources/${programme}/${lessonId}/`;

  const [data, setData] = useState(null);
  const [files, setFiles] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [preview, setPreview] = useState(null);

  const [draft, setDraft] = useState({});
  const [pin, setPin] = useState("");
  const [reason, setReason] = useState("");

  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [revision, refresh] = useState(0);

  const picker = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setData(null);

    financeRequest(endpoint, {
      signal: controller.signal
    })
      .then(result => {
        if (!controller.signal.aborted) {
          setData(result);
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
    return () => requestRef.current?.abort();
  }, []);

  function selectFiles(incoming) {

    const selected = Array.from(incoming);

    setError("");

    if (selected.length > 20) {
      setError("Select no more than 20 files per batch.");
      return;
    }

    for (const file of selected) {

      if (!/\.(pdf|png|jpe?g)$/i.test(file.name)) {
        setError(`${file.name}: unsupported file format.`);
        return;
      }

      if (!file.size || file.size > MAX_FILE) {
        setError(`${file.name}: invalid size or exceeds 25 MB.`);
        return;
      }

    }

    if (
      selected.reduce((sum, file) => sum + file.size, 0)
      > MAX_BATCH
    ) {
      setError("The total batch must not exceed 100 MB.");
      return;
    }

    setFiles(selected);

  }

  function begin(action, resource = null) {

    setError("");
    setSuccess("");
    setReason("");
    setPin("");
    setProgress(0);

    setDialog({ action, resource });

    setDraft(
      action === "UPDATE"
        ? {
            title: resource.title,
            description: resource.description || "",
            order: resource.order,
            is_downloadable: resource.is_downloadable
          }
        : action === "ADD_LINK"
          ? { title: "", external_url: "" }
          : {}
    );

  }

  function closeDialog() {

    if (busy) return;

    setDialog(null);
    setPin("");
    setReason("");
    setDraft({});
    setError("");

  }

  function update(key, value) {

    setDraft(previous => ({
      ...previous,
      [key]: value
    }));

  }

  function showPreview(resource) {

    const url = mediaUrl(
      resource.file_url || resource.external_url
    );

    if (!url) {
      setError("This resource has no valid preview URL.");
      return;
    }

    setPreview({
      title: resource.title,
      url,
      type: resource.resource_type,
      fileName: resource.file_name || ""
    });

  }

  async function submit(event) {

    event.preventDefault();

    if (
      busy ||
      !dialog ||
      !/^\d{6}$/.test(pin) ||
      reason.trim().length < 10
    ) return;

    const { action, resource } = dialog;

    const path = resource
      ? `${endpoint}${resource.id}/decision/`
      : endpoint;

    setBusy(true);
    setError("");
    setProgress(0);

    try {

      let result;

      if (action === "UPLOAD" || action === "REPLACE") {

        const body = new FormData();

        body.append("action", action);
        body.append("pin", pin);
        body.append("reason", reason.trim());

        if (action === "UPLOAD") {

          if (!files.length) {
            throw new Error("Select learning resources.");
          }

          files.forEach(file =>
            body.append("files", file)
          );

        } else {

          if (!draft.file) {
            throw new Error("Select a replacement file.");
          }

          body.append("file", draft.file);

        }

        result = await uploadRequest(
          path,
          body,
          setProgress,
          requestRef
        );

      } else {

        const body = {
          action,
          pin,
          reason: reason.trim()
        };

        if (action === "UPDATE") {
          body.resource = {
            ...draft,
            order: Number(draft.order)
          };
        }

        if (action === "ADD_LINK") {
          body.title = draft.title;
          body.external_url = draft.external_url;
        }

        result = await financeRequest(path, {
          method: "POST",
          body: JSON.stringify(body)
        });

      }

      setData(result);
      setSuccess(
        result.message || "Resource updated successfully."
      );

      setDialog(null);
      setDraft({});
      setReason("");

      if (action === "UPLOAD") {
        setFiles([]);
        if (picker.current) picker.current.value = "";
      }

      onChanged?.();

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);
      setPin("");

    }

  }

  const resources = data?.resources || [];

  const published = resources.filter(
    item => item.is_published
  ).length;

  const totalSize = files.reduce(
    (sum, file) => sum + file.size,
    0
  );

  return (

    <section className="drm">

      <header className="drm-header">

        <div>
          <small>FIRST TECH ACADEMY</small>
          <h2>Learning resources</h2>
          <p>{data?.lesson_title || "Lesson resource library"}</p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => refresh(v => v + 1)}
        >
          <RefreshCw size={17}/> Refresh
        </button>

      </header>

      {error && !dialog && (
        <div className="drm-error" role="alert">
          <AlertCircle size={18}/> {error}
        </div>
      )}

      {success && (
        <div className="drm-success" role="status">
          <CheckCircle2 size={18}/> {success}
        </div>
      )}

      {loading ? <p>Loading learning resources...</p> : data && (

        <>

          <div className="drm-metrics">

            <article>
              <Files size={22}/>
              <strong>{resources.length}</strong>
              <small>Total resources</small>
            </article>

            <article>
              <Eye size={22}/>
              <strong>{published}</strong>
              <small>Published</small>
            </article>

            <article>
              <EyeOff size={22}/>
              <strong>{resources.length - published}</strong>
              <small>Draft resources</small>
            </article>

          </div>

          <div
            className={`drm-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={event => {
              event.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={event => {
              event.preventDefault();
              setDragging(false);
              if (!busy) {
                selectFiles(event.dataTransfer.files);
              }
            }}
          >

            <UploadCloud size={42} strokeWidth={1.5}/>

            <h3>Upload learning materials</h3>

            <p>
              Drag and drop multiple files here,
              or browse your computer.
            </p>

            <input
              ref={picker}
              type="file"
              multiple
              hidden
              accept=".pdf,.png,.jpg,.jpeg"
              disabled={busy}
              onChange={event =>
                selectFiles(event.target.files)
              }
            />

            <button
              type="button"
              className="drm-primary"
              disabled={busy}
              onClick={() => picker.current?.click()}
            >
              <UploadCloud size={17}/> Select files
            </button>

            <small>
              PDF, PNG, JPEG · 25 MB each · 20 files per batch
            </small>

          </div>

          {!!files.length && (

            <div className="drm-queue">

              <div className="drm-heading">
                <strong>{files.length} files selected</strong>
                <small>{formatSize(totalSize)}</small>
              </div>

              {files.map((file, index) => (

                <div className="drm-queue-item" key={index}>

                  <FileText size={20}/>

                  <div>
                    <strong>{file.name}</strong>
                    <small>{formatSize(file.size)}</small>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles(previous =>
                      previous.filter((_, i) => i !== index)
                    )}
                  >
                    <X size={17}/>
                  </button>

                </div>

              ))}

              <button
                type="button"
                className="drm-primary"
                disabled={busy}
                onClick={() => begin("UPLOAD")}
              >
                <UploadCloud size={18}/>
                Upload {files.length} resources
              </button>

            </div>

          )}

          <div className="drm-heading">

            <h3>Resource library</h3>

            <button
              type="button"
              disabled={busy}
              onClick={() => begin("ADD_LINK")}
            >
              <Link2 size={17}/> Add external link
            </button>

          </div>

          {data.legacy_resource?.name && (

            <article className="drm-legacy">

              <FileText size={25}/>

              <div>
                <small>EXISTING LESSON RESOURCE</small>
                <strong>{data.legacy_resource.name}</strong>
                <p>
                  Original lesson attachment.
                  Preserved separately from the resource library.
                </p>
              </div>

              <button
                type="button"
                onClick={() => showPreview({
                  title: data.legacy_resource.name,
                  file_name: data.legacy_resource.name,
                  file_url: data.legacy_resource.url,
                  resource_type: "document"
                })}
              >
                <Eye size={17}/> Preview
              </button>

            </article>

          )}

          {!resources.length && (
            <div className="drm-empty">
              <Files size={32}/>
              <strong>No additional resources yet</strong>
              <p>Upload files to build this lesson's resource library.</p>
            </div>
          )}

          {resources.map(resource => (

            <article className="drm-resource" key={resource.id}>

              <div className="drm-resource-top">

                <div className="drm-file-icon">

                  {resource.resource_type === "image"
                    ? <Image size={25}/>
                    : resource.resource_type === "link"
                      ? <Link2 size={25}/>
                      : <FileText size={25}/>}

                </div>

                <div className="drm-resource-name">

                  <strong>{resource.title}</strong>

                  <small>
                    {resource.resource_type}
                    {" · "}Position {resource.order}
                  </small>

                  <small>
                    {resource.is_downloadable
                      ? "Download enabled"
                      : "Download disabled"}
                  </small>

                </div>

                <span className={
                  resource.is_published
                    ? "drm-status published"
                    : "drm-status draft"
                }>
                  {resource.is_published
                    ? "Published"
                    : "Draft"}
                </span>

              </div>

              {resource.description && (
                <p>{resource.description}</p>
              )}

              <div className="drm-actions">

                <button
                  type="button"
                  onClick={() => showPreview(resource)}
                >
                  <Eye size={16}/> Preview
                </button>

                {resource.file_url && mediaUrl(resource.file_url) && (
                  <a
                    href={mediaUrl(resource.file_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                  >
                    <Download size={16}/> Open file
                  </a>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => begin("UPDATE", resource)}
                >
                  <Pencil size={16}/> Edit
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => begin("REPLACE", resource)}
                >
                  <RefreshCw size={16}/> Replace
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => begin(
                    resource.is_published
                      ? "UNPUBLISH"
                      : "PUBLISH",
                    resource
                  )}
                >
                  {resource.is_published
                    ? <EyeOff size={16}/>
                    : <Eye size={16}/>}

                  {resource.is_published
                    ? "Unpublish"
                    : "Publish"}
                </button>

              </div>

            </article>

          ))}

        </>

      )}

      {dialog && (

        <div className="drm-overlay">

          <section
            className="drm-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Authorize resource change"
          >

            <div className="drm-heading">

              <h2>
                {{
                  UPLOAD: "Upload learning resources",
                  UPDATE: "Edit resource information",
                  ADD_LINK: "Add external resource",
                  REPLACE: "Replace resource file",
                  PUBLISH: "Publish resource",
                  UNPUBLISH: "Unpublish resource"
                }[dialog.action]}
              </h2>

              <button
                type="button"
                disabled={busy}
                onClick={closeDialog}
                aria-label="Close"
              >
                <X size={21}/>
              </button>

            </div>

            <form onSubmit={submit}>

              {dialog.resource && (
                <p className="drm-notice">
                  {dialog.resource.title}
                </p>
              )}

              {dialog.action === "UPLOAD" && (
                <p className="drm-notice">
                  Uploading {files.length} files
                  ({formatSize(totalSize)}).
                  New resources will be saved as drafts.
                </p>
              )}

              {["UPDATE", "ADD_LINK"].includes(dialog.action) && (

                <label>
                  Resource title
                  <input
                    required
                    maxLength={255}
                    value={draft.title || ""}
                    onChange={event =>
                      update("title", event.target.value)
                    }
                  />
                </label>

              )}

              {dialog.action === "ADD_LINK" && (

                <label>
                  External resource URL
                  <input
                    type="url"
                    required
                    value={draft.external_url || ""}
                    onChange={event =>
                      update("external_url", event.target.value)
                    }
                  />
                </label>

              )}

              {dialog.action === "UPDATE" && (

                <>

                  <label>
                    Description
                    <textarea
                      rows={4}
                      maxLength={20000}
                      value={draft.description}
                      onChange={event =>
                        update("description", event.target.value)
                      }
                    />
                  </label>

                  <label>
                    Display position
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      required
                      value={draft.order}
                      onChange={event =>
                        update("order", event.target.value)
                      }
                    />
                  </label>

                  <label className="drm-checkbox">
                    <input
                      type="checkbox"
                      checked={draft.is_downloadable}
                      onChange={event =>
                        update(
                          "is_downloadable",
                          event.target.checked
                        )
                      }
                    />
                    Allow student downloads
                  </label>

                </>

              )}

              {dialog.action === "REPLACE" && (

                <>

                  <label>
                    Replacement file
                    <input
                      type="file"
                      required
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={event => {

                        const file = event.target.files[0];

                        if (
                          !file ||
                          !file.size ||
                          file.size > MAX_FILE ||
                          !/\.(pdf|png|jpe?g)$/i.test(file.name)
                        ) {
                          update("file", null);
                          event.target.value = "";
                          setError("Select a valid file up to 25 MB.");
                          return;
                        }

                        setError("");
                        update("file", file);

                      }}
                    />
                  </label>

                  <p className="drm-notice">
                    The replacement will become a draft
                    until you publish it again.
                  </p>

                </>

              )}

              <div className="drm-notice">
                <ShieldCheck size={20}/>
                Director authorization is required.
                This action will be recorded in the audit log.
              </div>

              <label>
                Administrative reason
                <textarea
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={3}
                  value={reason}
                  onChange={event =>
                    setReason(event.target.value)
                  }
                />
              </label>

              <label>
                Director security PIN
                <input
                  required
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={pin}
                  onChange={event =>
                    setPin(
                      event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6)
                    )
                  }
                />
              </label>

              {error && (
                <div className="drm-error" role="alert">
                  {error}
                </div>
              )}

              {busy && ["UPLOAD", "REPLACE"].includes(dialog.action) && (

                <div className="drm-progress">

                  <div className="drm-heading">
                    <span>
                      {progress === 100
                        ? "Server validating and saving..."
                        : "Uploading resources..."}
                    </span>
                    <strong>{progress}%</strong>
                  </div>

                  <progress value={progress} max={100}/>

                </div>

              )}

              <button
                className="drm-primary"
                type="submit"
                disabled={
                  busy ||
                  pin.length !== 6 ||
                  reason.trim().length < 10 ||
                  (
                    dialog.action === "REPLACE" &&
                    !draft.file
                  )
                }
              >
                <Save size={18}/>
                {busy ? "Processing..." : "Authorize and confirm"}
              </button>

            </form>

          </section>

        </div>

      )}

      {preview && (

        <div className="drm-overlay drm-preview-overlay">

          <section
            className="drm-preview"
            role="dialog"
            aria-modal="true"
            aria-label="Resource preview"
          >

            <header className="drm-heading">

              <strong>{preview.title}</strong>

              <div className="drm-actions">

                <a
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in new tab
                </a>

                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  aria-label="Close preview"
                >
                  <X size={22}/>
                </button>

              </div>

            </header>

            {preview.type === "image" ? (

              <img
                src={preview.url}
                alt={preview.title}
              />

            ) : /\.pdf$/i.test(preview.fileName) ? (

              <iframe
                title={preview.title}
                src={preview.url}
              />

            ) : (

              <div className="drm-empty">
                <Link2 size={35}/>
                <p>Open this resource in a new browser tab.</p>
              </div>

            )}

          </section>

        </div>

      )}

    </section>

  );

}
