import CommandOutput from "./CommandOutput";
import CommandInput from "./CommandInput";
import CommandChips from "./CommandChips";
import styles from "./Terminal.module.css";

/**
 * Interactive PORTFOLIO.OS terminal UI.
 * Purely renders shared state and delegates command execution to the registry.
 */
export default function Terminal({
  cwd,
  entries,
  inputValue,
  onInputChange,
  suggestions,
  onExecute,
  onHistoryUp,
  onHistoryDown,
  onAutocomplete,
  inputRef,
  isExpanded = false,
  isPaused = false,
}) {
  const handleContainerClick = () => {
    const selection = window.getSelection?.()?.toString();
    if (!selection && inputRef?.current) {
      inputRef.current.focus({ preventScroll: true });
    }
  };

  return (
    <div
      className={`${styles.terminalRoot} ${isExpanded ? styles.terminalExpanded : ""}`}
      onClick={handleContainerClick}
    >
      <CommandOutput entries={entries} isExpanded={isExpanded} />

      <div className={styles.terminalFooter}>
        <CommandInput
          cwd={cwd}
          value={inputValue}
          onChange={onInputChange}
          onSubmit={() => onExecute(inputValue)}
          onHistoryUp={onHistoryUp}
          onHistoryDown={onHistoryDown}
          onAutocomplete={onAutocomplete}
          suggestions={suggestions}
          inputRef={inputRef}
          isPaused={isPaused}
        />
        <CommandChips onSelectCommand={(cmd) => onExecute(cmd)} />
      </div>
    </div>
  );
}
