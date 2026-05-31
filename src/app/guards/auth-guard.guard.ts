import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si el guardia ve que el usuario tiene el token...
  if (authService.estaLogueado()) {
    return true; // Lo deja pasar
  } else {
    // Si no, lo manda de regreso al login
    router.navigate(['/login']);
    return false;
  }
};
