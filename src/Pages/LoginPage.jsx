import { useState } from "react";
import styles from "./LoginPage.module.css";
import logo from "../assets/image/logo.png";
import loginBg from "../assets/image/login.jpg";
import { DEMO_CREDENTIALS, useAppContext } from "../Context/AppContext";

function LoginPage() {
  const { login, loginDemo } = useAppContext();
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.password);

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email);
  };

  return (
    <div
      className={styles.wrapper}
      style={{ backgroundImage: `url("${loginBg}")` }}
    >
      <div className={styles.backdrop} />

      <header className={styles.topHeader}>
        <img src={logo} alt="Netflix Logo" className={styles.logo} />
      </header>

      <main className={styles.center}>
        <div className={styles.card}>
          <h1 className={styles.title}>Sign In</h1>

          <div className={styles.demoBox}>
            <span className={styles.demoBadge}>Demo Trial Ready</span>
            <p className={styles.demoText}>
              Username: <strong>{DEMO_CREDENTIALS.email}</strong>
              <br />
              Password: <strong>{DEMO_CREDENTIALS.password}</strong>
            </p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email or phone number"
              className={styles.input}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={styles.input}
            />
            <button type="submit" className={styles.signInBtn}>
              Sign In
            </button>
          </form>

          <button
            type="button"
            onClick={loginDemo}
            className={styles.demoBtn}
          >
            Enter with Demo Trial (No Password Needed)
          </button>

          <p className={styles.helperText}>
            Pre-filled with a demo trial account so you can explore movies, trailers, My List, and Ask AI search right away.
          </p>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
