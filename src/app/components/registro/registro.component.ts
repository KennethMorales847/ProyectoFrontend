import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css'
})
export class RegistroComponent implements OnInit {
  registroForm: FormGroup;
  listaUsuarios: Usuario[] = [];
  usuarioIdEnEdicion: number | null = null;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private cdr: ChangeDetectorRef
  ) {
    this.registroForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      rol: ['', Validators.required] 
    });
  }

  ngOnInit(): void {
    this.cargarUsuariosRegistrados();
  }

  cargarUsuariosRegistrados(): void {
    this.usuarioService.obtenerUsuarios().subscribe({
      next: (usuarios) => {
        this.listaUsuarios = usuarios;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('No se pudo cargar la lista de usuarios registrados.', err);
      }
    });
  }

  obtenerRolAmigable(rol: string): string {
    const mapaRoles: Record<string, string> = {
      ROLE_ADMIN: 'Administrador',
      ROLE_MEDICO: 'Médico Especialista',
      ROLE_SECRETARIA: 'Secretaria / Recepción'
    };

    return mapaRoles[rol] ?? rol;
  }

  onRegistro(): void {
    if (this.registroForm.valid) {
      if (this.usuarioIdEnEdicion !== null) {
        const idEnEdicion = this.usuarioIdEnEdicion;
        const datosFormulario = this.registroForm.value;

        this.usuarioService.actualizarUsuario(this.usuarioIdEnEdicion, this.registroForm.value).subscribe({
          next: () => {
            this.listaUsuarios = this.listaUsuarios.map((usuario) => {
              if ((usuario.id ?? null) !== idEnEdicion) {
                return usuario;
              }

              return {
                ...usuario,
                username: datosFormulario.username,
                rol: datosFormulario.rol
              };
            });
            this.cdr.detectChanges();
            this.cargarUsuariosRegistrados();
            this.limpiarFormulario();
          },
          error: (err) => {
            console.error(err);
          }
        });
      } else {
        this.usuarioService.registrarUsuario(this.registroForm.value).subscribe({
          next: (usuarioCreado) => {
            if (usuarioCreado?.id != null) {
              this.actualizarUsuarioEnLista(usuarioCreado);
              this.cdr.detectChanges();
            }
            this.cargarUsuariosRegistrados();
            this.limpiarFormulario();
          },
          error: (err) => {
            console.error(err);
          }
        });
      }

    } else {
      this.registroForm.markAllAsTouched();
    }
  }

  cargarParaEdicion(usuario: Usuario): void {
    this.usuarioIdEnEdicion = usuario.id ?? null;
    this.configurarValidacionPassword(true);
    this.registroForm.patchValue({
      username: usuario.username,
      password: '',
      rol: usuario.rol
    });
  }

  eliminarUsuario(usuario: Usuario): void {
    const id = usuario.id;
    if (!confirm('¿Deseas eliminar este usuario?')) {
      return;
    }

    if (id == null) {
      this.listaUsuarios = this.listaUsuarios.filter((item) => item.username !== usuario.username);
      this.cdr.detectChanges();
      return;
    }

    const listaAnterior = [...this.listaUsuarios];
    const idObjetivo = String(id);
    this.listaUsuarios = this.listaUsuarios.filter((item) => String(item.id) !== idObjetivo);
    this.cdr.detectChanges();

    this.usuarioService.eliminarUsuario(id).subscribe({
      next: () => {
        this.cargarUsuariosRegistrados();
        if (this.usuarioIdEnEdicion === id) {
          this.limpiarFormulario();
        }
      },
      error: (err) => {
        this.listaUsuarios = listaAnterior;
        this.cdr.detectChanges();
        console.error(err);
      }
    });
  }

  limpiarFormulario(): void {
    this.usuarioIdEnEdicion = null;
    this.registroForm.reset();
    this.configurarValidacionPassword(false);
  }

  private configurarValidacionPassword(esEdicion: boolean): void {
    const passwordControl = this.registroForm.get('password');
    if (!passwordControl) {
      return;
    }

    if (esEdicion) {
      passwordControl.setValidators([Validators.minLength(4)]);
    } else {
      passwordControl.setValidators([Validators.required, Validators.minLength(4)]);
    }

    passwordControl.updateValueAndValidity();
  }

  private actualizarUsuarioEnLista(usuario: Usuario): void {
    const idObjetivo = usuario.id;
    const indice = this.listaUsuarios.findIndex((item) => item.id === idObjetivo);

    if (indice >= 0) {
      const copia = [...this.listaUsuarios];
      copia[indice] = { ...copia[indice], ...usuario };
      this.listaUsuarios = copia;
    } else {
      this.listaUsuarios = [usuario, ...this.listaUsuarios];
    }
  }

}
