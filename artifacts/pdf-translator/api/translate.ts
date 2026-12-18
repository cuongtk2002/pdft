import type { VercelRequest, VercelResponse } from '@vercel/node';


interface TranslateRequestBody {
  imageBase64: string;
  sourceLanguage: string;
  targetLanguage: string;
  notes?: string;
}

function getErrorMessage(value: unknown): string | undefined {
  if (value instanceof Error) return value.message;
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return undefined;

  const error = value as Record<string, unknown>;
  if (typeof error.message === 'string' && error.message) return error.message;

  const nestedMessage = getErrorMessage(error.error);
  if (nestedMessage) return nestedMessage;

  return JSON.stringify(value);
}

function extractTranslationValue(text: string): string | undefined {
  const keyMatch = /["']?translation["']?\s*:\s*/i.exec(text);
  if (!keyMatch) return undefined;

  const valueStart = keyMatch.index + keyMatch[0].length;
  if (text[valueStart] !== '"') return undefined;

  let value = '';
  let escaped = false;

  for (let index = valueStart + 1; index < text.length; index += 1) {
    const character = text[index];

    if (escaped) {
      value += `\\${character}`;
      escaped = false;
    } else if (character === '\\') {
      escaped = true;
    } else if (character === '"') {
      try {
        return JSON.parse(`"${value}"`);
      } catch {
        return value.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
      }
    } else {
      value += character;
    }
  }

  return undefined;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { imageBase64, sourceLanguage, targetLanguage, notes } =
    req.body as TranslateRequestBody;


  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server misconfiguration: GEMINI_API_KEY is not set' });
  }

  if (!imageBase64) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

    

  try {

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
    const sourceDesc = sourceLanguage === 'Auto Detect' ? 'ngôn ngữ được phát hiện' : sourceLanguage;

    const translationPrompt = [
      `Dịch đoạn văn bản trong hình ảnh từ ${sourceDesc} sang ${targetLanguage}.`,
      `Chỉ trả về bản dịch, không trả về text gốc.`,
      notes ? `Yêu cầu thêm: ${notes}` : '',
      `Trả về JSON: {"translation":"bản dịch ở đây"}`,
    ]
      .filter(Boolean)
      .join('\n');

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: translationPrompt },
              { inlineData: { mimeType: 'image/png', data: imageBase64 } },
            ],
          }],
        }),
      },
    );

    if (!geminiRes.ok) {
      const errData: unknown = await geminiRes.json().catch(() => ({}));
      const message = getErrorMessage(errData) || `Gemini API error ${geminiRes.status}`;
      return res.status(500).json({ error: message });
    }

    const geminiData: any = await geminiRes.json();
    const rawText = geminiData.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('');

    if (!rawText) {
      return res.status(200).json({ translation: 'No translation received' });
    }

    const textContent = typeof rawText === 'string'
      ? rawText
      : Array.isArray(rawText)
        ? rawText
            .map((chunk) => {
              if (typeof chunk === 'string') return chunk;
              if (chunk && typeof chunk === 'object' && 'text' in chunk) {
                return typeof chunk.text === 'string' ? chunk.text : '';
              }
              return '';
            })
            .join('')
        : '';

    const cleaned = textContent
      .replace(/```(?:json)?/g, '')
      .replace(/```/g, '')
      .trim();

    let translation: string | undefined;

    // Preferred: strict JSON
    try {
      const parsed = JSON.parse(cleaned);
      if (typeof parsed?.translation === 'string') {
        translation = parsed.translation;
      }
    } catch {
      // Ignore
    }

    if (!translation) {
      translation = extractTranslationValue(cleaned);
    }

    // Fallback: extract the first JSON object that contains "translation"
    if (!translation) {
      const match = cleaned.match(/\{[\s\S]*"translation"\s*:\s*[\s\S]*\}/);
      if (match) {
        try {
          const parsed = JSON.parse(match[0]);
          if (typeof parsed?.translation === 'string') {
            translation = parsed.translation;
          }
        } catch {
          // Ignore
        }
      }
    }

    if (translation) {
      return res.status(200).json({ translation: translation.trim() });
    }

    // Fallback: trả về text trực tiếp nếu không parse được JSON
    return res.status(200).json({ translation: cleaned });
  } catch (error) {
    console.error('Translation error:', error);
    return res.status(500).json({
      error: getErrorMessage(error) || 'Internal server error',
    });
  }
}
