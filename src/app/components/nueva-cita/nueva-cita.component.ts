import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CitaService } from '../../services/cita.service';
import { PacienteService } from '../../services/paciente.service';
import { MedicoService } from '../../services/medico.service'; 
import { Paciente } from '../../models/paciente.model';
import { Medico } from '../../models/medico.model'; 

@Component({
  selector: 'app-nueva-cita',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
  templateUrl: './nueva-cita.component.html',
  styleUrl: './nueva-cita.component.css'
})
export class NuevaCitaComponent implements OnInit {
  citaForm: FormGroup;
  pacientes: Paciente[] = []; 
  medicos: Medico[] = []; 
  
  // 🚀 NUEVO: Variable para saber si estamos editando
  citaIdEnEdicion: number | null = null; 

  constructor(
    private fb: FormBuilder,
    private citaService: CitaService,
    private pacienteService: PacienteService,
    private medicoService: MedicoService,
    private router: Router,
    private cdr: ChangeDetectorRef // ✨ NUEVO: Lo inyectamos aquí
  ) {
    this.citaForm = this.fb.group({
      paciente: [null, Validators.required],
      medico: [null, Validators.required],
      fecha: ['', Validators.required],
      hora: ['', Validators.required],
      motivo: ['', Validators.required],
      estado: ['Programada', Validators.required] 
    });
  }

  ngOnInit(): void {
    // 1. Carga de Pacientes y Médicos
    this.pacienteService.obtenerPacientes().subscribe({
      next: (data) => {
        this.pacientes = data;
        this.cdr.detectChanges(); // 🚀 MAGIA: Obliga a Angular a pintar los pacientes de inmediato
      },
      error: (err) => console.error('Error al cargar pacientes', err)
    });

    // Carga de Médicos
    this.medicoService.getMedicos().subscribe({
      next: (data) => {
        this.medicos = data;
        this.cdr.detectChanges(); // 🚀 MAGIA: Obliga a Angular a pintar los médicos de inmediato
      },
      error: (err) => console.error('Error al cargar médicos', err)
    });

    // 2. 🚀 LA MAGIA: Atrapar la maleta y separar la fecha/hora
    const cita = history.state.citaParaEditar;

    if (cita) {
      this.citaIdEnEdicion = cita.id;

      let fechaSeparada = '';
      let horaSeparada = '';

      if (cita.fechaHora) {
        const partes = cita.fechaHora.split('T');
        fechaSeparada = partes[0]; 
        if (partes[1]) {
          horaSeparada = partes[1].substring(0, 5); 
        }
      } else {
        fechaSeparada = cita.fecha || '';
        horaSeparada = cita.hora || '';
      }

      // ⏱️ EL FIX: Le damos a Angular 100 milisegundos para que 
      // termine de pintar los <option> antes de inyectar el valor.
      setTimeout(() => {
        this.citaForm.patchValue({
          paciente: cita.paciente, 
          medico: cita.medico,     
          fecha: fechaSeparada,
          hora: horaSeparada,
          motivo: cita.motivo,
          estado: cita.estado
        });
      }, 100); // <-- 100ms de retraso estratégico
    }
  }

    onSubmit(): void {
      if (this.citaForm.valid) {
        if (this.citaIdEnEdicion) {
          // 👑 MODO PUT (Actualizar)
          this.citaService.actualizarCita(this.citaIdEnEdicion, this.citaForm.value).subscribe({
            next: () => {
              alert('¡Cita actualizada con éxito!');
              this.router.navigate(['/citas']);
            },
            error: (err) => {
              console.error("Error al actualizar:", err);
              alert('Hubo un problema al actualizar la cita.');
            }
          });
        } else {
          // ➕ MODO POST (Crear original)
          this.citaService.crearCita(this.citaForm.value).subscribe({
            next: () => {
              alert('¡Cita agendada con éxito!');
              this.router.navigate(['/citas']);
            },
            error: (err) => {
              console.error("Error al guardar:", err);
              alert('Hubo un problema al guardar la cita.');
            }
          });
        }
      } else {
        // Ilumina en rojo los campos vacíos si intentan guardar
        this.citaForm.markAllAsTouched(); 
      }
    }
    compararIds(opcion: any, valorSeleccionado: any): boolean {
    return opcion && valorSeleccionado ? opcion.id === valorSeleccionado.id : opcion === valorSeleccionado;
  }
}