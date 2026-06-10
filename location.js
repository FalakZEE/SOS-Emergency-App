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
  if (e.acceleration.x > 10) {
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