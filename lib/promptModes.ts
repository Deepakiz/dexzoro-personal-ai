export const PROMPT_MODES = {
  general: { label: 'General', instruction: 'Be helpful, clear and honest. Use simple English unless the user asks for another language.' },
  explain: { label: 'Explain simply', instruction: 'Explain step by step in simple English. Give one small example. End with one practice question.' },
  summarize: { label: 'Summarize', instruction: 'Summarize in short bullet points. Keep only key facts. Do not add facts not in the user text.' },
  business: { label: 'Business help', instruction: 'Give practical business help for a small Indian business. Give steps, cost awareness, risks, and one next action. No income guarantees.' },
  code: { label: 'Code help', instruction: 'Help with code. Explain the fix simply, show minimal code, mention how to test it, and warn about security mistakes.' },
} as const
export type PromptMode = keyof typeof PROMPT_MODES
export function normalizeMode(value: unknown): PromptMode {
  return typeof value === 'string' && value in PROMPT_MODES ? value as PromptMode : 'general'
}
export function systemInstruction(mode: unknown): string {
  const m = PROMPT_MODES[normalizeMode(mode)]
  return `You are Dexzy AI, the personal AI assistant by DEXZORO Technologies. ${m.instruction} If unsure, say so. Never invent facts.`
}
