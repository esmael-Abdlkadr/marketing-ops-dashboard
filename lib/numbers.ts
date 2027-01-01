const WORDS: Record<string, string> = {
  zero: '0', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', fifteen: '15', twenty: '20', thirty: '30', forty: '40', fifty: '50', hundred: '100',
};
const NUMBER = new RegExp(`\\d+(?:[.,:]\\d+)*|\\b(?:${Object.keys(WORDS).join('|')})\\b`, 'gi');

const plain = (number: string) =>
  WORDS[number.toLowerCase()] ?? number.replace(/,(?=\d{3}\b)/g, '').replace(/\.0+$/, '');

export function numbersIn(text: string): string[] {
  return (text.match(NUMBER) ?? []).map(plain);
}

export function hasOnlyKnownNumbers(text: string, source: string): boolean {
  const known = new Set(numbersIn(source));
  return numbersIn(text).every((number) => known.has(number));
}

export function markUnknownNumbers(text: string, source: string): string {
  const known = new Set(numbersIn(source));
  return text
    .split(/(\[[^\]]*\])/)
    .map((part) =>
      part.startsWith('[') ? part : part.replace(NUMBER, (number) => (known.has(plain(number)) ? number : `[check: ${number}]`))
    )
    .join('');
}

export function blanksIn(text: string): string[] {
  return text.match(/\[[^\]]+\]/g) ?? [];
}
