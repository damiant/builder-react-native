import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  name: string;
  image?: string | null;
  whiteText?: boolean;
  size?: number;
  onPress?: () => void;
}

export default function ActorCard({ name, image, whiteText = false, size = 72, onPress }: Props) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = name
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      {image && !imgFailed ? (
        <Image
          source={{ uri: image }}
          style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <Text style={styles.initials}>{initials}</Text>
        </View>
      )}
      <Text
        style={[styles.name, { width: size, color: whiteText ? '#fff' : '#666' }]}
        numberOfLines={2}
      >
        {name}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
  },
  avatar: {
    objectFit: 'cover',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  placeholder: {
    backgroundColor: '#2a5c3e',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  initials: {
    color: '#aaa',
    fontSize: 20,
    fontWeight: '700',
  },
  name: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
  },
});
