import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Paciente } from '../models/paciente.model';

@Injectable({ providedIn: 'root' })
export class PacienteService {
  private apiUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/pacientes';

  constructor(private http: HttpClient) { }

  // Esta función centraliza la seguridad
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  // Ahora tus métodos son mucho más cortos
  obtenerPacientes(): Observable<Paciente[]> {
    return this.http.get<Paciente[]>(this.apiUrl, { headers: this.getHeaders() });
  }

  crear(paciente: Paciente): Observable<Paciente> {
    return this.http.post<Paciente>(this.apiUrl, paciente, { headers: this.getHeaders() });
  }

  actualizarPaciente(id: number, paciente: any): Observable<any> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
  // 🚀 Hace la petición PUT a tu API de Spring Boot pasando el ID y el cuerpo editado
  return this.http.put(`${this.apiUrl}/${id}`, paciente, { headers });
}

  eliminarPaciente(id: number): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
  
  // Le pega al endpoint DELETE /api/pacientes/{id} de Spring Boot
    return this.http.delete(`${this.apiUrl}/${id}`, { headers });
  }
}