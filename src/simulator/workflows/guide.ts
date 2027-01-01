// The Kit pages use front matter followed by level-three workflow headings.
export function readGuide(source: string) {
  const [intro, ...parts] = source.replace(/^---\n[\s\S]*?\n---\n/, '').split(/^### /m);
  return {
    intro: intro.trim(),
    sections: parts.map((part) => {
      const [heading, ...lines] = part.split('\n');
      return { heading: heading.trim(), body: lines.join('\n').trim() };
    }),
  };
}
