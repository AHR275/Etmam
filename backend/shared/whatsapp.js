import axios from "axios";
import ENV from "./config.js";

export default async function sendWhatsApp({
  to,
  message,
}) {
  if (!to) {
    throw new Error("WhatsApp recipient is required");
  }

  if (!message) {
    throw new Error("WhatsApp message is required");
  }

  const response = await axios.post(
    `https://graph.facebook.com/v23.0/${ENV.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: {
        preview_url: false,
        body: message,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${ENV.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}