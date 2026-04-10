import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ridesApi } from '@/src/lib/api';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';

export default function NewRideScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [seats, setSeats] = useState('');

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => {
      const departureTime = `${date}T${time}:00Z`;
      return ridesApi.publish({
        from: from.trim(),
        to: to.trim(),
        departureTime,
        totalSeats: parseInt(seats, 10),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-rides'] });
      router.back();
    },
  });

  const apiError = error as Error | null;
  const isValid = !!(
    from.trim() &&
    to.trim() &&
    date.match(/^\d{4}-\d{2}-\d{2}$/) &&
    time.match(/^\d{2}:\d{2}$/) &&
    parseInt(seats, 10) >= 1
  );

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={22} color="#111827" />
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Publier un trajet</Text>

          {apiError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{apiError.message}</Text>
            </View>
          ) : null}

          <Input
            testID="input-from"
            label="Ville de départ"
            value={from}
            onChangeText={setFrom}
            placeholder="Paris"
            autoCapitalize="words"
          />

          <Input
            testID="input-to"
            label="Ville d'arrivée"
            value={to}
            onChangeText={setTo}
            placeholder="Lyon"
            autoCapitalize="words"
          />

          <Input
            testID="input-date"
            label="Date de départ (AAAA-MM-JJ)"
            value={date}
            onChangeText={setDate}
            placeholder="2025-03-15"
            keyboardType="numeric"
          />

          <Input
            testID="input-time"
            label="Heure de départ (HH:MM)"
            value={time}
            onChangeText={setTime}
            placeholder="08:30"
            keyboardType="numeric"
          />

          <Input
            testID="input-seats"
            label="Nombre de places disponibles"
            value={seats}
            onChangeText={setSeats}
            placeholder="3"
            keyboardType="numeric"
          />

          <Button
            testID="btn-publish"
            title="Publier le trajet"
            loading={isPending}
            disabled={!isValid}
            onPress={() => mutate()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 16,
    paddingBottom: 8,
  },
  backText: { fontSize: 16, color: '#111827' },
  content: { flexGrow: 1, padding: 20, paddingTop: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 24 },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorBoxText: { color: '#DC2626', fontSize: 14 },
});
