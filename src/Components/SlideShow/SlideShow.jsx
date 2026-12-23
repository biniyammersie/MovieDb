import MovieCard from "../MovieCard/MovieCard";
import styles from "./SlideShow.module.css";

import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";

function SlideShow({ title, Movies, showRank = false, showProgress = false }) {
  return (
    <div className={styles.title}>
      <h2>{title}</h2>

      <div className={styles.Row}>
        <Swiper
          modules={[Navigation]}
          navigation
          spaceBetween={20}
          slidesPerView={5.2}
          breakpoints={{
            320: { slidesPerView: 1.5, spaceBetween: 12 },
            480: { slidesPerView: 2.2, spaceBetween: 14 },
            768: { slidesPerView: 3.3, spaceBetween: 16 },
            1024: { slidesPerView: 4.5, spaceBetween: 18 },
            1280: { slidesPerView: 5.2, spaceBetween: 20 },
          }}
        >
          {Movies?.filter((movie) => movie?.poster_path || movie?.backdrop_path).map(
            (movie, index) => (
              <SwiperSlide key={movie.id}>
                <MovieCard
                  Movie={movie}
                  rank={showRank && index < 10 ? index + 1 : null}
                  showProgress={showProgress}
                />
              </SwiperSlide>
            )
          )}
        </Swiper>
      </div>
    </div>
  );
}

export default SlideShow;
