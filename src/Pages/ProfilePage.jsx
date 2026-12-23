import { User } from "lucide-react";
import styles from "./ProfilePage.module.css";
import logo from "../assets/image/logo.png";
import { PROFILES, useAppContext } from "../Context/AppContext";

function ProfilePage() {
  const { selectProfile, logout } = useAppContext();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <img src={logo} alt="Netflix Logo" className={styles.logo} />
      </header>

      <main className={styles.center}>
        <h1 className={styles.title}>Who&apos;s watching?</h1>

        <div className={styles.grid}>
          {PROFILES.map((profile) => (
            <button
              key={profile.id}
              className={styles.profileCard}
              onClick={() => selectProfile(profile)}
            >
              <div
                className={styles.avatar}
                style={{ backgroundColor: profile.color }}
              >
                {profile.isKids ? (
                  <span className={styles.kidsText}>KIDS</span>
                ) : (
                  <User size={54} />
                )}
              </div>
              <span className={styles.name}>{profile.name}</span>
              {profile.isKids && (
                <span className={styles.subLabel}>Family &amp; Animation</span>
              )}
            </button>
          ))}
        </div>

        <button className={styles.signOutBtn} onClick={logout}>
          Sign Out
        </button>
      </main>
    </div>
  );
}

export default ProfilePage;
