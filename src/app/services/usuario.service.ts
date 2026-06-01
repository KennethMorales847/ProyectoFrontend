import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private apiUsuariosUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/usuarios';
  private apiAuthUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/auth';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  private getRequestOptions() {
    return {
      headers: this.getHeaders(),
      params: new HttpParams().set('_ts', Date.now().toString())
    };
  }

  obtenerUsuarios(): Observable<Usuario[]> {
    return this.http.get<any>(this.apiUsuariosUrl, this.getRequestOptions()).pipe(
      map((payload) => this.normalizarUsuarios(payload)),
      catchError(() =>
        this.http.get<any>(`${this.apiUsuariosUrl}/all`, this.getRequestOptions()).pipe(
          map((payload) => this.normalizarUsuarios(payload)),
          catchError(() =>
            this.http.get<any>('https://proyectobackend-production-11e6.up.railway.app/api/users', this.getRequestOptions()).pipe(
              map((payload) => this.normalizarUsuarios(payload)),
              catchError(() =>
                this.http.get<any>(`${this.apiAuthUrl}/usuarios`, this.getRequestOptions()).pipe(
                  map((payload) => this.normalizarUsuarios(payload)),
                  catchError(() =>
                    this.http.get<any>(`${this.apiAuthUrl}/all`, this.getRequestOptions()).pipe(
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

  registrarUsuario(userData: Usuario): Observable<Usuario | null> {
    return this.http.post<any>(this.apiUsuariosUrl, userData, {
      headers: this.getHeaders()
    }).pipe(
      map((payload) => this.normalizarUsuario(payload, userData)),
      catchError(() =>
        this.http.post<any>(`${this.apiAuthUrl}/register`, userData, {
          headers: this.getHeaders(),
          responseType: 'text' as 'json'
        }).pipe(
          map((payload) => this.normalizarUsuario(payload, userData)),
          catchError((err) => {
            console.error('No se pudo registrar usuario desde UsuarioService.', err);
            return of(null);
          })
        )
      )
    );
  }

  actualizarUsuario(id: number, userData: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUsuariosUrl}/${id}`, userData, {
      headers: this.getHeaders()
    });
  }

  eliminarUsuario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUsuariosUrl}/${id}`, {
      headers: this.getHeaders()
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

  private normalizarUsuario(payload: any, respaldo: Usuario): Usuario | null {
    if (payload == null) {
      return null;
    }

    if (typeof payload === 'string') {
      try {
        const parseado = JSON.parse(payload);
        const normalizado = this.normalizarUsuarios([parseado])[0];
        return normalizado ?? null;
      } catch {
        return {
          username: respaldo.username,
          rol: respaldo.rol
        };
      }
    }

    const lista = this.normalizarUsuarios([payload]);
    return lista[0] ?? null;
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
