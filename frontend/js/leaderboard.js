const API_BASE = "http://127.0.0.1:8000";

function truncateWallet(addr) {
  if (!addr) return "";
  return addr.slice(0, 4) + "..." + addr.slice(-4);
}

function renderLeaderboard(containerId, data) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  data.forEach((u) => {
    const div = document.createElement("div");
    div.className = "leaderboard-item";

    const avatarStyle = `background:${u.avatar.color};`;

    div.innerHTML = `
      <div class="leaderboard-rank">#${u.rank}</div>
      <div class="leaderboard-badge">${u.badge}</div>
      <div class="leaderboard-avatar" style="${avatarStyle}">
        ${u.avatar.initials}
      </div>
      <div class="leaderboard-info">
        <div class="leaderboard-username">${u.username}</div>
        <div class="leaderboard-wallet">${truncateWallet(u.wallet_address)}</div>
        <div class="leaderboard-stats">
          ${u.likes_received !== undefined ? `<span>Likes: ${u.likes_received}</span>` : ""}
          ${u.messages_sent !== undefined ? `<span>Messages: ${u.messages_sent}</span>` : ""}
          ${u.level !== undefined ? `<span>Lv.${u.level}</span>` : ""}
          ${u.xp !== undefined ? `<span>XP: ${u.xp}</span>` : ""}
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

async function loadGlobalLeaderboard() {
  const res = await fetch(`${API_BASE}/leaderboard/global/`);
  const data = await res.json();
  renderLeaderboard("leaderboard-global", data);
}

async function loadLikesLeaderboard() {
  const res = await fetch(`${API_BASE}/leaderboard/likes/`);
  const data = await res.json();
  renderLeaderboard("leaderboard-likes", data);
}

async function loadChattersLeaderboard() {
  const res = await fetch(`${API_BASE}/leaderboard/chatters/`);
  const data = await res.json();
  renderLeaderboard("leaderboard-chatters", data);
}

async function loadLevelsLeaderboard() {
  const res = await fetch(`${API_BASE}/leaderboard/levels/`);
  const data = await res.json();
  renderLeaderboard("leaderboard-levels", data);
}

window.loadGlobalLeaderboard = loadGlobalLeaderboard;

loadGlobalLeaderboard();
loadLikesLeaderboard();
loadChattersLeaderboard();
loadLevelsLeaderboard();

setInterval(loadGlobalLeaderboard, 10000);
setInterval(loadLikesLeaderboard, 10000);
setInterval(loadChattersLeaderboard, 10000);
setInterval(loadLevelsLeaderboard, 10000);