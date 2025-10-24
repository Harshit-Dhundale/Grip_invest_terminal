import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      secretOrKey: process.env.JWT_SECRET || 'devsecret',
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      issuer: process.env.JWT_ISSUER || 'gripinvest',
      audience: process.env.JWT_AUDIENCE || 'gripinvest-clients',
      clockTolerance: 5, // seconds of clock skew
    });
  }
  async validate(payload: any) { return payload; }
}
