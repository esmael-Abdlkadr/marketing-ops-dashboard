const ONES: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const OTHERS: Record<string, number> = {
  zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, hundred: 100,
};
const any = (words: Record<string, number>) => Object.keys(words).join('|');
const NUMBER = new RegExp(`\\d+(?:[.,:]\\d+)*|\\b(?:(?:${any(TENS)})(?:[ -](?:${any(ONES)}))?|${any(OTHERS)})\\b`, 'gi');

function plain(number: string): string {
  const [first, second] = number.toLowerCase().split(/[ -]/);
  const word = first in TENS ? TENS[first] + (ONES[second] ?? 0) : OTHERS[first];
  return word?.toString() ?? number.replace(/,(?=\d{3}\b)/g, '').replace(/\.0+$/, '');
}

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
