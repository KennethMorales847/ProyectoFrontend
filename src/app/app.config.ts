import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http'; // <-- Importa withInterceptors
import { jwtInterceptor } from './interceptors/jwt-interceptor.interceptor'; // <-- Importa tu interceptor

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // Registramos el HttpClient configurado para usar nuestros interceptores
    provideHttpClient(withInterceptors([jwtInterceptor])) 
  ]
};