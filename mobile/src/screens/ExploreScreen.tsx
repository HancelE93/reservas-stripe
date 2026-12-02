import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../lib/api';
import { formatCurrency } from '../lib/format';
import { Space } from '../types';

export type ExploreStackParamList = {
  ExploreList: undefined;
  SpaceDetail: { spaceId: string };
};

type Props = NativeStackScreenProps<ExploreStackParamList, 'ExploreList'>;

const CATEGORIES = ['Todos', 'Fútbol', 'Pádel', 'Tenis', 'Básquet', 'Coworking'];

export function ExploreScreen({ navigation }: Props) {
  const { colors, mode, toggleTheme } = useTheme();
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [category, setCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadSpaces = useCallback(async (cat: string) => {
    try {
      const query = cat !== 'Todos' ? `?category=${encodeURIComponent(cat)}` : '';
      const res = await apiRequest<{ spaces: Space[] }>(`/spaces${query}`);
      setSpaces(res.spaces);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo conectar al servidor');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadSpaces(category).finally(() => setLoading(false));
  }, [category, loadSpaces]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSpaces(category);
    setRefreshing(false);
  };

  const filtered = spaces.filter((s) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(term) ||
      s.location.toLowerCase().includes(term) ||
      s.category.toLowerCase().includes(term)
    );
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
            <Ionicons name="calendar" size={18} color={colors.accentText} />
          </View>
          <Text style={[styles.brandText, { color: colors.text }]}>
            Sport<Text style={{ color: colors.accent }}>Hub</Text>
          </Text>
        </View>

        <TouchableOpacity
          onPress={toggleTheme}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Ionicons
            name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
            size={18}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={16} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar cancha, sede o deporte..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      </View>

      <View style={styles.catContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: active ? colors.accent : colors.card,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    { color: active ? colors.accentText : colors.textMuted },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {error ? (
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={36} color={colors.textMuted} />
          <Text style={[styles.errorText, { color: '#EF4444' }]}>{error}</Text>
          <TouchableOpacity
            onPress={() => loadSpaces(category)}
            style={[styles.retryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={{ color: colors.accentText, fontWeight: '700', fontSize: 13 }}>
              Reintentar
            </Text>
          </TouchableOpacity>
        </View>
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: colors.textMuted }}>
                No se encontraron espacios disponibles.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => navigation.navigate('SpaceDetail', { spaceId: item.id })}
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.imageWrap}>
                <Image source={{ uri: item.imageUrl }} style={styles.image} />
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.category}</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.cardDesc, { color: colors.textMuted }]}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="location-outline" size={14} color={colors.accent} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      {item.location}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="people-outline" size={14} color={colors.accent} />
                    <Text style={[styles.metaText, { color: colors.textMuted }]}>
                      {item.capacity} pers.
                    </Text>
                  </View>
                </View>

                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.price, { color: colors.text }]}>
                    {formatCurrency(item.pricePerHourCents)}
                    <Text style={[styles.perHour, { color: colors.textMuted }]}> / hora</Text>
                  </Text>
                  <View style={[styles.ctaPill, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.ctaText, { color: colors.accentText }]}>
                      Reservar
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: { paddingHorizontal: 16, marginBottom: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14 },
  catContainer: { marginBottom: 8 },
  catScroll: { paddingHorizontal: 16, gap: 8 },
  catChip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  catText: { fontSize: 12, fontWeight: '700' },
  listContent: { padding: 16, gap: 16 },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageWrap: { position: 'relative', height: 170 },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(9,9,11,0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 16 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  cardDesc: { fontSize: 13, marginTop: 4, lineHeight: 18 },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, fontWeight: '500' },
  cardFooter: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: { fontSize: 18, fontWeight: '800' },
  perHour: { fontSize: 12, fontWeight: '500' },
  ctaPill: { borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 },
  ctaText: { fontSize: 12, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  errorText: { textAlign: 'center', fontSize: 13 },
  retryBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
});
