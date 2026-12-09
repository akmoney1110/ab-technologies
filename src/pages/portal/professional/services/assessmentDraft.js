import {request} from './professionalApi.js';

function accountIdentity() {
    const token = localStorage.getItem('access_token');

    if (!token) {
        throw new Error('Please sign in again.');
    }

    try {
        const encoded = token.split('.')[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const payload = JSON.parse(atob(encoded));

        if (payload.user_id === undefined) {
            throw new Error('Missing identity');
        }

        return String(payload.user_id);
    } catch {
        throw new Error('Unable to identify assessment account.');
    }
}

export function createDraftManager(base, attemptId) {
    const owner = accountIdentity();

    const key = [
        'fta-professional-draft-v1',
        owner,
        attemptId,
    ].join(':');

    const endpoint = `${base}${attemptId}/draft/`;

    let revision = 0;
    let answers = {};
    let dirty = false;
    let conflict = false;
    let running = null;
    let storageAvailable = true;

    function verifyOwner() {
        if (accountIdentity() !== owner) {
            throw new Error('Assessment account has changed.');
        }
    }

    function persist() {
        try {
            sessionStorage.setItem(
                key,
                JSON.stringify({
                    revision,
                    answers,
                    dirty,
                })
            );

            storageAvailable = true;
        } catch {
            storageAvailable = false;
        }
    }

    function readLocal() {
        try {
            return JSON.parse(
                sessionStorage.getItem(key) || 'null'
            );
        } catch {
            return null;
        }
    }

    function same(a, b) {
        const normalize = value =>
            JSON.stringify(
                Object.keys(value || {}).sort().map(k => [
                    k,
                    [...value[k]].sort((x, y) => x - y),
                ])
            );

        return normalize(a) === normalize(b);
    }

    async function restore() {
        verifyOwner();

        const local = readLocal();
        const server = await request(endpoint);

        revision = server.revision;
        answers = server.answers || {};
        dirty = false;
        conflict = false;

        if (local?.dirty && !same(local.answers, answers)) {
            if (local.revision === server.revision) {
                answers = local.answers;
                dirty = true;
            } else {
                conflict = true;
            }
        }

        if (!conflict) persist();

        return {
            answers,
            revision,
            dirty,
            conflict,
            expired: server.expired,
            storageAvailable,
        };
    }

    function update(next) {
        verifyOwner();

        if (conflict) {
            throw new Error(
                'Resolve the draft conflict before editing.'
            );
        }

        answers = next;
        dirty = true;
        persist();
    }

    async function flush() {
        verifyOwner();

        if (conflict) {
            const error = new Error(
                'A newer draft exists. Reload saved answers.'
            );
            error.status = 409;
            throw error;
        }

        if (running) return running;

        running = (async () => {
            while (dirty) {
                verifyOwner();

                const sending = answers;

                try {
                    const saved = await request(endpoint, {
                        method: 'PUT',
                        body: JSON.stringify({
                            answers: sending,
                            revision,
                        }),
                    });

                    revision = saved.revision;

                    if (same(answers, sending)) {
                        answers = saved.answers;
                        dirty = false;
                    }

                    persist();

                } catch (error) {
                    if (error.status === 409) {
                        conflict = true;
                    }

                    throw error;
                }
            }

            return {
                answers,
                revision,
                dirty,
                conflict,
            };
        })();

        try {
            return await running;
        } finally {
            running = null;
        }
    }

    async function reloadServer() {
        verifyOwner();

        if (running) {
            await running.catch(() => {});
        }

        const server = await request(endpoint);

        answers = server.answers || {};
        revision = server.revision;
        dirty = false;
        conflict = false;

        persist();

        return {
            answers,
            revision,
            expired: server.expired,
        };
    }

    function clear() {
        try {
            sessionStorage.removeItem(key);
        } catch {}
    }

    return {
        restore,
        update,
        flush,
        reloadServer,
        clear,
        current: () => ({
            answers,
            revision,
            dirty,
            conflict,
            storageAvailable,
        }),
    };
}
