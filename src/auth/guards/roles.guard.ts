import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Look at the route to see what roles are required
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    // 2. If the route doesn't have a @Roles() tag, let anyone in
    if (!requiredRoles) {
      return true;
    }
    
    // 3. Get the user from the verified JWT token
    const { user } = context.switchToHttp().getRequest();
    
    // 4. Check if the user's role is in the list of required roles
    return requiredRoles.includes(user.role);
  }
}