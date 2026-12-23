import { Play, Trash2 } from "lucide-react";
import styles from "./GridPage.module.css";
import { useAppContext } from "../Context/AppContext";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

function MyListPage() {
  const { myList, openModal, toggleMyList } = useAppContext();

  return (
    <main className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>My List</h1>
      </div>

      {myList.length === 0 ? (
        <p className={styles.empty}>
          Your watchlist is empty. Click the <strong>+</strong> button on any movie or TV show to save it here.
        </p>
      ) : (
        <div className={styles.grid}>
          {myList.map((item) => {
            const title = item.title || item.name || item.original_name;
            const img = item.poster_path || item.backdrop_path;
            return (
              <div key={item.id} className={styles.card}>
                <div className={styles.posterWrap} onClick={() => openModal(item)}>
                  {img && <img src={`${IMAGE_BASE}${img}`} alt={title} loading="lazy" />}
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
                      title="Remove from My List"
                    >
                      <Trash2 size={14} />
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

export default MyListPage;
