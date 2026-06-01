import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cita } from '../models/cita.model';

@Injectable({
  providedIn: 'root'
})
export class CitaService {
  private apiUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/citas'; // Verifica que esta sea tu ruta en Java

  constructor(private http: HttpClient) { }

  // Centralizamos los headers con el token
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  // Obtener todas las citas (para el listado)
  obtenerCitas(): Observable<Cita[]> {
    return this.http.get<Cita[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  // Guardar una nueva cita (la que viene del formulario)
  crearCita(cita: Cita): Observable<Cita> {
    return this.http.post<Cita>(this.apiUrl, cita, { headers: this.getHeaders() });
  }

  actualizarEstado(id: number, estado: string): Observable<any> {
    const headers = this.getHeaders();
    return this.http.put(`${this.apiUrl}/${id}/estado`, { estado }, { headers });
  }

  actualizarCita(id: number, citaData: any): Observable<any> {
  // Asegúrate de que la URL coincida con tu endpoint real de Spring Boot
    return this.http.put(`${this.apiUrl}/${id}`, citaData);
  }

  eliminarCita(id: number): Observable<any> {
    // Asegúrate de usar las comillas invertidas (backticks) para inyectar el ID
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
