import { useState, useEffect } from "react";
import fetchRooms from "../api/room";
import MessageLists from "./MessageLists";

function getGreeting() {
    const h = new Date().getHours();
    if (h < 5) return "late night huh?";
    if (h < 12) return "good morning";
    if (h < 17) return "good afternoon";
    if (h < 21) return "good evening";
    return "late night huh?";
}

const ACCENTS = [
  { bg: "bg-mauve/15", border: "border-mauve/30", dot: "bg-mauve" },
  { bg: "bg-blue/15", border: "border-blue/30", dot: "bg-blue" },
  { bg: "bg-sapphire/15", border: "border-sapphire/30", dot: "bg-sapphire" },
  { bg: "bg-teal/15", border: "border-teal/30", dot: "bg-teal" },
  { bg: "bg-green/15", border: "border-green/30", dot: "bg-green" },
  { bg: "bg-peach/15", border: "border-peach/30", dot: "bg-peach" },
  { bg: "bg-pink/15", border: "border-pink/30", dot: "bg-pink" },
  { bg: "bg-flamingo/15", border: "border-flamingo/30", dot: "bg-flamingo" },
];

const Rooms = ({ token, socket, connected, onUnauthorized }) => {
    const [status, setStatus] = useState("loading");
    const [rooms, setRooms] = useState([]);
    const [selectedRoomId, setSelectedRoomId] = useState(null);

    const selectedRoom = rooms.find(r => r.id === selectedRoomId);

    useEffect(() => {
        async function listRooms() {
            try {
                const response = await fetchRooms(token);
                if (response.status === 401) { onUnauthorized(); return; }
                if (response.status === 429) { setStatus("rateLimited"); return; }
                if (response.status === 204) { setRooms([]); setStatus("ready"); return; }
                if (!response.ok) { setStatus("error"); return; }
                const data = await response.json();
                setRooms(data);
                setStatus("ready");
            } catch {
                setStatus("error");
            }
        }
        listRooms();
    }, [token, onUnauthorized]);

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-subtext-0 text-sm">Loading rooms…</p>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="bg-red/10 border border-red/20 rounded-xl px-6 py-4 text-center">
                    <p className="text-red font-medium text-sm">Failed to load rooms</p>
                </div>
            </div>
        );
    }

    if (status === "rateLimited") {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="bg-yellow/10 border border-yellow/20 rounded-xl px-6 py-4 text-center">
                    <p className="text-yellow font-medium text-sm">Slow down — try again in a moment</p>
                </div>
            </div>
        );
    }

    /* Chat view */
    if (selectedRoomId) {
        return (
            <div className="h-screen flex flex-col bg-crust">
                <header className="shrink-0 bg-mantle border-b border-surface-2 px-4 py-3 flex items-center gap-3">
                    <button
                        onClick={() => setSelectedRoomId(null)}
                        className="p-1.5 -ml-1 rounded-lg hover:bg-surface-1 transition-colors text-subtext-0 hover:text-text cursor-pointer"
                        aria-label="Back to rooms"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <div className="w-px h-5 bg-surface-2" />
                    <div className="min-w-0 flex-1">
                        <h2 className="text-text font-semibold text-sm truncate">{selectedRoom?.name ?? "Room"}</h2>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green" />
                            <p className="text-green text-[11px] font-medium">live</p>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-hidden">
                    <MessageLists
                        roomId={selectedRoomId}
                        token={token}
                        socket={socket}
                        connected={connected}
                        onUnauthorized={onUnauthorized}
                    />
                </div>
            </div>
        );
    }

    /* Room list */
    return (
        <div className="min-h-screen bg-crust">
            <header className="sticky top-0 z-10 bg-crust border-b border-surface-2">
                <div className="max-w-2xl mx-auto px-4 py-5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-linear-to-br from-mauve to-blue flex items-center justify-center">
                        <span className="text-sm font-extrabold text-crust">W</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-text leading-tight">{getGreeting()}</h1>
                        <p className="text-subtext-0 text-xs">{rooms.length} room{rooms.length !== 1 && "s"} active</p>
                    </div>
                </div>
            </header>

            <main className="max-w-2xl mx-auto px-4 py-4 space-y-2">
                {rooms.length === 0 && (
                    <div className="text-center py-8">
                        <p className="text-subtext-0 text-sm">no rooms yet</p>
                    </div>
                )}

                {rooms.map((room, i) => {
                    const accent = ACCENTS[i % ACCENTS.length];
                    return (
                        <button
                            key={room.id}
                            onClick={() => setSelectedRoomId(room.id)}
                            className="w-full flex items-center gap-4 rounded-xl px-4 py-3.5
                                       bg-mantle border border-surface-2
                                       hover:bg-surface-0 hover:border-overlay-0/40
                                       transition-colors cursor-pointer group"
                        >
                            <div className={`shrink-0 w-10 h-10 rounded-xl ${accent.bg} ${accent.border} border flex items-center justify-center`}>
                                <div className={`w-2.5 h-2.5 rounded-full ${accent.dot}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <span className="block text-left text-text font-medium text-sm group-hover:text-lavender transition-colors truncate">
                                    {room.name}
                                </span>
                                <span className="block text-left text-overlay-2 text-[11px] mt-0.5">tap to join</span>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-overlay-1 group-hover:text-lavender transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    );
                })}
            </main>
        </div>
    );
};

export default Rooms;