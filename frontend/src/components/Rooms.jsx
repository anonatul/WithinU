import { useState, useEffect } from "react";
import fetchRooms from "../api/room";
import MessageLists from "./MessageLists";

const Rooms = ({ token, onUnauthorized }) => {
    const [status, setStatus] = useState("loading");
    const [rooms, setRooms] = useState([]);
    const [selectedRoomId, setSelectedRoomId] = useState(null);

    useEffect(() => {
        async function listRooms() {
            try {
                const response = await fetchRooms(token);
                if (response.status === 401) {
                    onUnauthorized();
                    return;
                }

                if (response.status === 429) {
                    setStatus("rateLimited");
                    return;
                }

                if (response.status === 204) {
                    setStatus("empty");
                    return;
                }

                if (!response.ok) {
                    setStatus("error");
                    return;
                }
                const rooms = await response.json();
                setRooms(rooms);
                setStatus("ready");
            } catch (error) {
                setStatus("error");
            }
        }

        listRooms();
    }, [token, onUnauthorized]);

    if (status === "loading") return <p>Loading rooms...</p>;
    if (status === "error") return <p>Failed to load rooms</p>;
    if (status === "rateLimited") return <p>Slow down</p>;
    if (status === "empty") return <p>No Rooms are there!!</p>;

    return (
        <>
            {rooms.map((room) => (
                <button key={room.id} onClick={() => setSelectedRoomId(room.id)} >
                    {room.name}
                </button>
            ))}

            {selectedRoomId && (
                <MessageLists
                    roomId={selectedRoomId}
                    token={token}
                    onUnauthorized={onUnauthorized}
                />
            )}
        </>
    );
};

export default Rooms;