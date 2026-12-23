import styles from "./DisplayRow.module.css";
import SlideShow from "../SlideShow/SlideShow";
import { Movieinstance } from "../../Utility/Movieinstance.js";
import requests from "../../Utility/request.js";
import { useEffect, useState } from "react";
import { useAppContext } from "../../Context/AppContext.jsx";

function SkeletonRows() {
  return (
    <div className={styles.mainwrapper}>
      {[1, 2, 3].map((row) => (
        <div key={row} className={styles.skeletonSection}>
          <div className={styles.skeletonTitle} />
          <div className={styles.skeletonRow}>
            {[1, 2, 3, 4, 5].map((card) => (
              <div key={card} className={styles.skeletonCard} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DisplayRow({ category = "home" }) {
  const { myList, continueWatching, activeProfile } = useAppContext();
  const isKids = Boolean(activeProfile?.isKids);

  const [loading, setLoading] = useState(true);
  const [movies, setmovies] = useState({
    trending: [],
    netflixOriginal: [],
    topRated: [],
    action: [],
    comedy: [],
    horror: [],
    romance: [],
    documentaries: [],
    popularTV: [],
    topRatedTV: [],
    upcoming: [],
    scifi: [],
    kidsMovies: [],
    kidsTV: [],
  });

  useEffect(() => {
    let active = true;

    async function fetchmovies() {
      try {
        const [
          trendingRes,
          netflixOriginalRes,
          topRatedRes,
          actionRes,
          comedyRes,
          horrorRes,
          romanceRes,
          docRes,
          popularTVRes,
          topRatedTVRes,
          upcomingRes,
          scifiRes,
          kidsMoviesRes,
          kidsTVRes,
        ] = await Promise.all([
          Movieinstance.get(requests.fetchTrending),
          Movieinstance.get(requests.fetchNetflixOriginals),
          Movieinstance.get(requests.fetchTopRatedMovies),
          Movieinstance.get(requests.fetchActionMovies),
          Movieinstance.get(requests.fetchComedyMovies),
          Movieinstance.get(requests.fetchHorrorMovies),
          Movieinstance.get(requests.fetchRomanceMovies),
          Movieinstance.get(requests.fetchDocumentaries),
          Movieinstance.get(requests.fetchPopularTV),
          Movieinstance.get(requests.fetchTopRatedTV),
          Movieinstance.get(requests.fetchUpcomingMovies),
          Movieinstance.get(requests.fetchSciFiMovies),
          Movieinstance.get(requests.fetchKidsMovies),
          Movieinstance.get(requests.fetchKidsTV),
        ]);

        if (!active) return;

        setmovies({
          trending: trendingRes.data.results,
          netflixOriginal: netflixOriginalRes.data.results,
          topRated: topRatedRes.data.results,
          action: actionRes.data.results,
          comedy: comedyRes.data.results,
          horror: horrorRes.data.results,
          romance: romanceRes.data.results,
          documentaries: docRes.data.results,
          popularTV: popularTVRes.data.results,
          topRatedTV: topRatedTVRes.data.results,
          upcoming: upcomingRes.data.results,
          scifi: scifiRes.data.results,
          kidsMovies: kidsMoviesRes.data.results,
          kidsTV: kidsTVRes.data.results,
        });
      } catch (error) {
        console.error("Error fetching movies:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchmovies();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <SkeletonRows />;
  }

  if (isKids) {
    return (
      <div className={styles.mainwrapper}>
        {continueWatching.length > 0 && (
          <SlideShow
            title="Continue Watching"
            Movies={continueWatching}
            showProgress
          />
        )}
        {myList.length > 0 && <SlideShow title="Kids My List" Movies={myList} />}
        <SlideShow title="Kids & Family Movies" Movies={movies.kidsMovies} showRank />
        <SlideShow title="Animated & Kids TV" Movies={movies.kidsTV} />
        <SlideShow title="Family Comedy" Movies={movies.comedy} />
      </div>
    );
  }

  if (category === "tv") {
    return (
      <div className={styles.mainwrapper}>
        <SlideShow title="Netflix Originals" Movies={movies.netflixOriginal} showRank />
        <SlideShow title="Popular TV Shows" Movies={movies.popularTV} />
        <SlideShow title="Top Rated TV Shows" Movies={movies.topRatedTV} />
      </div>
    );
  }

  if (category === "movies") {
    return (
      <div className={styles.mainwrapper}>
        <SlideShow title="Top Rated Movies" Movies={movies.topRated} showRank />
        <SlideShow title="Action Movies" Movies={movies.action} />
        <SlideShow title="Sci-Fi Movies" Movies={movies.scifi} />
        <SlideShow title="Comedy Movies" Movies={movies.comedy} />
        <SlideShow title="Horror Movies" Movies={movies.horror} />
        <SlideShow title="Romance Movies" Movies={movies.romance} />
      </div>
    );
  }

  if (category === "new-popular") {
    return (
      <div className={styles.mainwrapper}>
        <SlideShow title="Trending This Week" Movies={movies.trending} showRank />
        <SlideShow title="Upcoming Movies" Movies={movies.upcoming} />
        <SlideShow title="Top Rated" Movies={movies.topRated} />
        <SlideShow title="Popular TV Shows" Movies={movies.popularTV} />
      </div>
    );
  }

  return (
    <div className={styles.mainwrapper}>
      {continueWatching.length > 0 && (
        <SlideShow
          title="Continue Watching"
          Movies={continueWatching}
          showProgress
        />
      )}
      {myList.length > 0 && <SlideShow title="My List" Movies={myList} />}
      <SlideShow title="Top 10 Trending Today" Movies={movies.trending} showRank />
      <SlideShow title="Netflix Originals" Movies={movies.netflixOriginal} />
      <SlideShow title="Top Rated" Movies={movies.topRated} />
      <SlideShow title="Action" Movies={movies.action} />
      <SlideShow title="Sci-Fi" Movies={movies.scifi} />
      <SlideShow title="Comedy" Movies={movies.comedy} />
      <SlideShow title="Horror" Movies={movies.horror} />
      <SlideShow title="Romance" Movies={movies.romance} />
      <SlideShow title="Documentaries" Movies={movies.documentaries} />
    </div>
  );
}

export default DisplayRow;
