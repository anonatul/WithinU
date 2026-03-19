import { useState, useEffect, useRef, useMemo } from "react";
import getMessages, { postMessage } from "../api/message";
import { avatarGradient, relativeTime } from "../utils/messageHelpers";

const PLACEHOLDERS = [
  "spill the tea...",
  "hot take incoming...",
  "say it, no one knows it's you",
  "canteen food review?",
  "that lecture tho...",
  "confession time...",
  "drop a fun fact",
  "unpopular opinion...",
];

const MAX_CHARS = 280;

const MessageLists = ({ roomId, token, socket, connected, onUnauthorized }) => {
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState("loading");

    const scrollRef = useRef(null);
    const [showScrollBtn, setShowScrollBtn] = useState(false);

    /* Auto-scroll when new messages arrive */
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
        if (nearBottom) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages]);

    /* Track scroll position for FAB */
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const onScroll = () => setShowScrollBtn(el.scrollHeight - el.scrollTop - el.clientHeight > 300);
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, [status]);

    /* Socket.IO — join room + listen for new messages */
    useEffect(() => {
        if (!socket || !connected) return;
        socket.emit("join_room", roomId);

        const handleNewMessage = (msg) => {
            setMessages(prev => prev.some(m => m.id === msg.id) ? prev : [...prev, msg]);
        };

        socket.on("new_message", handleNewMessage);
        return () => {
            socket.off("new_message", handleNewMessage);
            socket.emit("leave_room", roomId);
        };
    }, [socket, connected, roomId]);

    /* Initial HTTP fetch for history */
    useEffect(() => {
        let cancelled = false;
        setMessages([]);
        setStatus("loading");

        (async () => {
            try {
                const res = await getMessages(roomId, token, null);
                if (cancelled) return;
                if (res.status === 401) { onUnauthorized(); return; }
                if (res.status === 429) { setStatus("rateLimited"); return; }
                if (!res.ok) { setStatus("error"); return; }
                const data = await res.json();
                if (!cancelled) { setMessages(data); setStatus("ready"); }
            } catch {
                if (!cancelled) setStatus("error");
            }
        })();

        return () => { cancelled = true; };
    }, [roomId, token, onUnauthorized]);

    /* Send message */
    const [newMessage, setNewMessage] = useState("");
    const [sendStatus, setSendStatus] = useState("idle");
    const [sendError, setSendError] = useState("");

    const placeholder = useMemo(
        () => PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)],
        [roomId]
    );

    const charsLeft = MAX_CHARS - newMessage.length;

    const handleSubmit = async () => {
        if (!newMessage.trim()) return;
        setSendStatus("sending");
        setSendError("");
        try {
            const res = await postMessage(roomId, token, newMessage);
            if (res.status === 401) { onUnauthorized(); setSendStatus("idle"); return; }
            if (res.status === 429) { setSendError("Slow down — try again later"); setSendStatus("idle"); return; }
            if (!res.ok) { setSendError("Failed to send"); setSendStatus("idle"); return; }
            setNewMessage("");
            setSendStatus("idle");
        } catch {
            setSendError("Network error");
            setSendStatus("idle");
        }
    };

    /* ── Status screens ─────────────────────────────────── */
    if (status === "loading") {
        return (
            <div className="flex-1 flex items-center justify-center">
                <p className="text-subtext-0 text-xs">Loading messages…</p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-red/10 border border-red/20 rounded-xl px-5 py-3">
                    <p className="text-red text-sm font-medium">Failed to load messages</p>
                </div>
            </div>
        );
    }

    if (status === "rateLimited") {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-yellow/10 border border-yellow/20 rounded-xl px-5 py-3">
                    <p className="text-yellow text-sm font-medium">Slow down…</p>
                </div>
            </div>
        );
    }

    /* ── Chat view ──────────────────────────────────────── */
    return (
        <div className="flex flex-col h-full relative">
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                        <p className="text-subtext-0 text-sm font-medium">nothing here yet</p>
                        <p className="text-overlay-2 text-xs">be the first to say something</p>
                    </div>
                )}

                {messages.map(msg => (
                    <div key={msg.id} className="flex items-start gap-2.5 max-w-xl">
                        {/* Avatar */}
                        <div className={`shrink-0 w-8 h-8 rounded-full bg-linear-to-br ${avatarGradient(msg.anon_id)} flex items-center justify-center`}>
                            <span className="text-xs font-bold text-crust">{(msg.username || "?")[0].toUpperCase()}</span>
                        </div>

                        {/* Bubble */}
                        <div className="flex-1 min-w-0">
                            <div className="bg-surface-0 border border-surface-2 rounded-2xl rounded-tl-sm px-3.5 py-2.5">
                                <p className="text-text text-sm leading-relaxed wrap-break-word">{msg.text}</p>
                            </div>
                            <div className="flex items-center gap-2 mt-1 px-1">
                                <span className="text-overlay-2 text-[11px] font-medium">{msg.username || "anon"}</span>
                                <span className="text-overlay-0 text-[11px]">·</span>
                                <time className="text-overlay-1 text-[11px] font-mono" title={new Date(msg.created_at).toLocaleString()}>
                                    {relativeTime(msg.created_at)}
                                </time>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Scroll-to-bottom button */}
            {showScrollBtn && (
                <button
                    onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })}
                    className="absolute bottom-20 right-5 z-10 w-9 h-9 rounded-full bg-surface-1 border border-surface-2
                               flex items-center justify-center text-subtext-0 hover:text-text hover:bg-surface-2
                               transition-colors cursor-pointer"
                    aria-label="Scroll to bottom"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </button>
            )}

            {/* Input bar */}
            <div className="shrink-0 bg-mantle border-t border-surface-2 px-4 py-3">
                {sendError && (
                    <p className="text-red text-xs mb-2 px-1">{sendError}</p>
                )}
                <form
                    onSubmit={e => { e.preventDefault(); handleSubmit(); }}
                    className="flex items-end gap-2"
                >
                    <div className="flex-1">
                        <textarea
                            value={newMessage}
                            onChange={e => {
                                if (e.target.value.length <= MAX_CHARS) setNewMessage(e.target.value);
                            }}
                            onKeyDown={e => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSubmit();
                                }
                            }}
                            placeholder={placeholder}
                            rows={1}
                            disabled={sendStatus === "sending"}
                            className="w-full bg-surface-0 border border-surface-2 rounded-xl px-3.5 py-2.5 text-text text-sm placeholder-overlay-1
                                       focus:outline-none focus:ring-2 focus:ring-mauve/40 focus:border-mauve/50
                                       resize-none"
                        />
                        <div className="flex items-center justify-between mt-1 px-1">
                            <span className="text-overlay-1 text-[10px]">
                                enter to send · shift+enter for new line
                            </span>
                            {newMessage.length > 0 && (
                                <span className={`text-[10px] font-mono tabular-nums ${
                                    charsLeft <= 10 ? "text-red" : charsLeft <= 40 ? "text-yellow" : "text-overlay-1"
                                }`}>
                                    {charsLeft}
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || sendStatus === "sending"}
                        className="shrink-0 h-10 w-10 rounded-xl bg-linear-to-br from-mauve to-blue
                                   flex items-center justify-center text-crust
                                   hover:opacity-90 active:opacity-80
                                   disabled:from-surface-2 disabled:to-surface-2 disabled:text-overlay-1 disabled:cursor-not-allowed
                                   transition-opacity cursor-pointer"
                        aria-label="Send message"
                    >
                        {sendStatus === "sending" ? (
                            <div className="w-4 h-4 border-2 border-crust/40 border-t-crust rounded-full animate-spin" />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                            </svg>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MessageLists;