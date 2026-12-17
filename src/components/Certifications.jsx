import { motion } from "framer-motion";
import { credentialsDeck } from "../data/credentialsData";
import CredentialDirectory from "./CredentialDirectory";
import styles from "./Certifications.module.css";

export default function Certifications() {
  return (
    <section className={styles.section} id="certifications">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -50px 0px" }}
          transition={{ duration: 0.55 }}
          className="section-header-eyebrow"
        >
          <div className={`section-tag ${styles.headingTag}`}>
            <span>CREDENTIALS</span>
          </div>
        </motion.div>

        <CredentialDirectory credentials={credentialsDeck} />
      </div>
    </section>
  );
}
