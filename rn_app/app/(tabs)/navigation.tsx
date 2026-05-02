import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchPosts } from '@/api/client';
import type { Post } from '@/models';

export default function NavigationTab() {
  const router = useRouter();
  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: fetchPosts,
  });

  const displayPosts = posts?.slice(0, 20) ?? [];

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3F51B5" />
      </View>
    );
  }

  return (
    <FlatList
      data={displayPosts}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Deep link: app://post/42  •  Tap a post to navigate
          </Text>
        </View>
      }
      ItemSeparatorComponent={() => <View style={styles.sep} />}
      renderItem={({ item }: { item: Post }) => (
        <TouchableOpacity
          style={styles.row}
          onPress={() => router.push(`/post/${item.id}`)}
        >
          <View style={styles.rowContent}>
            <Text style={styles.rowTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.rowSub}>Post #{item.id}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  banner: {
    backgroundColor: '#E8EAF6',
    padding: 12,
  },
  bannerText: { fontSize: 12, color: '#3F51B5' },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: '#e0e0e0' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
  },
  rowContent: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '500', color: '#111' },
  rowSub: { fontSize: 12, color: '#777' },
  chevron: { fontSize: 22, color: '#bbb' },
});
