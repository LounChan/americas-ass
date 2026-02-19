async function loadRanking() {
  const res = await fetch("http://127.0.0.1:8000/ranking/");
  const data = await res.json();

  const container = document.getElementById("ranking-list");
  if (!container) return;
  container.innerHTML = "";

  data.forEach((v, index) => {
    const div = document.createElement("div");
    div.className = "ranking-item";
    div.innerHTML = `
      <h4>#${index + 1} — ${v.title}</h4>
      <p>${v.likes} likes</p>
    `;
    container.appendChild(div);
  });
}

async function loadTopChatters() {
  const res = await fetch("http://127.0.0.1:8000/top-chatters/");
  const data = await res.json();

  const container = document.getElementById("top-chatters-list");
  if (!container) return;
  container.innerHTML = "";

  data.forEach((u, index) => {
    const div = document.createElement("div");
    div.className = "ranking-item";
    div.innerHTML = `
      <h4>#${index + 1} — ${u.username}</h4>
      <p>Messages: ${u.messages_sent} — Level: ${u.level} — XP: ${u.xp}</p>
    `;
    container.appendChild(div);
  });
}

loadRanking();
loadTopChatters();
setInterval(loadRanking, 5000);
setInterval(loadTopChatters, 5000);