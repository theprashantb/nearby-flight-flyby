import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { Icon, type IconName } from '@/src/components/m3';
import { M3Colors, M3Shape } from '@/src/theme/m3';

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  return (
    <View
      style={{
        width: 56,
        height: 32,
        borderRadius: M3Shape.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? M3Colors.secondaryContainer : 'transparent',
      }}
    >
      <Icon
        name={name}
        size={24}
        color={focused ? 'onSecondaryContainer' : 'onSurfaceVariant'}
      />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: M3Colors.onSecondaryContainer,
        tabBarInactiveTintColor: M3Colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: M3Colors.surfaceContainer,
          borderTopColor: M3Colors.outlineVariant,
          height: 72,
          paddingTop: 8,
          paddingBottom: 12,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          letterSpacing: 0.5,
        },
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Sky',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="flight" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <TabIcon name="settings" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
