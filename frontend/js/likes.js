function getWallet() {
  const walletAddress = localStorage.getItem("wallet_address");
  const username = localStorage.getItem("username") || "Anon";
  return { walletAddress, username };
}

async function likeVideo(videoId) {
  const { walletAddress } = getWallet();

  if (!walletAddress) {
    alert("Tu dois connecter ton wallet pour liker.");
    return;
  }

  try {
    const res = await fetch(`http://127.0.0.1:8000/videos/${videoId}/like`, {
      method: "POST",
    });

    const data = await res.json();

    if (data.error) {
      console.error(data.error);
      return;
    }

    const likeCountEl = document.querySelector(`#likes-${videoId}`);
    if (likeCountEl) {
      likeCountEl.textContent = data.likes_count;
    }

  } catch (err) {
    console.error("Erreur lors du like :", err);
  }
}

let likeSocket = null;

function initLikeSocket() {
  likeSocket = new WebSocket("ws://127.0.0.1:8000/ws/chat");

  likeSocket.onmessage = (event) => {
    const data = event.data;

    if (data.startsWith("LIKE_UPDATE:")) {
      const parts = data.split(":");
      const videoId = parts[1];
      const likes = parts[2];

      const likeCountEl = document.querySelector(`#likes-${videoId}`);
      if (likeCountEl) {
        likeCountEl.textContent = likes;
      }

      if (window.loadRanking) window.loadRanking();
      if (window.loadTopChatters) window.loadTopChatters();
      if (window.loadGlobalLeaderboard) window.loadGlobalLeaderboard();
    }
  };
}

initLikeSocket();