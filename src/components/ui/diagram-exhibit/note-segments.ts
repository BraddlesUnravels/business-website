export type NoteSegment = { text: string; emphasised: boolean };

/**
 * Splits a note into plain and emphasised runs. Each emphasis phrase marks its
 * first occurrence after the previous match; phrases not found are ignored.
 */
export const noteSegments = (
  text: string,
  emphasis: readonly string[] = [],
): NoteSegment[] => {
  const segments: NoteSegment[] = [];
  let cursor = 0;
  for (const phrase of emphasis) {
    const start = phrase ? text.indexOf(phrase, cursor) : -1;
    if (start === -1) continue;
    if (start > cursor)
      segments.push({ text: text.slice(cursor, start), emphasised: false });
    segments.push({ text: phrase, emphasised: true });
    cursor = start + phrase.length;
  }
  if (cursor < text.length)
    segments.push({ text: text.slice(cursor), emphasised: false });
  return segments;
};
