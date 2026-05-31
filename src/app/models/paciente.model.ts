import { Seguro } from './seguro.model';

export interface Paciente {
    id?: number;
    nombre: string;
    fechaNacimiento: string;
    direccion: string;
    telefono: string;
    seguro: Seguro; // Ya no es any, ahora Angular sabe que tiene nombre y póliza
}