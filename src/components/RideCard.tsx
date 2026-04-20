import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { RideView } from '../types';
import { Badge } from './ui/Badge';

type Props = {
  ride: RideView;
  onPress?: () => void;
};

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RideCard({ ride, onPress }: Props) {
  return (
    <TouchableOpacity
      testID="ride-card"
      accessibilityRole="button"
      accessibilityLabel={`Trajet de ${ride.from} à ${ride.to}`}
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.route}>
        <View style={styles.routeInner}>
          <Ionicons name="location" size={16} color="#2563EB" />
          <Text style={styles.city} numberOfLines={1}>
            {ride.from}
          </Text>
        </View>
        <Ionicons name="arrow-forward" size={14} color="#9CA3AF" style={styles.arrow} />
        <View style={styles.routeInner}>
          <Ionicons name="flag" size={16} color="#059669" />
          <Text style={styles.city} numberOfLines={1}>
            {ride.to}
          </Text>
        </View>
      </View>

      <View style={styles.meta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color="#6B7280" />
          <Text style={styles.metaText}>{formatDateTime(ride.departureTime)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="people-outline" size={14} color="#6B7280" />
          <Text style={styles.metaText}>
            {ride.availableSeats}/{ride.totalSeats} place{ride.totalSeats > 1 ? 's' : ''}
          </Text>
        </View>
        <Badge type="ride" status={ride.status} />
      </View>
    </TouchableOpacity>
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
  route: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  routeInner: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  city: { fontSize: 15, fontWeight: '600', color: '#111827', flex: 1 },
  arrow: { marginHorizontal: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: '#6B7280' },
});
