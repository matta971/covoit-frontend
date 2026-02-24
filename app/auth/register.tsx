import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PhoneInput from 'react-native-phone-number-input';
import { authApi } from '@/src/lib/api';
import { useAuthStore } from '@/src/store/auth';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';

export default function RegisterScreen() {
  const router = useRouter();
  const setTokens = useAuthStore((s) => s.setTokens);
  const phoneRef = useRef<PhoneInput>(null);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formattedPhone, setFormattedPhone] = useState('');

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => {
      const callingCode = phoneRef.current?.getCallingCode() ?? '33';
      const phoneData = phoneRef.current?.getNumberAfterPossiblyEliminatingZero();
      const number = phoneData?.number ?? formattedPhone;
      return authApi.register({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        phoneDialCode: `+${callingCode}`,
        phoneNumber: number.trim(),
      });
    },
    onSuccess: async (tokens) => {
      await setTokens(tokens.accessToken, tokens.refreshToken, tokens.userId);
      router.replace('/search');
    },
  });

  const apiError = error as Error | null;
  const isValid = !!(displayName && email && password.length >= 12 && formattedPhone);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Inscription</Text>
          <Text style={styles.subtitle}>Créez votre compte pour commencer</Text>

          {apiError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorBoxText}>{apiError.message}</Text>
            </View>
          ) : null}

          <Input
            label="Nom d'affichage"
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Jean Dupont"
            autoCapitalize="words"
          />

          <Input
            label="Adresse e-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="prenom.nom@exemple.fr"
          />

          <Input
            label="Mot de passe (12 caractères minimum)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••••••"
          />

          <Text style={styles.phoneLabel}>Téléphone</Text>
          <PhoneInput
            ref={phoneRef}
            defaultCode="FR"
            layout="first"
            placeholder="6 12 34 56 78"
            onChangeFormattedText={setFormattedPhone}
            containerStyle={styles.phoneContainer}
            textContainerStyle={styles.phoneTextContainer}
            textInputStyle={styles.phoneTextInput}
            codeTextStyle={styles.phoneCodeText}
            flagButtonStyle={styles.phoneFlagButton}
          />

          <Button
            title="Créer mon compte"
            onPress={() => mutate()}
            loading={isPending}
            disabled={!isValid}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ? </Text>
            <Pressable onPress={() => router.replace('/auth/login')}>
              <Text style={styles.link}>Se connecter</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 32 },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorBoxText: { color: '#DC2626', fontSize: 14 },
  phoneLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  phoneContainer: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  phoneTextContainer: {
    borderLeftWidth: 1,
    borderLeftColor: '#D1D5DB',
    borderRadius: 0,
    backgroundColor: '#FFFFFF',
    paddingVertical: 0,
  },
  phoneTextInput: {
    fontSize: 15,
    color: '#111827',
    height: 48,
  },
  phoneCodeText: {
    fontSize: 15,
    color: '#111827',
  },
  phoneFlagButton: {
    paddingHorizontal: 8,
  },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#6B7280', fontSize: 14 },
  link: { color: '#2563EB', fontSize: 14, fontWeight: '600' },
});
