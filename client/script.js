 const socket = io("https://realtime-chat-app-m1ki.onrender.com");

const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");
const notifySound = new Audio(
  "https://www.soundjay.com/buttons/sounds/button-3.mp3"
);


let joined = false;

function joinChat() {

    if (joined) return;

    const username =
    document.getElementById("username").value || "Anonymous";

    console.log("JOIN SENT");

    socket.emit("join_chat", username);

    joined = true;
}

function sendMessage() {
    console.log("JOIN CHAT CALLED");
    joinChat();
const text = input.value;
const username =
document.getElementById("username").value || "Anonymous";

if (!text.trim()) return;

socket.emit("send_message", {
    user: username,
    message: text
});

input.value = "";
socket.emit("stop_typing");

}

// Old Messages Load
socket.on("chat_history", (history) => {
messages.innerHTML = "";

history.forEach((msg) => {
    const div = document.createElement("div");


    div.classList.add("message");

    const currentUser =
document.getElementById("username").value;

if (msg.user === currentUser) {
    div.classList.add("sent");
} else {
    div.classList.add("received");
}

    const time = msg.createdAt
        ? new Date(msg.createdAt).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
          })
        : "";

    div.innerText = `${msg.user}: ${msg.message} (${time})`;

    messages.appendChild(div);
});

messages.scrollTop = messages.scrollHeight;

});

// New Messages
socket.on("receive_message", (msg) => {
    notifySound.play();
    console.log(msg.createdAt);
console.log(new Date(msg.createdAt));
const div = document.createElement("div");
div.classList.add("message");
const currentUser =
    document.getElementById("username").value;

if (msg.user === currentUser) {
    div.classList.add("sent");
} else {
    div.classList.add("received");
}

const time = msg.createdAt
    ? new Date(msg.createdAt).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
      })
    : new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
      });

div.innerText = `${msg.user}: ${msg.message} (${time})`;

messages.appendChild(div);

messages.scrollTop = messages.scrollHeight;

});
input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        sendMessage();
    }
});

socket.on("online_users", (count) => {
    document.getElementById("onlineUsers").innerHTML =
        `🟢 ${count} Users Online`;
});

const usernameInput = document.getElementById("username");

input.addEventListener("input", () => {

    const username =
        usernameInput.value || "Anonymous";

    if (input.value.trim() !== "") {
        socket.emit("typing", username);
    } else {
        socket.emit("stop_typing");
    }

});

socket.on("user_typing", (username) => {
    document.getElementById("typingStatus").innerText =
        `${username} is typing...`;
});

socket.on("user_stop_typing", () => {
    document.getElementById("typingStatus").innerText = "";
});

socket.on("user_joined", (username) => {

    console.log("JOIN EVENT:", username);

    const div = document.createElement("div");
    div.style.textAlign = "center";
    div.style.color = "gray";

    div.innerText = `${username} joined the chat`;

    messages.appendChild(div);
});

socket.on("user_left", (username) => {

    console.log("LEFT EVENT:", username);

    const div = document.createElement("div");
    div.style.textAlign = "center";
    div.style.color = "gray";

    div.innerText = `${username} left the chat`;

    messages.appendChild(div);
});



const darkBtn = document.getElementById("darkModeBtn");

if (darkBtn) {
    darkBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark");
    });
}


function addEmoji(emoji) {
    document.getElementById("messageInput").value += emoji;
}

function clearChat() {

    const ok = confirm(
        "Are you sure you want to clear all chats?"
    );

    if (!ok) return;

    console.log("Delete Clicked");

    socket.emit("clear_chat");
}

document.getElementById("emojiBtn")
.addEventListener("click", () => {

    const bar =
    document.getElementById("emojiBar");

    if (bar.style.display === "none") {
        bar.style.display = "flex";
    } else {
        bar.style.display = "none";
    }

});

socket.on("chat_cleared", () => {
    messages.innerHTML = "";
});


