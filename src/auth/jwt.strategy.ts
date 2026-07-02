// src/auth/jwt.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // This tells it to look for the token in the "Authorization: Bearer <token>" header
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET as string, // Must match your .env secret
    });
  }

  // If the token signature is valid, this function runs.
  // The returned object is automatically attached to the Request object as `req.user`
  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}