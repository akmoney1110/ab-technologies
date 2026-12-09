// FTA_IDENTITY_REFRESH_V1
import { useEffect, useState } from "react";
import { getIdentity } from "./identityApi.js";

export default function useStudentIdentity(active = true) {
  const [identity, setIdentity] = useState(null);
  const [loading, setLoading] = useState(active);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    function refreshIdentity() {
      setVersion(value => value + 1);
    }

    window.addEventListener(
      "fta:profile-updated",
      refreshIdentity
    );

    return () => window.removeEventListener(
      "fta:profile-updated",
      refreshIdentity
    );
  }, []);

  useEffect(() => {
    if (!active) {
      setIdentity(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setIdentity(null);

    getIdentity(controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setIdentity(result);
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
  }, [active, version]);

  return {
    identity: active ? identity : null,
    loading,
    error,
    refresh: () => setVersion(v => v + 1),
  };
}
