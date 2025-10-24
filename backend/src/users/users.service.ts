// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  me(id: string) { return this.prisma.users.findUnique({ where: { id }, select: { id:true, first_name:true, last_name:true, email:true, risk_appetite:true } }); }
  updateRisk(id: string, risk: 'low'|'moderate'|'high') { return this.prisma.users.update({ where: { id }, data: { risk_appetite: risk } }); }
}
