import { Body, Controller, Get, Param, Post, Put, Req, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { QueueGateway } from '../queue/queue.gateway';

@Controller('api/tickets')
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
    private readonly queueGateway: QueueGateway,
  ) {}

  // POST /api/tickets - criar reserva
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req: any, @Body() dto: CreateTicketDto) {
    const userId = req.user.userId;
    return this.ticketsService.create(userId, dto);
  }

  // PUT /api/tickets/:id/confirm-payment - confirmar pagamento
  @UseGuards(JwtAuthGuard)
  @Put(':id/confirm-payment')
  confirm(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.userId;
    return this.ticketsService.confirmPayment(id, userId);
  }

  // GET /api/tickets/me - meus bilhetes
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    const userId = req.user.userId;
    return this.ticketsService.findMyTickets(userId);
  }

  // POST /api/tickets/:id/check-in - simula check-in e retorna posição
  @UseGuards(JwtAuthGuard)
  @Post(':id/check-in')
  async checkIn(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.userId;
    const result = await this.ticketsService.checkIn(id, userId);
    // Emite atualização da fila para todos os clientes conectados
    this.queueGateway.broadcastQueueUpdate({ ticketId: result.ticketId, posicao: result.posicao });
    return result;
  }
}


