# Sistema Web de Gestión de Reservas y Alquiler de Vehículos para Noir

Proyecto universitario del curso Desarrollo Web Integrado. Noir permite consultar un catálogo de vehículos, reservar un modelo por fechas y gestionar la entrega y devolución de la unidad asignada.

## Funcionalidades principales

- Catálogo público con filtros por marca y categoría, características del modelo y tarifa diaria.
- Registro e inicio de sesión, edición del perfil y consulta de reservas propias.
- Creación de reservas con estimación del costo y asignación de una unidad disponible según las fechas.
- Panel administrativo para gestionar usuarios, categorías, modelos y unidades, confirmar o cancelar reservas y consultar el historial de alquileres.
- Registro de entregas y devoluciones con la fecha actual de Lima, actualización del estado del alquiler y control de la disponibilidad física de la unidad.

## Tecnologías

| Área | Tecnologías y versiones |
| --- | --- |
| Frontend | Angular 22.1.5, Angular CLI 22.1.7, TypeScript 6.0.3 y Bootstrap 5.3.8 |
| Backend | Java 21, Spring Boot 4.1.1, Spring Security 7.1.1, Hibernate 7.4.5.Final y JJWT 0.13.0 |
| Base de datos | MySQL con MySQL Connector/J 9.7.0. El repositorio no fija una versión del servidor. |
| Pruebas | Vitest 4.1.11 en el frontend. JUnit y Spring Boot Test en el backend. |

## Arquitectura

Angular consume la API REST de Spring Boot mediante solicitudes HTTP con datos JSON. Los controladores reciben las solicitudes, los servicios validan las reglas de negocio y los repositorios acceden a MySQL mediante JPA/Hibernate. La base de datos almacena usuarios, categorías, modelos, unidades, reservas y alquileres. Un modelo agrupa unidades físicas identificadas por placa y una reserva puede generar un único alquiler.

### Rutas principales de la API

| Operación | Método y ruta | Acceso |
| --- | --- | --- |
| Registro e inicio de sesión | `POST /api/registro` · `POST /api/auth/login` | Público |
| Consultar o actualizar el perfil propio | `GET /api/auth/me` · `PUT /api/auth/me` | Sesión activa |
| Consultar el catálogo | `GET /api/categorias` · `GET /api/modelos` · `GET /api/vehiculos` | Público |
| Registrar o consultar reservas propias | `POST /api/reservas` · `GET /api/reservas/usuario/{usuarioId}` | Sesión activa |
| Cancelar una reserva elegible | `PUT /api/reservas/{id}/cancelar` | Titular o `ADMIN` |
| Consultar todas las reservas o confirmar una | `GET /api/reservas` · `PUT /api/reservas/{id}/confirmar` | `ADMIN` |
| Consultar alquileres y registrar entrega o devolución | `GET /api/alquileres` · `POST /api/alquileres` · `PUT /api/alquileres/{id}/finalizar` | `ADMIN` |

### Autenticación y roles

Al iniciar sesión, la API devuelve un JWT firmado con una vigencia de 60 minutos. Angular conserva la sesión en el navegador y adjunta el token como `Authorization: Bearer <token>` a las solicitudes protegidas. Spring Security comprueba el token y aplica los permisos de la cuenta.

- `USER` es el rol del registro público. Permite reservar, consultar las reservas propias y editar el perfil.
- `ADMIN` puede abrir **Panel administrador** y gestionar el catálogo, los usuarios, las reservas y los alquileres.

## Estructura del repositorio

```text
noir-alquiler-vehiculos/
├── backend/
│   ├── src/main/java/com/noir/backend/  # Controladores, servicios, repositorios y seguridad
│   ├── src/main/resources/             # Configuración de Spring Boot
│   ├── src/test/                       # Pruebas de integración y perfil de pruebas
│   ├── pom.xml                         # Dependencias y compilación de Maven
│   └── Dockerfile                      # Imagen del backend
├── frontend/
│   ├── src/app/                        # Páginas, componentes, rutas y servicios Angular
│   ├── public/                         # Imágenes y recursos estáticos
│   └── package.json                    # Dependencias y comandos de npm
├── docs/                               # Manuales de usuario y administrador
└── README.md
```

## Ejecución local

### Requisitos

- JDK 21 disponible en `JAVA_HOME` o en `PATH`. El backend incluye Maven Wrapper.
- Node.js 24.15.0 y npm para el frontend.
- MySQL local en ejecución y una cuenta con acceso al esquema `noir_db`.
- Acceso a Internet para la primera descarga de dependencias. Los ejemplos para ingresar secretos usan PowerShell 7.2 o posterior.

### Backend

Crea el esquema `noir_db` en MySQL antes de iniciar la API. Hibernate crea o actualiza las tablas al arrancar. Si dispones de la exportación de datos de la entrega, puedes importarla en ese esquema para recuperar la flota de demostración.

| Variable | Uso |
| --- | --- |
| `DB_URL` | URL JDBC. El valor predeterminado es `jdbc:mysql://localhost:3306/noir_db`. |
| `DB_USERNAME` | Cuenta de MySQL con acceso al esquema local. |
| `DB_PASSWORD` | Contraseña de esa cuenta de MySQL. |
| `JWT_SECRET` | Secreto de firma de los tokens. Es obligatorio y debe tener un valor propio. |
| `PORT` | Puerto HTTP de Spring Boot. El valor predeterminado es `8080`. |

Abre una terminal de PowerShell en la raíz del repositorio para iniciar el backend.

```powershell
cd backend
$env:DB_URL = 'jdbc:mysql://localhost:3306/noir_db'
$env:DB_USERNAME = Read-Host 'Usuario de MySQL local'
$env:DB_PASSWORD = Read-Host 'Contraseña de MySQL local' -MaskInput
$env:JWT_SECRET = Read-Host 'Secreto JWT para el entorno local' -MaskInput
.\mvnw.cmd spring-boot:run
```

La URL base local de la API es `http://localhost:8080/api`. Si necesitas las cuentas iniciales de demostración, puedes iniciar con `.\mvnw.cmd "-Dspring-boot.run.profiles=dev" spring-boot:run`. El perfil `dev` crea una cuenta `ADMIN` y una `USER` si faltan.

### Frontend

Abre otra terminal en la raíz del repositorio para instalar las dependencias e iniciar Angular.

```powershell
cd frontend
npm install
npx ng serve
```

Abre `http://localhost:4200`. El archivo `frontend/src/app/api-url.ts` apunta a la API publicada en Render. Para conectar el frontend con el backend local, configura `API_URL` como `http://localhost:8080/api` en tu copia local.

## Pruebas automatizadas

Las pruebas del backend usan el perfil `test`, que apunta al esquema local `noir_flota_verificacion` y valida su estructura. Para inicializar el esquema, crea la base de datos de pruebas, inicia el backend local una vez con `DB_URL` apuntando a `jdbc:mysql://localhost:3306/noir_flota_verificacion` y detén el backend cuando haya creado las tablas. Luego configura la cuenta de MySQL de pruebas y ejecuta Maven desde `backend/`.

```powershell
$env:NOIR_TEST_DB_USERNAME = Read-Host 'Usuario de MySQL de pruebas'
$env:NOIR_TEST_DB_PASSWORD = Read-Host 'Contraseña de MySQL de pruebas' -MaskInput
.\mvnw.cmd test
```

Desde `frontend/`, el primer comando ejecuta las pruebas y el segundo genera la compilación.

```powershell
npm test -- --watch=false
npm run build
```

Las pruebas de Angular simulan las solicitudes HTTP y esperan la URL de Render configurada en el repositorio. Si cambiaste `API_URL` para usar el backend local, restaura ese valor antes de ejecutar las pruebas.

## Despliegue y manuales

- [Aplicación en Cloudflare Pages](https://noir-alquiler-vehiculos.pages.dev)
- [Backend en Render](https://noir-backend-h8zo.onrender.com) (la API usa la ruta base `/api`)
- [Repositorio en GitHub](https://github.com/lgonzalo23/noir-alquiler-vehiculos)

La base de datos publicada utiliza MySQL en FreeDB. El backend está en el plan gratuito de Render, por lo que la primera solicitud tras un período de inactividad puede demorar mientras se reactiva el servicio. [Documentación del plan gratuito de Render](https://render.com/docs/free#spinning-down-on-idle)

- [Manual de usuario](docs/manual-usuario.md)
- [Manual de administrador](docs/manual-administrador.md)
