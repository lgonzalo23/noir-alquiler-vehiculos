# Noir · Backend

API REST del Sistema Web de Gestión de Reservas y Alquiler de Vehículos para Noir. Usa Java 21, Spring Boot, Spring Security, JWT, JPA/Hibernate y MySQL.

## Despliegue

- El [frontend](https://noir-alquiler-vehiculos.pages.dev) se publica en Cloudflare Pages.
- El [backend](https://noir-backend-h8zo.onrender.com) se ejecuta en Render. La API usa la ruta `/api`.
- La base de datos publicada usa MySQL en FreeDB.
- El código está en [lgonzalo23/noir-alquiler-vehiculos](https://github.com/lgonzalo23/noir-alquiler-vehiculos).

## Ejecución local

Se requiere JDK 21 en `JAVA_HOME` o en `PATH`, MySQL en ejecución y conexión a Internet para la primera descarga de dependencias. El proyecto incluye Maven Wrapper.

La configuración está en `src/main/resources/application.properties`. Usa el esquema local `noir_db` y una cuenta MySQL con acceso a él. Si necesitas los datos de la entrega, restaura la exportación SQL de Noir en ese esquema.

Define `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` y `JWT_SECRET` en tu entorno. Para ejecutar con MySQL local, usa `jdbc:mysql://localhost:3306/noir_db` como `DB_URL`. El puerto se puede definir con `PORT` y el valor predeterminado es `8080`.

Ejecuta el comando de PowerShell desde la carpeta `backend`.

```powershell
.\mvnw.cmd spring-boot:run
```

La API queda disponible en `http://localhost:8080/api`. Si necesitas crear las cuentas iniciales de demostración, inicia con el perfil `dev`.

```powershell
.\mvnw.cmd "-Dspring-boot.run.profiles=dev" spring-boot:run
```

El perfil `dev` crea `admin@noir.com` y `user@noir.com` solo cuando faltan.

## Módulos y roles

- **Catálogo.** Consulta las categorías, los modelos y las unidades de la flota.
- **Usuarios y acceso.** Gestiona el registro, el inicio de sesión con JWT y el perfil. El registro público asigna el rol `USER`, que permite reservar y consultar las reservas propias.
- **Reservas y alquileres.** Asigna unidades disponibles y registra el historial. El rol `ADMIN` gestiona usuarios y catálogo, confirma reservas y registra entregas y devoluciones.

Al confirmar una devolución, el backend registra la fecha actual de Lima y actualiza el alquiler y la disponibilidad de la unidad en la misma transacción.

El backend cambia a `VENCIDA` las reservas pendientes con fecha de inicio anterior al día actual, al arrancar y a la medianoche de Lima. Los alquileres atrasados siguen activos hasta que se registra la devolución.

## Pruebas y compilación

Las pruebas de integración usan el perfil `test` y el esquema `noir_flota_verificacion` con la estructura JPA del proyecto.

```powershell
$env:NOIR_TEST_DB_USERNAME = 'root'
$env:NOIR_TEST_DB_PASSWORD = Read-Host 'Contraseña del MySQL de pruebas' -MaskInput
.\mvnw.cmd test
.\mvnw.cmd package
```
