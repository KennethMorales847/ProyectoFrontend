import { Component, OnInit } from '@angular/core'; // <-- 1. Importamos OnInit
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router'; 
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit { // <-- 2. Le decimos que implemente OnInit
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router 
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  // 3. 👇 EL SEGURO ANTI-ZOMBIES: Se ejecuta apenas intenta cargar el login
  ngOnInit(): void {
    if (this.authService.estaLogueado()) {
      // Si ya hay token, lo expulsa del login y lo manda directo al menú
      this.router.navigate(['/inicio']);
    }
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.authService.guardarToken(response.token);
          
          // CAMBIO AQUÍ: De '/citas' a '/inicio'
          this.router.navigate(['/inicio']); 
        },
        error: (err) => {
          console.error(err);
          alert('Usuario o contraseña incorrectos');
        }
      });
    }
  }

  irARegistro(): void {
    this.router.navigate(['/registro']);
  }
}