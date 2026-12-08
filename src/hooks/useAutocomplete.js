import { useCallback } from "react";
import {
  getAllCommandNames,
  getCommandDefinition,
} from "../lib/terminal/commandRegistry";

function commonPrefix(items) {
  if (items.length === 0) return "";
  let prefix = items[0];
  for (let i = 1; i < items.length; i += 1) {
    while (!items[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

/**
 * Provides Tab autocomplete and argument suggestions against the allowlisted registry.
 */
export function useAutocomplete(cwd) {
  const complete = useCallback(
    (input) => {
      const hasTrailingSpace = /\s$/.test(input);
      const trimmedLeft = input.replace(/^\s+/, "");
      const parts = trimmedLeft.split(/\s+/).filter(Boolean);

      // Case 1: Completing command name (single token, no trailing space)
      if (parts.length === 0 || (parts.length === 1 && !hasTrailingSpace)) {
        const partial = (parts[0] || "").toLowerCase();
        const matches = getAllCommandNames()
          .filter((name) => name.startsWith(partial))
          .sort();

        if (matches.length === 1) {
          return { nextValue: `${matches[0]} `, suggestions: [] };
        }
        if (matches.length > 1) {
          const shared = commonPrefix(matches);
          return {
            nextValue: shared.length > partial.length ? shared : input,
            suggestions: matches,
          };
        }
        return { nextValue: input, suggestions: [] };
      }

      // Case 2: Completing command argument
      const cmdName = parts[0].toLowerCase();
      const cmdDef = getCommandDefinition(cmdName);
      if (!cmdDef || typeof cmdDef.getArgSuggestions !== "function") {
        return { nextValue: input, suggestions: [] };
      }

      const argPartial = hasTrailingSpace ? "" : parts[parts.length - 1].toLowerCase();
      const candidates = cmdDef.getArgSuggestions(parts.slice(1), { cwd }) || [];
      const matches = candidates.filter((c) =>
        c.toLowerCase().startsWith(argPartial)
      );

      if (matches.length === 1) {
        const prefix = hasTrailingSpace
          ? trimmedLeft
          : trimmedLeft.slice(0, trimmedLeft.length - argPartial.length);
        return { nextValue: `${prefix}${matches[0]}`, suggestions: [] };
      }

      if (matches.length > 1) {
        const shared = commonPrefix(matches.map((m) => m.toLowerCase()));
        if (shared.length > argPartial.length) {
          const prefix = hasTrailingSpace
            ? trimmedLeft
            : trimmedLeft.slice(0, trimmedLeft.length - argPartial.length);
          return { nextValue: `${prefix}${shared}`, suggestions: matches };
        }
        return { nextValue: input, suggestions: matches };
      }

      return { nextValue: input, suggestions: [] };
    },
    [cwd]
  );

  return { complete };
}
