const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export async function askLLM(system, text, timeout = 6000) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text }] }],
      }),
      signal: AbortSignal.timeout(timeout),
    }
  );
  if (!res.ok) throw new Error(`LLM request failed with ${res.status}`);

  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  return {
    text: parts.map((p) => p.text ?? '').join('').trim(),
    refused: Boolean(data.promptFeedback?.blockReason) || data.candidates?.[0]?.finishReason === 'SAFETY',
  };
}