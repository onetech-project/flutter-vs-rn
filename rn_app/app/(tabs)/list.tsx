import React, { useState, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useQuery } from '@tanstack/react-query';
import { fetchPhotos } from '@/api/client';
import { photoThumbnail } from '@/models';
import type { Photo } from '@/models';

const PAGE_LIMIT = 30;
const MAX_ITEMS = 300;

export default function ListScreen() {
  const [page, setPage] = useState(2);
  const [allPhotos, setAllPhotos] = useState<Photo[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const { data: firstPage, isLoading, refetch } = useQuery({
    queryKey: ['photos', 1],
    queryFn: () => fetchPhotos(1, PAGE_LIMIT),
  });

  useEffect(() => {
    if (firstPage) {
      setAllPhotos(firstPage);
      setPage(2);
      setHasMore(firstPage.length === PAGE_LIMIT && firstPage.length < MAX_ITEMS);
    }
  }, [firstPage]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const newPhotos = await fetchPhotos(page, PAGE_LIMIT);
      setAllPhotos((prev) => {
        const merged = [...prev, ...newPhotos];
        if (merged.length >= MAX_ITEMS || newPhotos.length < PAGE_LIMIT) {
          setHasMore(false);
        }
        return merged;
      });
      setPage((p) => p + 1);
    } finally {
      setIsLoadingMore(false);
    }
  }, [page, isLoadingMore, hasMore]);

  const onRefresh = useCallback(async () => {
    setAllPhotos([]);
    setPage(1);
    setHasMore(true);
    await refetch();
  }, [refetch]);

  const renderItem = useCallback(({ item }: { item: Photo }) => (
    <PhotoTile photo={item} />
  ), []);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator color="#3F51B5" />
      </View>
    );
  }, [isLoadingMore]);

  if (isLoading && allPhotos.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3F51B5" />
      </View>
    );
  }

  return (
    <FlashList
      data={allPhotos}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      estimatedItemSize={88}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={renderFooter}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} />
      }
    />
  );
}

function PhotoTile({ photo }: { photo: Photo }) {
  return (
    <View style={styles.tile}>
      <Image
        source={photoThumbnail(photo.id)}
        style={styles.thumb}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.info}>
        <Text style={styles.author} numberOfLines={1}>
          {photo.author}
        </Text>
        <Text style={styles.size}>
          {photo.width} × {photo.height} px
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  info: { flex: 1, gap: 4 },
  author: { fontSize: 14, fontWeight: '600', color: '#111' },
  size: { fontSize: 12, color: '#777' },
  chevron: { fontSize: 22, color: '#bbb' },
  footer: { padding: 16, alignItems: 'center' },
});
