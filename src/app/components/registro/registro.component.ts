import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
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
  private readonly cacheUsuariosKey = 'registro_usuarios_cache';

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private router: Router
  ) {
    this.registroForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(4)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      rol: ['', Validators.required] 
    });
  }

  ngOnInit(): void {
    this.cargarUsuariosLocales();
    this.cargarUsuariosRegistrados();
  }

  cargarUsuariosRegistrados(): void {
    this.usuarioService.obtenerUsuarios().subscribe({
      next: (usuarios) => {
        if (usuarios.length > 0) {
          this.listaUsuarios = usuarios;
          this.guardarUsuariosLocales();
          return;
        }

        // Si el backend no expone endpoint de listado, conservamos cache local ya cargado.
        if (this.listaUsuarios.length === 0) {
          this.listaUsuarios = usuarios;
        }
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
      const nuevoUsuario: Usuario = {
        username: this.registroForm.get('username')?.value,
        password: this.registroForm.get('password')?.value,
        rol: this.registroForm.get('rol')?.value
      };

      this.usuarioService.registrarUsuario(this.registroForm.value).subscribe({
        next: () => {
          alert('Credenciales creadas con éxito en la base de datos.');

          const rolElegido = this.registroForm.get('rol')?.value;
          this.agregarUsuarioEnCache(nuevoUsuario);
          this.cargarUsuariosRegistrados();

          if (rolElegido === 'ROLE_MEDICO') {
            this.router.navigate(['/medicos']); 
          } else {
            this.registroForm.reset(); 
          }
        },
        error: (err) => {
          console.error(err);
          alert('Hubo un error al registrar el usuario.');
        }
      });

    } else {
      this.registroForm.markAllAsTouched();
    }
  }

  private cargarUsuariosLocales(): void {
    const datos = localStorage.getItem(this.cacheUsuariosKey);
    if (!datos) {
      return;
    }

    try {
      const usuarios = JSON.parse(datos) as Usuario[];
      if (Array.isArray(usuarios)) {
        this.listaUsuarios = usuarios;
      }
    } catch (error) {
      console.error('No se pudo leer el cache local de usuarios.', error);
    }
  }

  private guardarUsuariosLocales(): void {
    localStorage.setItem(this.cacheUsuariosKey, JSON.stringify(this.listaUsuarios));
  }

  private agregarUsuarioEnCache(usuario: Usuario): void {
    const yaExiste = this.listaUsuarios.some((item) => item.username === usuario.username);
    if (!yaExiste) {
      this.listaUsuarios = [usuario, ...this.listaUsuarios];
      this.guardarUsuariosLocales();
    }
  }
  
}
