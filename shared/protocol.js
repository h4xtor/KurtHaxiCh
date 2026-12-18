// Shared chat protocol (English code, Danish UI strings live in client).
export function parseChatInput(text) {
  const t = String(text ?? '').trim();
  if (!t) return null;
  const whisper = t.match(/^\/h\s+(\S+)\s+(.+)$/);
  if (whisper) return { type: 'whisper', to: whisper[1], text: whisper[2] };
  return { type: 'chat', text: t };
}
export function clampPosition(p, room = 9) {
  return { x: Math.max(-room, Math.min(room, p.x)), z: Math.max(-room, Math.min(room, p.z)) };
}
