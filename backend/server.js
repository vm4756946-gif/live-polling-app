const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let rooms = {};

app.post("/create", (req, res) => {
  const { question, options } = req.body;
  const code = uuidv4().slice(0, 6).toUpperCase();
  rooms[code] = { question, options, votes: Array(options.length).fill(0) };
  res.json({ code });
});

app.get("/room/:code", (req, res) => {
  const room = rooms[req.params.code];
  if (!room) return res.status(404).json({ error: "Room not found" });
  res.json(room);
});

app.post("/room/:code/vote", (req, res) => {
  const room = rooms[req.params.code];
  if (!room) return res.status(404).json({ error: "Room not found" });
  const { answer } = req.body;
  room.votes[answer]++;
  io.emit("update", room);
  res.json(room);
});

const PORT = 5000;
server.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
