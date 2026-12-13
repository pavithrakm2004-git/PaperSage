
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";


const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { text, summaryType } = await request.json();

    if (!text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        { error: "Please enter research paper text." },
        { status: 400 }
      );
    }

    if (text.length > 50000) {
      return NextResponse.json(
        { error: "Text must be less than 50,000 characters." },
        { status: 400 }
      );
    }

    const prompts: Record<string, string> = {
      "Detailed Summary":
        "Create a detailed summary of this research paper. Explain its main objective, background, methodology, important findings, and conclusion.",

      "Short Summary":
        "Create a short and simple summary of this research paper. Include only its most important ideas and findings.",

      "Key Findings":
        "Extract and explain the most important findings, contributions, and results of this research paper using bullet points.",
    };

    const instruction =
      prompts[summaryType] || prompts["Detailed Summary"];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `${instruction}

Use only the information provided in the research paper.
Do not invent facts.

RESEARCH PAPER:
${text}`,
    });

    return NextResponse.json({
      summary: response.text || "No summary was generated.",
    });
  } catch (error) {
    console.error("Summarization error:", error);

    return NextResponse.json(
      { error: "Unable to generate summary. Please try again." },
      { status: 500 }
    );
  }
}
