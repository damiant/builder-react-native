import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useMovies, Movie, Actor } from '@/services/MovieService';
import SmallMovieCard from '@/components/SmallMovieCard';

const { width } = Dimensions.get('window');
const COLS = 2;
const GAP = 10;
const CARD_WIDTH = (width - 14 * 2 - GAP) / COLS;

export default function ActorMoviesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getActor, getActorMovies, setSelectedMovie } = useMovies();

  const [actor, setActor] = useState<Actor | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [actorData, actorMovies] = await Promise.all([
        getActor(id),
        getActorMovies(id),
      ]);
      setActor(actorData);
      setMovies(actorMovies);
      setLoading(false);
    })();
  }, [id]);

  function handleMoviePress(movie: Movie) {
    setSelectedMovie(movie);
    router.push('/movie-details');
  }

  const initials = actor?.name
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '';

  const ListHeader = () => (
    <View style={styles.header}>
      {actor?.profileImage && !imgFailed ? (
        <Image
          source={{ uri: actor.profileImage }}
          style={styles.profileImage}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <View style={styles.profilePlaceholder}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      )}
      <Text style={styles.actorName}>{actor?.name ?? ''}</Text>
      <Text style={styles.filmCount}>{movies.length} films</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <Stack.Screen options={{ title: 'Actor' }} />
        <ActivityIndicator size="large" color="#7a9b7f" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ title: actor?.name ?? 'Actor' }} />
      <FlatList
        data={movies}
        keyExtractor={(item) => String(item.id)}
        numColumns={COLS}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={<ListHeader />}
        renderItem={({ item }) => (
          <View style={{ width: CARD_WIDTH }}>
            <SmallMovieCard movie={item} onPress={() => handleMoviePress(item)} />
          </View>
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No movies found for this actor.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0d2d1a',
  },
  loading: {
    flex: 1,
    backgroundColor: '#0d2d1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingBottom: 20,
    gap: 8,
  },
  profileImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: '#1a4d2e',
  },
  profilePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1a4d2e',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#7a9b7f',
  },
  initials: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '700',
  },
  actorName: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  filmCount: {
    color: '#7a9b7f',
    fontSize: 14,
  },
  list: {
    padding: 14,
    paddingBottom: 40,
    gap: GAP,
  },
  row: {
    gap: GAP,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 40,
  },
  emptyText: {
    color: '#7a9b7f',
    fontSize: 14,
  },
});
