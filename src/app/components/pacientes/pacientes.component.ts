import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { PacienteService } from '../../services/paciente.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CommonModule],
  templateUrl: './pacientes.component.html',
  styleUrls: ['./pacientes.component.css']
})
export class PacientesComponent implements OnInit {

  pacienteForm!: FormGroup;
  listaPacientes: any[] = []; 
  pacientesFiltrados: any[] = [];  

  filtroNombre: string = '';
  filtroSeguro: string = '';

  // 🚀 LA PIEZA QUE FALTA: Declaramos la variable para que no truene la línea 106
  pacienteEditandoId: number | null = null;

  usuarioLogueado = {
    username: 'admin',
    rol: 'ADMIN' 
  };

  constructor(
    private fb: FormBuilder,
    private pacienteService: PacienteService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarPacientes();
  }

  inicializarFormulario(): void {
    this.pacienteForm = this.fb.group({
      nombre: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      direccion: ['', Validators.required],
      telefono: ['', Validators.required],
      seguro: this.fb.group({
        id: ['', Validators.required]
      })
    });
  }

  cargarPacientes(): void {
    this.pacienteService.obtenerPacientes().subscribe({
      next: (data) => {
        this.listaPacientes = data;
        this.pacientesFiltrados = [...data]; // Copia limpia para respetar el orden de PostgreSQL
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error al cargar la lista de pacientes:', err)
    });
  }

  // 🔍 FILTRADO ROBUSTO: Si no hay selección, mantiene el orden correlativo intacto
  aplicarFiltros(): void {
    if (!this.filtroNombre && !this.filtroSeguro) {
      this.pacientesFiltrados = [...this.listaPacientes];
      return;
    }

    this.pacientesFiltrados = this.listaPacientes.filter(paciente => {
      // 1. Coincidencia por nombre
      const cumpleNombre = !this.filtroNombre || 
        paciente.nombre.toLowerCase().includes(this.filtroNombre.toLowerCase());
      
      // 2. Coincidencia por seguro (Particular es ID 4)
      let cumpleSeguro = true;
      if (this.filtroSeguro === 'CON_SEGURO') {
        cumpleSeguro = !!paciente.seguro && paciente.seguro.id && Number(paciente.seguro.id) !== 1;
      } else if (this.filtroSeguro === 'SIN_SEGURO') {
        cumpleSeguro = !paciente.seguro || !paciente.seguro.id || Number(paciente.seguro.id) === 1;
      }

      return cumpleNombre && cumpleSeguro;
    });
  }

  limpiarFiltros(): void {
    this.filtroNombre = '';
    this.filtroSeguro = '';
    this.pacientesFiltrados = [...this.listaPacientes];
  }

  cargarPacienteEnFormulario(paciente: any): void {
    this.pacienteEditandoId = paciente.id;
    this.pacienteForm.patchValue({
      nombre: paciente.nombre,
      fechaNacimiento: paciente.fechaNacimiento,
      direccion: paciente.direccion,
      telefono: paciente.telefono,
      seguro: {
        id: paciente.seguro?.id || '1'
      }
    });
  }

  cancelarEdicion(): void {
    this.pacienteEditandoId = null;
    this.pacienteForm.reset({ seguro: { id: '' } });
  }

  onSubmit(): void {
    if (this.pacienteForm.invalid) {
      this.pacienteForm.markAllAsTouched();
      return;
    }

    if (this.pacienteEditandoId !== null) {
      // 👑 MODO PUT (Actualizar)
              this.pacienteService.actualizarPaciente(this.pacienteEditandoId, this.pacienteForm.value).subscribe({
                next: (pacienteActualizado) => {
          alert('¡Registro de paciente actualizado con éxito!');
          const index = this.listaPacientes.findIndex(p => p.id === this.pacienteEditandoId);
          
          if (index !== -1) {
            
            // 🚀 DICCIONARIO MANUAL: Le decimos a TypeScript cómo se llama cada ID
            if (pacienteActualizado.seguro && pacienteActualizado.seguro.id) {
              const nombresSeguros: any = {
                '1': 'Particular / Sin Seguro',
                '2': 'Seguros G&T Continental',
                '3': 'Banco Industrial(Roblemed)',
                '4': 'BAM (Salud + Segura)'
              };
              // Le pegamos el nombre usando el diccionario
              pacienteActualizado.seguro.nombre = nombresSeguros[pacienteActualizado.seguro.id] || 'Sin Seguro';
            }

            this.listaPacientes[index] = pacienteActualizado;
            this.aplicarFiltros();
          }
          this.cancelarEdicion();
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Error al actualizar paciente:', err)
      });

    } else {
      // ➕ MODO POST (Crear)
      this.pacienteService.crear(this.pacienteForm.value).subscribe({
        next: (nuevoPaciente) => {
          alert('¡Paciente registrado exitosamente!');
          this.listaPacientes.push(nuevoPaciente);
          this.aplicarFiltros();
          this.pacienteForm.reset({ seguro: { id: '' } });
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Error al registrar paciente:', err)
      });
    }
  }

  eliminarPaciente(id: number): void {
    if (confirm('¿Está seguro de eliminar permanentemente este registro clínico?')) {
      this.pacienteService.eliminarPaciente(id).subscribe({
        next: () => {
          this.listaPacientes = this.listaPacientes.filter(p => p.id !== id);
          this.aplicarFiltros();
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Error al eliminar:', err)
      });
    }
  }
}