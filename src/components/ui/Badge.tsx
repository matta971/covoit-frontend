import { StyleSheet, Text, View } from 'react-native';
import type { BookingRequestView, RideView } from '../../types';

type BookingStatus = BookingRequestView['status'];
type RideStatus = RideView['status'];

const BOOKING_COLORS: Record<BookingStatus, { bg: string; text: string; label: string }> = {
  REQUESTED: { bg: '#FEF3C7', text: '#D97706', label: 'En attente' },
  ACCEPTED: { bg: '#D1FAE5', text: '#059669', label: 'Acceptée' },
  REJECTED: { bg: '#FEE2E2', text: '#DC2626', label: 'Refusée' },
  CANCELED: { bg: '#F3F4F6', text: '#6B7280', label: 'Annulée' },
};

const RIDE_COLORS: Record<RideStatus, { bg: string; text: string; label: string }> = {
  SCHEDULED: { bg: '#DBEAFE', text: '#2563EB', label: 'Planifié' },
  CANCELED: { bg: '#F3F4F6', text: '#6B7280', label: 'Annulé' },
};

type Props =
  | { type: 'booking'; status: BookingStatus }
  | { type: 'ride'; status: RideStatus };

export function Badge(props: Props) {
  const config =
    props.type === 'booking'
      ? BOOKING_COLORS[props.status]
      : RIDE_COLORS[props.status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  text: { fontSize: 12, fontWeight: '600' },
});
