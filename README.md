# InfraMonitor Colombia

Plataforma web funcional para registrar, consultar y priorizar reportes de infraestructura pública y comunitaria en Colombia.

## Documentación del proyecto

- [Actividad 2 - Formulación del proyecto](docs/actividad-2.pdf)
- [Actividad 4 - Diseño del prototipo](docs/actividad-4.pdf)
- [Actividad 6 - Entrega final del proyecto](docs/actividad-6.pdf)
- [Aplicación en Vercel](https://infra-monitor-colombia.vercel.app)

## Tecnologías

- Next.js
- ReactJS
- TypeScript
- MongoDB Atlas
- Mongoose
- Axios
- Context API
- Hooks: useState, useEffect, useContext y useReducer
- API REST
- Swagger UI
- Vercel

## Instalación local

```bash
npm ci
```

Crear un archivo `.env.local` en la raíz del proyecto y configurar las variables de entorno indicadas abajo. Luego iniciar la aplicación.

```bash
npm run dev
```

La aplicación queda disponible en la dirección local.

```txt
http://localhost:3000
```

## Variables de entorno

```env
MONGODB_URI=
JWT_SECRET=
NEXT_PUBLIC_APP_NAME=
```

## Rutas principales

- `/` landing page
- `/register` registro
- `/login` inicio de sesión
- `/dashboard` panel de indicadores
- `/reports` listado de reportes
- `/reports/new` crear reporte
- `/reports/[id]` detalle de reporte
- `/api-docs` documentación Swagger

## API REST

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/reports`
- `POST /api/reports`
- `GET /api/reports/[id]`
- `PATCH /api/reports/[id]`
- `DELETE /api/reports/[id]`
- `GET /api/dashboard`
- `GET /api/swagger`

## Despliegue en Vercel

1. Subir el proyecto a GitHub.
2. Importar el repositorio desde Vercel.
3. Configurar variables de entorno.
4. Deploy.
