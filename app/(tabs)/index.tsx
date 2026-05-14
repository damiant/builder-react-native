import React from 'react';
import { View, FlatList, Text, ActivityIndicator, StyleSheet, SafeAreaView } from 'react-native';
import { router } from 'expo-router';
import { useMovies, Movie } from '@/services/MovieService';
import MovieCard from '@/components/MovieCard';
import CelebrationOverlay from '@/components/CelebrationOverlay';

export default function MoviesScreen() {
  const { movies, isLoaded, isFavorite, toggleFavorite, setSelectedMovie } = useMovies();
  const [celebrating, setCelebrating] = React.useState(false);
  const [prevFavWas, setPrevFavWas] = React.useState(false);

  function handleMoviePress(movie: Movie) {
    setSelectedMovie(movie);
    router.push('/movie-details');
  }

  function handleFavorite(movie: Movie) {
    const wasFav = isFavorite(movie.id);
    toggleFavorite(movie.id);
    if (!wasFav) setCelebrating(true);
  }

  function handleActorPress(actorId: number) {
    router.push(`/actor/${actorId}`);
  }

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7a9b7f" />
        <Text style={styles.loadingText}>Loading movies…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={movies}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            isFavorited={isFavorite(item.id)}
            onPress={() => handleMoviePress(item)}
            onFavorite={() => handleFavorite(item)}
            onActorPress={handleActorPress}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No movies found.</Text>
          </View>
        }
      />
      <CelebrationOverlay visible={celebrating} onDone={() => setCelebrating(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0d2d1a',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0d2d1a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#7a9b7f',
    fontSize: 14,
  },
  list: {
    padding: 14,
    paddingBottom: 90,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    color: '#7a9b7f',
    fontSize: 15,
  },
});
