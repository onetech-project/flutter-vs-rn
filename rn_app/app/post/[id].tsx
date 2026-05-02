import React, { useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchPost } from '@/api/client';

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const postId = Number(id);
  const [modalVisible, setModalVisible] = React.useState(false);

  const { data: post, isLoading, error } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPost(postId),
    enabled: !!postId,
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#3F51B5" />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to load post</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: `Post #${postId}`,
          headerRight: () => (
            <View style={styles.headerButtons}>
              <TouchableOpacity
                onPress={() => router.push(`/post/${postId}/nested/child-1`)}
                style={styles.headerBtn}
              >
                <Text style={styles.headerBtnText}>Nested</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setModalVisible(true)}
                style={styles.headerBtn}
              >
                <Text style={styles.headerBtnText}>Modal</Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{post.title}</Text>
        <Text style={styles.meta}>User ID: {post.userId}</Text>
        <Text style={styles.body}>{post.body}</Text>

        <TouchableOpacity
          style={styles.nestedBtn}
          onPress={() => router.push(`/post/${postId}/nested/child-1`)}
        >
          <Text style={styles.nestedBtnText}>Open nested route</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal sheet */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetText}>This is a modal bottom sheet route.</Text>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerButtons: { flexDirection: 'row', gap: 8 },
  headerBtn: { backgroundColor: '#E8EAF6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  headerBtnText: { color: '#3F51B5', fontWeight: '600', fontSize: 13 },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 20, fontWeight: '700', color: '#111' },
  meta: { fontSize: 13, color: '#777' },
  body: { fontSize: 15, color: '#333', lineHeight: 22 },
  nestedBtn: {
    marginTop: 16,
    backgroundColor: '#3F51B5',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  nestedBtnText: { color: '#fff', fontWeight: '600' },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },
  handle: { width: 40, height: 4, backgroundColor: '#ccc', borderRadius: 2 },
  sheetText: { fontSize: 16, textAlign: 'center' },
  closeBtn: { backgroundColor: '#3F51B5', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  closeBtnText: { color: '#fff', fontWeight: '600' },
  errorText: { color: '#c00', fontSize: 14 },
});
