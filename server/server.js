const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const Message = require("./models/Message");

const app = express();
let onlineUsers = 0;

// MongoDB Atlas Connection
mongoose.connect(
  "mongodb://raghavgupta805288_db_user:Raghav1234@ac-mipouux-shard-00-00.vo5oin3.mongodb.net:27017,ac-mipouux-shard-00-01.vo5oin3.mongodb.net:27017,ac-mipouux-shard-00-02.vo5oin3.mongodb.net:27017/chatdb?ssl=true&replicaSet=atlas-vv65kx-shard-0&authSource=admin&appName=Cluster0"
)
.then(() => {
  console.log("✅ MongoDB Connected");
})
.catch((err) => {
  console.log("❌ MongoDB Error:");
  console.log(err);
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("🚀 Real-Time Chat Server Running");
});


io.on("connection", (socket) => {

  onlineUsers++;
  io.emit("online_users", onlineUsers);

  socket.on("join_chat", (username) => {

    console.log("USER JOINED:", username);

  socket.username = username;

  socket.broadcast.emit(
    "user_joined",
    username
  );

  });

  console.log("🟢 User Connected:", socket.id);

  Message.find()
    .sort({ createdAt: 1 })
    .then((messages) => {
      socket.emit("chat_history", messages);
    })
    .catch((err) => {
      console.log("History Error:", err);
    });

    socket.on("typing", (username) => {
  socket.broadcast.emit("user_typing", username);
});

socket.on("stop_typing", () => {
  socket.broadcast.emit("user_stop_typing");
});

  socket.on("send_message", async (data) => {
    console.log("📩 Message:", data);
    

    try {
      const newMessage = new Message(
    

        {
        user: data.user || "Anonymous",
        message: data.message || data,
      });

      await newMessage.save();

      io.emit("receive_message", {
        ...data,
        createdAt: newMessage.createdAt
      });

    } catch (err) {
      console.log("❌ Save Error:", err);
    }
  });

  socket.on("clear_chat", async () => {
  try {

    await Message.deleteMany({});

    io.emit("chat_cleared");

    console.log("🗑️ Chat Cleared");

  } catch (err) {
    console.log("❌ Clear Chat Error:", err);
  }
  });
  
socket.on("disconnect", () => {

  if (socket.username) {
    io.emit("user_left", socket.username);
  }

  onlineUsers--;

  if (onlineUsers < 0) {
    onlineUsers = 0;
  }

  io.emit("online_users", onlineUsers);

  console.log("🔴 User Disconnected");

}); // disconnect close

}); // connection close  <-- YE LINE ADD KARO

const PORT = 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
