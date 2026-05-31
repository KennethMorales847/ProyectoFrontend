import { Component } from '@angular/core';
import { RouterModule } from '@angular/router'; // Importa esto
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterModule, CommonModule], // <--- Agrégalo aquí
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css',
})
export class InicioComponent {
  constructor(public authService: AuthService) {}
}