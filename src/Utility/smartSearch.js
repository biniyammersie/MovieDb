import { Movieinstance } from "./Movieinstance";
import { API_KEY } from "./request";

export const TMDB_GENRES = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10765: "Sci-Fi & Fantasy",
};

const KEYWORD_TO_GENRES = [
  { pattern: /\b(sci-?fi|space|future|futuristic|cyberpunk|alien|time travel|mind-?bending)\b/i, movie: 878, tv: 10765, label: "Sci-Fi" },
  { pattern: /\b(horror|scary|spooky|ghost|haunted|zombie|slasher|terrifying|creepy)\b/i, movie: 27, tv: 9648, label: "Horror" },
  { pattern: /\b(comedy|funny|hilarious|laugh|sitcom|humor|rom-?com)\b/i, movie: 35, tv: 35, label: "Comedy" },
  { pattern: /\b(action|fight|martial|superhero|explosive|spy|heist)\b/i, movie: 28, tv: 10759, label: "Action" },
  { pattern: /\b(romance|romantic|love|heartbreak|date night|cozy)\b/i, movie: 10749, tv: 18, label: "Romance" },
  { pattern: /\b(thriller|suspense|intense|twist|psychological|dark)\b/i, movie: 53, tv: 9648, label: "Thriller" },
  { pattern: /\b(crime|detective|murder|mafia|gangster|police)\b/i, movie: 80, tv: 80, label: "Crime" },
  { pattern: /\b(drama|emotional|sad|cry|tearjerker|moving)\b/i, movie: 18, tv: 18, label: "Drama" },
  { pattern: /\b(animat(ed|ion)|anime|cartoon|pixar|disney)\b/i, movie: 16, tv: 16, label: "Animation" },
  { pattern: /\b(documentar(y|ies)|true story|real life|nature|history)\b/i, movie: 99, tv: 99, label: "Documentary" },
  { pattern: /\b(fantasy|magic|wizard|dragon|myth)\b/i, movie: 14, tv: 10765, label: "Fantasy" },
  { pattern: /\b(family|kids|children)\b/i, movie: 10751, tv: 10751, label: "Family" },
  { pattern: /\b(mystery|whodunit|puzzle)\b/i, movie: 9648, tv: 9648, label: "Mystery" },
];

const LANGUAGE_PATTERNS = [
  { pattern: /\b(korean|k-?drama)\b/i, code: "ko", label: "Korean" },
  { pattern: /\b(japanese|j-?drama|anime)\b/i, code: "ja", label: "Japanese" },
  { pattern: /\b(spanish|latino)\b/i, code: "es", label: "Spanish" },
  { pattern: /\b(french)\b/i, code: "fr", label: "French" },
  { pattern: /\b(hindi|bollywood|indian)\b/i, code: "hi", label: "Hindi" },
];

/**
 * Parses a natural-language or mood prompt into TMDB discover parameters.
 */
export function parseSmartQuery(rawQuery) {
  const query = (rawQuery || "").trim();
  const isTV = /\b(tv|show|shows|series|sitcom|k-?drama|anime)\b/i.test(query);
  const isMovie = /\b(movie|movies|film|films)\b/i.test(query);
  const mediaType = isTV && !isMovie ? "tv" : "movie";

  const genres = [];
  const labels = [];

  for (const entry of KEYWORD_TO_GENRES) {
    if (entry.pattern.test(query)) {
      const id = mediaType === "tv" ? entry.tv : entry.movie;
      if (!genres.includes(id)) {
        genres.push(id);
        labels.push(entry.label);
      }
    }
  }

  let language = null;
  for (const lang of LANGUAGE_PATTERNS) {
    if (lang.pattern.test(query)) {
      language = lang;
      labels.push(lang.label);
      break;
    }
  }

  // Decade or year detection (e.g. "90s", "1990s", "2022")
  let dateGte = null;
  let dateLte = null;
  const decadeMatch = query.match(/\b(19|20)?(\d0)s\b/i);
  const yearMatch = query.match(/\b(19\d{2}|20[0-2]\d)\b/);

  if (decadeMatch) {
    const century = decadeMatch[1] || (Number(decadeMatch[2]) >= 30 ? "19" : "20");
    const startYear = `${century}${decadeMatch[2]}`;
    const endYear = `${Number(startYear) + 9}`;
    dateGte = `${startYear}-01-01`;
    dateLte = `${endYear}-12-31`;
    labels.push(`${startYear}s`);
  } else if (yearMatch) {
    dateGte = `${yearMatch[1]}-01-01`;
    dateLte = `${yearMatch[1]}-12-31`;
    labels.push(yearMatch[1]);
  }

  const wantsTopRated = /\b(best|top|top-?rated|highest|masterpiece|critically|acclaimed|great)\b/i.test(query);
  const sortBy = wantsTopRated ? "vote_average.desc" : "popularity.desc";
  if (wantsTopRated) {
    labels.push("Top Rated");
  }

  return {
    query,
    mediaType,
    genres,
    language: language?.code || null,
    dateGte,
    dateLte,
    sortBy,
    wantsTopRated,
    hasSmartSignals: genres.length > 0 || Boolean(language) || Boolean(dateGte) || wantsTopRated || isTV,
    summary: labels.length > 0 ? labels.join(" • ") : null,
  };
}

/**
 * Runs both smart TMDB discovery (for mood/natural-language queries) and standard multi-search.
 */
export async function runSmartSearch(rawQuery) {
  const parsed = parseSmartQuery(rawQuery);
  if (!parsed.query) {
    return { results: [], parsed };
  }

  const requestsList = [
    Movieinstance.get(`/search/multi`, {
      params: {
        api_key: API_KEY,
        language: "en-US",
        query: parsed.query,
        include_adult: false,
      },
    }),
  ];

  if (parsed.hasSmartSignals) {
    const dateField = parsed.mediaType === "tv" ? "first_air_date" : "primary_release_date";
    const discoverParams = {
      api_key: API_KEY,
      language: "en-US",
      sort_by: parsed.sortBy,
      include_adult: false,
      "vote_count.gte": parsed.wantsTopRated ? 200 : 30,
    };

    if (parsed.genres.length > 0) {
      discoverParams.with_genres = parsed.genres.join(",");
    }
    if (parsed.language) {
      discoverParams.with_original_language = parsed.language;
    }
    if (parsed.dateGte) {
      discoverParams[`${dateField}.gte`] = parsed.dateGte;
    }
    if (parsed.dateLte) {
      discoverParams[`${dateField}.lte`] = parsed.dateLte;
    }

    requestsList.push(
      Movieinstance.get(`/discover/${parsed.mediaType}`, { params: discoverParams })
    );
  }

  const responses = await Promise.all(requestsList);
  const directMatches = (responses[0]?.data?.results || []).filter(
    (item) => item.media_type !== "person" && (item.poster_path || item.backdrop_path)
  );
  const smartMatches = (responses[1]?.data?.results || [])
    .filter((item) => item.poster_path || item.backdrop_path)
    .map((item) => ({ ...item, media_type: parsed.mediaType }));

  // Prioritize direct title matches when the query has no smart signals; otherwise blend smart discover results first
  const ordered = parsed.hasSmartSignals
    ? [...smartMatches, ...directMatches]
    : [...directMatches, ...smartMatches];

  const seen = new Set();
  const deduped = [];
  for (const item of ordered) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      deduped.push(item);
    }
  }

  return { results: deduped, parsed };
}

export function getGenreLabels(genreIds = [], limit = 3) {
  const names = genreIds.map((id) => TMDB_GENRES[id]).filter(Boolean);
  return names.length > 0 ? names.slice(0, limit) : ["Drama", "Popular"];
}
