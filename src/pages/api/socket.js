// pages/api/socket.js

import { Server } from "socket.io";

let users = [];

export default function handler(req, res) {
  if (res.socket.server.io) {
    res.end();
    return;
  }

  const io = new Server(res.socket.server);
  res.socket.server.io = io;

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join", ({ gender, lookingFor }) => {
      socket.data.gender = gender;
      socket.data.lookingFor = lookingFor;

      const match = users.find(
        (user) =>
          user.lookingFor === gender &&
          (lookingFor === "any" || user.gender === lookingFor)
      );

      if (match) {
        socket.data.partnerId = match.id;
        match.partnerId = socket.id;

        io.to(socket.id).emit("matched");
        io.to(match.id).emit("matched");

        users = users.filter((u) => u.id !== match.id);
      } else {
        users.push({ id: socket.id, gender, lookingFor });
      }
    });

    socket.on("message", (msg) => {
      const partnerId = socket.data.partnerId;
      if (partnerId) {
        io.to(partnerId).emit("receive", msg);
      }
    });

    socket.on("disconnect", () => {
      console.log("Disconnected:", socket.id);
      users = users.filter((u) => u.id !== socket.id);

      const partnerId = socket.data.partnerId;
      if (partnerId) {
        io.to(partnerId).emit("receive", "Stranger disconnected.");
      }
    });
  });

  res.end();
}
