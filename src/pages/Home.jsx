import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import QRCode from "react-qr-code";

const socket = io("https://qrshare-server.onrender.com");

export default function Home() {
  const [roomId, setRoomId] = useState("");
  const [message, setMessage] = useState("");
  const [received, setReceived] = useState("");

  useEffect(() => {
    socket.emit("create-room");

    socket.on("room-created", (id) => {
      setRoomId(id);
    });

    socket.on("receive", (msg) => {
      setReceived(msg);
    });

    return () => {
      socket.off("room-created");
      socket.off("receive");
    };
  }, []);

  const send = () => {
    if (!message.trim()) return;

    socket.emit("send", {
      roomId,
      message,
    });

    setMessage("");
  };

  const copy = () => {
    navigator.clipboard.writeText(received);
  };

  const isLink = (text) => {
    return /^https?:\/\/.+/i.test(text);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow w-[420px]">

        <h1 className="text-3xl font-bold text-center mb-5">
          QRShare
        </h1>

        <div className="text-center text-green-600 mb-4">
          Connected
        </div>

        {roomId && (
          <div className="flex justify-center mb-5">
            <QRCode
              value={`${window.location.origin}/join/${roomId}`}
              size={200}
            />
          </div>
        )}

        <input
            className="border rounded w-full p-3 mb-3"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                 send();
              }
            }}
             placeholder="Text hoặc Link"
        />

        <button
          onClick={send}
          className="bg-blue-600 text-white w-full p-3 rounded"
        >
          Send
        </button>


        {received && (
          <div className="mt-5 border rounded p-3 break-all">

            <div>
              {received}
            </div>


            <button
              onClick={copy}
              className="mt-3 bg-gray-700 text-white w-full p-2 rounded"
            >
              Copy
            </button>


            {isLink(received) && (
              <a
                href={received}
                target="_blank"
                rel="noreferrer"
                className="block mt-3 bg-green-600 text-white text-center p-2 rounded"
              >
                Open Link
              </a>
            )}

          </div>
        )}

      </div>

    </div>
  );
}