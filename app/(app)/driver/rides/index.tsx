import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ridesApi } from '@/src/lib/api';
import { RideCard } from '@/src/components/RideCard';
import { BottomTabBar } from '@/src/components/BottomTabBar';
import type { RideView } from '@/src/types';

export default function DriverRidesScreen() {
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['my-rides'],
    queryFn: () => ridesApi.myRides(),
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.flex}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Mes trajets</Text>
          <TouchableOpacity
            testID="btn-publier"
            accessibilityRole="button"
            accessibilityLabel="Publier un trajet"
            style={styles.fab}
            onPress={() => router.push('/driver/rides/new')}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={22} color="#fff" />
            <Text style={styles.fabText}>Publier</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator style={styles.loader} color="#2563EB" />
        ) : error ? (
          <Text style={styles.errorText}>{(error as Error).message}</Text>
        ) : (
          <FlatList<RideView>
            data={data ?? []}
            keyExtractor={(r) => r.rideId}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="car-outline" size={48} color="#D1D5DB" />
                <Text style={styles.emptyText}>Aucun trajet publié pour l'instant.</Text>
                <Text style={styles.emptyHint}>
                  Appuyez sur « Publier » pour créer votre premier trajet.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <RideCard
                ride={item}
                onPress={() =>
                  router.push({
                    pathname: '/driver/rides/[rideId]',
                    params: { rideId: item.rideId },
                  })
                }
              />
            )}
          />
        )}
      </View>

      <BottomTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  fabText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  list: { padding: 16, paddingTop: 8 },
  loader: { marginTop: 40 },
  errorText: { textAlign: 'center', color: '#DC2626', margin: 24 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyText: { color: '#6B7280', fontSize: 15, fontWeight: '500' },
  emptyHint: { color: '#9CA3AF', fontSize: 13, textAlign: 'center', maxWidth: 240 },
});
