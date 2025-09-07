import { useState, useEffect } from "react";
import io from "socket.io-client";

let socket;

export default function Home() {
  const [joined, setJoined] = useState(false);
  const [gender, setGender] = useState("male");
  const [lookingFor, setLookingFor] = useState("female");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    fetch("/api/socket"); // hit backend to start socket server
  }, []);

  const joinChat = () => {
    socket = io();

    socket.emit("join", { gender, lookingFor });

    socket.on("matched", () => {
      setJoined(true);
    });

    socket.on("receive", (msg) => {
      setMessages((prev) => [...prev, { from: "stranger", text: msg }]);
    });
  };

  const sendMessage = () => {
    if (message.trim() !== "") {
      socket.emit("message", message);
      setMessages((prev) => [...prev, { from: "you", text: message }]);
      setMessage("");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      {!joined ? (
        <div>
          <h2>Join Anonymous Chat</h2>
          <label>Your Gender:</label><br />
          <select onChange={(e) => setGender(e.target.value)} value={gender}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <br /><br />
          <label>Looking For:</label><br />
          <select
            onChange={(e) => setLookingFor(e.target.value)}
            value={lookingFor}
          >
            <option value="any">Any</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <br /><br />
          <button onClick={joinChat}>Join Chat</button>
        </div>
      ) : (
        <div>
          <h2>Chatting Now</h2>
          <div
            style={{
              border: "1px solid #ccc",
              padding: "1rem",
              height: "300px",
              overflowY: "scroll",
              marginBottom: "1rem",
              background: "#f7f7f7",
            }}
          >
            {messages.map((msg, index) => (
              <div key={index}>
                <b>{msg.from}:</b> {msg.text}
              </div>
            ))}
          </div>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            style={{ width: "70%", padding: "0.5rem" }}
          />
          <button onClick={sendMessage} style={{ padding: "0.5rem" }}>
            Send
          </button>
        </div>
      )}
    </div>
  );
}
