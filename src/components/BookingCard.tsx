import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import type { BookingRequestView } from '../types';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

type Props = {
  booking: BookingRequestView;
  onCancel?: () => void;
  canceling?: boolean;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function BookingCard({ booking, onCancel, canceling }: Props) {
  const canCancel = booking.status === 'REQUESTED' || booking.status === 'ACCEPTED';

  return (
    <View testID={`booking-card-${booking.bookingRequestId}`} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.rideId}>
          <Ionicons name="car-outline" size={16} color="#6B7280" />
          <Text style={styles.rideIdText} numberOfLines={1}>
            Trajet {booking.rideId.slice(0, 8)}…
          </Text>
        </View>
        <Badge testID="booking-status" type="booking" status={booking.status} />
      </View>

      <Text style={styles.date}>
        Demandé le {formatDate(booking.requestedAt)}
      </Text>

      {booking.decidedAt ? (
        <Text style={styles.date}>
          Décidé le {formatDate(booking.decidedAt)}
        </Text>
      ) : null}

      {canCancel && onCancel ? (
        <Button
          title="Annuler"
          variant="danger"
          loading={canceling}
          onPress={onCancel}
          style={styles.cancelBtn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  rideId: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginRight: 8 },
  rideIdText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  date: { fontSize: 13, color: '#6B7280', marginBottom: 4 },
  cancelBtn: { marginTop: 12, height: 40 },
});
