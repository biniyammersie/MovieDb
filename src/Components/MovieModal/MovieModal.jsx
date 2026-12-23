import { useEffect, useState } from "react";
import { X, Play, Plus, Check, Star } from "lucide-react";
import styles from "./MovieModal.module.css";
import { useAppContext } from "../../Context/AppContext";
import { Movieinstance } from "../../Utility/Movieinstance";
import { API_KEY } from "../../Utility/request";

const BACKDROP_BASE = "https://image.tmdb.org/t/p/original";
const POSTER_BASE = "https://image.tmdb.org/t/p/w342";

function MovieModal() {
  const { selectedItem, closeModal, openModal, isInMyList, toggleMyList } =
    useAppContext();

  const [details, setDetails] = useState(null);
  const [trailerKey, setTrailerKey] = useState(null);
  const [showTrailer, setShowTrailer] = useState(true);
  const [loading, setLoading] = useState(false);

  const mediaType =
    selectedItem?.media_type === "tv" || (!selectedItem?.title && selectedItem?.name)
      ? "tv"
      : "movie";

  useEffect(() => {
    if (!selectedItem?.id) return;

    let active = true;
    setLoading(true);
    setShowTrailer(true);
    setTrailerKey(null);
    setDetails(null);

    async function fetchDetails() {
      try {
        const res = await Movieinstance.get(`/${mediaType}/${selectedItem.id}`, {
          params: {
            api_key: API_KEY,
            language: "en-US",
            append_to_response: "videos,credits,similar",
          },
        });
        if (!active) return;

        const data = res.data;
        setDetails(data);

        const videos = data?.videos?.results || [];
        const preferred =
          videos.find(
            (v) => v.site === "YouTube" && v.type === "Trailer" && v.official
          ) ||
          videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
          videos.find((v) => v.site === "YouTube");

        setTrailerKey(preferred?.key || null);
      } catch (err) {
        console.error("Failed to fetch movie details:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDetails();
    return () => {
      active = false;
    };
  }, [selectedItem?.id, mediaType]);

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, closeModal]);

  if (!selectedItem) return null;

  const title =
    details?.title ||
    details?.name ||
    selectedItem?.title ||
    selectedItem?.name ||
    selectedItem?.original_name ||
    "Untitled";

  const releaseDate =
    details?.release_date ||
    details?.first_air_date ||
    selectedItem?.release_date ||
    selectedItem?.first_air_date;
  const year = releaseDate ? releaseDate.slice(0, 4) : "";
  const rating = (details?.vote_average ?? selectedItem?.vote_average)?.toFixed(1);
  const runtime = details?.runtime
    ? `${details.runtime}m`
    : details?.number_of_seasons
      ? `${details.number_of_seasons} Season${details.number_of_seasons > 1 ? "s" : ""}`
      : null;

  const genres = details?.genres?.map((g) => g.name).join(", ");
  const cast = details?.credits?.cast
    ?.slice(0, 5)
    .map((c) => c.name)
    .join(", ");
  const similar = (details?.similar?.results || [])
    .filter((m) => m.poster_path || m.backdrop_path)
    .slice(0, 6);

  const inList = isInMyList(selectedItem.id);
  const backdropPath = details?.backdrop_path || selectedItem?.backdrop_path || selectedItem?.poster_path;

  return (
    <div className={styles.overlay} onClick={closeModal} role="dialog" aria-modal="true">
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.closeBtn}
          onClick={closeModal}
          aria-label="Close modal"
        >
          <X size={22} />
        </button>

        <div className={styles.mediaArea}>
          {showTrailer && trailerKey ? (
            <iframe
              className={styles.trailerFrame}
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=0&rel=0`}
              title={`${title} Trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div
              className={styles.backdrop}
              style={{
                backgroundImage: backdropPath
                  ? `url("${BACKDROP_BASE}${backdropPath}")`
                  : undefined,
              }}
            >
              <div className={styles.backdropGradient} />
            </div>
          )}
        </div>

        <div className={styles.content}>
          <div className={styles.headerRow}>
            <div>
              <h2 className={styles.title}>{title}</h2>
              <div className={styles.meta}>
                {rating && (
                  <span className={styles.rating}>
                    <Star size={14} fill="#f5c518" color="#f5c518" />
                    {rating}
                  </span>
                )}
                {year && <span>{year}</span>}
                {runtime && <span>{runtime}</span>}
                <span className={styles.badge}>HD</span>
              </div>
            </div>

            <div className={styles.actions}>
              {trailerKey && (
                <button
                  className={styles.playBtn}
                  onClick={() => setShowTrailer((prev) => !prev)}
                >
                  <Play size={18} fill="currentColor" />
                  {showTrailer ? "Hide Trailer" : "Play Trailer"}
                </button>
              )}
              <button
                className={styles.listBtn}
                onClick={() => toggleMyList({ ...selectedItem, media_type: mediaType })}
              >
                {inList ? <Check size={18} /> : <Plus size={18} />}
                {inList ? "In My List" : "My List"}
              </button>
            </div>
          </div>

          {loading ? (
            <p className={styles.loadingText}>Loading details...</p>
          ) : (
            <>
              <p className={styles.overview}>
                {details?.overview || selectedItem?.overview || "No description available."}
              </p>

              <div className={styles.extraMeta}>
                {genres && (
                  <p>
                    <span className={styles.metaLabel}>Genres: </span>
                    {genres}
                  </p>
                )}
                {cast && (
                  <p>
                    <span className={styles.metaLabel}>Cast: </span>
                    {cast}
                  </p>
                )}
                {!trailerKey && (
                  <p className={styles.noTrailer}>
                    No YouTube trailer available on TMDB for this title.
                  </p>
                )}
              </div>

              {similar.length > 0 && (
                <div className={styles.similarSection}>
                  <h3>More Like This</h3>
                  <div className={styles.similarGrid}>
                    {similar.map((item) => (
                      <button
                        key={item.id}
                        className={styles.similarCard}
                        onClick={() => openModal({ ...item, media_type: mediaType })}
                      >
                        <img
                          src={`${POSTER_BASE}${item.poster_path || item.backdrop_path}`}
                          alt={item.title || item.name}
                        />
                        <span>{item.title || item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MovieModal;
