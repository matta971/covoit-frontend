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
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { BottomTabBar } from '@/src/components/BottomTabBar';
import type { BookingRequestView } from '@/src/types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DriverRequestsScreen() {
  const queryClient = useQueryClient();
  const [actionId, setActionId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['driver-requests'],
    queryFn: () => bookingsApi.driverBookings(),
  });

  const { mutate: accept } = useMutation({
    mutationFn: (id: string) => bookingsApi.accept(id),
    onMutate: (id) => setActionId(`accept-${id}`),
    onSettled: () => {
      setActionId(null);
      queryClient.invalidateQueries({ queryKey: ['driver-requests'] });
    },
  });

  const { mutate: reject } = useMutation({
    mutationFn: (id: string) => bookingsApi.reject(id),
    onMutate: (id) => setActionId(`reject-${id}`),
    onSettled: () => {
      setActionId(null);
      queryClient.invalidateQueries({ queryKey: ['driver-requests'] });
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>Demandes reçues</Text>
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
                <Text style={styles.emptyText}>Aucune demande reçue.</Text>
              </View>
            }
            renderItem={({ item: b }) => (
              <Card>
                <View style={styles.bookingHeader}>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.passengerId}>
                      Passager {b.passengerId.slice(0, 8)}…
                    </Text>
                    <Text style={styles.rideId}>
                      Trajet {b.rideId.slice(0, 8)}…
                    </Text>
                    <Text style={styles.date}>{formatDate(b.requestedAt)}</Text>
                  </View>
                  <Badge type="booking" status={b.status} />
                </View>

                {b.status === 'REQUESTED' ? (
                  <View style={styles.actions}>
                    <Button
                      title="Accepter"
                      loading={actionId === `accept-${b.bookingRequestId}`}
                      onPress={() => accept(b.bookingRequestId)}
                      style={styles.actionBtn}
                    />
                    <Button
                      title="Refuser"
                      variant="danger"
                      loading={actionId === `reject-${b.bookingRequestId}`}
                      onPress={() => reject(b.bookingRequestId)}
                      style={styles.actionBtn}
                    />
                  </View>
                ) : null}
              </Card>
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
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#9CA3AF', fontSize: 15 },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bookingInfo: { flex: 1, marginRight: 8 },
  passengerId: { fontSize: 14, fontWeight: '500', color: '#374151' },
  rideId: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  date: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1 },
});
