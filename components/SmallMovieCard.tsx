import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Movie } from '@/services/MovieService';

interface Props {
  movie: Movie;
  onPress: () => void;
}

export default function SmallMovieCard({ movie, onPress }: Props) {
  const [imgError, setImgError] = useState(false);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {!imgError ? (
        <Image
          source={{ uri: movie.image }}
          style={styles.image}
          onError={() => setImgError(true)}
        />
      ) : (
        <View style={styles.imageFallback}>
          <Ionicons name="film-outline" size={32} color="#7a9b7f" />
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{movie.title}</Text>
        <View style={styles.row}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{movie.year}</Text>
          </View>
          {movie.rating > 0 && (
            <View style={[styles.badge, styles.ratingBadge]}>
              <Ionicons name="star" size={9} color="#fff" />
              <Text style={styles.badgeText}> {(movie.rating / 2).toFixed(1)}</Text>
            </View>
          )}
        </View>
        <Text style={styles.description} numberOfLines={2}>{movie.description}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 170,
    resizeMode: 'cover',
  },
  imageFallback: {
    width: '100%',
    height: 170,
    backgroundColor: '#1a3d2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    padding: 8,
    gap: 4,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111',
  },
  row: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: '#1a4d2e',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingBadge: {
    backgroundColor: '#666',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  description: {
    fontSize: 11,
    color: '#666',
    lineHeight: 15,
  },
});
