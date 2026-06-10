let siren;
let systemStarted = false;

function startSystem() {
  // 🔓 Unlock audio (VERY IMPORTANT)
  siren = new Audio("https://www.soundjay.com/misc/sounds/emergency-alarm-with-reverb-1.mp3");
  siren.loop = true;
  siren.volume = 1.0;

  siren.play().then(() => {
    siren.pause();
    siren.currentTime = 0;
    console.log("🔊 Siren ready");
  });

  systemStarted = true;

  startScream(); // start detection AFTER click
}
function playSiren() {
  if (siren) {
    siren.play().catch(err => console.log("Play failed:", err));
  }
}
function testSiren() {
  if (!siren) {
    alert("Click Start System first!");
    return;
  }
  playSiren();
}
async function startScream() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  await audioContext.resume();

  const mic = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();

  analyser.fftSize = 512;
  mic.connect(analyser);

  const data = new Uint8Array(analyser.fftSize);

  let triggered = false;

  function detect() {
    analyser.getByteTimeDomainData(data);

    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      let val = (data[i] - 128) / 128;
      sum += val * val;
    }

    let volume = Math.sqrt(sum / data.length) * 100;

    document.getElementById("volume").innerText = volume.toFixed(1);
    document.getElementById("volumeFill").style.width = volume + "%";

    // 🔥 HIGH SOUND ONLY
    if (volume > 25) {
      document.getElementById("status").innerText = "🚨 HIGH SOUND!";
      document.getElementById("status").classList.add("alert");

      if (!triggered && systemStarted) {
        triggered = true;

        playSiren();   // 🔊 SIREN
        triggerSOS();  // 📡 send location
      }
    } else {
      document.getElementById("status").innerText = "Listening...";
      document.getElementById("status").classList.remove("alert");

      triggered = false;
    }

    requestAnimationFrame(detect);
  }

  detect();
}
