import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, senha: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Credenciais inválidas');
    const match = await bcrypt.compare(senha, user.senha);
    if (!match) throw new UnauthorizedException('Credenciais inválidas');
    return user;
  }

  async login(email: string, senha: string) {
    const user = await this.validateUser(email, senha);
    const payload = { sub: (user as any)._id.toString(), email: user.email, role: user.role };
    const access_token = await this.jwtService.signAsync(payload);
    return { access_token, user: { id: payload.sub, email: user.email, role: user.role, nome: user.nome } };
  }
}





