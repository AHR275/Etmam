import ENV from "./config.js";
import OpenAI from "openai";

export const Groq = new OpenAI({
  apiKey: ENV.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});