/** Sorts a mixed list: numbers one way, single letters another. Order is kept. */
const isNumber = (x) => (typeof x === "number" ? Number.isFinite(x) : typeof x === "string" && /^[+-]?(\d+\.?\d*|\.\d+)$/.test(x.trim()));
const isLetter = (x) => typeof x === "string" && /^[a-z]$/i.test(x.trim());

function sort(data) {
  const alphabets = data.filter(isLetter);
  // "z" and "Z" count the same; the first one in the list wins a tie.
  const top = alphabets.reduce((best, x) => (best === null || x.trim().toLowerCase() > best.trim().toLowerCase() ? x : best), null);
  return { numbers: data.filter(isNumber), alphabets, highest_alphabet: top === null ? [] : [top] };
}
module.exports = { sort, isNumber, isLetter };
