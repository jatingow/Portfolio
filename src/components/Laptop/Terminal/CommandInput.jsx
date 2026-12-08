import styles from "./Terminal.module.css";

export default function CommandInput({
  cwd,
  value,
  onChange,
  onSubmit,
  onHistoryUp,
  onHistoryDown,
  onAutocomplete,
  suggestions = [],
  inputRef,
  isPaused = false,
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSubmit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      onHistoryUp();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      onHistoryDown();
    } else if (e.key === "Tab") {
      e.preventDefault();
      onAutocomplete();
    }
  };

  return (
    <div className={styles.inputWrapper}>
      {suggestions.length > 0 && (
        <div className={styles.suggestionsBar} aria-label="Autocomplete suggestions">
          {suggestions.map((item) => (
            <span key={item} className={styles.suggestionItem}>
              {item}
            </span>
          ))}
        </div>
      )}

      <form
        className={styles.inputForm}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="portfolio-os-input" className={styles.promptLabel}>
          <span className={styles.promptUser}>jatin@portfolio</span>
          <span className={styles.promptSep}>:</span>
          <span className={styles.promptPath}>{cwd}</span>
          <span className={styles.promptDollar}>$</span>
        </label>

        <div className={styles.inputFieldWrap}>
          <input
            id="portfolio-os-input"
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            className={styles.textInput}
            data-cursor="text"
            placeholder="type 'help' or click a chip..."
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label="PORTFOLIO.OS terminal command input"
          />
          <span
            className={`${styles.blinkingCursor} ${isPaused ? styles.cursorPaused : ""}`}
            aria-hidden="true"
          />
        </div>
      </form>
    </div>
  );
}
