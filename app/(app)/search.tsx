import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ridesApi } from '@/src/lib/api';
import { RideCard } from '@/src/components/RideCard';
import { BottomTabBar } from '@/src/components/BottomTabBar';
import type { RideView } from '@/src/types';

export default function SearchScreen() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ['rides', { from, to, date }],
    queryFn: () => ridesApi.search({ from, to, date }),
    enabled: submitted,
  });

  function handleSearch() {
    setSubmitted(true);
    refetch();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.flex}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Trouver un trajet</Text>
        </View>

        <View style={styles.filters}>
          <View style={styles.filterRow}>
            <Ionicons name="location-outline" size={18} color="#6B7280" style={styles.filterIcon} />
            <TextInput
              testID="input-from"
              accessibilityLabel="Départ"
              style={styles.filterInput}
              placeholder="Départ"
              value={from}
              onChangeText={setFrom}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.filterRow}>
            <Ionicons name="flag-outline" size={18} color="#6B7280" style={styles.filterIcon} />
            <TextInput
              testID="input-to"
              accessibilityLabel="Destination"
              style={styles.filterInput}
              placeholder="Destination"
              value={to}
              onChangeText={setTo}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.filterRow}>
            <Ionicons name="calendar-outline" size={18} color="#6B7280" style={styles.filterIcon} />
            <TextInput
              testID="input-date"
              accessibilityLabel="Date"
              style={styles.filterInput}
              placeholder="Date (AAAA-MM-JJ)"
              value={date}
              onChangeText={setDate}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <TouchableOpacity
            testID="btn-search"
            accessibilityRole="button"
            accessibilityLabel="Rechercher"
            style={styles.searchBtn}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <Ionicons name="search" size={18} color="#fff" />
            <Text style={styles.searchBtnText}>Rechercher</Text>
          </TouchableOpacity>
        </View>

        {isFetching ? (
          <ActivityIndicator style={styles.loader} color="#2563EB" />
        ) : error ? (
          <Text accessibilityRole="alert" style={styles.errorText}>{(error as Error).message}</Text>
        ) : submitted && data ? (
          <FlatList<RideView>
            data={data}
            keyExtractor={(r) => r.rideId}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text testID="search-empty" style={styles.emptyText}>Aucun trajet trouvé.</Text>
            }
            renderItem={({ item }) => (
              <RideCard
                ride={item}
                onPress={() =>
                  router.push({ pathname: '/rides/[rideId]', params: { rideId: item.rideId } })
                }
              />
            )}
          />
        ) : (
          <View testID="search-placeholder" style={styles.placeholder}>
            <Ionicons name="car-outline" size={56} color="#D1D5DB" />
            <Text style={styles.placeholderText}>
              Renseignez un départ et une destination
            </Text>
          </View>
        )}
      </View>

      <BottomTabBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  filters: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  filterRow: { flexDirection: 'row', alignItems: 'center' },
  filterIcon: { marginRight: 10 },
  filterInput: { flex: 1, height: 40, fontSize: 15, color: '#111827' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 4 },
  searchBtn: {
    marginTop: 12,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  searchBtnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  list: { padding: 16, paddingTop: 4 },
  loader: { marginTop: 32 },
  errorText: { textAlign: 'center', color: '#DC2626', margin: 24 },
  emptyText: { textAlign: 'center', color: '#6B7280', marginTop: 32 },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  placeholderText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', maxWidth: 220 },
});
