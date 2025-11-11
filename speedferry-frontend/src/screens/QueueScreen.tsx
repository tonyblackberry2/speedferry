import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { api } from '../services/api';
import axios from 'axios';

type RootStackParamList = {
  Queue: { ticketId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Queue'>;

export default function QueueScreen({ route }: Props) {
  const { ticketId } = route.params;
  const [posicao, setPosicao] = useState<number | null>(null);

  useEffect(() => {
    let socket: Socket | null = null;
    try {
      socket = io(`${api.defaults.baseURL}/api/queue`, {
        transports: ['websocket'],
      });

      socket.on('connect', () => {
        // conectado
      });

      socket.on('queueUpdate', (payload: { ticketId: string; posicao: number }) => {
        if (payload.ticketId === ticketId) setPosicao(payload.posicao);
      });
    } catch {}

    // dispara o check-in para entrar na fila
    (async () => {
      try {
        await axios.post(`${api.defaults.baseURL}/api/tickets/${ticketId}/check-in`, {}, { headers: api.defaults.headers });
      } catch {}
    })();

    return () => {
      socket?.disconnect();
    };
  }, [ticketId]);

  return (
    <View style={styles.container}>
      <View style={styles.panel}>
        <Text style={styles.title}>Sua Posição</Text>
        <Text style={styles.posicao}>{posicao ?? '-'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e', alignItems: 'center', justifyContent: 'center', padding: 24 },
  panel: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  title: { fontSize: 18, color: '#111827', fontWeight: '700', marginBottom: 8 },
  posicao: { fontSize: 56, fontWeight: '900', color: '#2563eb' },
});





