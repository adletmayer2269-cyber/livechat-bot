const express = require("express");
const bodyParser = require("body-parser");
const { GoogleSpreadsheet } = require("google-spreadsheet");

const app = express();
app.use(bodyParser.json());

const SHEET_ID = process.env.SHEET_ID;
const CLIENT_EMAIL = process.env.GOOGLE_CLIENT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n");

app.post("/livechat", async (req, res) => {
  try {
    const chat = req.body.chat;

    const doc = new GoogleSpreadsheet(SHEET_ID);
    await doc.useServiceAccountAuth({
      client_email: CLIENT_EMAIL,
      private_key: PRIVATE_KEY,
    });

    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];

    await sheet.addRow({
      "Chat ID": chat.id,
      "Player ID": chat.properties?.player_id || "—",
      "Tag": chat.tags?.join(", ") || "—",
      "Agent": chat.agents?.[0]?.name || "—",
      "Chat End Time": chat.ended_at
    });

    res.send("OK");
  } catch (e) {
    console.log(e);
    res.status(500).send("Error");
  }
});

app.listen(3000);

