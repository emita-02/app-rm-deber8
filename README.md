# Regalos Mágicos

App móvil (Expo / React Native / TypeScript) para desayunos y regalos sorpresa personalizados. Incluye catálogo, favoritos, detalle de producto y chat en tiempo real entre cliente y vendedora.

## Flujos

- **Cliente**: catálogo con búsqueda y categorías, pestaña de favoritos, detalle de regalo y botón «Chatear sobre este regalo». Icono de chat en la esquina superior de la bandeja.
- **Vendedora**: bandeja de conversaciones estilo WhatsApp con el producto consultado y chat en tiempo real.

## Arquitectura

```
src/
  domain/        entidades, contratos de repositorio y casos de uso (sin backend)
  data/          datasources (Supabase, demo local, stub Appwrite), mappers y repositorios
  presentation/  componentes, hooks, pantallas, tema y utilidades
  di/container.ts  único punto de inyección de dependencias
app/             rutas de Expo Router (solo delgadas capas de navegación)
```

La migración de Realtime de Supabase a Appwrite no requiere tocar casos de uso ni UI: se implementa `ChatDatasource` y se selecciona en `src/di/container.ts`. Ya existe un stub (`AppwriteChatRealtimeDatasource`) que documenta el contrato.

## Ejecutar

El proyecto usa `package-lock.json`, por lo que los comandos usan `npx` (no `bunx`).

```bash
npm install
cp .env.example .env
npx expo start
```

Verificación antes de entregar:

```bash
npx tsc --noEmit
npm run lint
npx expo-doctor
```

## Configuración

Copia `.env.example` a `.env` y completa:

| Variable | Descripción |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase. |
| `EXPO_PUBLIC_SUPABASE_KEY` | Publishable/anon key. También se aceptan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`. |
| `EXPO_PUBLIC_BACKEND_MODE` | `demo`, `supabase` o `appwrite`. Si no se define, se usa `supabase` cuando hay URL y clave. |
| `EXPO_PUBLIC_CUSTOMER_ID` | Id del cliente de la sesión de ejemplo (por defecto `cliente-demo`). |
| `EXPO_PUBLIC_VENDOR_ID` | Id de la vendedora de la sesión de ejemplo (por defecto `vendedor-demo`). |

### Modo demostración

El selector «Usar datos de ejemplo» de la pantalla de roles activa `demo`: catálogo, favoritos, conversaciones y mensajes en memoria con notificaciones instantáneas. Es útil cuando Supabase responde `401 {"code":"42501", ... "permission denied for table products"}` porque el rol `anon` no tiene permisos.

### Tablas esperadas en Supabase

El mapper tolera varios nombres de columnas, pero el esquema recomendado es:

- `products`: `id`, `name`, `description`, `price`, `image_url`, `category`, `vendor_id`, `is_active`, `created_at`
- `favorites`: `id`, `user_id` (o `customer_id`), `product_id`, `created_at`
- `chat_conversations`: `id`, `customer_id`, `vendor_id`, `product_id`, `last_message`, `last_message_at`, `created_at`, `updated_at`
- `chat_messages`: `id`, `conversation_id`, `sender_id`, `sender_role`, `content`, `read`, `created_at`

Para desarrollo con el rol `anon` (sin Supabase Auth) puedes habilitar el acceso así:

```sql
-- Permisos base
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, DELETE ON public.favorites TO anon;
GRANT SELECT, INSERT, UPDATE ON public.chat_conversations TO anon;
GRANT SELECT, INSERT, UPDATE ON public.chat_messages TO anon;

-- RLS equivalente (solo para desarrollo / demo)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products public read" ON public.products
  FOR SELECT TO anon USING (is_active = true);
CREATE POLICY "favorites anon read" ON public.favorites
  FOR SELECT TO anon USING (true);
CREATE POLICY "favorites anon insert" ON public.favorites
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "favorites anon delete" ON public.favorites
  FOR DELETE TO anon USING (true);
CREATE POLICY "conversations anon read" ON public.chat_conversations
  FOR SELECT TO anon USING (true);
CREATE POLICY "conversations anon insert" ON public.chat_conversations
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "conversations anon update" ON public.chat_conversations
  FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "messages anon read" ON public.chat_messages
  FOR SELECT TO anon USING (true);
CREATE POLICY "messages anon insert" ON public.chat_messages
  FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "messages anon update" ON public.chat_messages
  FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.favorites;
ALTER TABLE public.chat_conversations REPLICA IDENTITY FULL;
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;
```

> Estas políticas son abiertas y sirven para desarrollo. En producción usa Supabase Auth y restringe cada política por `auth.uid()` o por el id de cliente/vendedora.

## Builds y actualizaciones

No hay carpetas `ios/` ni `android/` (Continuous Native Generation). Configura native en `app.json` y usa EAS:

```bash
npx eas-cli@latest build --profile development
npx eas-cli@latest build
npx eas-cli@latest update
```

Las fuentes (Playfair Display, Pacifico y Nunito) se cargan con `useFonts` en `app/_layout.tsx` y los iconos son Lucide personalizables desde `AppIcon`, sin emojis.
