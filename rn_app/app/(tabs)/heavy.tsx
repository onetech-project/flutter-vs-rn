import React, { useEffect, useRef, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useQuery } from '@tanstack/react-query';
import { fetchPosts } from '@/api/client';
import type { Post } from '@/models';

const { width: SCREEN_W } = Dimensions.get('window');
const DISMISS_THRESHOLD = 120;

export default function HeavyAnimScreen() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: fetchPosts,
  });

  // Animated gradient rotation value
  const rotation = useSharedValue(0);

  useEffect(() => {
    const interval = setInterval(() => {
      rotation.value += 0.016;
    }, 16);
    return () => clearInterval(interval);
  }, [rotation]);

  const backgroundStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}rad` }],
  }));

  const displayPosts = posts?.slice(0, 20) ?? [];

  return (
    <View style={styles.root}>
      {/* Animated gradient background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.bgBase} />
        <Animated.View style={[styles.bgGradient, backgroundStyle]} />
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#fff" size="large" />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
        >
          <Text style={styles.heading}>Heavy Animation</Text>
          {displayPosts.map((post, index) => (
            <DismissibleCard key={post.id} post={post} index={index} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function DismissibleCard({ post, index }: { post: Post; index: number }) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (Math.abs(e.translationX) > DISMISS_THRESHOLD) {
        translateX.value = withTiming(e.translationX > 0 ? SCREEN_W : -SCREEN_W, { duration: 250 });
        opacity.value = withTiming(0, { duration: 250 });
      } else {
        translateX.value = withSpring(0, { damping: 15, stiffness: 200 });
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        entering={FadeInDown.delay(index * 40).duration(400)}
        style={[styles.card, cardStyle]}
      >
        <View style={styles.cardRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{post.id}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {post.title}
          </Text>
        </View>
        <Text style={styles.swipeHint}>← swipe to dismiss →</Text>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bgBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F3460',
  },
  bgGradient: {
    position: 'absolute',
    width: SCREEN_W * 2,
    height: SCREEN_W * 2,
    left: -SCREEN_W / 2,
    top: -SCREEN_W / 2,
    borderRadius: SCREEN_W,
    backgroundColor: 'rgba(63,81,181,0.35)',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1 },
  content: { padding: 16, paddingTop: 56, gap: 10 },
  heading: { color: '#fff', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(63,81,181,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  cardTitle: { flex: 1, color: '#fff', fontWeight: '500', fontSize: 14 },
  swipeHint: { color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 6, textAlign: 'center' },
});
