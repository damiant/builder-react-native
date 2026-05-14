import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
  Linking,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMovies } from '@/services/MovieService';
import ActorCard from '@/components/ActorCard';
import CelebrationOverlay from '@/components/CelebrationOverlay';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

export default function MovieDetailsScreen() {
  const { selectedMovie: movie, isFavorite, toggleFavorite } = useMovies();
  const [posterModalVisible, setPosterModalVisible] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  if (!movie) {
    return (
      <View style={styles.noMovie}>
        <Text style={styles.noMovieText}>No movie selected.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentMovie = movie;
  const favored = isFavorite(currentMovie.id);

  function handleFavorite() {
    const wasAlready = isFavorite(currentMovie.id);
    toggleFavorite(currentMovie.id);
    if (!wasAlready) {
      setCelebrating(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }

  function handleTrailer() {
    if (currentMovie.trailerUrl) {
      Linking.openURL(currentMovie.trailerUrl).catch(() => {});
    }
  }

  function handleIMDB() {
    if (currentMovie.link) {
      Linking.openURL(currentMovie.link).catch(() => {});
    }
  }

  function handleActorPress(actorId: number) {
    router.push(`/actor/${actorId}`);
  }

  return (
    <>
      <Stack.Screen options={{ title: currentMovie.title }} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => setPosterModalVisible(true)} activeOpacity={0.9}>
          <Image source={{ uri: currentMovie.image }} style={styles.poster} resizeMode="cover" />
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={styles.title}>{currentMovie.title}</Text>

          <View style={styles.meta}>
            <Text style={styles.year}>{currentMovie.year}</Text>
            {currentMovie.rating > 0 && (
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={13} color="#fff" />
                <Text style={styles.ratingText}> {(currentMovie.rating / 2).toFixed(1)}/5</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          <Text style={styles.description}>{currentMovie.description}</Text>

          <View style={styles.divider} />

          <View style={styles.buttons}>
            {currentMovie.trailerUrl && (
              <TouchableOpacity style={[styles.btn, styles.btnWarning]} onPress={handleTrailer}>
                <Ionicons name="play-circle" size={18} color="#fff" />
                <Text style={styles.btnText}>Trailer</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.btn, styles.btnWarning]} onPress={handleIMDB}>
              <Ionicons name="open-outline" size={18} color="#fff" />
              <Text style={styles.btnText}>IMDB</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, favored && styles.btnFavorited]}
              onPress={handleFavorite}
            >
              <Ionicons name={favored ? 'star' : 'star-outline'} size={18} color="#fff" />
              <Text style={styles.btnText}>{favored ? 'Favorited' : 'Favorite'}</Text>
            </TouchableOpacity>
          </View>

          {currentMovie.actors && currentMovie.actors.length > 0 && (
            <View style={styles.castSection}>
              <Text style={styles.castTitle}>Cast</Text>
              <View style={styles.castGrid}>
                {currentMovie.actors.slice(0, 12).map((actor, i) => (
                  <ActorCard
                    key={i}
                    name={actor}
                    image={currentMovie.actorImages[i]}
                    whiteText
                    onPress={
                      currentMovie.actorIds[i] ? () => handleActorPress(currentMovie.actorIds[i]) : undefined
                    }
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={posterModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setPosterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Image
            source={{ uri: currentMovie.image }}
            style={styles.modalImage}
            resizeMode="contain"
          />
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setPosterModalVisible(false)}
            activeOpacity={0.85}
          >
            <Ionicons name="close" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </Modal>

      <CelebrationOverlay visible={celebrating} onDone={() => setCelebrating(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: '#0d2d1a',
  },
  content: {
    paddingBottom: 60,
  },
  poster: {
    width: '100%',
    height: 380,
  },
  info: {
    padding: 16,
    gap: 12,
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  year: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#666',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  ratingText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    marginVertical: 2,
  },
  description: {
    color: '#d4e8da',
    fontSize: 14,
    lineHeight: 22,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 50,
  },
  btnWarning: {
    backgroundColor: '#b8860b',
  },
  btnPrimary: {
    backgroundColor: '#1a4d2e',
  },
  btnFavorited: {
    backgroundColor: '#c41e5a',
  },
  btnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  castSection: {
    gap: 12,
    marginTop: 4,
  },
  castTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  castGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  noMovie: {
    flex: 1,
    backgroundColor: '#0d2d1a',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  noMovieText: {
    color: '#7a9b7f',
    fontSize: 16,
  },
  backBtn: {
    backgroundColor: '#1a4d2e',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 50,
  },
  backBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  // Full-screen poster modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: '100%',
    maxWidth: 900,
  },
  closeBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 58 : 32,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
