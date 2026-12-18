export interface TranslateOptions {
  imageBase64: string;
  sourceLanguage: string;
  targetLanguage: string;
  notes?: string;
}

function getErrorMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return undefined;

  const error = value as Record<string, unknown>;
  if (typeof error.message === "string" && error.message) return error.message;

  const nestedMessage = getErrorMessage(error.error);
  if (nestedMessage) return nestedMessage;

  return JSON.stringify(value);
}

export async function translateWithGemini(options: TranslateOptions): Promise<string> {
  const { imageBase64, sourceLanguage, targetLanguage, notes } = options;

  const response = await fetch("/api/translate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      imageBase64,
      sourceLanguage,
      targetLanguage,
      notes,
    }),
  });

  if (!response.ok) {
    const errData: unknown = await response.json().catch(() => ({}));
    const message = getErrorMessage(errData) || `Server error ${response.status}`;
    throw new Error(message);
  }

  const data = await response.json();
  const text = data?.translation;

  if (!text) {
    throw new Error("No translation returned from Gemini. The model may not have found any text in the image.");
  }

  return text.trim();
}
