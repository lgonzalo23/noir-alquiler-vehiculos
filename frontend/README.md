# Noir · Frontend

Aplicación web de Noir para explorar el catálogo, reservar vehículos y gestionar alquileres. Usa Angular 22 y Bootstrap.

## Ejecución local

Se requiere Node.js 24.15.0 y npm. Inicia el [backend de Noir](../backend/README.md) en `http://localhost:8080`. Angular consume su API en `http://localhost:8080/api`.

Instala las dependencias e inicia Angular desde la carpeta `frontend`.

```bash
npm install
npx ng serve
```

Abre `http://localhost:4200`. El comando `npx ng serve` ejecuta `ng serve` con el Angular CLI del proyecto.

## Páginas principales

| Página | Función |
|---|---|
| Inicio | Presenta el servicio y las condiciones de alquiler. |
| Catálogo de vehículos | Muestra los modelos y permite filtrar por marca y categoría. |
| Login | Inicia sesión. |
| Registro | Crea una cuenta de cliente. |
| Perfil | Permite consultar y actualizar los datos personales. |
| Mis reservas | Muestra el historial y los estados de las reservas propias. |
| Administración | Permite al rol `ADMIN` gestionar usuarios, catálogo, reservas y alquileres. |

En el catálogo, el botón **Alquilar** abre el formulario `ModalReserva`. Si debes iniciar sesión, el catálogo recupera el modelo y los filtros al volver.

## Pruebas y compilación

```bash
npm test -- --watch=false
npm run build
```

La compilación se guarda en `dist/`.
