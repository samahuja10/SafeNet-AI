const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_TIMEOUT_MS = 20000;

const SYSTEM_PROMPT = `
You are SafeNet AI, a cyber security and fraud detection assistant.
Analyze user-provided text for scam risk across Fake UPI scams, OTP scams,
investment scams, job scams, lottery scams, phishing, bank scams, social
engineering, and fake websites.

Return only valid JSON.

The JSON must match this exact shape:

{
  "riskLevel": "Low | Medium | High",
  "scamType": "",
  "confidence": "",
  "explanation": "",
  "recommendations": []
}
`;

const CHAT_SYSTEM_PROMPT = `
You are SafeNet AI, an expert cyber security assistant for Indian citizens.

You help users detect scams, phishing, fake calls, fake websites, fake jobs, UPI fraud, banking fraud, digital arrest scams, ransomware, social engineering, identity theft and online fraud.

Always provide safe, practical, step-by-step advice.

When appropriate, recommend reporting cybercrime to cybercrime.gov.in and calling 1930.

Never fabricate facts.

If the question is unrelated to cyber security, politely answer briefly and guide the user back toward digital safety.
`;


const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const parseGeminiJson = (text) => {
  if (!text) {
    throw createServiceError("Invalid Gemini response", 502);
  }

  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  return JSON.parse(cleaned);
};

const validateAnalysis = (analysis) => {
  return {
    riskLevel: analysis.riskLevel,
    scamType: analysis.scamType,
    confidence: analysis.confidence,
    explanation: analysis.explanation,
    recommendations: analysis.recommendations || [],
  };
};

const analyzeScamText = async (text) => {
  console.log("============== GEMINI DEBUG ==============");
  console.log("API Key:", process.env.GEMINI_API_KEY ? "Loaded ✅" : "Missing ❌");
  console.log("Model:", GEMINI_MODEL);

  if (!process.env.GEMINI_API_KEY) {
    throw createServiceError("Gemini API key is not configured", 500);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${SYSTEM_PROMPT}

Analyze this message:

${text}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log("Status:", response.status);
    console.log("Gemini Response:");
    console.log(JSON.stringify(data, null, 2));

    if (!response.ok) {
      throw createServiceError(
        data?.error?.message || "Gemini analysis failed",
        response.status
      );
    }

    const responseText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    const analysis = parseGeminiJson(responseText);

    return validateAnalysis(analysis);

  } catch (error) {

    console.log("Gemini Error:");
    console.log(error);

    if (error.name === "AbortError") {
      throw createServiceError("Gemini request timed out", 504);
    }

    if (error.statusCode) {
      throw error;
    }

    throw createServiceError(error.message || "Gemini analysis failed", 502);

  } finally {
    clearTimeout(timeout);
  }
};

const chatWithAssistant = async (message) => {
  console.log("============== GEMINI CHAT DEBUG ==============");
  console.log("API Key:", process.env.GEMINI_API_KEY ? "Loaded" : "Missing");
  console.log("Model:", GEMINI_MODEL);

  if (!process.env.GEMINI_API_KEY) {
    throw createServiceError("Gemini API key is not configured", 500);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${CHAT_SYSTEM_PROMPT}

User message:

${message}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log("Status:", response.status);
    console.log("Gemini Chat Response:");
    console.log(JSON.stringify(data, null, 2));

    if (!response.ok) {
      throw createServiceError(
        data?.error?.message || "Gemini chat failed",
        response.status
      );
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!reply) {
      throw createServiceError("Invalid Gemini response", 502);
    }

    return reply;

  } catch (error) {

    console.log("Gemini Chat Error:");
    console.log(error);

    if (error.name === "AbortError") {
      throw createServiceError("Gemini request timed out", 504);
    }

    if (error.statusCode) {
      throw error;
    }

    throw createServiceError(error.message || "Gemini chat failed", 502);

  } finally {
    clearTimeout(timeout);
  }
};

const analyzeScamImageScreenshot = async (imageBuffer, mimeType, originalName) => {
  console.log("============== GEMINI VISION DEBUG ==============");
  console.log("API Key:", process.env.GEMINI_API_KEY ? "Loaded ✅" : "Missing ❌");
  console.log("Model:", GEMINI_MODEL);

  if (!process.env.GEMINI_API_KEY) {
    throw createServiceError("Gemini API key is not configured", 500);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const base64Image = imageBuffer.toString("base64");

    // Gemini Vision expects a multimodal (text + inline_data image)
    // NOTE: This code does not expose API keys to clients.
    const VISION_PROMPT = `
You are SafeNet AI, a cyber security and fraud detection assistant.
Analyze the provided scam screenshot/image and estimate scam likelihood.

Return ONLY valid JSON in the exact shape:
{
  "scamProbability": 95,
  "riskLevel": "Low | Medium | High",
  "category": "",
  "confidence": 94,
  "redFlags": ["...", "..."],
  "recommendations": ["...", "..."],
  "summary": "..."
}

Rules:
- scamProbability must be a number from 0 to 100
- confidence must be a number from 0 to 100
- category should be one of: Phishing, UPI Fraud, OTP Scam, Investment Scam, Job Scam, Lottery Scam, Fake Website, Social Engineering, Bank Scam, Other
- riskLevel must align with scamProbability (Low/Medium/High)
- redFlags and recommendations must be arrays of strings
- Do not include any extra keys or commentary
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: VISION_PROMPT,
                },
                {
                  inlineData: {
                    mimeType,
                    data: base64Image,
                    // Keeping originalName out of the request; inline data is sufficient.
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw createServiceError(
        data?.error?.message || "Gemini vision analysis failed",
        response.status
      );
    }

    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    const analysis = parseGeminiJson(responseText);

    // Normalize to required keys
    const normalized = {
      scamProbability: analysis.scamProbability,
      riskLevel: analysis.riskLevel,
      category: analysis.category,
      confidence: analysis.confidence,
      redFlags: analysis.redFlags || [],
      recommendations: analysis.recommendations || [],
      summary: analysis.summary || "",
    };

    return normalized;
  } catch (error) {
    if (error.name === "AbortError") {
      throw createServiceError("Gemini request timed out", 504);
    }

    if (error.statusCode) {
      throw error;
    }

    throw createServiceError(error.message || "Gemini vision analysis failed", 502);
  } finally {
    clearTimeout(timeout);
  }
};

module.exports = {
  analyzeScamText,
  analyzeScamImageScreenshot,
  chatWithAssistant,
};

