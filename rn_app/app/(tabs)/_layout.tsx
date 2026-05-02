import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#3F51B5' }}>
      <Tabs.Screen
        name="simple"
        options={{
          title: 'Simple',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="animation" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="heavy"
        options={{
          title: 'Heavy',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="auto-awesome" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="list"
        options={{
          title: 'List',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="list" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="navigation"
        options={{
          title: 'Nav',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="navigation" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
