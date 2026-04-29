const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all for dev
    methods: ["GET", "POST"]
  }
});

let rooms = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join room
  socket.on("joinRoom", (roomId) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = { score: {} };
    }

    rooms[roomId].score[socket.id] = 0;

    io.to(roomId).emit("updateScores", rooms[roomId].score);
  });

  // Mole hit
  socket.on("hit", (roomId) => {
    if (rooms[roomId]) {
      rooms[roomId].score[socket.id]++;
      io.to(roomId).emit("updateScores", rooms[roomId].score);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// Game loop (send mole position)
setInterval(() => {
  let hole = Math.floor(Math.random() * 6) + 1;
  io.emit("moleMove", hole);
}, 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
