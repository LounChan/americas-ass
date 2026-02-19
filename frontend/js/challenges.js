const API_BASE = "http://127.0.0.1:8000";

async function loadVideos() {
  const res = await fetch(`${API_BASE}/ranking/`);
  const videos = await res.json();

  const container = document.getElementById("video-list");
  if (!container) return;

  container.innerHTML = "";

  videos.forEach((v) => {
    const div = document.createElement("div");
    div.className = "video-item";

    const videoSource = v.file_path
      ? `${API_BASE}${v.file_path}`   // ex: http://127.0.0.1:8000/uploads/xxx.mp4
      : v.tiktok_url;

    div.innerHTML = `
      <div class="video-card">
        ${
          v.file_path
            ? `<video src="${videoSource}" controls></video>`
            : `<iframe src="${videoSource}" frameborder="0"></iframe>`
        }

        <h3>${v.title}</h3>
        <p>${v.description}</p>

        <div class="video-actions">
          <button onclick="likeVideo(${v.id})" class="like-btn">❤️ Like</button>
          <span id="likes-${v.id}" class="like-count">${v.likes}</span>
        </div>
      </div>
    `;

    container.appendChild(div);
  });
}

async function uploadVideo() {
  const { walletAddress } = window.getWalletInfo();
  if (!walletAddress) {
    alert("Connecte ton wallet pour uploader un challenge.");
    return;
  }

  const title = document.getElementById("video-title").value.trim();
  const description = document.getElementById("video-description").value.trim();
  const file = document.getElementById("video-file").files[0];
  const tiktok = document.getElementById("video-tiktok").value.trim();

  if (!title) {
    alert("Le titre est obligatoire.");
    return;
  }

  if (!file && !tiktok) {
    alert("Tu dois uploader une vidéo OU fournir un lien TikTok.");
    return;
  }

  const formData = new FormData();
  formData.append("title", title);
  formData.append("description", description);
  formData.append("creator_wallet", walletAddress);

  if (file) formData.append("file", file);
  if (tiktok) formData.append("tiktok_url", tiktok);

  const res = await fetch(`${API_BASE}/videos/`, {
    method: "POST",
    body: formData,
  });

  await res.json();

  alert("Vidéo uploadée !");
  loadVideos();
}

const uploadBtn = document.getElementById("upload-btn");
if (uploadBtn) {
  uploadBtn.addEventListener("click", uploadVideo);
}

loadVideos();
setInterval(loadVideos, 8000);