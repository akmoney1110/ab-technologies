import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../../../config/site.js";

const base =
    `${API_BASE_URL}/api/auth/academy/account/`;

export default function useAccountPhoto(active = true) {
    const [photo, setPhoto] = useState("");
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        function refresh() {
            setRevision(value => value + 1);
        }

        window.addEventListener(
            "fta:profile-updated",
            refresh
        );

        return () => window.removeEventListener(
            "fta:profile-updated",
            refresh
        );
    }, []);

    useEffect(() => {
        setPhoto("");

        if (!active) return;

        const controller = new AbortController();

        let objectUrl;

        async function load() {
            const token = localStorage.getItem("access_token");

            if (!token) return;

            const options = {
                signal: controller.signal,
                cache: "no-store",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            };

            const accountResponse = await fetch(
                base,
                options
            );

            if (!accountResponse.ok) return;

            const account = await accountResponse.json();

            if (!account.has_photo) return;

            const response = await fetch(
                `${base}photo/`,
                options
            );

            if (!response.ok) return;

            const blob = await response.blob();

            if (controller.signal.aborted) return;

            objectUrl = URL.createObjectURL(blob);

            setPhoto(objectUrl);
        }

        load().catch(error => {
            if (error.name !== "AbortError") {
                console.warn("Account photograph unavailable.");
            }
        });

        return () => {
            controller.abort();

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [active, revision]);

    return active ? photo : "";
}
