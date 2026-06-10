let contacts = [];
let visible = false;
let watchId;

// ADD CONTACT
function addContact() {
  let name = document.getElementById("name").value.trim();
  let phone = document.getElementById("phone").value.trim();

  if (!name || !phone) return alert("Enter details");

  contacts.push({ name, phone });
  display();
}

// DISPLAY CONTACTS
function display() {
  let list = document.getElementById("list");
  list.innerHTML = "";

  contacts.forEach((c, i) => {
    let li = document.createElement("li");
    li.innerHTML = `${c.name} - ${c.phone}
    <button onclick="deleteContact(${i})">❌</button>`;
    list.appendChild(li);
  });
}

// DELETE
function deleteContact(i) {
  contacts.splice(i, 1);
  display();
}

// TOGGLE CONTACT VIEW
function toggleContacts() {
  visible = !visible;
  document.getElementById("contactCard").style.display =
    visible ? "block" : "none";
}

// SOS
function triggerSOS() {
  playAlarm();
  startTracking();
}

// ALARM
function playAlarm() {
  let audio = new Audio("https://www.soundjay.com/buttons/beep-01a.mp3");
  audio.loop = true;
  audio.play();
}

// LIVE TRACKING
function startTracking() {
  watchId = navigator.geolocation.watchPosition(pos => {
    let lat = pos.coords.latitude;
    let lon = pos.coords.longitude;

    // SEND TO BACKEND
    fetch("http://localhost:5000/send-sos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ contacts, lat, lon })
    });

    // SHOW MAP
    document.getElementById("map").innerHTML =
      `<iframe width="100%" height="250"
      src="https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed"></iframe>`;

    // SHOW NOTIFICATION
    showNotification(lat, lon);
  });
}

// NOTIFICATION
function showNotification(lat, lon) {
  let names = contacts.map(c => c.name).join(", ");

  document.getElementById("notifText").innerText =
    "Sent to: " + names;

  document.getElementById("locationLink").innerHTML =
    `<a href="https://maps.google.com/?q=${lat},${lon}" target="_blank">View Location</a>`;

  document.getElementById("notification").style.display = "block";
}

// SCREAM DETECTION
async function startScream() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const ctx = new AudioContext();
  const mic = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();

  mic.connect(analyser);

  const data = new Uint8Array(analyser.frequencyBinCount);

  function detect() {
    analyser.getByteFrequencyData(data);
    let vol = data.reduce((a, b) => a + b) / data.length;

    document.getElementById("volume").innerText = Math.floor(vol);
    document.getElementById("fill").style.width = vol + "%";

    if (vol > 160) {
      document.getElementById("status").innerText = "🚨 SCREAM!";
      document.getElementById("status").classList.add("alert");
      triggerSOS();
    } else {
      document.getElementById("status").innerText = "Listening...";
      document.getElementById("status").classList.remove("alert");
    }

    requestAnimationFrame(detect);
  }

  detect();
}

startScream();
let contacts = [];
let visible = false;
let watchId;

// ✅ ADD CONTACT (FIXED)
function addContact() {
  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!name || !phone) {
    alert("Enter both name and phone");
    return;
  }

  // 👉 IMPORTANT: Add +91 format for Twilio
  const formattedPhone = phone.startsWith("+") ? phone : "+91" + phone;

  contacts.push({ name, phone: formattedPhone });

  console.log("Contacts:", contacts);

  displayContacts();

  // clear inputs
  nameInput.value = "";
  phoneInput.value = "";
}

// ✅ DISPLAY CONTACTS (FIXED)
function displayContacts() {
  const list = document.getElementById("list");
  list.innerHTML = "";

  contacts.forEach((c, i) => {
    const li = document.createElement("li");

    li.innerHTML = `
      ${c.name} - ${c.phone}
      <button onclick="deleteContact(${i})">❌</button>
    `;

    list.appendChild(li);
  });
}

// DELETE CONTACT
function deleteContact(i) {
  contacts.splice(i, 1);
  displayContacts();
}

// TOGGLE VIEW
function toggleContacts() {
  visible = !visible;
  document.getElementById("contactCard").style.display =
    visible ? "block" : "none";
}

// 🚨 SOS
function triggerSOS() {
  if (contacts.length === 0) {
    alert("Add at least one contact first!");
    return;
  }

  playAlarm();
  startTracking();
}

// 🔊 ALARM
function playAlarm() {
  let audio = new Audio("https://www.soundjay.com/buttons/beep-01a.mp3");
  audio.loop = true;
  audio.play();
}

// 📡 LIVE TRACKING (FIXED)
function startTracking() {
  if (!navigator.geolocation) {
    alert("Geolocation not supported");
    return;
  }

  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      let lat = pos.coords.latitude;
      let lon = pos.coords.longitude;

      console.log("Location:", lat, lon);

      // ✅ SEND TO BACKEND
      fetch("http://localhost:5000/send-sos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contacts: contacts,
          lat: lat,
          lon: lon
        })
      })
        .then(res => res.json())
        .then(data => {
          console.log("SMS sent:", data);
        })
        .catch(err => {
          console.error("Error:", err);
        });

      // 🗺️ MAP
      document.getElementById("map").innerHTML =
        `<iframe width="100%" height="250"
        src="https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed"></iframe>`;

      // 📲 NOTIFICATION
      showNotification(lat, lon);
    },
    (err) => {
      console.error(err);
      alert("Location permission denied");
    },
    { enableHighAccuracy: true }
  );
}

// 📲 NOTIFICATION (FIXED)
function showNotification(lat, lon) {
  const notif = document.getElementById("notification");

  const names = contacts.map(c => c.name).join(", ");

  document.getElementById("notifText").innerText =
    "Sent to: " + names;

  document.getElementById("locationLink").innerHTML =
    `<a href="https://maps.google.com/?q=${lat},${lon}" target="_blank">View Location</a>`;

  notif.style.display = "block";
}

// 🎤 SCREAM DETECTION
async function startScream() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const ctx = new AudioContext();
    const mic = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();

    mic.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);

    function detect() {
      analyser.getByteFrequencyData(data);

      let vol = data.reduce((a, b) => a + b) / data.length;

      document.getElementById("volume").innerText = Math.floor(vol);
      document.getElementById("fill").style.width = vol + "%";

      if (vol > 160) {
        document.getElementById("status").innerText = "🚨 SCREAM!";
        document.getElementById("status").classList.add("alert");

        triggerSOS();
      } else {
        document.getElementById("status").innerText = "Listening...";
        document.getElementById("status").classList.remove("alert");
      }

      requestAnimationFrame(detect);
    }

    detect();
  } catch (err) {
    console.log("Mic permission denied");
  }
}

startScream();
function test() {
  alert("Button working ✅");
}
setInterval(() => {
  navigator.geolocation.getCurrentPosition((pos) => {
    socket.emit("send-location", {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude
    });
  });
}, 5000); // every 5 sec
await client.messages.create({
  body: message,
  from: "whatsapp:+14155238886",
  to: "whatsapp:+91XXXXXXXXXX"
});
navigator.mediaDevices.getUserMedia({ video: true, audio: true })
  .then(stream => {
    const recorder = new MediaRecorder(stream);
    recorder.start();
  });
fetch(`https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lon}&radius=2000&type=hospital&key=API_KEY`)
let audio = new Audio("alarm.mp3");
audio.play();
window.addEventListener("devicemotion", (e) => {
  if (e.acceleration.x > 15) {
    triggerSOS();
  }
});
const recognition = new webkitSpeechRecognition();
recognition.onresult = (e) => {
  if (e.results[0][0].transcript.includes("help")) {
    triggerSOS();
  }
};
recognition.start();
async function startScreamDetection() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioContext = new AudioContext();
  const mic = audioContext.createMediaStreamSource(stream);

  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;

  mic.connect(analyser);

  const data = new Uint8Array(analyser.frequencyBinCount);

  function detect() {
    analyser.getByteFrequencyData(data);

    let volume = data.reduce((a, b) => a + b) / data.length;

    // 👇 Update UI
    document.getElementById("volume").innerText = Math.floor(volume);

    if (volume > 160) {
      document.getElementById("status").innerText = "🚨 SCREAM DETECTED!";
      document.getElementById("status").classList.add("alert");

      triggerSOS();
    } else {
      document.getElementById("status").innerText = "Listening...";
      document.getElementById("status").classList.remove("alert");
    }

    requestAnimationFrame(detect);
  }

  detect();
}
startScreamDetection();
function showPosition(position) {
  let lat = position.coords.latitude;
  let lon = position.coords.longitude;

  fetch("http://localhost:5000/send-sos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contacts: contacts,
      lat: lat,
      lon: lon,
    }),
  })
    .then(res => res.json())
    .then(data => {
      alert("SOS sent successfully!");
    })
    .catch(err => {
      console.error(err);
      alert("Error sending SOS");
    });
}
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  phone: String,
  contacts: [
    {
      name: String,
      phone: String
    }
  ]
});

module.exports = mongoose.model("User", userSchema);
const mongoose = require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/sosDB")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));
  document.getElementById("map").innerHTML =
  `<iframe 
    src="https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed">
   </iframe>`;
function showNotification(lat, lon) {
  let notif = document.getElementById("notification");
  let text = document.getElementById("notifText");
  let link = document.getElementById("locationLink");

  let contactNames = contacts.map(c => c.name).join(", ");

  text.innerText = `Location sent to: ${contactNames}`;
  
  let mapLink = `https://maps.google.com/?q=${lat},${lon}`;
  link.innerHTML = `📍 <a href="${mapLink}" target="_blank" style="color:cyan;">View Live Location</a>`;

  notif.style.display = "block";
}
showNotification(lat, lon);
function display() {
  let list = document.getElementById("list");
  list.innerHTML = "";

  contacts.forEach((c, index) => {
    let li = document.createElement("li");

    li.innerHTML = `
      ${c.name} (${c.relation}) - ${c.phone}
      <button onclick="deleteContact(${index})" class="delete-btn">❌</button>
    `;

    list.appendChild(li);
  });
}
function deleteContact(index) {
  contacts.splice(index, 1);  // remove contact
  display();                 // refresh list
}
