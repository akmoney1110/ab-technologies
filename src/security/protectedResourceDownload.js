const PUBLICATION_PATH =
  /^\/api\/media\/academy\/publications\/[0-9a-f-]{36}\/download\/$/i;

export function isProtectedResource(value) {

  if (!value) return false;

  try {

    const url = new URL(
      value,
      window.location.origin
    );

    return PUBLICATION_PATH.test(url.pathname);

  } catch {

    return false;
  }
}


export async function downloadProtectedResource({
  url,
  apiOrigin,
  authenticatedFetch,
  filename = "Educational textbook.pdf",
  enrollmentId,
  formCycleId
}) {

  if (typeof authenticatedFetch !== "function") {

    throw new Error(
      "Authenticated student session unavailable."
    );
  }

  const trustedOrigin = new URL(
    apiOrigin || window.location.origin,
    window.location.origin
  ).origin;

  const target = new URL(url, trustedOrigin);

  if (
    target.origin !== trustedOrigin ||
    !PUBLICATION_PATH.test(target.pathname)
  ) {

    throw new Error(
      "Invalid protected resource address."
    );
  }

  if (enrollmentId) {

    target.searchParams.set(
      "enrollment_id",
      String(enrollmentId)
    );
  }

  if (formCycleId) {

    target.searchParams.set(
      "form_cycle_id",
      String(formCycleId)
    );
  }

  const response = await authenticatedFetch(
    target.toString(),
    {
      method: "GET",
      redirect: "error",
      cache: "no-store"
    }
  );

  if (response.status === 401) {

    throw new Error(
      "Your session has expired. Please sign in again."
    );
  }

  if (response.status === 403) {

    throw new Error(
      "You do not have access to this educational resource."
    );
  }

  if (!response.ok) {

    throw new Error(
      "Unable to download this resource."
    );
  }

  const blob = await response.blob();

  const signature = await blob.slice(0, 5).text();

  if (signature !== "%PDF-") {

    throw new Error(
      "The server did not return a valid PDF document."
    );
  }

  const objectURL = URL.createObjectURL(blob);

  const anchor = document.createElement("a");

  anchor.href = objectURL;

  anchor.download = filename
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\.pdf$/i, "") + ".pdf";

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  setTimeout(() => {
    URL.revokeObjectURL(objectURL);
  }, 30000);
}
