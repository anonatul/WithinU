import { useState, useEffect, useRef } from "react";
import getMessages from "../api/message";

const MessageLists = ({ roomId, token, onUnauthorized }) => {
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState("loading");

    const afterRef = useRef(null);

    const pollTimeoutRef = useRef(null);
    const isActiveRef = useRef(false);

    useEffect(() => {
        isActiveRef.current = true;
        setMessages([]);
        setStatus("loading");
        afterRef.current = null;

        async function poll() {
            if (!isActiveRef.current) return;

            try {
                const response = await getMessages(
                    roomId,
                    token,
                    afterRef.current
                );

                if (!isActiveRef.current) return;

                if (response.status === 401) {
                    onUnauthorized();
                    return;
                }

                if (response.status === 429) {
                    setStatus("rateLimited");
                    pollTimeoutRef.current = setTimeout(poll, 8000);
                    return;
                }

                if (!response.ok) {
                    setStatus("error");
                    pollTimeoutRef.current = setTimeout(poll, 5000);
                    return;
                }

                const newMessages = await response.json();

                if (!isActiveRef.current) return;

                if (newMessages.length > 0) {
                    setMessages(prev => {
                        const existingIds = new Set(prev.map(m => m.id));
                        const uniqueNew = newMessages.filter(m => !existingIds.has(m.id));
                        return [...prev, ...uniqueNew];
                    });

                    afterRef.current = newMessages[newMessages.length - 1].created_at;
                }

                setStatus("ready");

                pollTimeoutRef.current = setTimeout(poll, 3000);

            } catch (err) {
                if (!isActiveRef.current) return;
                setStatus("error");
                pollTimeoutRef.current = setTimeout(poll, 5000);
            }
        }

        poll();

        return () => {
            isActiveRef.current = false;
            if (pollTimeoutRef.current) {
                clearTimeout(pollTimeoutRef.current);
                pollTimeoutRef.current = null;
            }
        };
    }, [roomId, token, onUnauthorized]);


    if (status === "loading") return <p>Messages loading…</p>;
    if (status === "error") return <p>Failed to load messages</p>;
    if (status === "rateLimited") return <p>Slow down…</p>;

    return (
        <div>
            {messages.length === 0 && <p>No messages yet.</p>}

            {messages.map(msg => (
                <div key={msg.id}>
                    <strong>Anon</strong>
                    <p>{msg.text}</p>
                    <small>
                        {new Date(msg.created_at).toLocaleTimeString()}
                    </small>
                    <hr />
                </div>
            ))}
        </div>
    );
};

export default MessageLists;