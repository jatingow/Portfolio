/**
 * Safely parses a terminal input string into { raw, command, args }.
 * Never executes code or shell syntax.
 */
export function parseCommand(input) {
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) {
    return { raw: "", command: "", args: [] };
  }

  const tokens = [];
  let current = "";
  let quoteChar = null;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (quoteChar) {
      if (ch === quoteChar) {
        quoteChar = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quoteChar = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  const [head = "", ...args] = tokens;
  return {
    raw,
    command: head.toLowerCase(),
    args,
  };
}
