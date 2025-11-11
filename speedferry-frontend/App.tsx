import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import TicketScreen from './src/screens/TicketScreen';
import QueueScreen from './src/screens/QueueScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';

type RootStackParamList = {
  Login: undefined;
  Register: undefined; // não implementado nesta versão; cadastro pode ser feito via API
  Schedule: undefined;
  Ticket: { scheduleId: string };
  Queue: { ticketId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootNavigator() {
  const { token } = useAuth();
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0a0f1e' }, headerTintColor: 'white' }}>
        {!token ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
        ) : (
          <>
            <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ title: 'Horários' }} />
            <Stack.Screen name="Ticket" component={TicketScreen} options={{ title: 'Reserva' }} />
            <Stack.Screen name="Queue" component={QueueScreen} options={{ title: 'Fila' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}
