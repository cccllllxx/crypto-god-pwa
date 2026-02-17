const TRANSLATE_URL = 'https://translate.googleapis.com/translate_a/single';

export async function translateToJapanese(text: string): Promise<string> {
  if (!text || text.trim().length === 0) return text;

  try {
    const params = new URLSearchParams({
      client: 'gtx',
      sl: 'en',
      tl: 'ja',
      dt: 't',
      q: text.substring(0, 1000),
    });

    const res = await fetch(`${TRANSLATE_URL}?${params.toString()}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; CryptoGodBot/1.0)',
      },
    });

    if (!res.ok) return text;

    const data = await res.json();

    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = data[0]
        .filter((chunk: unknown[]) => chunk && chunk[0])
        .map((chunk: unknown[]) => chunk[0] as string)
        .join('');
      return translated || text;
    }

    return text;
  } catch {
    return text;
  }
}

export async function batchTranslateToJapanese(
  texts: string[]
): Promise<string[]> {
  if (texts.length === 0) return [];

  const SEPARATOR = ' ||| ';
  const MAX_CHARS = 4000;
  const results: string[] = new Array(texts.length).fill('');
  const batches: { startIdx: number; text: string; indices: number[] }[] = [];

  let currentBatch = '';
  let currentIndices: number[] = [];
  let startIdx = 0;

  for (let i = 0; i < texts.length; i++) {
    const cleanText = texts[i].replace(/\|\|\|/g, '...');
    const addition = currentBatch.length === 0 ? cleanText : SEPARATOR + cleanText;

    if (currentBatch.length + addition.length > MAX_CHARS && currentBatch.length > 0) {
      batches.push({ startIdx, text: currentBatch, indices: [...currentIndices] });
      currentBatch = cleanText;
      currentIndices = [i];
      startIdx = i;
    } else {
      currentBatch += currentBatch.length === 0 ? cleanText : SEPARATOR + cleanText;
      currentIndices.push(i);
    }
  }

  if (currentBatch.length > 0) {
    batches.push({ startIdx, text: currentBatch, indices: [...currentIndices] });
  }

  await Promise.allSettled(
    batches.map(async (batch) => {
      try {
        const translated = await translateToJapanese(batch.text);
        const parts = translated.split(/\s*\|\|\|\s*/);

        batch.indices.forEach((originalIdx, partIdx) => {
          results[originalIdx] = parts[partIdx]?.trim() || texts[originalIdx];
        });
      } catch {
        batch.indices.forEach((originalIdx) => {
          results[originalIdx] = texts[originalIdx];
        });
      }
    })
  );

  return results.map((r, i) => r || texts[i]);
}
