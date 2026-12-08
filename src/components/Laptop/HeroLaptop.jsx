import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "../../context/SmoothScrollContext";
import { parseCommand } from "../../lib/terminal/commandParser";
import {
  getCommandDefinition,
  getNeofetchOutputBlock,
} from "../../lib/terminal/commandRegistry";
import { useCommandHistory } from "../../hooks/useCommandHistory";
import { useAutocomplete } from "../../hooks/useAutocomplete";
import LaptopShell from "./LaptopShell";
import LaptopScreen from "./LaptopScreen";
import styles from "./HeroLaptop.module.css";

const MAX_OUTPUT_ENTRIES = 80;

function createInitialEntries() {
  return [
    {
      id: `boot-neo-${Date.now()}`,
      cwd: "~",
      commandEcho: "neofetch",
      blocks: [getNeofetchOutputBlock()],
      lines: [
        {
          kind: "muted",
          text: "Type 'help' for commands, Tab to autocomplete, or tap a chip below.",
        },
      ],
    },
  ];
}

export default function HeroLaptop({
  revealActive = true,
  isPaused = false,
  onOpenProject,
  onOpenResume,
  onSetThemePreference,
}) {
  const { scrollTo } = useSmoothScroll();

  const [bootState, setBootState] = useState(
    revealActive ? "booting" : "waiting"
  );
  const hasBootedRef = useRef(false);

  const [cwd, setCwd] = useState("~");
  const [entries, setEntries] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const inputRef = useRef(null);
  const expandBtnRef = useRef(null);
  const closeModalBtnRef = useRef(null);
  const entryCounterRef = useRef(1);

  const { history, pushCommand, navigateUp, navigateDown, resetCursor } =
    useCommandHistory();
  const { complete } = useAutocomplete(cwd);

  // Trigger simulated boot once after hyperspace finishes
  useEffect(() => {
    if (revealActive && !hasBootedRef.current && bootState === "waiting") {
      setBootState("booting");
    }
  }, [revealActive, bootState]);

  const handleBootComplete = useCallback(() => {
    hasBootedRef.current = true;
    setBootState("ready");
    setEntries(createInitialEntries());
  }, []);

  const handleReboot = useCallback(() => {
    setIsExpanded(false);
    setEntries([]);
    setInputValue("");
    setSuggestions([]);
    setCwd("~");
    setBootState("booting");
  }, []);

  const handleExitTerminal = useCallback(() => {
    if (isExpanded) {
      setIsExpanded(false);
    } else if (inputRef.current) {
      inputRef.current.blur();
    }
  }, [isExpanded]);

  // Expanded terminal keyboard Escape & focus management
  useEffect(() => {
    if (!isExpanded) return undefined;

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 40);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsExpanded(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      expandBtnRef.current?.focus({ preventScroll: true });
    };
  }, [isExpanded]);

  const appendEntry = useCallback((entry) => {
    entryCounterRef.current += 1;
    const withId = { ...entry, id: `entry-${entryCounterRef.current}` };
    setEntries((prev) => {
      const next = [...prev, withId];
      return next.length > MAX_OUTPUT_ENTRIES
        ? next.slice(next.length - MAX_OUTPUT_ENTRIES)
        : next;
    });
  }, []);

  const executeCommand = useCallback(
    (rawInput) => {
      const parsed = parseCommand(rawInput);
      setSuggestions([]);
      setInputValue("");
      resetCursor();

      if (!parsed.command) {
        return;
      }

      pushCommand(parsed.raw);

      const cmdDef = getCommandDefinition(parsed.command);
      if (!cmdDef) {
        appendEntry({
          cwd,
          commandEcho: parsed.raw,
          lines: [
            {
              kind: "error",
              text: `Command not found: '${parsed.command}'. Type 'help' to see available commands.`,
            },
          ],
        });
        return;
      }

      const result = cmdDef.execute(parsed.args, {
        cwd,
        setCwd,
        history,
        openProject: (project) => {
          setIsExpanded(false);
          onOpenProject?.(project);
        },
        openResume: () => {
          setIsExpanded(false);
          onOpenResume?.();
        },
        navigateTo: (selector) => {
          setIsExpanded(false);
          scrollTo(selector, { offset: 0 });
        },
        setThemePreference: onSetThemePreference,
        reboot: handleReboot,
        exitTerminal: handleExitTerminal,
      });

      if (result?.clear) {
        setEntries([]);
        return;
      }

      if (result?.lines || result?.blocks) {
        appendEntry({
          cwd,
          commandEcho: parsed.raw,
          lines: result.lines,
          blocks: result.blocks,
        });
      }
    },
    [
      appendEntry,
      cwd,
      handleExitTerminal,
      handleReboot,
      history,
      onOpenProject,
      onOpenResume,
      onSetThemePreference,
      pushCommand,
      resetCursor,
      scrollTo,
    ]
  );

  const handleInputChange = useCallback(
    (nextVal) => {
      setInputValue(nextVal);
      if (suggestions.length > 0) {
        setSuggestions([]);
      }
    },
    [suggestions.length]
  );

  const handleHistoryUp = useCallback(() => {
    const val = navigateUp();
    if (val !== null) setInputValue(val);
  }, [navigateUp]);

  const handleHistoryDown = useCallback(() => {
    const val = navigateDown();
    if (val !== null) setInputValue(val);
  }, [navigateDown]);

  const handleAutocomplete = useCallback(() => {
    const { nextValue, suggestions: nextSuggestions } = complete(inputValue);
    setInputValue(nextValue);
    setSuggestions(nextSuggestions);
  }, [complete, inputValue]);

  const terminalProps = {
    cwd,
    entries,
    inputValue,
    onInputChange: handleInputChange,
    suggestions,
    onExecute: executeCommand,
    onHistoryUp: handleHistoryUp,
    onHistoryDown: handleHistoryDown,
    onAutocomplete: handleAutocomplete,
    inputRef,
    isPaused: isPaused && !isExpanded,
  };

  return (
    <div className={styles.heroLaptopRoot}>
      <LaptopShell isPaused={isPaused || isExpanded}>
        {isExpanded ? (
          <div className={styles.expandedPlaceholder}>
            <span>PORTFOLIO.OS running in expanded view</span>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className={styles.restoreBtn}
            >
              Restore to Hero
            </button>
          </div>
        ) : (
          <LaptopScreen
            bootState={bootState}
            onBootComplete={handleBootComplete}
            isExpanded={false}
            onToggleExpand={() => setIsExpanded(true)}
            expandBtnRef={expandBtnRef}
            terminalProps={terminalProps}
          />
        )}
      </LaptopShell>

      {/* Recruiter-friendly shortcut outside the terminal */}
      <div className={styles.recruiterBar}>
        <button
          type="button"
          onClick={() => scrollTo("#projects", { offset: 0 })}
          className={styles.skipProjectsBtn}
        >
          View Projects ↓
        </button>
      </div>

      {/* Expanded Terminal Modal (single shared terminal state) */}
      {isExpanded &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.expandedBackdrop}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Expanded PORTFOLIO.OS Terminal"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsExpanded(false);
            }}
          >
            <div className={styles.expandedWindow}>
              <LaptopScreen
                bootState={bootState}
                onBootComplete={handleBootComplete}
                isExpanded
                onToggleExpand={() => setIsExpanded(false)}
                expandBtnRef={closeModalBtnRef}
                terminalProps={terminalProps}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
