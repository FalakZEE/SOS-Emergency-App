require("dotenv").config();
const express = require("express");
const cors = require("cors");
const twilio = require("twilio");

const app = express();
app.use(cors());
app.use(express.json());

const client = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

app.get("/", (req, res) => {
  res.send("🚨 SOS Backend Running");
});

app.post("/send-sos", async (req, res) => {
  const { contacts, lat, lon } = req.body;

  const message = `🚨 EMERGENCY!\nLocation: https://maps.google.com/?q=${lat},${lon}`;

  try {
    for (let c of contacts) {
      await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE,
        to: c.phone
      });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);