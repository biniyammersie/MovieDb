import styles from "./MovieCard.module.css";
import { FaCirclePlay } from "react-icons/fa6";
import { BsPlusCircle } from "react-icons/bs";
import { GoCheckCircleFill } from "react-icons/go";
import { IoIosArrowDropdownCircle } from "react-icons/io";
import { useAppContext } from "../../Context/AppContext";
import { getGenreLabels } from "../../Utility/smartSearch";

const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";
function MovieCard({ Movie, rank = null, showProgress = false }) {
  const { openModal, isInMyList, toggleMyList } = useAppContext();
  const genres = getGenreLabels(Movie?.genre_ids);
  const imagePath = Movie?.poster_path || Movie?.backdrop_path;
  const inList = isInMyList(Movie?.id);
  const mediaLabel = Movie?.media_type === "tv" || (!Movie?.title && Movie?.name) ? "TV Show" : "Movie";
  const rating = Movie?.vote_average ? `★ ${Movie.vote_average.toFixed(1)}` : "HD";

  return (
    <div className={styles.carrdwrapper} onClick={() => openModal(Movie)}>
      {rank && (
        <div className={styles.RankBadge} aria-label={`Top ${rank}`}>
          <span className={styles.RankTop}>TOP</span>
          <span className={styles.RankNum}>#{rank}</span>
        </div>
      )}

      {/* poster img */}
      <img
        className={styles.Poster}
        src={`${IMAGE_BASE}${imagePath}`}
        alt={Movie?.title || Movie?.name || "poster img"}
      />

      {showProgress && Movie?.progress && (
        <div className={styles.ProgressTrack}>
          <div
            className={styles.ProgressFill}
            style={{ width: `${Movie.progress}%` }}
          />
        </div>
      )}

      {/* hover card */}
      <div className={styles.HoverCard}>
        {/* img */}

        <img
          className={styles.Hoverimg}
          src={`${IMAGE_BASE}${imagePath}`}
          alt={Movie?.title || Movie?.name || "Hover img"}
        />

        {/* badge */}
        <div className={styles.Badge}>Recently Added</div>

        {/* button */}
        <div className={styles.ButtonRow}>
          <FaCirclePlay
            className={styles.CircleButton}
            color="white"
            size={20}
            title="Play Trailer"
            onClick={(e) => {
              e.stopPropagation();
              openModal(Movie);
            }}
          />
          {inList ? (
            <GoCheckCircleFill
              className={styles.CircleButton}
              color="#46d369"
              size={20}
              title="Remove from My List"
              onClick={(e) => {
                e.stopPropagation();
                toggleMyList(Movie);
              }}
            />
          ) : (
            <BsPlusCircle
              className={styles.CircleButton}
              color="white"
              size={20}
              title="Add to My List"
              onClick={(e) => {
                e.stopPropagation();
                toggleMyList(Movie);
              }}
            />
          )}
          <IoIosArrowDropdownCircle
            className={styles.CircleButtonSmall}
            color="white"
            size={20}
            title="More Info"
            onClick={(e) => {
              e.stopPropagation();
              openModal(Movie);
            }}
          />
        </div>

        {/* meta data */}
        <div className={styles.MetaData}>
          <span className={styles.tag}>{rating}</span>
          <span className={styles.tag}>{mediaLabel}</span>
          <span className={styles.tag}>HD</span>
        </div>
        {/* genres */}
        <div className={styles.genres}>
          {genres.map((g, index) => {
            return (
              <span key={index}>
                {g}
                {index < genres.length - 1 && (
                  <span className={styles.Dot}> • </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MovieCard;
