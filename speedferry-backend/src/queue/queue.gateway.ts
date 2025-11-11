import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ namespace: '/api/queue', cors: { origin: true, credentials: true } })
export class QueueGateway {
  @WebSocketServer()
  server: Server;

  // Emite atualização da fila para todos os clientes
  broadcastQueueUpdate(data: { ticketId: string; posicao: number }) {
    this.server.emit('queueUpdate', data);
  }
}





