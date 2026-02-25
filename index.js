const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let users = {}; // username -> socket.id

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins with username
  socket.on("join", (username) => {
    users[username] = socket.id;
    socket.username = username;

    // Send updated online users list
    io.emit("onlineUsers", Object.keys(users));
  });

  // Private message
  socket.on("privateMessage", ({ to, message }) => {
    const receiverSocketId = users[to];

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("privateMessage", {
        from: socket.username,
        message,
      });
    }
  });

  // On disconnect
  socket.on("disconnect", () => {
    delete users[socket.username];
    io.emit("onlineUsers", Object.keys(users));
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});

