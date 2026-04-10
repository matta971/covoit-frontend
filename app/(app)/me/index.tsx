import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { authApi } from '@/src/lib/api';
import { useAuthStore } from '@/src/store/auth';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { BottomTabBar } from '@/src/components/BottomTabBar';

export default function ProfileScreen() {
  const router = useRouter();
  const clearTokens = useAuthStore((s) => s.clearTokens);

  const { data: user, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => authApi.me(),
  });

  const { mutate: logout, isPending: loggingOut } = useMutation({
    mutationFn: () => clearTokens(),
    onSuccess: () => router.replace('/auth/login'),
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>Mon profil</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator style={styles.loader} color="#2563EB" />
        ) : user ? (
          <ScrollView contentContainerStyle={styles.content}>
            {/* Avatar */}
            <View style={styles.avatarWrapper}>
              <View style={styles.avatar}>
                <Text style={styles.avatarLetter}>
                  {user.displayName.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.displayName}>{user.displayName}</Text>
              <Text style={styles.email}>{user.email}</Text>
            </View>

            {/* Info card */}
            <Card>
              <InfoRow icon="call-outline" label="Téléphone" value={[user.phoneDialCode, user.phoneNumber].filter(Boolean).join(' ') || '—'} />
              <InfoRow icon="shield-checkmark-outline" label="Rôles" value={user.roles.join(', ')} />
            </Card>

            <Button
              testID="btn-logout"
              title="Se déconnecter"
              variant="danger"
              loading={loggingOut}
              onPress={() => logout()}
              style={styles.logoutBtn}
            />
          </ScrollView>
        ) : null}
      </View>

      <BottomTabBar />
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={rowStyles.row}>
      <Ionicons name={icon} size={18} color="#6B7280" />
      <View style={rowStyles.texts}>
        <Text style={rowStyles.label}>{label}</Text>
        <Text style={rowStyles.value}>{value}</Text>
      </View>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  texts: { flex: 1 },
  label: { fontSize: 12, color: '#9CA3AF', marginBottom: 2 },
  value: { fontSize: 15, color: '#111827', fontWeight: '500' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  loader: { marginTop: 40 },
  content: { padding: 16 },
  avatarWrapper: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarLetter: { fontSize: 32, fontWeight: '700', color: '#2563EB' },
  displayName: { fontSize: 20, fontWeight: '700', color: '#111827' },
  email: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  logoutBtn: { marginTop: 8 },
});
