import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie } from '@/services/MovieService';
import ActorCard from '@/components/ActorCard';

interface Props {
  movie: Movie;
  isFavorited: boolean;
  onPress: () => void;
  onFavorite: () => void;
  onActorPress?: (actorId: number) => void;
}

export default function MovieCard({ movie, isFavorited, onPress, onFavorite, onActorPress }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const displayedActors = movie.actors.slice(0, 5);

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.95}>
        {!imgLoaded && !imgError && (
          <View style={styles.imagePlaceholder}>
            <ActivityIndicator color="#7a9b7f" />
          </View>
        )}
        {!imgError ? (
          <Image
            source={{ uri: movie.image }}
            style={[styles.image, !imgLoaded && styles.hidden]}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="film-outline" size={48} color="#7a9b7f" />
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.favoriteBtn} onPress={onFavorite} activeOpacity={0.8}>
        <Ionicons name={isFavorited ? 'star' : 'star-outline'} size={20} color={isFavorited ? '#f4c430' : '#fff'} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.content} onPress={onPress} activeOpacity={0.9}>
        <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
        <View style={styles.badges}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{movie.year}</Text>
          </View>
          {movie.rating > 0 && (
            <View style={[styles.badge, styles.ratingBadge]}>
              <Ionicons name="star" size={11} color="#fff" />
              <Text style={styles.badgeText}> {movie.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <Text style={styles.description} numberOfLines={3}>{movie.description}</Text>
      </TouchableOpacity>

      {displayedActors.length > 0 && (
        <View style={styles.castSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.castList}>
            {displayedActors.map((actor, i) => (
              <ActorCard
                key={i}
                name={actor}
                image={movie.actorImages[i]}
                onPress={onActorPress && movie.actorIds[i] ? () => onActorPress(movie.actorIds[i]) : undefined}
              />
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 4,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 380,
    resizeMode: 'cover',
  },
  hidden: {
    height: 0,
  },
  imagePlaceholder: {
    width: '100%',
    height: 380,
    backgroundColor: '#1a3d2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  content: {
    padding: 14,
    paddingBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    marginBottom: 6,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#1a4d2e',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingBadge: {
    backgroundColor: '#666',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
  },
  castSection: {
    paddingBottom: 12,
  },
  castList: {
    paddingHorizontal: 14,
    gap: 14,
    flexDirection: 'row',
  },
});
