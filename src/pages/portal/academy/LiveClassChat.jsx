import { API_BASE_URL } from "../../../config/site.js";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    MessageCircle,
    Send,
    RefreshCw,
    Reply,
    X,
    Pin,
} from "lucide-react";

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

const API_BASE = `${API_URL.replace(/\/$/, "")}/api/learning`;

const POLL_INTERVAL = 3000;

function getToken() {
    let token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("access");

    if (!token) {
        try {
            const user = JSON.parse(
                localStorage.getItem("ab_user") || "null"
            );

            token =
                user?.access_token ||
                user?.access ||
                user?.token;
        } catch {
            // Invalid stored authentication data.
        }
    }

    return token;
}

async function chatRequest(path, options = {}) {
    const token = getToken();

    if (!token) {
        throw new Error("Your login session has expired. Please log in again.");
    }

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.detail ||
            data.message ||
            data.error ||
            "Unable to complete the chat request."
        );
    }

    return data;
}

function getSenderName(message) {
    return (
        message.sender?.name ||
        message.sender_name ||
        message.sender?.username ||
        "Classroom participant"
    );
}

function getMessageTime(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-NG", {
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

function getMessageOwnership(message) {
    // Prefer the explicit value supplied by the backend serializer.
    return message.is_mine === true;
}

export default function LiveClassChat({
    sessionId,
    endpoint,
    canSend = true,
    title = "Classroom chat",
}) {
    const [messages, setMessages] = useState([]);
    const [messageText, setMessageText] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [replyTo, setReplyTo] = useState(null);

    const bottomRef = useRef(null);
    const requestInProgressRef = useRef(false);
    const sendingRef = useRef(false);
    const textAreaRef = useRef(null);
    const mountedRef = useRef(true);

    const loadMessages = useCallback(async (silent = false) => {
        if (!sessionId || !endpoint || requestInProgressRef.current) {
            return;
        }

        requestInProgressRef.current = true;

        try {
            const data = await chatRequest(endpoint);

            if (!mountedRef.current) return;

            const received = Array.isArray(data.messages)
                ? data.messages
                : [];

            setMessages(received);
            setError("");
        } catch (err) {
            if (mountedRef.current && !silent) {
                setError(err.message);
            }
        } finally {
            requestInProgressRef.current = false;

            if (mountedRef.current) {
                setLoading(false);
            }
        }
    }, [endpoint, sessionId]);

    useEffect(() => {
        mountedRef.current = true;
        setMessages([]);
        setLoading(true);
        setError("");

        loadMessages();

        const interval = setInterval(() => {
            loadMessages(true);
        }, POLL_INTERVAL);

        return () => {
            mountedRef.current = false;
            clearInterval(interval);
        };
    }, [loadMessages]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages]);

    const sendMessage = async (event) => {
        event?.preventDefault();

        const message = messageText.trim();

        if (!message || !canSend || sendingRef.current) return;

        sendingRef.current = true;
        setSending(true);
        setError("");

        try {
            const payload = {
                message,
                message_type: "TEXT",
            };

            if (replyTo?.id) {
                payload.reply_to = replyTo.id;
            }

            const data = await chatRequest(endpoint, {
                method: "POST",
                body: JSON.stringify(payload),
            });

            const savedMessage = data.message;

            if (savedMessage) {
                setMessages((previous) => {
                    if (previous.some((item) => item.id === savedMessage.id)) {
                        return previous;
                    }

                    return [...previous, savedMessage];
                });
            } else {
                await loadMessages(true);
            }

            setMessageText("");
            setReplyTo(null);
        } catch (err) {
            setError(err.message);
        } finally {
            sendingRef.current = false;
            setSending(false);
            textAreaRef.current?.focus();
        }
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage(event);
        }
    };

    return (
        <div className="flex h-full min-h-0 flex-col bg-white text-slate-900 dark:bg-[#0b1727] dark:text-white">

            <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-4 dark:border-white/10">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                        <MessageCircle size={19} />
                    </div>

                    <div>
                        <h3 className="text-sm font-bold">{title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Messages are shared with the classroom
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => loadMessages()}
                    disabled={loading}
                    title="Refresh messages"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-white/10"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>
            </div>

            {error && (
                <div className="mx-3 mt-3 flex items-start justify-between gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-500">
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setError("")}
                        aria-label="Dismiss error"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {loading && messages.length === 0 && (
                    <div className="py-10 text-center text-sm text-slate-500">
                        Loading classroom messages...
                    </div>
                )}

                {!loading && messages.length === 0 && (
                    <div className="py-12 text-center">
                        <MessageCircle
                            size={30}
                            className="mx-auto mb-3 text-slate-400"
                        />
                        <p className="text-sm font-semibold">
                            No messages yet
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Messages sent in this classroom will appear here.
                        </p>
                    </div>
                )}

                {messages.map((message) => {
                    const mine = getMessageOwnership(message);
                    const system = message.message_type === "SYSTEM";
                    const announcement =
                        message.message_type === "ANNOUNCEMENT";

                    const reply = message.reply_to;
                    const replySender =
                        reply?.sender?.name ||
                        reply?.sender_name ||
                        "Participant";

                    if (system) {
                        return (
                            <div key={message.id} className="text-center">
                                <span className="inline-block rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-500 dark:bg-white/5 dark:text-slate-400">
                                    {message.message}
                                </span>
                            </div>
                        );
                    }

                    return (
                        <div
                            key={message.id}
                            className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >
                            <div className="max-w-[88%]">
                                {!mine && (
                                    <p className="mb-1 ml-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                        {getSenderName(message)}
                                    </p>
                                )}

                                <div
                                    className={`rounded-2xl px-3 py-2.5 ${announcement
                                            ? "border border-amber-500/30 bg-amber-500/10"
                                            : mine
                                                ? "rounded-br-sm bg-blue-600 text-white"
                                                : "rounded-bl-sm bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-100"
                                        }`}
                                >
                                    {announcement && (
                                        <div className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                            <Pin size={11} />
                                            Announcement
                                        </div>
                                    )}

                                    {reply && (
                                        <div className="mb-2 rounded-lg border-l-2 border-current/40 bg-black/5 px-2 py-1.5 text-xs opacity-80 dark:bg-black/10">
                                            <p className="font-semibold">
                                                {replySender}
                                            </p>
                                            <p className="line-clamp-2">
                                                {reply.message}
                                            </p>
                                        </div>
                                    )}

                                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                                        {message.is_deleted
                                            ? "This message was deleted."
                                            : message.message}
                                    </p>

                                    <div
                                        className={`mt-1 flex items-center justify-end gap-2 text-[10px] ${mine
                                                ? "text-blue-100"
                                                : "text-slate-400"
                                            }`}
                                    >
                                        {message.edited_at && <span>Edited</span>}
                                        <span>
                                            {getMessageTime(message.created_at)}
                                        </span>
                                    </div>
                                </div>

                                {!message.is_deleted && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setReplyTo(message);
                                            textAreaRef.current?.focus();
                                        }}
                                        className="mt-1 flex items-center gap-1 px-1 text-[11px] text-slate-400 hover:text-blue-500"
                                    >
                                        <Reply size={12} />
                                        Reply
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}

                <div ref={bottomRef} />
            </div>

            {replyTo && (
                <div className="mx-3 flex items-center justify-between gap-3 rounded-t-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
                    <div className="min-w-0 text-xs">
                        <p className="font-semibold text-blue-500">
                            Replying to {getSenderName(replyTo)}
                        </p>
                        <p className="truncate text-slate-500">
                            {replyTo.message}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setReplyTo(null)}
                        aria-label="Cancel reply"
                        className="shrink-0 text-slate-400 hover:text-red-500"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            <form
                onSubmit={sendMessage}
                className="shrink-0 border-t border-slate-200 p-3 dark:border-white/10"
            >
                {canSend ? (
                    <div className="flex items-end gap-2">
                        <textarea
                            ref={textAreaRef}
                            value={messageText}
                            onChange={(event) => setMessageText(event.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            maxLength={5000}
                            placeholder="Write a message..."
                            className="max-h-32 min-h-[44px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-500 dark:border-white/10 dark:bg-white/5"
                        />

                        <button
                            type="submit"
                            disabled={!messageText.trim() || sending}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Send message"
                        >
                            <Send size={17} />
                        </button>
                    </div>
                ) : (
                    <p className="rounded-xl bg-slate-100 p-3 text-center text-xs text-slate-500 dark:bg-white/5">
                        Chat is currently read-only for you.
                    </p>
                )}
            </form>
        </div>
    );
}
