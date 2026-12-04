# Álbum de fotos: cómo probarlo

Estructura: `backend/` (API NestJS + PostgreSQL) y `frontend/` (Angular).

## 1. Base de datos

Crea una base llamada `album` en tu PostgreSQL y pon sus datos en `backend/.env`:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=<tu contraseña>
DB_NAME=album
JWT_SECRET=<clave larga>
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:4200
```

## 2. API (backend)

```powershell
cd backend
npm install
npm run seed          # crea 20 fotos y los usuarios de prueba
npm run start:dev     # API en http://localhost:3000/api
```

- Swagger: http://localhost:3000/docs (botón **Authorize** para pegar el token).
- Usuarios de prueba: `admin@album.com` / `Admin12345` y `usuario@album.com` / `Usuario12345`.

Pruebas automáticas (requieren la base con el seed cargado):

```powershell
npm test              # pruebas unitarias
npm run test:e2e      # pruebas e2e de la API de fotos
```

Migraciones (en producción se aplican solas al arrancar con `NODE_ENV=production`):

```powershell
npm run migration:run
```

## 3. Cliente (frontend)

```powershell
cd frontend
npm install
npm start             # http://localhost:4200
```

Prueba estas cosas:
1. Entra con `admin@album.com` y revisa en las DevTools (Red) el encabezado `Authorization`.
2. Busca fotos, cambia la calificación de una tarjeta y navega con Anterior / Siguiente.
3. Crea una foto desde **+ Nueva foto**; si faltan datos, verás los mensajes del backend.
4. Entra con `usuario@album.com`: el botón **Eliminar** responde 403.
5. Sal de la sesión e intenta abrir `/fotos/nueva`: te lleva a `/login`.
6. Crea una cuenta en **Registrarse**.
