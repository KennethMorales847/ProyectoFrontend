import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private apiUsuariosUrl = 'http://localhost:8080/api/usuarios';
  private apiAuthUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  obtenerUsuarios(): Observable<Usuario[]> {
    return this.http.get<any>(this.apiUsuariosUrl, { headers: this.getHeaders() }).pipe(
      map((payload) => this.normalizarUsuarios(payload)),
      catchError(() =>
        this.http.get<any>(`${this.apiUsuariosUrl}/all`, { headers: this.getHeaders() }).pipe(
          map((payload) => this.normalizarUsuarios(payload)),
          catchError(() =>
            this.http.get<any>('http://localhost:8080/api/users', { headers: this.getHeaders() }).pipe(
              map((payload) => this.normalizarUsuarios(payload)),
              catchError(() =>
                this.http.get<any>(`${this.apiAuthUrl}/usuarios`, { headers: this.getHeaders() }).pipe(
                  map((payload) => this.normalizarUsuarios(payload)),
                  catchError(() =>
                    this.http.get<any>(`${this.apiAuthUrl}/all`, { headers: this.getHeaders() }).pipe(
                      map((payload) => this.normalizarUsuarios(payload)),
                      catchError((err) => {
                        console.error('No se pudo cargar usuarios desde UsuarioService.', err);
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
    );
  }

  registrarUsuario(userData: Usuario): Observable<string> {
    return this.http.post(`${this.apiAuthUrl}/register`, userData, {
      headers: this.getHeaders(),
      responseType: 'text'
    });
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
}
