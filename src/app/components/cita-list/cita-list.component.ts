import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CitaService } from '../../services/cita.service';
import { FormsModule } from '@angular/forms'; 
import { CommonModule } from '@angular/common'; 
// ✨ NUEVO: Agregamos Router a la importación
import { Router, RouterLink } from '@angular/router'; 

@Component({
  selector: 'app-cita-list',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './cita-list.component.html',
  styleUrls: ['./cita-list.component.css']
})
export class CitaListComponent implements OnInit {

  citasOriginales: any[] = []; 
  citasFiltradas: any[] = [];  

  medicosDisponibles: string[] = [];
  estadosDisponibles: string[] = ['Programada', 'En Espera', 'Atendido', 'Cancelada'];

  filtroMedico: string = '';
  filtroEstado: string = '';

  usuarioLogueado = { username: 'admin', rol: 'ADMIN' };

  constructor(
    private citaService: CitaService,
    private cdr: ChangeDetectorRef,
    private router: Router // ✨ NUEVO: Inyectamos el Router para poder viajar de pantalla
  ) { }

  ngOnInit(): void {
    this.cargarCitas();
  }

  cargarCitas(): void {
    // ... tu código original intacto ...
    this.citaService.obtenerCitas().subscribe({
      next: (data) => {
        this.citasOriginales = data;
        this.citasFiltradas = [...data].sort((a, b) => {
          const idA = a.id ?? 0;
          const idB = b.id ?? 0;
          return idA - idB;
        });
        
        this.extraerMedicosUnicos();
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error al cargar citas:', err)
    });
  }

  extraerMedicosUnicos(): void {
    const nombres = this.citasOriginales.map(cita => cita.medico?.nombre).filter(n => n);
    this.medicosDisponibles = [...new Set(nombres)]; 
  }

  aplicarFiltros(): void {
    // ... tu código original intacto ...
    if (!this.filtroMedico && !this.filtroEstado) {
      this.citasFiltradas = [...this.citasOriginales].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
      return;
    }

    this.citasFiltradas = this.citasOriginales.filter(cita => {
      const cumpleMedico = !this.filtroMedico || 
        (cita.medico && cita.medico.nombre === this.filtroMedico);
      const cumpleEstado = !this.filtroEstado || cita.estado === this.filtroEstado;
      
      return cumpleMedico && cumpleEstado;
    }).sort((a, b) => (a.id ?? 0) - (b.id ?? 0)); 
  }

  limpiarFiltros(): void {
    this.filtroMedico = '';
    this.filtroEstado = '';
    this.citasFiltradas = [...this.citasOriginales].sort((a, b) => (a.id ?? 0) - (b.id ?? 0)); 
  }

  cambiarEstado(id: number, nuevoEstado: string): void {
    // ... tu código original intacto ...
    this.citaService.actualizarEstado(id, nuevoEstado).subscribe({
      next: (respuestaActualizada) => {
        const indexOriginal = this.citasOriginales.findIndex(c => c.id === id);
        if (indexOriginal !== -1) {
          this.citasOriginales[indexOriginal].estado = nuevoEstado;
        }
        const indexFiltrado = this.citasFiltradas.findIndex(c => c.id === id);
        if (indexFiltrado !== -1) {
          this.citasFiltradas[indexFiltrado].estado = nuevoEstado;
        }
        this.cdr.detectChanges(); 
      },
      error: (err: any) => console.error('Error al intentar cambiar el estado en el servidor:', err)
    });
  }

  // ✨ NUEVO: El método que conectaremos al botón azul "Editar" de tu tabla
  irAEditarCita(cita: any): void {
    // Esto te lanza a la pantalla de crear cita, pero le envía la cita actual oculta en la memoria
    this.router.navigate(['/nueva-cita'], { state: { citaParaEditar: cita } });
  }

  eliminarCita(id: number): void {
  // 1. Alerta de confirmación para evitar borrados accidentales
  const confirmacion = confirm('¿Estás seguro de que deseas eliminar esta cita? Esta acción no se puede deshacer.');
  
    if (confirmacion) {
      // 2. Llamamos al servicio para borrar en PostgreSQL
      this.citaService.eliminarCita(id).subscribe({
        next: () => {
          alert('Cita eliminada correctamente.');
          
          // 3. Magia pura: La quitamos de nuestras listas locales al instante
          this.citasOriginales = this.citasOriginales.filter(c => c.id !== id);
          this.citasFiltradas = this.citasFiltradas.filter(c => c.id !== id);
          
          // Forzamos a que la pantalla se actualice
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al eliminar la cita:', err);
          alert('Hubo un problema al intentar eliminar la cita.');
        }
      });
    }
  }
}