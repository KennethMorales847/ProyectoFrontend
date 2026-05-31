import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  constructor(
    public authService: AuthService, 
    private router: Router
  ) {}

  // 1. 👇 NUEVA REGLA: Muestra el navbar si hay sesión Y no estamos en el login
  get mostrarNavbar(): boolean {
    return this.authService.estaLogueado() && !this.router.url.includes('/login');
  }

  get estaLogueado(): boolean {
    return this.authService.estaLogueado();
  }

  get esAdmin(): boolean {
    return this.authService.esAdmin(); 
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}