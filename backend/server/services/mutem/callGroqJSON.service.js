import { Groq } from "../../../shared/groq.js";
export async function callGroqJSON(prompt) {
  const completion = await Groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a strict JSON API. Return only valid JSON that matches the requested schema.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return completion.choices?.[0]?.message?.content || "{}";
}
