import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const languageNames: Record<string, string> = {
  ru: "русском",
  en: "английском (English)",
  uz: "узбекском (O'zbekcha)",
};

export async function POST(req: Request) {
  try {
    const { text, language } = await req.json();

    if (!text || text.trim() === "") {
      return NextResponse.json({ error: "Text is empty" }, { status: 400 });
    }

    const targetLanguage = languageNames[language] || "русском";
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn(
        "GEMINI_API_KEY is not defined in .env.local. Using mock response.",
      );
      return NextResponse.json({
        moodScore: 8,
        emotions:
          language === "ru"
            ? ["Облегчение", "Продуктивность"]
            : language === "uz"
              ? ["Yengillik", "Mahsuldorlik"]
              : ["Relief", "Productivity"],
        themes:
          language === "ru"
            ? ["Разработка", "Новые технологии"]
            : language === "uz"
              ? ["Dasturlash", "Yangi texnologiyalar"]
              : ["Development", "New technologies"],
        recommendation:
          language === "ru"
            ? "Бэкенд-маршрут успешно обработал ваш запрос! Вы проделали отличную работу по интеграции Next.js и Firebase."
            : language === "uz"
              ? "Backend muvaffaqiyatli ishladi! Next.js va Firebase integratsiyasi bo'yicha ajoyib ish qildingiz."
              : "The backend route successfully processed your request! You've done an excellent job integrating Next.js and Firebase.",
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `
      Анализируй следующий дневниковый текст пользователя.
      Верни ответ строго в формате JSON в соответствии со следующей схемой:
      {
        "moodScore": number (оценка настроения от 1 до 10, где 1 - очень грустно/депрессивно, 10 - отлично/эйфория),
        "emotions": string[] (массив обнаруженных эмоций, максимум 3, строго на языке: ${targetLanguage}),
        "themes": string[] (массив ключевых тем текста, максимум 3, строго на языке: ${targetLanguage}),
        "recommendation": string (короткий поддерживающий или терапевтический комментарий, максимум 3 предложения, строго на языке: ${targetLanguage})
      }

      Текст для анализа: "${text}"
    `;

    const result = await model.generateContent(prompt);
    let responseText = result.response.text().trim();

    const startIdx = responseText.indexOf("{");
    const endIdx = responseText.lastIndexOf("}");
    if (startIdx !== -1 && endIdx !== -1) {
      responseText = responseText.substring(startIdx, endIdx + 1);
    }

    const data = JSON.parse(responseText);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Failed to analyze text: " + error.message },
      { status: 500 },
    );
  }
}
