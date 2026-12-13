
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
        "Create a detailed summary of this research paper. Cover the main objective, background, methodology, important findings, and conclusion.",

      "Short Summary":
        "Create a short, simple, and clear summary of this research paper. Include its main objective, important ideas, and conclusion.",

      "Key Findings":
        "Extract the most important findings, contributions, and results of this research paper. Present them as clear bullet points.",
    };

    const instruction =
      prompts[summaryType] || prompts["Detailed Summary"];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `${instruction}

FORMATTING INSTRUCTIONS:
- Use clear and meaningful section headings.
- Use Markdown headings with ## where appropriate.
- Use **bold** for important terms and key concepts.
- Use bullet points for lists of findings or important points.
- Keep paragraphs short and readable.
- Add proper spacing between sections.
- Avoid unnecessary repetition.
- Do not use HTML tags.
- Do not include decorative symbols or excessive formatting.

ACCURACY INSTRUCTIONS:
- Use only the information provided in the research paper.
- Do not invent facts, statistics, results, or conclusions.
- If information is not available in the paper, do not make assumptions.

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
