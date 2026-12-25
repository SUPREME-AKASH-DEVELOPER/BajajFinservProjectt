/** Reads what someone typed: JSON as the challenge asks, or just a list. */
export const MOST = 200;
export function read(text) {
  const t = text.trim();
  if (!t) return { error: "Type a few letters and numbers first." };
  let list;
  if (/^[[{]/.test(t)) {
    try { const j = JSON.parse(t); list = Array.isArray(j) ? j : j.data; } catch { return { error: /[“”‘’']/.test(t) ? "JSON needs straight double quotes, like \"A\"." : "That JSON doesn’t close properly. Check the commas, quotes and brackets." }; }
    if (!Array.isArray(list)) return { error: "The JSON needs a list called “data”." };
  } else list = t.split(/[\s,;]+/).filter(Boolean);
  if (!list.length) return { error: "The list is empty." };
  if (list.length > MOST) return { error: `That’s ${list.length} items. Try ${MOST} or fewer.` };
  return { list };
}
export const label = (x) => (typeof x === "string" ? x.trim() || "blank" : typeof x === "object" ? JSON.stringify(x) : String(x)).slice(0, 14);
