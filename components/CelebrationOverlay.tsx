import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const EMOJIS = ['✨', '🎉', '⭐', '🌟', '💫'];
const PARTICLE_COUNT = 20;

interface Props {
  visible: boolean;
  onDone: () => void;
}

interface Particle {
  emoji: string;
  startX: number;
  startY: number;
  anim: Animated.Value;
  vx: number;
}

export default function CelebrationOverlay({ visible, onDone }: Props) {
  const particles = useRef<Particle[]>([]);
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

  useEffect(() => {
    if (!visible) return;

    particles.current = Array.from({ length: PARTICLE_COUNT }, () => ({
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      startX: width / 2 + (Math.random() - 0.5) * 200,
      startY: height / 2 + (Math.random() - 0.5) * 100,
      anim: new Animated.Value(0),
      vx: (Math.random() - 0.5) * 80,
    }));

    forceUpdate();

    const animations = particles.current.map((p) =>
      Animated.timing(p.anim, {
        toValue: 1,
        duration: 1200 + Math.random() * 400,
        useNativeDriver: true,
      })
    );

    Animated.stagger(40, animations).start(() => {
      particles.current = [];
      forceUpdate();
      onDone();
    });
  }, [visible]);

  if (!visible || particles.current.length === 0) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.current.map((p, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.particle,
            {
              left: p.startX,
              top: p.startY,
              opacity: p.anim.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
              transform: [
                {
                  translateY: p.anim.interpolate({ inputRange: [0, 1], outputRange: [0, -180] }),
                },
                {
                  translateX: p.anim.interpolate({ inputRange: [0, 1], outputRange: [0, p.vx] }),
                },
              ],
            },
          ]}
        >
          {p.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    fontSize: 24,
    zIndex: 9999,
  },
});
