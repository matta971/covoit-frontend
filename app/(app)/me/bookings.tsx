import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { bookingsApi } from '@/src/lib/api';
import { BookingCard } from '@/src/components/BookingCard';
import { BottomTabBar } from '@/src/components/BottomTabBar';
import type { BookingRequestView } from '@/src/types';

export default function MyBookingsScreen() {
  const queryClient = useQueryClient();
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingsApi.myBookings(),
  });

  const { mutate: cancel } = useMutation({
    mutationFn: (id: string) => bookingsApi.cancel(id),
    onMutate: (id) => setCancelingId(id),
    onSettled: () => {
      setCancelingId(null);
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>Mes réservations</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator style={styles.loader} color="#2563EB" />
        ) : error ? (
          <Text style={styles.errorText}>{(error as Error).message}</Text>
        ) : (
          <FlatList<BookingRequestView>
            data={data ?? []}
            keyExtractor={(b) => b.bookingRequestId}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Aucune réservation pour l'instant.</Text>
              </View>
            }
            renderItem={({ item }) => (
              <BookingCard
                booking={item}
                onCancel={() => cancel(item.bookingRequestId)}
                canceling={cancelingId === item.bookingRequestId}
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
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  list: { padding: 16, paddingTop: 8 },
  loader: { marginTop: 40 },
  errorText: { textAlign: 'center', color: '#DC2626', margin: 24 },
  empty: { flex: 1, alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#9CA3AF', fontSize: 15 },
});
