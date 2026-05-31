import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { InicioComponent } from './components/inicio/inicio.component';
import { CitaListComponent } from './components/cita-list/cita-list.component';
import { NuevaCitaComponent } from './components/nueva-cita/nueva-cita.component';
import { RegistroComponent } from './components/registro/registro.component';
import { MedicosComponent } from './components/medicos/medicos.component';
import { PacientesComponent } from './components/pacientes/pacientes.component'; 
import { authGuard } from './guards/auth-guard.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'inicio', component: InicioComponent, canActivate: [authGuard] },
  { path: 'citas', component: CitaListComponent, canActivate: [authGuard] },
  { path: 'nueva-cita', component: NuevaCitaComponent, canActivate: [authGuard] },
  { path: 'medicos', component: MedicosComponent, canActivate: [authGuard] },
  { path: 'pacientes', component: PacientesComponent, canActivate: [authGuard] },
  { path: 'registro', component: RegistroComponent, canActivate: [authGuard] },
  
  { path: '**', redirectTo: 'login' }
];