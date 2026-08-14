# PokéCollection - Prueba Técnica Fullstack

Aplicación web fullstack para gestionar una colección personal de Pokémon, con integración de PokéAPI y funcionalidades bonus de Inteligencia Artificial.

## Stack Tecnológico

| Capa | Tecnologías |
|------|-------------|
| **Frontend** | Next.js 14, React 18, TypeScript, Tailwind CSS |
| **Backend** | Express.js, TypeScript, Mongoose |
| **Base de datos** | MongoDB |
| **API externa** | [PokéAPI](https://pokeapi.co/) |
| **IA (bonus)** | Google Gemini, Anthropic Claude u OpenAI (configurable) |

## Funcionalidades

### Requerimientos básicos
- **Autenticación**: Registro e inicio de sesión con JWT
- **Pokédex**: Exploración y búsqueda de Pokémon via PokéAPI
- **Colección personal**: Agregar, ver y eliminar Pokémon de tu colección
- **Dashboard**: Estadísticas de la colección (tipos, recientes)
- **UI responsive**: Diseño adaptable a móvil, tablet y desktop

### Funcionalidades bonus (IA)
- **Análisis de colección**: Insights y recomendaciones personalizadas con LLM
- **Comparación inteligente**: Análisis comparativo entre dos Pokémon
- **Identificación por imagen (LMM)**: Subir imagen → IA identifica el Pokémon automáticamente

> Las funcionalidades de IA requieren configurar un proveedor (recomendado: **Gemini**, tier gratuito). La app funciona completamente sin IA.

## Configuración de IA (alternativas del enunciado)

La prueba sugiere: **Claude**, **GPT-4 Vision**, **Gemini Vision** y **LLaVA**.

Este proyecto soporta los tres primeros de forma nativa:

| Proveedor | Variable | Tier gratuito | Ideal para |
|-----------|----------|---------------|------------|
| **Google Gemini** (recomendado) | `GEMINI_API_KEY` | Sí, generoso | Identificación de imágenes sin costo |
| **Anthropic Claude** | `ANTHROPIC_API_KEY` | Créditos limitados | Análisis de texto e imágenes |
| **OpenAI GPT-4** | `OPENAI_API_KEY` | No (de pago) | Si ya tienes créditos |

```bash
# backend/.env — ejemplo con Gemini (recomendado)
AI_PROVIDER=gemini
GEMINI_API_KEY=tu-api-key   # https://aistudio.google.com/apikey
GEMINI_MODEL=gemini-flash-latest
```

Para usar Claude u OpenAI, cambia `AI_PROVIDER` a `anthropic` u `openai` y configura la API key correspondiente.

## Requisitos previos

- Node.js >= 18
- MongoDB (local o [MongoDB Atlas](https://www.mongodb.com/atlas) gratuito)
- npm

## Instalación

```bash
# 1. Clonar e instalar dependencias
git clone <repo-url>
cd febara-technical-test
npm install

# 2. Configurar variables de entorno del backend
cp backend/.env.example backend/.env
# Editar backend/.env con tu MONGODB_URI y JWT_SECRET

# 3. Configurar variables de entorno del frontend
cp frontend/.env.local.example frontend/.env.local

# 4. (Opcional) Configurar IA con Gemini (gratis)
# AI_PROVIDER=gemini
# GEMINI_API_KEY=tu-api-key
```

## Ejecución

```bash
# Iniciar backend y frontend simultáneamente
npm run dev

# O por separado:
npm run dev:backend   # http://localhost:4000
npm run dev:frontend  # http://localhost:3000
```

## Despliegue en producción

Arquitectura recomendada: **Vercel** (frontend) + **Render** (backend) + **MongoDB Atlas** (base de datos).

### 1. Backend en Render

1. Sube el repo a GitHub.
2. En [render.com](https://render.com) → **New → Blueprint**.
3. Conecta el repo; Render detectará `render.yaml` en la raíz.
4. Configura las variables marcadas como secretas en el dashboard:

| Variable | Valor |
|----------|-------|
| `MONGODB_URI` | URI de MongoDB Atlas |
| `CORS_ORIGIN` | `*.vercel.app,http://localhost:3000` o tu URL exacta de Vercel |
| `GEMINI_API_KEY` | Tu API key de Gemini |

5. Tras el deploy, copia la URL del servicio (ej. `https://poke-collection-api.onrender.com`).

> **Nota:** El plan free de Render hiberna tras inactividad; la primera petición puede tardar ~30s.

### 2. Frontend en Vercel

1. En [vercel.com](https://vercel.com) → **Add New Project** → importa el repo.
2. Configura el proyecto:

| Campo | Valor |
|-------|-------|
| Root Directory | `frontend` |
| Framework | Next.js |

3. Variable de entorno:

```
NEXT_PUBLIC_API_URL=https://poke-collection-api.onrender.com/api
```

4. Deploy. Copia la URL (ej. `https://poke-collection.vercel.app`).

### 3. Conectar frontend ↔ backend

Vuelve a Render y actualiza `CORS_ORIGIN` con la URL de Vercel:

```
CORS_ORIGIN=*.vercel.app,http://localhost:3000
```

O con URL exacta:

```
CORS_ORIGIN=https://tu-app.vercel.app
```

Para incluir previews de Vercel con URL exacta:

```
CORS_ORIGIN=https://poke-collection.vercel.app,https://poke-collection-git-main-tu-usuario.vercel.app
```

### Archivos de configuración incluidos

| Archivo | Plataforma | Propósito |
|---------|-----------|-----------|
| `render.yaml` | Render | Blueprint del backend Express |
| `frontend/vercel.json` | Vercel | Build del monorepo npm workspaces |

## Estructura del proyecto

```
febara-technical-test/
├── backend/
│   └── src/
│       ├── config/        # DB y variables de entorno
│       ├── controllers/   # Lógica de endpoints
│       ├── middleware/     # Auth JWT, error handler
│       ├── models/        # Schemas Mongoose (User, CollectionItem)
│       ├── routes/        # Rutas Express
│       ├── services/      # PokéAPI y OpenAI
│       └── types/         # Tipos TypeScript
├── frontend/
│   └── src/
│       ├── app/           # Pages (App Router)
│       ├── components/    # UI reutilizable
│       ├── context/       # AuthContext
│       ├── lib/           # API client, utils
│       └── types/         # Tipos compartidos
└── package.json           # Monorepo workspaces
```

## API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registro de usuario |
| POST | `/api/auth/login` | Inicio de sesión |
| GET | `/api/auth/profile` | Perfil (requiere JWT) |

### Pokémon (PokéAPI proxy)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/pokemon?offset=0&limit=20` | Listar Pokémon |
| GET | `/api/pokemon/search?q=pika` | Buscar por nombre |
| GET | `/api/pokemon/:idOrName` | Detalle de Pokémon |

### Colección (requiere JWT)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/collection` | Obtener colección |
| GET | `/api/collection/stats` | Estadísticas |
| POST | `/api/collection` | Agregar Pokémon |
| DELETE | `/api/collection/:pokemonId` | Eliminar Pokémon |

### IA (requiere JWT + API key del proveedor configurado)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/ai/status` | Estado de IA |
| GET | `/api/ai/insights` | Análisis de colección |
| POST | `/api/ai/compare` | Comparar dos Pokémon |
| POST | `/api/ai/identify` | Identificar por imagen |
| POST | `/api/ai/identify-and-add` | Identificar y agregar |

## Decisiones técnicas

1. **Monorepo con npm workspaces**: Facilita el desarrollo local y mantiene frontend/backend sincronizados.
2. **JWT para autenticación**: Stateless, simple y adecuado para una SPA/SSR con Next.js.
3. **Validación con Zod**: Tanto en backend (requests) como en configuración de entorno.
4. **Proxy de PokéAPI en backend**: Evita CORS, permite cache futuro y centraliza la lógica de mapeo.
5. **Proveedor de IA configurable**: Gemini por defecto (gratis), con soporte para Claude y OpenAI según el enunciado de la prueba.
6. **App Router de Next.js**: Server/client components donde corresponde, con AuthContext para estado global.

## Autor

Desarrollado como prueba técnica fullstack.
