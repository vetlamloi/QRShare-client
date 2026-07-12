import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";

const socket = io("https://qrshare-server.onrender.com");

export default function Join() {
  const { roomId } = useParams();

  const [text, setText] = useState("");
  const [received, setReceived] = useState("");

  useEffect(() => {
    socket.emit("join-room", roomId);

    socket.on("receive", (msg) => {
      setReceived(msg);
    });

    return () => {
      socket.off("receive");
    };
  }, [roomId]);

  const send = () => {
    if (!text.trim()) return;

    socket.emit("send", {
      roomId,
      message: text,
    });

    setText("");
  };

  const isLink = (str) => {
    return /^https?:\/\/.+/i.test(str);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow p-8 w-[420px]">

        <h1 className="text-3xl font-bold text-center mb-6">
          QRShare
        </h1>

        <div className="mb-4 text-green-600 font-semibold text-center">
          Connected
        </div>

        <textarea
            className="border rounded w-full p-3 h-28 resize-none"
            placeholder="Nhập text hoặc link..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
                }
            }}
        />

        <button
          onClick={send}
          className="mt-3 w-full bg-blue-600 text-white rounded p-3 hover:bg-blue-700"
        >
          Send
        </button>

        <div className="mt-6 border rounded p-4 min-h-[100px] break-all">
          {received || "Waiting..."}
        </div>

        {received && (
          <>
            <button
              onClick={() => navigator.clipboard.writeText(received)}
              className="mt-3 w-full bg-gray-700 text-white rounded p-3"
            >
              Copy
            </button>

            {isLink(received) && (
              <a
                href={received}
                target="_blank"
                rel="noreferrer"
                className="block mt-3 w-full bg-green-600 text-white rounded p-3 text-center"
              >
                Open Link
              </a>
            )}
          </>
        )}

      </div>
    </div>
  );
}