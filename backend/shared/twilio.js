import twilio from "twilio";
import ENV from "./config.js";



const client = twilio(
  ENV.TWILIO_ACCOUNT_SID,
  ENV.TWILIO_AUTH_TOKEN
);

export  async function  SendMessage(to,body){

     try {
    const message = await client.messages.create({
      from: ENV.TWILIO_WHATSAPP_FROM, // "whatsapp:+14155238886"
      to: `whatsapp:${to.replace(/^whatsapp:/, "")}`,
      body
    });

    return message;
  } catch (error) {
    console.error("Twilio send error:", error);
    throw error;
  }
}
export  async function  ReceiveMessage(){

    const twiml = new twilio.twiml.MessagingResponse();

  const incomingBody = req.body.Body || "";
  twiml.message(`Received: ${incomingBody}`);

  res.type("text/xml");
  res.send(twiml.toString());
}

await SendMessage("whatsapp:+966535970228","hi");




async function test() {
  try{
const message = await client.messages.create({
  from: "whatsapp:+14155238886",
  to: "whatsapp:+966535970228",
  body: "hi"
});
    return message;
  } catch (error) {
    console.error("Twilio send error:", error);
    throw error;
  }
}

test();

// Receive inbound WhatsApp messages
