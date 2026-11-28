import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { topic, level } = await req.json();

    const prompt = `Generate EXACTLY 3 multiple-choice questions for the topic: "${topic}". Level: ${level}/5.
    Return ONLY a valid JSON array in this exact format (no markdown, no backticks, no extra text):
    [
      { "question": "Question here?", "options": ["A", "B", "C", "D"], "correct": 0 }
    ]`;

    // Pollinations AI: Bina API key wala free endpoint
    const response = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error("AI service is busy. Please try again.");
    }

    const data = await response.json();
    let text = data.choices[0].message.content;
    
    // AI kabhi kabhi markdown formatting laga deta hai, usko saaf karte hain
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    const questions = JSON.parse(text);

    return NextResponse.json({ success: true, questions });
  } catch (error: any) {
    console.error("AI Error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to generate quiz." }, { status: 500 });
  }
}