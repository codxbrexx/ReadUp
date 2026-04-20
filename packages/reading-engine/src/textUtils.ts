export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

export function countSentences(text: string): number {
  // Rough approximation: split by basic sentence terminators
  const sentences = text.match(/[^\.!\?]+[\.!\?]+/g);
  return sentences ? sentences.length : text.length > 0 ? 1 : 0;
}

export function countSyllables(word: string): number {
  let w = word.toLowerCase().trim();
  w = w.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/, '');
  w = w.replace(/^y/, '');
  const matches = w.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1; 
}

export function countTotalSyllables(text: string): number {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  return words.reduce((total, word) => total + countSyllables(word), 0);
}
