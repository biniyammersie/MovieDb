import { useEffect, useState } from "react";
import { Sparkles, Search, X, Plus, Check, Play } from "lucide-react";
import styles from "./SearchOverlay.module.css";
import { useAppContext } from "../../Context/AppContext";
import { runSmartSearch } from "../../Utility/smartSearch";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

const SUGGESTIONS = [
  "Mind-bending sci-fi",
  "Funny 90s comedy",
  "Top rated thrillers",
  "Korean drama",
  "Spooky horror movies",
  "Cozy romance",
];

function SearchOverlay() {
  const {
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,
    openModal,
    isInMyList,
    toggleMyList,
  } = useAppContext();

  const [results, setResults] = useState([]);
  const [parsedInfo, setParsedInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;

    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setResults([]);
      setParsedInfo(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { results: items, parsed } = await runSmartSearch(trimmed);
        setResults(items);
        setParsedInfo(parsed);
      } catch (err) {
        console.error("Smart search failed:", err);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery, isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <section className={styles.overlay} aria-label="AI and TMDB Search">
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div className={styles.inputWrap}>
            <Sparkles size={18} className={styles.aiIcon} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Ask AI Search: e.g. "mind-bending sci-fi" or type a title...'
              className={styles.input}
              autoFocus
            />
            {searchQuery && (
              <button
                className={styles.clearBtn}
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button
            className={styles.closeOverlayBtn}
            onClick={() => setIsSearchOpen(false)}
          >
            Close
          </button>
        </div>

        <div className={styles.chipsRow}>
          <span className={styles.chipsLabel}>
            <Sparkles size={14} /> Try AI Prompts:
          </span>
          {SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              className={styles.chip}
              onClick={() => setSearchQuery(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        {parsedInfo?.summary && (
          <div className={styles.aiBanner}>
            <Sparkles size={15} />
            <span>
              <strong>Local AI Match:</strong> {parsedInfo.summary} (
              {parsedInfo.mediaType === "tv" ? "TV Shows" : "Movies"})
            </span>
          </div>
        )}

        {loading && <p className={styles.status}>Searching TMDB...</p>}

        {!loading && searchQuery.trim() && results.length === 0 && (
          <p className={styles.status}>
            No matches found for &ldquo;{searchQuery}&rdquo;. Try another mood, genre, or title.
          </p>
        )}

        {!searchQuery.trim() && (
          <div className={styles.emptyState}>
            <Search size={32} />
            <p>
              Search by title, actor, or natural language mood (like{" "}
              <em>&ldquo;top rated 90s action&rdquo;</em>).
            </p>
          </div>
        )}

        <div className={styles.grid}>
          {results.map((item) => {
            const title = item.title || item.name || item.original_name;
            const img = item.poster_path || item.backdrop_path;
            const inList = isInMyList(item.id);
            return (
              <div key={item.id} className={styles.card}>
                <div
                  className={styles.posterWrap}
                  onClick={() => openModal(item)}
                >
                  <img src={`${IMAGE_BASE}${img}`} alt={title} loading="lazy" />
                  <div className={styles.cardActions}>
                    <button
                      className={styles.cardBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(item);
                      }}
                      title="Play trailer & details"
                    >
                      <Play size={15} fill="currentColor" />
                    </button>
                    <button
                      className={styles.cardBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMyList(item);
                      }}
                      title={inList ? "Remove from My List" : "Add to My List"}
                    >
                      {inList ? <Check size={15} /> : <Plus size={15} />}
                    </button>
                  </div>
                </div>
                <div className={styles.cardTitle} onClick={() => openModal(item)}>
                  {title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default SearchOverlay;
