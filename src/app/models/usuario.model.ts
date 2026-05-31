export interface Usuario {
  id?: number;
  username: string;
  password?: string; 
  rol: string;
}

// Esto es lo que se envia el backend para el login
export interface LoginRequest {
  username: string;
  password: string;
}

// Esto es lo que se recibe del backend si el login es exitoso
export interface AuthResponse {
  token: string;
  username: string; 
  rol: string;
}