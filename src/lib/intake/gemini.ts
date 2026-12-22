/** Calls Gemini's REST API directly with fetch: no SDK, nothing to keep in sync. */

import { LIMITS } from "./limits";
import { INTAKE_MODEL_ID, RESPONSE_SCHEMA, SYSTEM_PROMPT, userMessage } from "./prompt";

export interface LlmReply {
  text: string;
  inputTokens: number;
  outputTokens: number;
}

export type CallLlm = (description: string) => Promise<LlmReply>;

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

export function geminiCaller(apiKey: string): CallLlm {
  return async (description) => {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${INTAKE_MODEL_ID}:generateContent`,
      {
        method: "POST",
        headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: userMessage(description) }] }],
          generationConfig: {
            temperature: 0,
            maxOutputTokens: LIMITS.maxOutputTokens,
            responseMimeType: "application/json",
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
        signal: AbortSignal.timeout(LIMITS.timeoutMs),
        cache: "no-store",
      },
    );
    if (!res.ok) throw new Error(`Gemini error ${res.status}`);
    const body = (await res.json()) as GeminiResponse;
    return {
      text: body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "",
      inputTokens: body.usageMetadata?.promptTokenCount ?? LIMITS.maxInputTokens,
      outputTokens: body.usageMetadata?.candidatesTokenCount ?? LIMITS.maxOutputTokens,
    };
  };
}
