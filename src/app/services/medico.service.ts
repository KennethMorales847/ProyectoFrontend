import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class MedicoService {
  // Asegúrate de que el puerto sea el mismo donde corre tu Spring Boot (por defecto 8080)
  private apiUrl = 'https://proyectobackend-production-11e6.up.railway.app/api/medicos';

  constructor(private http: HttpClient) {}

  // Método para obtener los médicos y llenar la tabla
  getMedicos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Método para enviar el formulario y guardar el médico
  registrarMedico(medico: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, medico);
  }

  actualizarMedico(id: number, medicoData: any): Observable<any> {
    // Esto envía un JSON con los datos nuevos al backend usando el ID
    return this.http.put(`${this.apiUrl}/${id}`, medicoData);
  }

  eliminarMedico(id: number): Observable<any> {
    // Esto le dice al backend que borre el registro con ese ID específico
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}