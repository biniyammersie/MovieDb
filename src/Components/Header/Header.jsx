import { useEffect, useState } from "react";
import styles from "./Header.module.css";
import logo from "../../assets/image/logo.png";
import { Link } from "react-router";
import { Search, Bell, User, ChevronDown, Sparkles, Menu, X } from "lucide-react";
import { useAppContext } from "../../Context/AppContext";
import { Movieinstance } from "../../Utility/Movieinstance";
import requests from "../../Utility/request";

const NOTIF_IMG_BASE = "https://image.tmdb.org/t/p/w154";

const Header = () => {
  const {
    user,
    activeProfile,
    switchProfileScreen,
    logout,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    myList,
    openModal,
  } = useAppContext();
  const [IsProfileOpen, setIsProfileOpen] = useState(false);
  const [IsMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [IsNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  useEffect(() => {
    let active = true;
    async function loadUpcoming() {
      try {
        const res = await Movieinstance.get(requests.fetchUpcomingMovies);
        if (active) {
          setNotifications((res.data.results || []).slice(0, 4));
        }
      } catch {
        // Ignore notification fetch error
      }
    }
    loadUpcoming();
    return () => {
      active = false;
    };
  }, []);

  // for blur
 const [IsScrolled, setIsScrolled] = useState(false);
   useEffect(() => {
  const handleScroll = () => {
    if (window.scrollY > 50) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  };
  window.addEventListener("scroll", handleScroll);
    return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, []);

  return (
    <header className={`${styles.header} ${IsScrolled ? styles.scrolled : ""}`}>
      <div className={styles.container}>
        {/* logo */}
        <div className={styles.leftGroup}>
          <button
            className={styles.mobileMenuBtn}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {IsMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            <img className={styles.logo} src={logo} alt="Netflix Logo" />
          </Link>
        </div>
        <nav className={styles.nav}>
          <Link className={styles.navLink} to="/" onClick={() => setIsSearchOpen(false)}>
            Home
          </Link>
          <Link className={styles.navLink} to="/tv-shows" onClick={() => setIsSearchOpen(false)}>
            TV Shows
          </Link>
          <Link className={styles.navLink} to="/movies" onClick={() => setIsSearchOpen(false)}>
            Movies
          </Link>
          <Link className={styles.navLink} to="/new-popular" onClick={() => setIsSearchOpen(false)}>
            New & Popular
          </Link>
          <Link className={styles.navLink} to="/my-list" onClick={() => setIsSearchOpen(false)}>
            My List{myList.length > 0 ? ` (${myList.length})` : ""}
          </Link>
          <Link className={styles.navLink} to="/browse-language" onClick={() => setIsSearchOpen(false)}>
            Browse by Language
          </Link>
        </nav>
        {/* right side section  */}
        <div className={styles.rightSection}>
          <button
            onClick={() => {
              setIsSearchOpen(true);
              setIsMobileMenuOpen(false);
            }}
            className={styles.askAiButton}
            title="Ask AI Search"
          >
            <Sparkles size={16} />
            <span>Ask AI</span>
          </button>

          <div className={styles.SearchContainer}>
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={styles.searchButton}
              title="Search"
              aria-label="Open Search"
            >
              <Search size={20} />
            </button>

            {isSearchOpen && (
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask AI or search title..."
                className={styles.searchInput}
              />
            )}
          </div>
          <div className={styles.notifContainer}>
            <button
              className={styles.iconButton}
              onClick={() => {
                setIsNotifOpen((prev) => !prev);
                setIsProfileOpen(false);
              }}
              aria-label="Notifications"
              title="New & Upcoming Releases"
            >
              <Bell size={20} />
              <span className={styles.NotificationBadge}>
                {notifications.length || 4}
              </span>
            </button>

            {IsNotifOpen && (
              <div className={styles.NotifMenu}>
                <div className={styles.NotifHeader}>New &amp; Upcoming</div>
                {notifications.length === 0 ? (
                  <div className={styles.NotifEmpty}>No new releases</div>
                ) : (
                  notifications.map((item) => {
                    const img = item.backdrop_path || item.poster_path;
                    return (
                      <button
                        key={item.id}
                        className={styles.NotifItem}
                        onClick={() => {
                          setIsNotifOpen(false);
                          openModal({ ...item, media_type: "movie" });
                        }}
                      >
                        {img && (
                          <img
                            src={`${NOTIF_IMG_BASE}${img}`}
                            alt={item.title || item.name}
                            className={styles.NotifThumb}
                          />
                        )}
                        <div className={styles.NotifText}>
                          <span className={styles.NotifTitle}>
                            {item.title || item.name}
                          </span>
                          <span className={styles.NotifDate}>
                            Release: {item.release_date || "Coming Soon"}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* profile */}
          <div className={styles.profileContainer}>
            <button
              onClick={() => {
                setIsProfileOpen(!IsProfileOpen);
                setIsNotifOpen(false);
              }}
              className={styles.profileButton}
            >
              <div
                className={styles.profileAvatar}
                style={{ backgroundColor: activeProfile?.color || "#564d4d" }}
              >
                {activeProfile?.isKids ? (
                  <span style={{ fontSize: 10, fontWeight: 800 }}>KIDS</span>
                ) : (
                  <User size={20} />
                )}
              </div>
              <ChevronDown size={20} />
              {/* dropdown icon */}
            </button>
            {IsProfileOpen && (
              <div className={styles.ProfileMenu}>
                {user && (
                  <div className={styles.ProfileMenuUser}>
                    <strong>{activeProfile?.name || "Main"}</strong> &middot; {user.email}
                  </div>
                )}
                <button
                  className={styles.ProfileMenuItem}
                  onClick={() => {
                    setIsProfileOpen(false);
                    switchProfileScreen();
                  }}
                >
                  Switch Profile
                </button>
                <Link to="/my-list" className={styles.ProfileMenuItem} onClick={() => setIsProfileOpen(false)}>
                  My List
                </Link>
                <Link to="/" className={styles.ProfileMenuItem} onClick={() => setIsProfileOpen(false)}>
                  Account
                </Link>
                <hr className={styles.ProfileMenuDivider} />
                <button
                  className={styles.ProfileMenuItem}
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      {IsMobileMenuOpen && (
        <nav className={styles.mobileNav}>
          <Link className={styles.mobileNavLink} to="/" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            Home
          </Link>
          <Link className={styles.mobileNavLink} to="/tv-shows" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            TV Shows
          </Link>
          <Link className={styles.mobileNavLink} to="/movies" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            Movies
          </Link>
          <Link className={styles.mobileNavLink} to="/new-popular" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            New & Popular
          </Link>
          <Link className={styles.mobileNavLink} to="/my-list" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            My List{myList.length > 0 ? ` (${myList.length})` : ""}
          </Link>
          <Link className={styles.mobileNavLink} to="/browse-language" onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(false); }}>
            Browse by Language
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Header;
