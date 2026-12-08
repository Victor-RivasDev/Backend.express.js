# API de Reservas de Citas

API REST construida con **Node.js**, **Express 5**, **Prisma 7** y **PostgreSQL** para gestionar reservas de citas (`Appointment`) y bloques horarios (`Timeblock`) con control de acceso basado en roles (`USER` y `ADMIN`).

## Stack tecnológico

- **Runtime:** Node.js (CommonJS)
- **Framework:** Express 5
- **ORM y Base de Datos:** Prisma 7 + PostgreSQL
- **Autenticación y Autorización:** JWT + control de roles (`USER`, `ADMIN`)

## Reglas de negocio y roles

- **Usuario (`USER`):**
  - Puede consultar sus propias reservas mediante `GET /api/reservations` (con soporte de paginación y filtros) y `GET /api/reservations/:id`.
  - No puede crear, actualizar ni eliminar reservas (`403 Access denied`).
- **Administrador (`ADMIN`):**
  - Puede crear, actualizar y eliminar reservas para cualquier usuario.
  - Valida colisiones de horarios (`409` cuando el bloque horario ya está ocupado en la fecha indicada).
  - Gestiona bloques horarios y listados generales.

## Endpoints principales de reservas

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reservations` | `USER` / `ADMIN` | Lista reservas paginadas (`data` y `meta`). Un `USER` ve solo las suyas; un `ADMIN` puede filtrar. |
| `GET` | `/api/reservations/:id` | `USER` / `ADMIN` | Obtiene el detalle de una reserva con información de `user` y `timeblock`. |
| `POST` | `/api/reservations` | `ADMIN` | Crea una cita asignando `userId`, `date` y `timeblockId`. |
| `PUT` / `PATCH` | `/api/reservations/:id` | `ADMIN` | Actualiza fecha, bloque horario o usuario de una cita existente (valida conflictos). |
| `DELETE` | `/api/reservations/:id` | `ADMIN` | Elimina una reserva existente (`404` si no existe). |

## Ejemplos de payloads (JSON)

### Crear reserva (`POST /api/reservations` — `ADMIN`)

```json
{
  "userId": 16,
  "date": "2026-12-12T09:00:00.000Z",
  "timeblockId": 6
}
