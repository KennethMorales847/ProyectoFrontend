import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';
import { catchError, map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/auth';
  private apiBaseUrl = 'https://proyectobackend-production-11e6.up.railway.app/api';

  constructor(private http: HttpClient) { }

  // Envía el usuario y contraseña al backend
 login(credenciales: any): Observable<any> {
  return this.http.post<any>(`${this.apiUrl}/login`, credenciales).pipe(
    tap(res => {
      // Guardamos AMBAS cosas en el localStorage
      localStorage.setItem('token', res.token);
      localStorage.setItem('rol', res.rol);
      localStorage.setItem('username', res.username || credenciales.username);
    })
  );
}

  // Guarda la "llave" (token) en el navegador
  guardarToken(token: string): void {
    localStorage.setItem('token', token);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  register(userData: any): Observable<any> {
    // Le avisamos a Angular que Spring Boot va a responder con texto plano y no con un JSON
    return this.http.post(`${this.apiUrl}/register`, userData, { responseType: 'text' });
  }

  getUsuariosRegistrados(): Observable<Usuario[]> {
    return this.http.get<any>(`${this.apiUrl}/usuarios`).pipe(
      map((payload) => this.normalizarUsuarios(payload)),
      catchError(() =>
        this.http.get<any>(`${this.apiUrl}/users`).pipe(
          map((payload) => this.normalizarUsuarios(payload)),
          catchError(() =>
            this.http.get<any>(`${this.apiUrl}/usuarios/todos`).pipe(
              map((payload) => this.normalizarUsuarios(payload)),
              catchError(() =>
                this.http.get<any>(`${this.apiBaseUrl}/auth/usuarios`).pipe(
                  map((payload) => this.normalizarUsuarios(payload)),
                  catchError(() =>
                    this.http.get<any>(`${this.apiBaseUrl}/usuarios`).pipe(
                      map((payload) => this.normalizarUsuarios(payload)),
                      catchError(() =>
                        this.http.get<any>(`${this.apiBaseUrl}/users`).pipe(
                          map((payload) => this.normalizarUsuarios(payload)),
                          catchError(() =>
                            this.http.get<any>(`${this.apiBaseUrl}/usuario`).pipe(
                              map((payload) => this.normalizarUsuarios(payload)),
                              catchError(() =>
                                this.http.get<any>(`${this.apiUrl}/all`).pipe(
                                  map((payload) => this.normalizarUsuarios(payload)),
                                  catchError((err) => {
                                    console.error('No se pudo cargar usuarios desde ningún endpoint conocido.', err);
                                    return of([] as Usuario[]);
                                  })
                                )
                              )
                            )
                          )
                        )
                      )
                    )
                  )
                )
              )
            )
          )
        )
      )
    );
  }

  private normalizarUsuarios(payload: any): Usuario[] {
    const listaCruda = this.extraerLista(payload);

    return listaCruda.map((item: any) => ({
      id: item?.id,
      username: item?.username ?? item?.usuario ?? item?.userName ?? '',
      password: item?.password ?? item?.contrasena ?? item?.clave,
      rol: item?.rol ?? item?.role ?? item?.authorities?.[0]?.authority ?? ''
    }));
  }

  private extraerLista(payload: any): any[] {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (Array.isArray(payload?.usuarios)) {
      return payload.usuarios;
    }

    if (Array.isArray(payload?.data)) {
      return payload.data;
    }

    if (Array.isArray(payload?.content)) {
      return payload.content;
    }

    return [];
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('username');
  }
  
  esAdmin(): boolean {
    return localStorage.getItem('rol') === 'ROLE_ADMIN';
  }

  // Retorna verdadero si hay un token (usuario logueado)
  estaLogueado(): boolean {
    return !!this.obtenerToken();
  }

  // Retorna el nombre del usuario para mostrarlo en el Navbar
  obtenerUsername(): string | null {
    return localStorage.getItem('username');
  }
}