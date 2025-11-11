import axios from 'axios';

// Base da API para emulador Android
export const api = axios.create({
  baseURL: 'http://10.0.2.2:3000',
});

export function setAuthToken(token?: string) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Auth
export async function login(email: string, senha: string) {
  const { data } = await api.post('/api/auth/login', { email, senha });
  return data;
}

export async function register(payload: { email: string; senha: string; nome: string }) {
  const { data } = await api.post('/api/users', payload);
  return data;
}

// Schedule
export async function getSchedules() {
  const { data } = await api.get('/api/schedule');
  return data;
}

// Tickets
export async function createTicket(payload: { scheduleId: string; tipoVeiculo: string; numPassageiros: number }) {
  const { data } = await api.post('/api/tickets', payload);
  return data;
}

export async function confirmPayment(ticketId: string) {
  const { data } = await api.put(`/api/tickets/${ticketId}/confirm-payment`);
  return data;
}





