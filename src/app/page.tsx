import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1>Withdraw test task</h1>
        <Link href="/withdraw" className={styles.link}>
          Go to Withdraw page
        </Link>
      </main>
    </div>
  );
}
