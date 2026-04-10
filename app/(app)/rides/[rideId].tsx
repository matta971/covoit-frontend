import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { useAuthStore } from '@/src/store/auth';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function RideDetailScreen() {
  const { rideId } = useLocalSearchParams<{ rideId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  const { data: ride, isLoading: loadingRide } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: () => ridesApi.findById(rideId!),
    enabled: !!rideId,
  });

  const { data: myBookings } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingsApi.myBookings(),
  });

  const existingBooking = myBookings?.find((b) => b.rideId === rideId);
  const canBook =
    ride &&
    ride.status === 'SCHEDULED' &&
    ride.availableSeats > 0 &&
    ride.driverId !== userId &&
    !existingBooking;

  const canCancel =
    existingBooking &&
    (existingBooking.status === 'REQUESTED' || existingBooking.status === 'ACCEPTED');

  const { mutate: book, isPending: booking } = useMutation({
    mutationFn: () => bookingsApi.request(rideId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
    },
  });

  const { mutate: cancel, isPending: canceling } = useMutation({
    mutationFn: () => bookingsApi.cancel(existingBooking!.bookingRequestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['ride', rideId] });
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* Back button */}
      <TouchableOpacity testID="btn-back" style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color="#111827" />
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>

      {loadingRide || !ride ? (
        <ActivityIndicator style={styles.loader} color="#2563EB" />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            {/* Route */}
            <View style={styles.route}>
              <View style={styles.routePoint}>
                <Ionicons name="location" size={20} color="#2563EB" />
                <Text style={styles.city}>{ride.from}</Text>
              </View>
              <View style={styles.routeLine} />
              <View style={styles.routePoint}>
                <Ionicons name="flag" size={20} color="#059669" />
                <Text style={styles.city}>{ride.to}</Text>
              </View>
            </View>

            <View style={styles.separator} />

            {/* Details */}
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={18} color="#6B7280" />
              <Text style={styles.detailText}>{formatDateTime(ride.departureTime)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="people-outline" size={18} color="#6B7280" />
              <Text style={styles.detailText}>
                {ride.availableSeats} place{ride.availableSeats > 1 ? 's' : ''} disponible
                {ride.availableSeats > 1 ? 's' : ''} sur {ride.totalSeats}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="car-outline" size={18} color="#6B7280" />
              <Badge type="ride" status={ride.status} />
            </View>

            <View style={styles.separator} />

            {/* Action */}
            {existingBooking ? (
              <View testID="booking-status">
                <View style={styles.bookingStatus}>
                  <Text style={styles.bookingStatusLabel}>Votre réservation : </Text>
                  <Badge type="booking" status={existingBooking.status} />
                </View>
                {canCancel ? (
                  <Button
                    title="Annuler ma réservation"
                    variant="danger"
                    loading={canceling}
                    onPress={() => cancel()}
                    style={styles.actionBtn}
                  />
                ) : null}
              </View>
            ) : canBook ? (
              <Button
                testID="btn-book"
                title="Réserver ce trajet"
                loading={booking}
                onPress={() => book()}
                style={styles.actionBtn}
              />
            ) : ride.status === 'CANCELED' ? (
              <Text style={styles.unavailableText}>Ce trajet a été annulé.</Text>
            ) : ride.availableSeats === 0 ? (
              <Text style={styles.unavailableText}>Plus de places disponibles.</Text>
            ) : null}
          </View>
        </ScrollView>
      )}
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  route: { gap: 12 },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  city: { fontSize: 18, fontWeight: '600', color: '#111827', flex: 1 },
  routeLine: { width: 2, height: 20, backgroundColor: '#E5E7EB', marginLeft: 9 },
  separator: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  detailText: { fontSize: 15, color: '#374151', flex: 1 },
  bookingStatus: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  bookingStatusLabel: { fontSize: 15, color: '#374151' },
  actionBtn: { marginTop: 4 },
  unavailableText: { textAlign: 'center', color: '#6B7280', fontSize: 14 },
});
