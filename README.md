# Regalos Mágicos

App móvil (Expo / React Native / TypeScript) para desayunos y regalos sorpresa personalizados. Incluye autenticación Supabase, catálogo, favoritos, detalle de producto, perfiles y chat en tiempo real entre clientes y vendedores.

## Flujos

- **Cliente**: registro e inicio de sesión, catálogo con búsqueda y categorías, favoritos, perfil editable y recuperación de contraseña. El icono de chat del catálogo abre las conversaciones; el detalle conserva el botón «Chatear sobre este regalo».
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

La autenticación y los casos de uso se componen en `src/di/container.ts`. La migración de Realtime de Supabase a Appwrite no requiere tocar casos de uso ni UI: se implementa `ChatDatasource` y se selecciona en ese contenedor. Ya existe un stub (`AppwriteChatRealtimeDatasource`) que documenta el contrato.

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
| `EXPO_PUBLIC_BACKEND_MODE` | `demo`, `supabase` o `appwrite` para catálogo/chat. Por defecto `supabase`; Auth siempre usa Supabase. |

### Configuración de Supabase Auth y perfiles

En Supabase, habilita Email/Password en **Authentication → Providers** y ejecuta el siguiente SQL. El trigger crea `profiles` para registros con o sin confirmación por correo. Las altas desde la app siempre reciben rol `customer`; para una cuenta vendedora, crea el usuario en Supabase y asigna `vendor` a su fila en `profiles` desde un entorno administrativo.

```sql
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'customer'
    check (role in ('customer', 'vendor'))
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

create policy "profiles readable by account and chat participants"
  on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1 from public.chat_conversations c
      where (c.customer_id = profiles.id and c.vendor_id = auth.uid())
         or (c.vendor_id = profiles.id and c.customer_id = auth.uid())
    )
  );
create policy "customers create own profile"
  on public.profiles for insert to authenticated
  with check (id = auth.uid() and role = 'customer');
create policy "accounts update own name"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Una cuenta vendedor se crea en Supabase Auth y su rol se cambia aquí
-- desde el SQL Editor (sustituye el UUID por el id creado en Auth):
-- update public.profiles set role = 'vendor' where id = 'UUID_DEL_VENDEDOR';
```

Configura `regalosmagicos://reset-password` en **Authentication → URL Configuration → Redirect URLs**. Para probar enlaces de correo en móvil, utiliza una development build o build instalada que registre el scheme de `app.json`.

### Tablas esperadas en Supabase

El mapper tolera varios nombres de columnas, pero el esquema recomendado es:

- `profiles`: `id` (mismo UUID que `auth.users.id`), `email`, `full_name`, `role` (`customer` o `vendor`)
- `products`: `id`, `name`, `description`, `price`, `image_url`, `category`, `vendor_id`, `is_active`, `created_at`
- `favorites`: `id`, `user_id`, `product_id`, `created_at` (el adaptador también admite `customer_id`)
- `chat_conversations`: `id`, `customer_id`, `vendor_id`, `product_id`, `last_message`, `last_message_at`, `created_at`, `updated_at`
- `chat_messages`: `id`, `conversation_id`, `sender_id`, `sender_role`, `content`, `read`, `created_at`

Usa `uuid` para ids de usuario y `chat_conversations.customer_id/vendor_id` para ids de `profiles`. Habilita RLS y concede a `authenticated` acceso solo a sus propias filas. Ejemplo de políticas para las tablas de la app (el catálogo puede ser público; no habilites acceso `anon` a perfiles, favoritos ni conversaciones):

```sql
alter table public.products enable row level security;
alter table public.favorites enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

grant select on public.products to anon, authenticated;
create policy "active products are visible"
  on public.products for select to anon, authenticated
  using (is_active = true);

grant select, insert, delete on public.favorites to authenticated;
create policy "customers manage their favorites"
  on public.favorites for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, insert on public.chat_conversations to authenticated;
create policy "participants read conversations"
  on public.chat_conversations for select to authenticated
  using (customer_id = auth.uid() or vendor_id = auth.uid());
create policy "customers start conversations about vendor products"
  on public.chat_conversations for insert to authenticated
  with check (
    customer_id = auth.uid()
    and exists (
      select 1 from public.products p
      where p.id = product_id and p.vendor_id = vendor_id
    )
  );

grant select, insert on public.chat_messages to authenticated;
create policy "participants read messages"
  on public.chat_messages for select to authenticated
  using (
    exists (
      select 1 from public.chat_conversations c
      where c.id = conversation_id
        and (c.customer_id = auth.uid() or c.vendor_id = auth.uid())
    )
  );
create policy "participants send messages as themselves"
  on public.chat_messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1
      from public.chat_conversations c
      join public.profiles p on p.id = auth.uid()
      where c.id = conversation_id
        and (c.customer_id = auth.uid() or c.vendor_id = auth.uid())
        and p.role = sender_role
    )
  );

-- Mantiene el extracto de la bandeja sincronizado con cada mensaje nuevo.
create or replace function public.update_conversation_last_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.chat_conversations
  set last_message = new.content,
      last_message_at = new.created_at,
      updated_at = new.created_at
  where id = new.conversation_id;
  return new;
end;
$$;
drop trigger if exists on_chat_message_created on public.chat_messages;
create trigger on_chat_message_created
  after insert on public.chat_messages
  for each row execute procedure public.update_conversation_last_message();
```

Añade `chat_conversations` y `chat_messages` a la publicación `supabase_realtime` desde Database → Publications. El trigger actualiza el extracto de conversación para que la bandeja del vendedor muestre el mensaje más reciente.

### Modo demostración

`EXPO_PUBLIC_BACKEND_MODE=demo` usa catálogo, favoritos, conversaciones y mensajes en memoria, pero el inicio de sesión continúa usando Supabase Auth. Para usar Auth, necesitas las variables Supabase incluso al probar los datos demo.

## Builds y actualizaciones

No hay carpetas `ios/` ni `android/` (Continuous Native Generation). Configura native en `app.json` y usa EAS:

```bash
npx eas-cli@latest build --profile development
npx eas-cli@latest build
npx eas-cli@latest update
```

Las fuentes (Playfair Display, Pacifico y Nunito) se cargan con `useFonts` en `app/_layout.tsx` y los iconos son Lucide personalizables desde `AppIcon`, sin emojis.
