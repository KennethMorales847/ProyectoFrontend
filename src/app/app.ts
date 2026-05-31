import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router'; // Importamos Router para la lógica del menú
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component'; // <--- El import que necesitabas

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, NavbarComponent], // <--- Agregamos NavbarComponent aquí
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'clinica-frontend';

  constructor(private router: Router) {}

  // Esta función controla que el menú aparezca solo cuando no estés en login/registro
  estaLogueado(): boolean {
    const token = localStorage.getItem('token');
    const rutaActual = this.router.url;
    return !!token && rutaActual !== '/login';
  }
}