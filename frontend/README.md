# Noir · Frontend

Aplicación web de Noir para explorar el catálogo, reservar vehículos y gestionar alquileres. Usa Angular 22 y Bootstrap.

## Despliegue

- La aplicación está publicada en [Cloudflare Pages](https://noir-alquiler-vehiculos.pages.dev).
- La API se ejecuta en [Render](https://noir-backend-h8zo.onrender.com) y usa como URL base `https://noir-backend-h8zo.onrender.com/api`. El backend publicado usa MySQL en FreeDB.
- El código está en [lgonzalo23/noir-alquiler-vehiculos](https://github.com/lgonzalo23/noir-alquiler-vehiculos).

## Ejecución local

Se requiere Node.js 24.15.0 y npm. Angular usa la API de Render según `src/app/api-url.ts`. Si quieres usar el [backend local](../backend/README.md), inícialo y apunta `API_URL` a `http://localhost:8080/api` en tu copia local. Las pruebas HTTP simuladas esperan la URL de Render configurada en el repositorio.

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

En Administración, **Registrar devolución** abre una confirmación. El backend guarda la fecha actual de Lima.

En el catálogo, el botón **Alquilar** abre el formulario `ModalReserva`. Si debes iniciar sesión, el catálogo recupera el modelo y los filtros al volver.

## Pruebas y compilación

```bash
npm test -- --watch=false
npm run build
```

La compilación se guarda en `dist/`.
