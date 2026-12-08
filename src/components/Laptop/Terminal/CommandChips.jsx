import styles from "./Terminal.module.css";

const QUICK_CHIPS = [
  { label: "help", command: "help" },
  { label: "neofetch", command: "neofetch" },
  { label: "ls projects", command: "ls projects" },
  { label: "about", command: "about" },
  { label: "resume", command: "resume" },
  { label: "contact", command: "contact" },
];

export default function CommandChips({ onSelectCommand }) {
  return (
    <div className={styles.chipsBar} role="group" aria-label="Quick terminal commands">
      {QUICK_CHIPS.map((chip) => (
        <button
          key={chip.command}
          type="button"
          onClick={() => onSelectCommand(chip.command)}
          className={styles.chipBtn}
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
