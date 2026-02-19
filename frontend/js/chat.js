let ws = null;
let avatarData = null;
let xp = 0;
let level = 1;

const chatWindow = document.getElementById("chat-window");
const chatInput = document.getElementById("chat-message");
const sendBtn = document.getElementById("send-btn");
const userCount = document.getElementById("user-count");
const reactionButtons = document.querySelectorAll(".reaction-btn");

function generateAvatarData(name) {
  const colors = ["#ff003c", "#00aaff", "#ffcc00", "#00ff99", "#ff00ff"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const initials = name.slice(0, 2).toUpperCase();
  return { color, initials };
}

function gainXP(amount = 1) {
  xp += amount;
  level = Math.floor(xp / 10) + 1;
}

function setupWebSocket(walletAddress, username) {
  if (!walletAddress || !chatWindow) return;

  avatarData = generateAvatarData(username);

  ws = new WebSocket(
    `ws://127.0.0.1:8000/ws/chat?wallet=${encodeURIComponent(walletAddress)}&username=${encodeURIComponent(username)}`
  );

  ws.onmessage = (event) => {
    const data = event.data;

    if (data.startsWith("SYS:CONNECT:")) {
      const count = data.split(":")[2];
      if (userCount) userCount.textContent = count + " connectés";
      return;
    }

    if (data.startsWith("SYS:NOTIF:")) {
      const notif = document.createElement("div");
      notif.className = "chat-notif";
      notif.textContent = data.replace("SYS:NOTIF:", "");
      chatWindow.appendChild(notif);
      chatWindow.scrollTop = chatWindow.scrollHeight;
      return;
    }

    const msg = document.createElement("div");
    msg.className = "chat-message";
    msg.innerHTML = data;
    chatWindow.appendChild(msg);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  };
}

function sendMessage() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  if (!chatInput || chatInput.value.trim() === "") return;

  const { walletAddress, username } = window.getWalletInfo();
  if (!walletAddress) return;

  gainXP(1);

  const payload = `
    <div class="chat-line">
      <div class="avatar" style="background:${avatarData.color}">
        ${avatarData.initials}
      </div>
      <div class="chat-content">
        <div class="chat-meta">
          <span class="chat-username">${username}</span>
          <span class="chat-level">Lv.${level}</span>
        </div>
        <div class="chat-text">${chatInput.value.trim()}</div>
      </div>
    </div>
  `;

  ws.send(payload);
  chatInput.value = "";
}

if (sendBtn) {
  sendBtn.addEventListener("click", sendMessage);
}
if (chatInput) {
  chatInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") sendBtn.click();
  });
}

reactionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const emoji = btn.dataset.emoji;
    if (!chatInput) return;
    chatInput.value = (chatInput.value + " " + emoji).trim();
    chatInput.focus();
  });
});

window.initChat = () => {
  const { walletAddress, username } = window.getWalletInfo();
  if (walletAddress && !ws) {
    setupWebSocket(walletAddress, username || "Anon");
  }
};

window.initChat();