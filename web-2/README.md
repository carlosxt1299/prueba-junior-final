# Coope Financiera API

API RESTful con Express, TypeORM y PostgreSQL. Incluye autenticación JWT, entidades `socios` y `transacciones` y reglas para evitar saldo negativo.

Pasos rápidos:

1. Copia `.env.example` a `.env` y ajusta las variables (DB y JWT).
2. Instala dependencias:

```bash
npm install
```

3. Para desarrollo:

```bash
npm run dev
```

4. Endpoints principales:

- POST /auth/register { username, password }
- POST /auth/login { username, password } -> { token }
- GET /socios (Bearer token)
- POST /socios (Bearer token) { identificacion, nombre_completo }
- POST /transacciones (Bearer token) { socio_id, tipo_transaccion: 'DEPOSITO'|'RETIRO', monto }

Notas:
- `saldo_cuenta` se almacena en tipo numeric y tiene CHECK >= 0.
- Transacciones usan una transacción DB para evitar condiciones de carrera y mantener consistencia.
