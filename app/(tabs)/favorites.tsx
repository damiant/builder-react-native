import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useMovies, Movie } from '@/services/MovieService';
import SmallMovieCard from '@/components/SmallMovieCard';

const { width } = Dimensions.get('window');
const COLS = 2;
const GAP = 10;
const CARD_WIDTH = (width - 14 * 2 - GAP) / COLS;

export default function FavoritesScreen() {
  const { getFavoriteMovies, setSelectedMovie } = useMovies();
  const favorites = getFavoriteMovies();

  function handlePress(movie: Movie) {
    setSelectedMovie(movie);
    router.push('/movie-details');
  }

  if (favorites.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⭐</Text>
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the star on any movie to save it here
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Text style={styles.header}>Favorites</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        numColumns={COLS}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <View style={{ width: CARD_WIDTH }}>
            <SmallMovieCard movie={item} onPress={() => handlePress(item)} />
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0d2d1a',
  },
  header: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 8,
  },
  list: {
    padding: 14,
    paddingBottom: 100,
    gap: GAP,
  },
  row: {
    gap: GAP,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: '#7a9b7f',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
