import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { bookingsApi, ridesApi } from '@/src/lib/api';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import type { BookingRequestView } from '@/src/types';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DriverRideDetailScreen() {
  const { rideId } = useLocalSearchParams<{ rideId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [actionId, setActionId] = useState<string | null>(null);

  const { data: ride, isLoading: loadingRide } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: () => ridesApi.findById(rideId!),
    enabled: !!rideId,
  });

  const { data: bookings, isLoading: loadingBookings } = useQuery({
    queryKey: ['ride-bookings', rideId],
    queryFn: () => bookingsApi.driverBookings().then((bs) => bs.filter((b) => b.rideId === rideId)),
    enabled: !!rideId,
  });

  const { mutate: cancelRide, isPending: cancelingRide } = useMutation({
    mutationFn: () => ridesApi.cancel(rideId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rides'] });
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
    },
  });

  const { mutate: accept } = useMutation({
    mutationFn: (id: string) => bookingsApi.accept(id),
    onMutate: (id) => setActionId(id),
    onSettled: () => {
      setActionId(null);
      queryClient.invalidateQueries({ queryKey: ['ride-bookings', rideId] });
      queryClient.invalidateQueries({ queryKey: ['driver-requests'] });
    },
  });

  const { mutate: reject } = useMutation({
    mutationFn: (id: string) => bookingsApi.reject(id),
    onMutate: (id) => setActionId(id),
    onSettled: () => {
      setActionId(null);
      queryClient.invalidateQueries({ queryKey: ['ride-bookings', rideId] });
      queryClient.invalidateQueries({ queryKey: ['driver-requests'] });
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity testID="btn-back" style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color="#111827" />
        <Text style={styles.backText}>Mes trajets</Text>
      </TouchableOpacity>

      {loadingRide ? (
        <ActivityIndicator style={styles.loader} color="#2563EB" />
      ) : ride ? (
        <ScrollView contentContainerStyle={styles.content}>
          {/* Ride summary */}
          <Card>
            <View style={styles.route}>
              <Text style={styles.city}>{ride.from}</Text>
              <Ionicons name="arrow-forward" size={16} color="#9CA3AF" style={styles.arrow} />
              <Text style={styles.city}>{ride.to}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color="#6B7280" />
              <Text style={styles.detailText}>{formatDateTime(ride.departureTime)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="people-outline" size={16} color="#6B7280" />
              <Text style={styles.detailText}>
                {ride.availableSeats}/{ride.totalSeats} places disponibles
              </Text>
            </View>
            <Badge type="ride" status={ride.status} />

            {ride.status === 'SCHEDULED' ? (
              <Button
                title="Annuler ce trajet"
                variant="danger"
                loading={cancelingRide}
                onPress={() => cancelRide()}
                style={styles.cancelBtn}
              />
            ) : null}
          </Card>

          {/* Booking requests */}
          <Text testID="section-booking-requests" style={styles.sectionTitle}>Demandes de réservation</Text>

          {loadingBookings ? (
            <ActivityIndicator color="#2563EB" />
          ) : (bookings ?? []).length === 0 ? (
            <Text style={styles.emptyText}>Aucune demande reçue.</Text>
          ) : (
            (bookings ?? []).map((b: BookingRequestView) => (
              <Card key={b.bookingRequestId}>
                <View style={styles.bookingHeader}>
                  <View>
                    <Text style={styles.passengerId}>
                      Passager {b.passengerId.slice(0, 8)}…
                    </Text>
                    <Text style={styles.bookingDate}>
                      {formatDateTime(b.requestedAt)}
                    </Text>
                  </View>
                  <Badge type="booking" status={b.status} />
                </View>

                {b.status === 'REQUESTED' ? (
                  <View style={styles.actions}>
                    <Button
                      testID="btn-accept"
                      title="Accepter"
                      loading={actionId === b.bookingRequestId}
                      onPress={() => accept(b.bookingRequestId)}
                      style={styles.actionBtn}
                    />
                    <Button
                      testID="btn-reject"
                      title="Refuser"
                      variant="danger"
                      loading={actionId === b.bookingRequestId}
                      onPress={() => reject(b.bookingRequestId)}
                      style={styles.actionBtn}
                    />
                  </View>
                ) : null}
              </Card>
            ))
          )}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 16,
    paddingBottom: 8,
  },
  backText: { fontSize: 16, color: '#111827' },
  loader: { marginTop: 40 },
  content: { padding: 16 },
  route: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  city: { fontSize: 16, fontWeight: '600', color: '#111827', flex: 1 },
  arrow: { marginHorizontal: 8 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  detailText: { fontSize: 14, color: '#374151' },
  cancelBtn: { marginTop: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12, marginTop: 4 },
  emptyText: { color: '#9CA3AF', fontSize: 14, textAlign: 'center' },
  bookingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  passengerId: { fontSize: 14, fontWeight: '500', color: '#374151' },
  bookingDate: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1 },
});
