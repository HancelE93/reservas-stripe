import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { API_URL } from '../lib/api';

export function AccountScreen() {
  const { user, login, register, loginDemo, logout } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Error de autenticación');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text }]}>Cuenta</Text>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons
                name={mode === 'dark' ? 'moon' : 'sunny'}
                size={20}
                color={colors.accent}
              />
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>
                Apariencia ({mode === 'dark' ? 'Modo Oscuro' : 'Modo Claro'})
              </Text>
            </View>
            <TouchableOpacity
              onPress={toggleTheme}
              style={[styles.smallBtn, { borderColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                Cambiar
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {user ? (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Sesión activa</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800', marginTop: 4 }}>
              {user.name}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>{user.email}</Text>

            <TouchableOpacity
              onPress={() => void logout()}
              style={styles.logoutBtn}
            >
              <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 13 }}>
                Cerrar sesión
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <TouchableOpacity
              onPress={() => void loginDemo()}
              style={[styles.demoBtn, { backgroundColor: colors.accent }]}
            >
              <Ionicons name="sparkles" size={16} color={colors.accentText} />
              <Text style={{ color: colors.accentText, fontWeight: '800', fontSize: 14 }}>
                Entrar como Usuario Demo (1 clic)
              </Text>
            </TouchableOpacity>

            <Text style={[styles.orText, { color: colors.textMuted }]}>
              o inicia con tu correo
            </Text>

            {isRegister && (
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nombre completo"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
            )}

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Correo electrónico"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Contraseña"
              secureTextEntry
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
            />

            <TouchableOpacity
              disabled={submitting}
              onPress={handleSubmit}
              style={[styles.submitBtn, { borderColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>
                {submitting
                  ? 'Procesando...'
                  : isRegister
                    ? 'Registrarme'
                    : 'Iniciar sesión'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsRegister(!isRegister)}
              style={{ marginTop: 14, alignItems: 'center' }}
            >
              <Text style={{ color: colors.accent, fontSize: 13, fontWeight: '700' }}>
                {isRegister
                  ? '¿Ya tienes cuenta? Inicia sesión'
                  : '¿No tienes cuenta? Regístrate'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>
            Tarjeta de prueba Stripe Sandbox
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>
            4242 4242 4242 4242 • Exp: 12/30 • CVC: 123
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 11, marginTop: 8 }}>
            API: {API_URL}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, gap: 14 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  smallBtn: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  logoutBtn: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    paddingVertical: 13,
  },
  orText: { textAlign: 'center', fontSize: 12, marginVertical: 14 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 10,
  },
  submitBtn: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
});
