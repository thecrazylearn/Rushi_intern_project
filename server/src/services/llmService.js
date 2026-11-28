/**
 * Universal LLM Client Service
 * Configured with:
 * - Groq (qwen/qwen3.8-27b & openai/gpt-oss-120b)
 * - Google Gemini (gemini-2.5-flash)
 * - Deterministic Guardrail Fallback (if offline or timeout)
 */

export async function callLLM({ systemPrompt, userMessage, temperature = 0.1 }) {
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  // 1. Try Groq (Ultra-fast inference with Qwen 3.8 / GPT-OSS)
  if (groqKey) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqKey}`
        },
        body: JSON.stringify({
          model: 'qwen/qwen3.8-27b',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          temperature,
          max_tokens: 500
        }),
        signal: AbortSignal.timeout(5000)
      });

      if (response.ok) {
        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          return { provider: 'Groq (qwen/qwen3.8-27b)', content, isFallback: false };
        }
      } else {
        const err = await response.json();
        console.warn('Groq response not ok:', err);
      }
    } catch (err) {
      console.warn('Groq API call failed or timed out:', err.message);
    }
  }

  // 2. Try Gemini (gemini-2.5-flash)
  if (geminiKey) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\nUser Message: ${userMessage}` }]
              }
            ],
            generationConfig: { temperature, maxOutputTokens: 500 }
          }),
          signal: AbortSignal.timeout(6000)
        }
      );

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return { provider: 'Google Gemini (gemini-2.5-flash)', content: text, isFallback: false };
        }
      } else {
        const err = await response.json();
        console.warn('Gemini response not ok:', err);
      }
    } catch (err) {
      console.warn('Gemini API call failed or timed out:', err.message);
    }
  }

  // 3. Fallback (Safe, offline deterministic model satisfying Level 2 degraded-safe requirement)
  return {
    provider: 'Rule-Based Grounded Engine (Safe Fallback Mode)',
    content: null,
    isFallback: true
  };
}
