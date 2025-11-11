import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createTicket, confirmPayment } from '../services/api';

type RootStackParamList = {
  Ticket: { scheduleId: string };
  Queue: { ticketId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Ticket'>;

export default function TicketScreen({ route, navigation }: Props) {
  const { scheduleId } = route.params;
  const [tipoVeiculo, setTipoVeiculo] = useState<'carro' | 'moto' | 'van'>('carro');
  const [numPassageiros, setNumPassageiros] = useState('0');
  const [loading, setLoading] = useState(false);

  async function handleReservar() {
    try {
      setLoading(true);
      const ticket = await createTicket({ scheduleId, tipoVeiculo, numPassageiros: Number(numPassageiros) });
      await confirmPayment(ticket._id);
      Alert.alert('Sucesso', 'Pagamento confirmado! Fazendo check-in...', [
        {
          text: 'OK',
          onPress: () => navigation.replace('Queue', { ticketId: ticket._id }),
        },
      ]);
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Falha na reserva');
    } finally {
      setLoading(false);
    }
  }

  function Chip({ label, value }: { label: string; value: 'carro' | 'moto' | 'van' }) {
    const active = tipoVeiculo === value;
    return (
      <TouchableOpacity
        onPress={() => setTipoVeiculo(value)}
        style={[styles.chip, active && { backgroundColor: '#2563eb' }]}
      >
        <Text style={[styles.chipText, active && { color: 'white' }]}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Reserva</Text>
        <Text style={styles.label}>Tipo do veículo</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Carro" value="carro" />
          <Chip label="Moto" value="moto" />
          <Chip label="Van" value="van" />
        </View>

        <Text style={[styles.label, { marginTop: 12 }]}>Passageiros</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={numPassageiros}
          onChangeText={setNumPassageiros}
        />

        <TouchableOpacity style={styles.button} onPress={handleReservar} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Reservando...' : 'Reservar'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e', padding: 16 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 12, color: '#111827' },
  label: { fontWeight: '700', marginBottom: 6, color: '#111827' },
  chip: { backgroundColor: '#e5e7eb', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { color: '#111827', fontWeight: '700' },
  input: { backgroundColor: '#f3f4f6', borderRadius: 12, padding: 12 },
  button: { backgroundColor: '#2563eb', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 16 },
  buttonText: { color: 'white', fontWeight: '700' },
});





