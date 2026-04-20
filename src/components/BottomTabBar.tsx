import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Tab = {
  label: string;
  path: string;
  icon: keyof typeof Ionicons.glyphMap;
  match: (pathname: string) => boolean;
  testID: string;
};

const TABS: Tab[] = [
  {
    label: 'Rechercher',
    path: '/search',
    icon: 'search',
    match: (p) => p === '/search',
    testID: 'tab-search',
  },
  {
    label: 'Réservations',
    path: '/me/bookings',
    icon: 'ticket-outline',
    match: (p) => p.startsWith('/me/bookings'),
    testID: 'tab-bookings',
  },
  {
    label: 'Mes trajets',
    path: '/driver/rides',
    icon: 'car-outline',
    match: (p) => p.startsWith('/driver/rides'),
    testID: 'tab-rides',
  },
  {
    label: 'Demandes',
    path: '/driver/requests',
    icon: 'people-outline',
    match: (p) => p === '/driver/requests',
    testID: 'tab-requests',
  },
  {
    label: 'Profil',
    path: '/me',
    icon: 'person-outline',
    match: (p) => p === '/me',
    testID: 'tab-profile',
  },
];

export function BottomTabBar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={[styles.container, { paddingBottom: Platform.OS === 'ios' ? 20 : 8 }]}>
      {TABS.map((tab) => {
        const active = tab.match(pathname);
        const color = active ? '#2563EB' : '#6B7280';
        return (
          <TouchableOpacity
            key={tab.path}
            testID={tab.testID}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            style={styles.tab}
            onPress={() => router.replace(tab.path as never)}
            activeOpacity={0.7}
          >
            <Ionicons name={active ? (tab.icon.replace('-outline', '') as keyof typeof Ionicons.glyphMap) : tab.icon} size={22} color={color} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontSize: 10,
    fontWeight: '500',
  },
});
