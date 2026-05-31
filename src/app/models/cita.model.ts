import { Paciente } from './paciente.model';
import { Medico } from './medico.model';

export interface Cita {
  id?: number;              // id_rcita en la DB
  paciente: Paciente;       // Objeto completo (FK)
  medico: Medico;           // Objeto completo (FK)
  fecha: string;            // Corresponde a LocalDate
  hora: string;             // Corresponde a LocalTime
  motivo: string;
  estado: string;
}