import styles from "./Certifications.module.css";

export default function CredentialRow({
  credential,
  onHoverStart,
  onHoverMove,
  onHoverEnd,
  onViewCredential,
  rowRef,
  registerTriggerRef,
}) {
  const hasAsset = Boolean(credential.highResAsset || credential.thumbnail);

  return (
    <li
      ref={rowRef}
      className={styles.directoryRow}
      style={{
        "--row-accent": credential.accentColor,
        "--row-gradient": credential.gradient,
      }}
      data-cursor-color={credential.cursorColor}
      onMouseEnter={(e) => onHoverStart(credential, e)}
      onMouseMove={onHoverMove}
      onMouseLeave={onHoverEnd}
    >
      {/* Left: Official Issuer Logo */}
      <div className={styles.rowLogoBox}>
        <img
          src={credential.issuerLogo}
          alt={`${credential.issuer} logo`}
          width={20}
          height={20}
          className={styles.rowLogoImg}
        />
      </div>

      {/* Centre: Title, Issuer Metadata & Persistent View Credential Action */}
      <div className={styles.rowMain}>
        <h3 className={styles.rowTitle}>{credential.title}</h3>

        <div className={styles.rowMeta}>
          <span className={styles.rowIssuer}>{credential.issuer}</span>
          <span className={styles.rowDot} aria-hidden="true">
            ·
          </span>
          <span className={styles.rowDesc}>{credential.description}</span>
        </div>

        {hasAsset && (
          <button
            ref={registerTriggerRef}
            type="button"
            onClick={() => onViewCredential(credential)}
            data-cursor-color={credential.cursorColor}
            className={styles.viewCredBtn}
          >
            <span className={styles.viewCredLabel}>View credential</span>
            <span className={styles.viewCredArrow} aria-hidden="true">
              ↗
            </span>
          </button>
        )}
      </div>

      {/* Right: Issuance Date */}
      <div className={styles.rowRight}>
        <span className={styles.rowDate}>{credential.issueDate}</span>
      </div>
    </li>
  );
}
