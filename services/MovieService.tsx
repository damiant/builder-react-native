import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const TMDB_API_KEY = '47b9a9b5aea7b85e093e203b33d41878';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface Movie {
  id: number;
  title: string;
  image: string;
  description: string;
  actors: string[];
  actorImages: string[];
  actorIds: number[];
  year: number;
  rating: number;
  link: string;
  trailerUrl?: string;
}

export interface Actor {
  id: number;
  name: string;
  profileImage: string;
}

interface MovieContextType {
  movies: Movie[];
  isLoaded: boolean;
  selectedMovie: Movie | null;
  favorites: Set<number>;
  setSelectedMovie: (movie: Movie) => void;
  toggleFavorite: (movieId: number) => void;
  isFavorite: (movieId: number) => boolean;
  getFavoriteMovies: () => Movie[];
  getActorMovies: (actorId: number | string) => Promise<Movie[]>;
  getActor: (actorId: number | string) => Promise<Actor | null>;
  searchMovies: (query: string) => Promise<Movie[]>;
}

const MovieContext = createContext<MovieContextType | null>(null);

interface TMDbMovie {
  id: number;
  title: string;
  poster_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
}

interface TMDbCredits {
  cast: Array<{ id: number; name: string; profile_path: string | null }>;
}

interface TMDbVideoResult {
  results: Array<{
    key: string;
    type: string;
    official: boolean;
    iso_639_1?: string;
  }>;
}

async function enrichMovieWithCredits(tmdbMovie: TMDbMovie): Promise<Movie> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const [creditsRes, videosRes] = await Promise.all([
      fetch(`${BASE_URL}/movie/${tmdbMovie.id}/credits?api_key=${TMDB_API_KEY}`, { signal: controller.signal }),
      fetch(`${BASE_URL}/movie/${tmdbMovie.id}/videos?api_key=${TMDB_API_KEY}`, { signal: controller.signal }),
    ]);

    clearTimeout(timeout);

    const credits: TMDbCredits = await creditsRes.json();
    const cast = credits.cast ?? [];
    const actors = cast.map((a) => a.name);
    const actorIds = cast.map((a) => a.id);
    const actorImages = cast.map((a) =>
      a.profile_path ? `${IMAGE_BASE_URL}${a.profile_path}` : ''
    );

    let trailerUrl: string | undefined;
    if (videosRes.ok) {
      const videos: TMDbVideoResult = await videosRes.json();
      const trailer =
        videos.results.find((v) => v.type === 'Trailer' && v.official) ||
        videos.results.find((v) => v.type === 'Trailer' || v.type === 'Teaser');
      if (trailer) trailerUrl = `https://www.youtube.com/watch?v=${trailer.key}`;
    }

    return createMovie(tmdbMovie, actors, actorImages, actorIds, trailerUrl);
  } catch {
    return createMovie(tmdbMovie, [], [], []);
  }
}

function createMovie(
  tmdbMovie: TMDbMovie,
  actors: string[],
  actorImages: string[],
  actorIds: number[],
  trailerUrl?: string
): Movie {
  return {
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    image: tmdbMovie.poster_path
      ? `${IMAGE_BASE_URL}${tmdbMovie.poster_path}`
      : 'https://via.placeholder.com/500x750?text=No+Image',
    description: tmdbMovie.overview || 'No description available.',
    actors: actors.length ? actors : ['Unknown'],
    actorImages: actorImages.length ? actorImages : [],
    actorIds: actorIds.length ? actorIds : [],
    year: tmdbMovie.release_date ? new Date(tmdbMovie.release_date).getFullYear() : new Date().getFullYear(),
    rating: tmdbMovie.vote_average ?? 0,
    link: `https://www.themoviedb.org/movie/${tmdbMovie.id}`,
    trailerUrl,
  };
}

export function MovieProvider({ children }: { children: React.ReactNode }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedMovie, setSelectedMovieState] = useState<Movie | null>(null);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadMovies();
  }, []);

  async function loadMovies() {
    try {
      const res = await fetch(
        `${BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&language=en-US&page=1`
      );
      if (!res.ok) throw new Error('Failed to fetch movies');
      const data: { results: TMDbMovie[] } = await res.json();
      const enriched = await Promise.all(data.results.slice(0, 20).map(enrichMovieWithCredits));
      setMovies(enriched.filter(Boolean));
    } catch {
      setMovies([]);
    } finally {
      setIsLoaded(true);
    }
  }

  function setSelectedMovie(movie: Movie) {
    setSelectedMovieState(movie);
  }

  function toggleFavorite(movieId: number) {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(movieId)) next.delete(movieId);
      else next.add(movieId);
      return next;
    });
  }

  function isFavorite(movieId: number) {
    return favorites.has(movieId);
  }

  function getFavoriteMovies() {
    return movies.filter((m) => favorites.has(m.id));
  }

  async function getActorMovies(actorId: number | string): Promise<Movie[]> {
    try {
      const res = await fetch(`${BASE_URL}/person/${actorId}/movie_credits?api_key=${TMDB_API_KEY}`);
      if (!res.ok) throw new Error('Failed');
      const data: { cast: TMDbMovie[] } = await res.json();
      const filtered = data.cast
        .filter((m) => m.poster_path && m.release_date)
        .sort((a, b) => new Date(b.release_date).getTime() - new Date(a.release_date).getTime())
        .slice(0, 30);
      return await Promise.all(filtered.map((m) => createMovie(m, [], [], [])));
    } catch {
      return [];
    }
  }

  async function getActor(actorId: number | string): Promise<Actor | null> {
    try {
      const res = await fetch(`${BASE_URL}/person/${actorId}?api_key=${TMDB_API_KEY}`);
      if (!res.ok) throw new Error('Failed');
      const data: { id: number; name: string; profile_path: string | null } = await res.json();
      return {
        id: data.id,
        name: data.name,
        profileImage: data.profile_path
          ? `${IMAGE_BASE_URL}${data.profile_path}`
          : '',
      };
    } catch {
      return null;
    }
  }

  async function searchMovies(query: string): Promise<Movie[]> {
    if (!query.trim()) return [];
    try {
      const res = await fetch(
        `${BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=1`
      );
      if (!res.ok) throw new Error('Failed');
      const data: { results: TMDbMovie[] } = await res.json();
      return await Promise.all(data.results.slice(0, 20).map(enrichMovieWithCredits));
    } catch {
      return [];
    }
  }

  return (
    <MovieContext.Provider
      value={{
        movies,
        isLoaded,
        selectedMovie,
        favorites,
        setSelectedMovie,
        toggleFavorite,
        isFavorite,
        getFavoriteMovies,
        getActorMovies,
        getActor,
        searchMovies,
      }}
    >
      {children}
    </MovieContext.Provider>
  );
}

export function useMovies() {
  const ctx = useContext(MovieContext);
  if (!ctx) throw new Error('useMovies must be used within MovieProvider');
  return ctx;
}
