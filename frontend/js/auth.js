const walletStatus = document.getElementById("wallet-status");
const connectPhantomBtn = document.getElementById("connect-phantom");
const walletInput = document.getElementById("wallet-input");
const walletSaveBtn = document.getElementById("wallet-save");
const chatSection = document.getElementById("chat-section");

let walletAddress = localStorage.getItem("wallet_address") || null;
let username = localStorage.getItem("username") || null;

function updateUI() {
  if (!walletStatus || !chatSection) return;

  if (walletAddress) {
    walletStatus.textContent = `Connecté avec: ${walletAddress}`;
    chatSection.style.display = "block";
  } else {
    walletStatus.textContent = "Connecte ton wallet pour accéder au chat (holders $ASS uniquement).";
    chatSection.style.display = "none";
  }
}

async function registerOnBackend() {
  if (!walletAddress) return;
  if (!username) {
    username = "User" + Math.floor(Math.random() * 9999);
    localStorage.setItem("username", username);
  }

  const formData = new FormData();
  formData.append("wallet_address", walletAddress);
  formData.append("username", username);

  await fetch("http://127.0.0.1:8000/register/", {
    method: "POST",
    body: formData,
  });
}

if (connectPhantomBtn) {
  connectPhantomBtn.addEventListener("click", async () => {
    const provider = window.solana;
    if (!provider || !provider.isPhantom) {
      alert("Phantom Wallet non détecté. Installe l'extension.");
      return;
    }

    try {
      const resp = await provider.connect();
      walletAddress = resp.publicKey.toString();
      localStorage.setItem("wallet_address", walletAddress);
      await registerOnBackend();
      updateUI();
      window.initChat && window.initChat();
    } catch (e) {
      console.error(e);
    }
  });
}

if (walletSaveBtn) {
  walletSaveBtn.addEventListener("click", async () => {
    const addr = walletInput.value.trim();
    if (!addr) return;
    walletAddress = addr;
    localStorage.setItem("wallet_address", walletAddress);
    await registerOnBackend();
    updateUI();
    window.initChat && window.initChat();
  });
}

updateUI();
window.getWalletInfo = () => ({ walletAddress, username });