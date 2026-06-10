async function startScream() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    await audioContext.resume();

    const mic = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    analyser.fftSize = 512;
    mic.connect(analyser);

    const data = new Uint8Array(analyser.fftSize);

    let alarmTriggered = false; // ✅ prevent multiple triggers

    function detect() {
      analyser.getByteTimeDomainData(data);

      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        let val = (data[i] - 128) / 128;
        sum += val * val;
      }

      let volume = Math.sqrt(sum / data.length) * 100;

      // 📊 show on screen
      document.getElementById("volume").innerText = volume.toFixed(1);
      document.getElementById("volumeFill").style.width = volume + "%";

      // 🔥 HIGH DECIBEL DETECTION
      if (volume > 30) {   // 👈 scream level (adjust if needed)
        document.getElementById("status").innerText = "🚨 HIGH SCREAM!";
        document.getElementById("status").classList.add("alert");

        // ✅ trigger only once
        if (!alarmTriggered) {
          alarmTriggered = true;

          playAlarm();   // 🔊 loud alarm
          triggerSOS();  // 📡 send location
        }
      } else {
        document.getElementById("status").innerText = "Listening...";
        document.getElementById("status").classList.remove("alert");

        alarmTriggered = false; // reset
      }

      requestAnimationFrame(detect);
    }

    detect();

  } catch (err) {
    alert("Microphone permission denied ❌");
    console.error(err);
  }
}