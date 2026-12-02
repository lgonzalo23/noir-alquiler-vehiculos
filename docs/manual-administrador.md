# Manual de administrador de Noir

Este manual describe el uso de **Panel administrador** para gestionar el catálogo, los usuarios, las reservas y los alquileres.

## Iniciar sesión y abrir el panel

1. En la barra superior de Noir, selecciona **Iniciar sesión**.
2. Ingresa el **Correo electrónico** y la **Contraseña** de una cuenta activa con rol `ADMIN`. Pulsa **Iniciar sesión**.
3. La aplicación abre el panel automáticamente. También puedes entrar desde **Panel administrador** en el menú **Hola, [tu nombre]**.
4. Selecciona la sección **Usuarios**, **Categorías**, **Modelos**, **Unidades**, **Reservas** o **Alquileres**.

## Gestionar usuarios

1. En **Usuarios**, usa **Buscar usuario por correo** o **Todos los roles** para encontrar una cuenta.
2. Pulsa **Nuevo usuario**, completa **Nombres**, **Apellidos**, **DNI (8 dígitos)**, **Teléfono (9 dígitos)**, **Correo** y **Contraseña**. Selecciona **Rol** y **Estado**. Pulsa **Guardar**.
3. Para actualizar una cuenta, pulsa **Editar** en su fila, modifica los datos y pulsa **Guardar**. Deja **Contraseña** vacía si deseas conservarla. Si editas tu propia cuenta, tendrás que iniciar sesión de nuevo.
4. Para eliminar una cuenta, usa **Eliminar** y confirma la acción. Si solo necesitas impedir el acceso, elige **Inactivo** en **Estado** al editarla.

## Gestionar categorías, modelos y unidades

Crea las categorías antes de los modelos y los modelos antes de registrar las unidades.

| Sección | Cómo registrar un elemento |
| --- | --- |
| **Categorías** | Pulsa **Nueva categoría**, escribe el **Nombre** y agrega una **Descripción** si corresponde. Pulsa **Guardar**. |
| **Modelos** | Pulsa **Nuevo modelo**. Completa **Marca**, **Modelo**, **Año**, **Capacidad**, **Transmisión** y **Precio por día (S/)**. Selecciona una **Categoría** y, si dispones de ella, indica la **URL de imagen**. Pulsa **Guardar**. |
| **Unidades** | Pulsa **Nueva unidad**, escribe la **Placa**, selecciona el **Modelo** y pulsa **Guardar**. |

Para actualizar un registro, usa **Editar** en la fila correspondiente y luego **Guardar**. Para borrarlo, usa **Eliminar** y confirma la acción. Los datos asociados pueden impedir la eliminación.

Cada unidad tiene una placa única. El **Estado físico** es de consulta y pasa de **Disponible** a **Alquilado** al registrar una entrega. La devolución la libera. Una unidad con reservas asociadas debe conservar su modelo.

## Consultar, confirmar y cancelar reservas

1. Abre **Reservas**. Usa **Buscar por cliente, modelo o placa** y **Todos los estados** para localizar el registro. Revisa la unidad, el período, el costo estimado y el estado.
2. Para aceptar una reserva **PENDIENTE**, pulsa **Confirmar**. Si la operación es válida, la fila pasa a **CONFIRMADA**.
3. Para cancelar una reserva **PENDIENTE** o **CONFIRMADA** sin alquiler asociado, pulsa **Cancelar** y acepta la confirmación. Comprueba que el estado cambie a **CANCELADA**.

El sistema rechaza períodos superpuestos de reservas vigentes para una misma unidad y comprueba su disponibilidad física al asignarla. Una reserva pendiente cuyo día de inicio ya pasó en Lima pasa a **VENCIDA**.

## Registrar la entrega

1. En **Reservas**, localiza la reserva **CONFIRMADA** y pulsa **Registrar entrega**.
2. Revisa la fecha de Lima que aparece en la confirmación y pulsa **Confirmar entrega**. El servidor toma la fecha actual de Lima al registrar la operación.
3. Comprueba en **Alquileres** que el alquiler figura como **Activo**. La unidad pasa a **Alquilado**.

La entrega requiere una unidad físicamente disponible y una reserva sin alquiler asociado. Se admite a partir del día de inicio, inclusive, y antes del día de fin. La fecha automática es de solo lectura.

## Registrar la devolución

1. En **Alquileres**, localiza el alquiler **Activo** o **Atrasado** y pulsa **Registrar devolución**.
2. Revisa la fecha actual de Lima y pulsa **Confirmar devolución**. El servidor asigna esa fecha al registrar la operación.
3. Comprueba que el alquiler figure como **Finalizado** y que la unidad vuelva a **Disponible** en **Unidades**.

El sistema admite una sola entrega por reserva y una sola devolución por alquiler. **Cancelar** en el modal cierra la confirmación sin registrar el movimiento.

## Consultar los estados y el historial de alquileres

1. Abre **Alquileres** y utiliza **Buscar por cliente, modelo o placa** o **Todos los estados**.
2. Usa el filtro **ACTIVO** para consultar entregas pendientes de devolución. La etiqueta **Atrasado** indica un alquiler activo cuya fecha prevista de devolución ya pasó en Lima.
3. Usa **FINALIZADO** para consultar los alquileres devueltos. La tabla conserva las fechas efectivas de **Entrega** y **Devolución**.

## Cerrar sesión

Abre el menú **Hola, [tu nombre]** en la barra superior y selecciona **Cerrar sesión**.
