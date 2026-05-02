import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function NestedScreen() {
  const { id, childId } = useLocalSearchParams<{ id: string; childId: string }>();

  return (
    <>
      <Stack.Screen options={{ title: `Nested: ${childId}` }} />
      <View style={styles.root}>
        <View style={styles.card}>
          <MaterialIcons name="layers" size={48} color="#3F51B5" />
          <Text style={styles.heading}>Deep nested route</Text>
          <Text style={styles.meta}>Post ID: {id}</Text>
          <Text style={styles.meta}>Child ID: {childId}</Text>
          <Text style={styles.route}>/post/{id}/nested/{childId}</Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    margin: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  heading: { fontSize: 18, fontWeight: '700', color: '#111', marginTop: 8 },
  meta: { fontSize: 13, color: '#777' },
  route: {
    marginTop: 4,
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#3F51B5',
    textAlign: 'center',
  },
});
