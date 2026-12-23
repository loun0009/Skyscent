/** Display distinct olfactory notes in their original order. */
export function uniquePerfumeNotes(notes: readonly string[] | null | undefined): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const note of notes ?? []) {
    const label = note.trim();
    const identity = label.normalize("NFC").toLowerCase();
    if (!identity || seen.has(identity)) continue;
    seen.add(identity);
    result.push(label);
  }
  return result;
}
