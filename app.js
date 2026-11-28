import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCSHUqAL13ToHuI_JJzmXn9p8IV7o5ax78",
  authDomain: "guardian-ai-df0e6.firebaseapp.com",
  projectId: "guardian-ai-df0e6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth();

let map, userMarker;
let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let cabHistory = JSON.parse(localStorage.getItem("cabHistory")) || [];

// 🔐 LOGIN
document.getElementById("loginBtn").onclick = async () => {
  try {
    const provider = new GoogleAuthProvider();

    const result = await signInWithPopup(auth, provider);

    const userName = result.user.displayName;
    const userEmail = result.user.email;

    // save profile
    localStorage.setItem("userProfile", JSON.stringify({
      name: userName,
      email: userEmail
    }));

    // show app
    document.getElementById("app").classList.remove("hidden");
    document.getElementById("loginBtn").style.display = "none";

    document.getElementById("userInfo").innerHTML =
      `<b>Name:</b> ${userName}<br><b>Email:</b> ${userEmail}`;

    initMap();

  } catch (error) {
    console.error(error);
    alert("Login failed: " + error.message);
  }
};

// 🗺️ MAP
function initMap() {
  map = L.map('map').setView([12.9716, 77.5946], 14);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

  navigator.geolocation.getCurrentPosition(pos => {
    updateLocation(pos.coords.latitude, pos.coords.longitude);
  });
}

function updateLocation(lat, lng) {
  map.setView([lat, lng], 15);

  if (userMarker) map.removeLayer(userMarker);

  userMarker = L.marker([lat, lng]).addTo(map)
    .bindPopup("You are here").openPopup();

  document.getElementById("status").innerText = "🟢 You are in a monitored safe area";
}

// 📍 TRACK
window.startTracking = () => {
  navigator.geolocation.watchPosition(pos => {
    updateLocation(pos.coords.latitude, pos.coords.longitude);
  });
};

// 📍 TEST
window.setDemoLocation = () => {
  updateLocation(12.969, 77.590);
};

// 🚨 SOS (WITH CAB DETAILS)
window.sendSOS = () => {
  navigator.geolocation.getCurrentPosition(pos => {
    const link = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;

    const cab = document.getElementById("cabNumber")?.value || "N/A";
    const phone = document.getElementById("driverPhone")?.value || "N/A";

    const msg =
      `🚨 EMERGENCY\nLocation: ${link}\nCab: ${cab}\nDriver: ${phone}`;

    if (contacts.length > 0) {
      window.open(`sms:${contacts[0]}?body=${encodeURIComponent(msg)}`);
    } else {
      alert("Add emergency contact first!");
    }
  });
};

// 📞 CONTACTS
window.addContact = () => {
  const input = document.getElementById("contactInput").value;
  if (!input) return;

  contacts.push(input);
  localStorage.setItem("contacts", JSON.stringify(contacts));
  renderContacts();
};

function renderContacts() {
  const box = document.getElementById("contacts");

  box.innerHTML = "<h4>Saved Contacts:</h4>";

  contacts.forEach(c => {
    box.innerHTML += `<p>📞 ${c}</p>`;
  });
}

// 🚗 CAB DETAILS
window.handleModeChange = () => {
  const mode = document.getElementById("mode").value;
  document.getElementById("cabDetails").style.display =
    mode === "Cab" ? "block" : "none";
};

window.saveCabDetails = () => {
  const cab = document.getElementById("cabNumber").value;
  const phone = document.getElementById("driverPhone").value;

  if (!cab || !phone) return alert("Fill details");

  cabHistory.push({ cab, phone });
  localStorage.setItem("cabHistory", JSON.stringify(cabHistory));

  renderCabHistory();
};

function renderCabHistory() {
  const box = document.getElementById("cabHistory");
  box.innerHTML = "<h4>Saved Trips</h4>";

  cabHistory.forEach(c => {
    box.innerHTML += `<p>${c.cab} - ${c.phone}</p>`;
  });
}

// 🤖 CHAT (WORKING)
window.sendMessage = () => {
  const inputBox = document.getElementById("chatInput");
  const input = inputBox.value.trim();
  const box = document.getElementById("chatBox");

  if (!input) return;

  box.innerHTML += `<p><b>You:</b> ${input}</p>`;

  inputBox.value = "";

  let reply = "";

  const text = input.toLowerCase();

  if (text.includes("following") || text.includes("scared")) {
    reply = "Stay calm. Move to a crowded or well-lit area immediately. I'm here with you.";
  }
  else if (text.includes("cab")) {
    reply = "Share your cab details and stay on a call with someone you trust.";
  }
  else if (text.includes("help")) {
    reply = "You are not alone. Press SOS if you feel unsafe. I'm here.";
  }
  else if (text.includes("safe")) {
    reply = document.getElementById("status").innerText || "Checking your safety...";
  }
  else {
    reply = "Tell me what's happening. I'll help you stay safe.";
  }

  setTimeout(() => {
    box.innerHTML += `<p><b>AI:</b> ${reply}</p>`;
    box.scrollTop = box.scrollHeight;
  }, 600);
};

// 📞 FAKE CALL
window.fakeCall = () => {
  alert("📞 Incoming call...");

  const lines = [
    "Hey where are you?",
    "Are you safe?",
    "Share your location now.",
    "Stay on the call."
  ];

  let i = 0;
  function speak() {
    if (i >= lines.length) return;
    speechSynthesis.speak(new SpeechSynthesisUtterance(lines[i]));
    i++;
    setTimeout(speak, 3000);
  }
  speak();
};

// 🔁 NAVIGATION (FIXED)
window.showMain = () => {
  document.getElementById("main").style.display = "block";
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("chatSection").style.display = "none";
};

window.showDashboard = () => {
  document.getElementById("main").style.display = "none";
  document.getElementById("dashboard").style.display = "block";
  document.getElementById("chatSection").style.display = "none";

  loadUserProfile();
  renderContacts();
};

window.toggleChat = () => {
  document.getElementById("main").style.display = "none";
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("chatSection").style.display = "block";
};
function loadUserProfile() {
  const data = JSON.parse(localStorage.getItem("userProfile"));

  if (data) {
    document.getElementById("userInfo").innerHTML =
      `<b>Name:</b> ${data.name}<br><b>Email:</b> ${data.email}`;
  }
}