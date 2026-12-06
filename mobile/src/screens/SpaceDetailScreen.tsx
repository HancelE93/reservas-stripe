import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';
import { formatCurrency, formatHourRange, getUpcomingDates } from '../lib/format';
import { AvailabilitySlot, Space } from '../types';
import { ExploreStackParamList } from './ExploreScreen';

type Props = NativeStackScreenProps<ExploreStackParamList, 'SpaceDetail'>;

const DATES = getUpcomingDates(7);

export function SpaceDetailScreen({ route, navigation }: Props) {
  const { spaceId } = route.params;
  const { user, loginDemo } = useAuth();
  const { colors } = useTheme();

  const [space, setSpace] = useState<Space | null>(null);
  const [date, setDate] = useState(DATES[0].iso);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [selectedHours, setSelectedHours] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiRequest<{ space: Space }>(`/spaces/${spaceId}`)
      .then((res) => setSpace(res.space))
      .catch(() => setSpace(null))
      .finally(() => setLoading(false));
  }, [spaceId]);

  const loadAvailability = useCallback(async () => {
    setSelectedHours([]);
    try {
      const res = await apiRequest<{ slots: AvailabilitySlot[] }>(
        `/spaces/${spaceId}/availability?date=${date}`
      );
      setSlots(res.slots);
    } catch {
      setSlots([]);
    }
  }, [spaceId, date]);

  useFocusEffect(
    useCallback(() => {
      void loadAvailability();
    }, [loadAvailability])
  );

  function toggleHour(hour: number) {
    if (selectedHours.includes(hour)) {
      if (hour === selectedHours[0] || hour === selectedHours[selectedHours.length - 1]) {
        setSelectedHours(selectedHours.filter((h) => h !== hour));
      } else {
        setSelectedHours([hour]);
      }
      return;
    }

    if (selectedHours.length === 0) {
      setSelectedHours([hour]);
      return;
    }

    const min = Math.min(...selectedHours);
    const max = Math.max(...selectedHours);
    if (hour === min - 1 || hour === max + 1) {
      setSelectedHours([...selectedHours, hour].sort((a, b) => a - b));
    } else {
      setSelectedHours([hour]);
    }
  }

  async function handleCheckout() {
    if (!space || selectedHours.length === 0) return;
    setSubmitting(true);
    try {
      const startHour = selectedHours[0];
      const endHour = selectedHours[selectedHours.length - 1] + 1;

      const returnUrl = Linking.createURL('checkout-done');

      const res = await apiRequest<{ checkoutUrl: string }>('/bookings/checkout', {
        method: 'POST',
        body: JSON.stringify({
          spaceId: space.id,
          date,
          startHour,
          endHour,
          platform: 'mobile',
          mobileReturnUrl: returnUrl,
        }),
      });

      if (res.checkoutUrl) {
        await WebBrowser.openAuthSessionAsync(res.checkoutUrl, returnUrl, {
          createTask: false,
        });
        await loadAvailability();
        navigation.getParent()?.navigate('Reservas' as never);
      }
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo iniciar el pago'
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !space) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const totalCents = selectedHours.length * space.pricePerHourCents;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Image source={{ uri: space.imageUrl }} style={styles.heroImage} />

        <View style={styles.section}>
          <Text style={[styles.category, { color: colors.accent }]}>{space.category}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{space.name}</Text>
          <Text style={[styles.desc, { color: colors.textMuted }]}>
            {space.description}
          </Text>

          <View style={styles.metaRow}>
            <View
              style={[
                styles.metaPill,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="location-outline" size={14} color={colors.accent} />
              <Text style={{ color: colors.text, fontSize: 12 }}>{space.location}</Text>
            </View>
            <View
              style={[
                styles.metaPill,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons name="people-outline" size={14} color={colors.accent} />
              <Text style={{ color: colors.text, fontSize: 12 }}>
                Hasta {space.capacity} pers.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            1. Elige la fecha
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateRow}
          >
            {DATES.map((d) => {
              const active = d.iso === date;
              return (
                <TouchableOpacity
                  key={d.iso}
                  onPress={() => setDate(d.iso)}
                  style={[
                    styles.dateCard,
                    {
                      backgroundColor: active ? colors.accent : colors.card,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '600',
                      color: active ? colors.accentText : colors.textMuted,
                    }}
                  >
                    {d.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '800',
                      color: active ? colors.accentText : colors.text,
                    }}
                  >
                    {d.dayNum}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            2. Horarios disponibles
          </Text>
          <View style={styles.slotsGrid}>
            {slots.map((slot) => {
              const selected = selectedHours.includes(slot.hour);
              return (
                <TouchableOpacity
                  key={slot.hour}
                  disabled={!slot.available}
                  onPress={() => toggleHour(slot.hour)}
                  style={[
                    styles.slotBtn,
                    {
                      backgroundColor: !slot.available
                        ? colors.cardMuted
                        : selected
                          ? colors.accent
                          : colors.card,
                      borderColor: selected ? colors.accent : colors.border,
                      opacity: slot.available ? 1 : 0.45,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '700',
                      color: selected ? colors.accentText : colors.text,
                      textDecorationLine: slot.available ? 'none' : 'line-through',
                    }}
                  >
                    {slot.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        <View>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>
            {selectedHours.length > 0
              ? formatHourRange(
                  selectedHours[0],
                  selectedHours[selectedHours.length - 1] + 1
                )
              : 'Selecciona un horario'}
          </Text>
          <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>
            {selectedHours.length > 0
              ? formatCurrency(totalCents)
              : formatCurrency(space.pricePerHourCents) + '/h'}
          </Text>
        </View>

        {user ? (
          <TouchableOpacity
            disabled={selectedHours.length === 0 || submitting}
            onPress={handleCheckout}
            style={[
              styles.payBtn,
              {
                backgroundColor:
                  selectedHours.length === 0 ? colors.cardMuted : colors.accent,
              },
            ]}
          >
            <Text
              style={{
                fontWeight: '800',
                fontSize: 13,
                color: selectedHours.length === 0 ? colors.textMuted : colors.accentText,
              }}
            >
              {submitting ? 'Abriendo Stripe...' : 'Pagar con Stripe'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => void loginDemo()}
            style={[styles.payBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={{ fontWeight: '800', fontSize: 13, color: colors.accentText }}>
              Demo 1-Clic
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 110 },
  heroImage: { width: '100%', height: 220 },
  section: { paddingHorizontal: 16, paddingTop: 18 },
  category: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  desc: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  metaRow: { flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap' },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', marginBottom: 10 },
  dateRow: { gap: 8 },
  dateCard: {
    width: 58,
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotBtn: {
    width: '48.5%',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  payBtn: {
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
});
