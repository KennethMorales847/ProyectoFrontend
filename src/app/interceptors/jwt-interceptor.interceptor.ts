import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. Extraemos el token que guardaste en el login
  const token = localStorage.getItem('token');

  // 2. Si el token existe, se lo clonamos a la cabecera de la petición
  if (token) {
    const clonada = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonada);
  }

  // Si no hay token (como en el login), la petición pasa normal
  return next(req);
};