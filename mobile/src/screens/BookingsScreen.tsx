import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange } from '../lib/format';
import { Booking, BookingStatus } from '../types';

const STATUS_LABEL: Record<BookingStatus, { label: string; color: string }> = {
  CONFIRMED: { label: 'Confirmada', color: '#10B981' },
  PENDING: { label: 'Pendiente', color: '#F59E0B' },
  CANCELLED: { label: 'Cancelada', color: '#71717A' },
  EXPIRED: { label: 'Expirada', color: '#EF4444' },
};

export function BookingsScreen() {
  const { user, loginDemo } = useAuth();
  const { colors } = useTheme();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest<{ bookings: Booking[] }>('/bookings/me');
      setBookings(res.bookings);
    } catch {
      // handled silently on refresh
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      setLoading(true);
      loadBookings().finally(() => setLoading(false));
    }, [user, loadBookings])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  };

  async function executeCancel(bookingId: string) {
    setCancellingId(bookingId);
    try {
      const res = await apiRequest<{ booking: Booking }>(
        `/bookings/${bookingId}/cancel`,
        { method: 'PATCH' }
      );
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? res.booking : b))
      );
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo cancelar'
      );
    } finally {
      setCancellingId(null);
    }
  }

  function handleCancel(booking: Booking) {
    if (booking.status === 'CONFIRMED') {
      Alert.alert(
        'Cancelar y reembolsar',
        'Se procesará un reembolso en Stripe Sandbox y el horario quedará libre.',
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Sí, cancelar',
            style: 'destructive',
            onPress: () => void executeCancel(booking.id),
          },
        ]
      );
      return;
    }
    void executeCancel(booking.id);
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
        <View style={styles.center}>
          <Ionicons name="ticket-outline" size={48} color={colors.textMuted} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            Inicia sesión para ver tus reservas
          </Text>
          <Text style={{ color: colors.textMuted, textAlign: 'center', fontSize: 13 }}>
            Prueba con 1 clic usando el usuario demo.
          </Text>
          <TouchableOpacity
            onPress={() => void loginDemo()}
            style={[styles.demoBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={{ color: colors.accentText, fontWeight: '800', fontSize: 14 }}>
              Entrar con Demo 1-Clic
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mis Reservas</Text>
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>
          Sincronizado con PostgreSQL & Stripe
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="calendar-outline" size={42} color={colors.textMuted} />
              <Text style={{ color: colors.textMuted, marginTop: 8 }}>
                Aún no tienes reservas registradas.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const st = STATUS_LABEL[item.status];
            return (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.code, { color: colors.accent }]}>
                    {item.bookingCode}
                  </Text>
                  <View style={[styles.statusBadge, { borderColor: st.color }]}>
                    <Text style={{ color: st.color, fontSize: 11, fontWeight: '700' }}>
                      {st.label}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.spaceName, { color: colors.text }]}>
                  {item.space.name}
                </Text>

                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>
                  {item.date} • {formatHourRange(item.startHour, item.endHour)}
                </Text>

                <View style={[styles.cardBottom, { borderTopColor: colors.border }]}>
                  <View>
                    <Text style={[styles.total, { color: colors.text }]}>
                      {formatCurrency(item.totalCents)}
                    </Text>
                    {item.payment?.status === 'REFUNDED' && (
                      <Text style={{ color: '#10B981', fontSize: 11, fontWeight: '700' }}>
                        Reembolsado en Stripe
                      </Text>
                    )}
                  </View>
                  {(item.status === 'PENDING' || item.status === 'CONFIRMED') && (
                    <TouchableOpacity
                      disabled={cancellingId === item.id}
                      onPress={() => handleCancel(item)}
                      style={styles.cancelBtn}
                    >
                      <Text style={{ color: '#EF4444', fontSize: 12, fontWeight: '700' }}>
                        {cancellingId === item.id
                          ? 'Procesando...'
                          : item.status === 'CONFIRMED'
                            ? 'Cancelar y reembolsar'
                            : 'Cancelar'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '800' },
  list: { padding: 16, gap: 12 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16 },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  code: { fontSize: 12, fontWeight: '800' },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  spaceName: { fontSize: 16, fontWeight: '700', marginTop: 8 },
  cardBottom: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: { fontSize: 18, fontWeight: '800' },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  demoBtn: { marginTop: 8, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 },
});
