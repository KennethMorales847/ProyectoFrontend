import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // 1. Agregamos ChangeDetectorRef
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { MedicoService } from '../../services/medico.service'; 

@Component({
  selector: 'app-medicos',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './medicos.component.html',
  styleUrl: './medicos.component.css'
})
export class MedicosComponent implements OnInit { 
  medicoForm: FormGroup;
  listaMedicos: any[] = []; 
  medicoIdEnEdicion: number | null = null;

  constructor(
    private fb: FormBuilder,
    public authService: AuthService,
    private medicoService: MedicoService,
    private cdr: ChangeDetectorRef // 2. Inyectamos el detector de cambios
  ) {
    this.medicoForm = this.fb.group({
      nombre: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      direccion: ['', Validators.required],
      telefono: ['', Validators.required],
      especialidad: ['', Validators.required],
      fechaColegiacion: ['', Validators.required],
      numColegiado: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.cargarListaMedicos();
  }

  cargarListaMedicos(): void {
    this.medicoService.getMedicos().subscribe({
      next: (data) => {
        this.listaMedicos = data; 
        
        // 3. ¡LA MAGIA! Le decimos a Angular que pinte la tabla de inmediato
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Error al cargar el listado de médicos:', err);
      }
    });
  }

  cargarParaEdicion(medico: any): void {
  this.medicoIdEnEdicion = medico.id; // O medico.colegiado si esa es tu llave primaria
  
  // Revisa que los nombres de la izquierda coincidan con los de tu formControlName
  this.medicoForm.patchValue({
    nombre: medico.nombre,
    numColegiado: medico.numColegiado,
    especialidad: medico.especialidad,
    telefono: medico.telefono,
    direccion: medico.direccion,
    fechaNacimiento: medico.fechaNacimiento,
    fechaColegiacion: medico.fechaColegiacion
  });

  // Subimos la pantalla suavemente para que el usuario vea el formulario
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

  guardarMedico(): void {
    if (this.medicoForm.valid) {
      console.log('Enviando expediente al backend:', this.medicoForm.value);
      
      this.medicoService.registrarMedico(this.medicoForm.value).subscribe({
        next: (res) => {
          alert('Expediente del médico guardado con éxito.');
          this.medicoForm.reset(); 
          this.cargarListaMedicos(); // Al llamar a cargarListaMedicos, el cdr.detectChanges() volverá a actuar
        },
        error: (err) => {
          console.error('Error al guardar expediente:', err);
          alert('Hubo un error al guardar el expediente en el servidor.');
        }
      });

    } else {
      this.medicoForm.markAllAsTouched();
    }
  }

    limpiarFormulario(): void {
      this.medicoForm.reset(); // AQUÍ ESTÁ EL CAMBIO: Usamos medicoForm
      this.medicoIdEnEdicion = null;
    }

  onSubmit(): void {
  // AQUÍ ESTÁ EL CAMBIO: Usamos medicoForm
  if (this.medicoForm.invalid) return;

  const datosMedico = this.medicoForm.value;

    if (this.medicoIdEnEdicion !== null) {
      // Modo Actualizar
      this.medicoService.actualizarMedico(this.medicoIdEnEdicion, datosMedico).subscribe({
        next: () => {
          alert('Expediente actualizado correctamente');
          this.cargarListaMedicos();
          this.limpiarFormulario();
        },
        error: (err: any) => console.error('Error al actualizar', err)
      });
    } else {
      // Modo Crear
      this.medicoService.registrarMedico(datosMedico).subscribe({
        next: () => {
          alert('Médico registrado exitosamente');
          this.cargarListaMedicos();
          this.limpiarFormulario();
        },
        error: (err: any) => console.error('Error al guardar', err)
      });
    }
  }
  
    eliminarMedico(id: number): void {
    if (confirm('¿Estás seguro de que deseas eliminar a este especialista?')) {
      this.medicoService.eliminarMedico(id).subscribe({
        next: () => {
          alert('Médico eliminado.');
          this.cargarListaMedicos(); // Recarga la tabla limpia
        },
        error: (err: any) => console.error('Error al eliminar', err)
      });
    }
  }
}