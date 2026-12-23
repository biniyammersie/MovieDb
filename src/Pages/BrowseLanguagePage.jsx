import { useEffect, useState } from "react";
import { Play, Plus, Check } from "lucide-react";
import styles from "./GridPage.module.css";
import { Movieinstance } from "../Utility/Movieinstance";
import { API_KEY } from "../Utility/request";
import { useAppContext } from "../Context/AppContext";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "ko", label: "Korean" },
  { code: "ja", label: "Japanese" },
  { code: "fr", label: "French" },
  { code: "hi", label: "Hindi" },
];

function BrowseLanguagePage() {
  const { openModal, isInMyList, toggleMyList } = useAppContext();
  const [selectedLang, setSelectedLang] = useState("ko");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    async function fetchByLang() {
      try {
        const res = await Movieinstance.get("/discover/movie", {
          params: {
            api_key: API_KEY,
            with_original_language: selectedLang,
            sort_by: "popularity.desc",
            "vote_count.gte": 20,
          },
        });
        if (!active) return;
        setItems(
          (res.data.results || []).filter(
            (m) => m.poster_path || m.backdrop_path
          )
        );
      } catch (err) {
        console.error("Failed to fetch by language:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchByLang();
    return () => {
      active = false;
    };
  }, [selectedLang]);

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Browse by Language</h1>
        <div className={styles.langSelect}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              className={`${styles.langBtn} ${
                selectedLang === lang.code ? styles.langBtnActive : ""
              }`}
              onClick={() => setSelectedLang(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className={styles.empty}>Loading titles...</p>
      ) : (
        <div className={styles.grid}>
          {items.map((item) => {
            const title = item.title || item.name;
            const img = item.poster_path || item.backdrop_path;
            const inList = isInMyList(item.id);
            return (
              <div key={item.id} className={styles.card}>
                <div className={styles.posterWrap} onClick={() => openModal(item)}>
                  <img src={`${IMAGE_BASE}${img}`} alt={title} loading="lazy" />
                  <div className={styles.cardActions}>
                    <button
                      className={styles.iconBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(item);
                      }}
                      title="Play trailer & details"
                    >
                      <Play size={14} fill="currentColor" />
                    </button>
                    <button
                      className={styles.iconBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMyList(item);
                      }}
                      title={inList ? "Remove from My List" : "Add to My List"}
                    >
                      {inList ? <Check size={14} /> : <Plus size={14} />}
                    </button>
                  </div>
                </div>
                <span className={styles.cardTitle} onClick={() => openModal(item)}>
                  {title}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default BrowseLanguagePage;
