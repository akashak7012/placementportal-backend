import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
// This creates a custom @Roles() tag we can place on our controllers
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);