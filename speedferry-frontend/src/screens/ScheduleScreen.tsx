import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { getSchedules } from '../services/api';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  Schedule: undefined;
  Ticket: { scheduleId: string };
};

type ScheduleItem = {
  _id: string;
  horarioSaida: string;
  capacidadeTotal: number;
  veiculosReservados: number;
  status: 'open' | 'full' | 'departed';
  capacidadeRestante: number;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Schedule'>;

export default function ScheduleScreen({ navigation }: Props) {
  const [data, setData] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const response = await getSchedules();
      setData(response);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function renderItem({ item }: { item: ScheduleItem }) {
    const isFull = item.status === 'full' || item.capacidadeRestante <= 0;
    return (
      <TouchableOpacity
        disabled={isFull}
        onPress={() => navigation.navigate('Ticket', { scheduleId: item._id })}
        style={[styles.card, isFull && { opacity: 0.6 }]}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{new Date(item.horarioSaida).toLocaleString()}</Text>
          <View style={[styles.badge, { backgroundColor: isFull ? '#ef4444' : '#10b981' }]}>
            <Text style={styles.badgeText}>{isFull ? 'Lotado' : 'Aberto'}</Text>
          </View>
        </View>
        <Text style={styles.cardText}>Capacidade total: {item.capacidadeTotal}</Text>
        <Text style={styles.cardText}>Veículos na fila: {item.veiculosReservados}</Text>
        <Text style={styles.cardText}>Capacidade restante: {item.capacidadeRestante}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        keyExtractor={(i) => i._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  cardText: { color: '#374151', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: 'white', fontWeight: '700' },
});





