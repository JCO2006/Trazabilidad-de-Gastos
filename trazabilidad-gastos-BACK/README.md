# Trazabilidad de gastos — API

API REST en NestJS, TypeORM y PostgreSQL.

## Inicio local

1. Copia `.env.example` como `.env`.
2. Inicia PostgreSQL con `docker compose up -d`.
3. Instala dependencias con `npm install`.
4. Para desarrollo local, deja `TYPEORM_SYNCHRONIZE=true` y ejecuta `npm run start:dev`.

Compose usa la imagen oficial `postgres:17-alpine`, publica el puerto configurado en `DB_PORT` y conserva los datos en el volumen `postgres_data`. Para detener la base sin borrar los datos, ejecuta `docker compose down`. Para reiniciarla, ejecuta de nuevo `docker compose up -d`.

TypeORM crea/actualiza las tablas automáticamente cuando `TYPEORM_SYNCHRONIZE=true`. Esa opción es solo para desarrollo; antes de producción se deben usar migraciones y desactivarla.

Si el backend corre dentro de otro contenedor de Docker, `DB_HOST` debe ser el nombre del servicio PostgreSQL en la red de Docker, no `localhost`.

## Modelo

- **Producto:** nombre, moneda, saldo inicial y tasa de rendimiento.
- **Categoría:** catálogo editable en base de datos. El backend carga categorías activas al iniciar y mantiene una caché en memoria, que actualiza en altas, cambios y bajas.
- **Movimiento:** fecha, monto decimal exacto, tipo, descripción, `productoId` obligatorio y `categoriaId` opcional.
- **Transferencia:** crea dos movimientos ligados a sus respectivos productos en una transacción atómica, con un identificador común. Se requiere que ambos productos tengan la misma moneda.

Los valores `numeric` de PostgreSQL se exponen como cadenas para preservar la precisión. Los listados no cargan relaciones de forma automática y no usan `CROSS JOIN`.

## Endpoints iniciales

- `GET/POST /producto`, `GET/PATCH/DELETE /producto/:id`
- `GET/POST /categoria`, `GET/PATCH/DELETE /categoria/:id`
- `GET/POST /movimiento`, `GET/PATCH/DELETE /movimiento/:id`
- `GET /movimiento?productoId=<uuid>` para filtrar por producto
- `POST /movimiento/transferencias` para registrar una transferencia
- `DELETE /movimiento/transferencias/:id` para eliminar ambos movimientos de una transferencia

Los IDs son UUID. Cada módulo exporta sus elementos mediante su `index.ts`.
