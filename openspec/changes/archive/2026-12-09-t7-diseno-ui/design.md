## Context

El frontend es Nuxt 4 (`app/` como srcDir) con Tailwind v4 a través de `@tailwindcss/vite`, sin archivo de
configuración. `app/assets/css/main.css` contiene solo `@import 'tailwindcss'`. Hay 11 componentes, 2 layouts y 8
páginas con clases sueltas de la paleta `stone/emerald/rose/amber`. Los 20 tests de Vitest (`@nuxt/test-utils`)
localizan los elementos por atributos estables (`name=`, `data-testid`, `data-error-for`, `data-best`,
`data-criterion`, `data-product`, `role="alert"`, `th[scope]`, `<table>`, `input[type="checkbox"]`) y por el texto
visible. Ninguno depende de clases CSS. La motivación está en proposal.md y los requisitos en
`specs/interfaz/spec.md`.

## Goals / Non-Goals

**Goals:**
- Una sola fuente de verdad visual: tokens en CSS y componentes en `app/components/ui`. Ningún componente de
  dominio usa colores literales de la paleta de Tailwind.
- Cambiar de tema solo intercambia variables CSS: no hay lógica de tema en los componentes.
- Cero cambios en los tests existentes: deben pasar tal cual.

**Non-Goals:**
- Reorganizar páginas o rutas, o cambiar textos (salvo el nombre accesible del control de tema, que es nuevo).
- Animaciones complejas. Solo transiciones cortas de hover y foco.

## Decisions

**1. shadcn-vue en lugar de Nuxt UI o de solo tokens.** shadcn-vue copia el código de cada componente en el
repositorio (`app/components/ui`), así que se puede adaptar al tema y a los atributos que exigen los tests sin
pelear con una API cerrada. Está construido sobre Reka UI (accesibilidad de teclado y ARIA) y usa la misma
convención de variables CSS que se necesita para el modo oscuro. Alternativas descartadas: **Nuxt UI**, porque
impone su sistema de temas y sus componentes renderizan un marcado propio, lo que obligaría a reescribir tests; y
**solo tokens**, porque deja sin resolver la consistencia de botones, campos y tablas.

**2. Configuración.** Se usa el módulo `shadcn-nuxt` con `prefix: ''` y `componentDir: '@/components/ui'`, de modo
que los componentes se auto-importan como `<Button>`, `<Card>`… La utilidad `cn` va en `app/lib/utils.ts` y los
alias en `components.json` apuntan a `@/` (que en Nuxt 4 resuelve a `app/`). Se añaden solo los componentes que se
usan: `button`, `card`, `badge`, `table`, `input`, `textarea`, `label`, `alert`, `separator`. Ningún componente de
`ui/` choca de nombre con los de dominio (`ProductCard`, `CompareTable`…).

**3. Tema como variables oklch.** Siguiendo la convención de shadcn, se definen `:root` y `.dark` con
`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`,
`--destructive`, `--border`, `--input`, `--ring` y `--radius`, más dos tokens propios, `--success` y
`--success-foreground`, que se exponen en `@theme inline`. La paleta de partida, que se ajusta midiendo el
contraste en la tarea de verificación:

| Token | Claro | Oscuro |
|---|---|---|
| background | crema `#FAF7F2` | marrón casi negro `#1C1917` |
| foreground | tinta `#292524` | crema `#F5F0E8` |
| card | blanco cálido `#FFFDF9` | `#262220` |
| primary | terracota `#C2410C` | terracota claro `#EA7A45` |
| accent | ámbar suave `#FDF0DC` | `#3A2F25` |
| success | verde salvia oscuro `#3F6B4E` | `#86B596` |
| destructive | `#B42318` | `#F07467` |
| border | arena `#E7DFD3` | `#3A3430` |

Las imágenes de producto se muestran siempre sobre un panel blanco, también en oscuro, porque las fotos de Amazon
tienen el fondo blanco incrustado.

**4. Tipografía con `@nuxt/fonts`.** Se usa Fraunces (500–700) para `h1`/`h2` y la marca, e Inter (400–700) para
el resto, declaradas como `--font-serif` y `--font-sans` en `@theme`. `@nuxt/fonts` descarga las fuentes en el
build y las sirve desde `/_fonts/`, así que el navegador no llama a Google (requisito "Fuentes servidas por la
tienda" y regla 8 del proyecto). Alternativa descartada: el `<link>` de Google Fonts, que expone la IP del
visitante a un tercero.

**5. Modo oscuro con `@nuxtjs/color-mode`.** Se configura con `classSuffix: ''` (pone la clase `.dark` en
`<html>`), `preference: 'system'` y `fallback: 'light'`. El módulo inyecta un script en línea en el `<head>` que
resuelve el tema antes del primer pintado (sin parpadeo, también con SSR) y persiste la elección en
`localStorage`. En Tailwind, `@custom-variant dark (&:is(.dark *))`. Alternativa descartada: un composable propio,
que habría tenido que reimplementar el script anti-parpadeo.

**6. `ThemeToggle`.** Es un `Button variant="ghost" size="icon"` con icono de sol o luna y un `aria-label` que
nombra la acción ("Cambiar a tema oscuro" / "Cambiar a tema claro"). Al activarse fija
`colorMode.preference` en `'dark'` o `'light'` según el valor resuelto (`colorMode.value`). Se envuelve en
`<ClientOnly>` con un hueco del mismo tamaño como fallback, porque en el servidor no se conoce la preferencia del
sistema: así se evita el desajuste de hidratación. Va en la cabecera de los dos layouts. Se prueba con un test de
componente que simula `useColorMode` (escrito primero, en TDD).

**7. Compatibilidad con los tests.** Estas reglas se cumplen en cada migración:
- Los enlaces de compra usan `<Button as-child><a :href="goUrl" rel="sponsored nofollow noopener"
  target="_blank" …></a></Button>`. El `<a>` conserva `data-testid="buy-button"` donde ya lo tiene.
- `Input` y `Textarea` de shadcn renderizan elementos nativos y pasan los atributos (`name`, `type`, `v-model`).
  Los `<p data-error-for>` y `role="alert"` se mantienen como están. Los errores se pintan con `text-destructive`.
- Las casillas (`CompareToggle` y etiquetas de `SheetEditor`) siguen siendo `<input type="checkbox">` nativos con
  `accent-primary`, tamaño y anillo de foco del tema. El `Checkbox` de Reka renderiza un `<button role="checkbox">`
  y rompería `setValue` en los tests y el envío nativo del formulario.
- `CompareTable` usa los componentes `Table*` de shadcn, que renderizan `<table>/<thead>/<th>/<td>` nativos. Se
  conservan `scope`, `data-*` y la `<caption class="sr-only">`.

**8. Patrón de migración de componentes.** Se sustituye cada color literal por su token: `bg-white` → `bg-card`,
`text-stone-500/600` → `text-muted-foreground`, `border-stone-200` → `border-border`, `bg-stone-900` → `bg-primary`
(CTA) o `bg-foreground` (barras), `emerald` → `success`, `rose` → `destructive`, `amber` → `accent`. Las etiquetas
(`PriceTierTag`, `BadgeList`, estados de `AgentRunList`) pasan a `Badge` con variantes. Los mensajes de error y de
vacío pasan a `Alert`. Una comprobación con `grep` en la verificación garantiza que no quedan clases
`stone-|emerald-|rose-|amber-|sky-` fuera de `app/components/ui`.

## Risks / Trade-offs

- [`npx shadcn-vue init` sobrescribe `main.css` y genera alias que no encajan con Nuxt 4] → se revisa el diff de
  `components.json` y `main.css` justo después del `init` y se ajusta antes de añadir componentes.
- [El entorno `nuxt` de Vitest no carga el módulo color-mode y `useColorMode` no existe en los tests] → el test de
  `ThemeToggle` lo simula con `mockNuxtImport`. Los demás tests no montan los layouts.
- [Los componentes de `ui/` importan `@/lib/utils` y la resolución del alias en Vitest falla] → se verifica en la
  primera ejecución de tests tras el `init`. Si falla, se añade el alias en `vitest.config.ts`.
- [Contraste insuficiente de terracota sobre crema en texto pequeño] → el terracota se usa en botones con texto
  blanco y en titulares grandes. El contraste se mide en la verificación y, si no llega a 4,5:1, se oscurece el
  token.
- [Más dependencias en el frontend] → todas son de desarrollo o ligeras (`reka-ui`, `class-variance-authority`,
  `clsx`, `tailwind-merge`, iconos). Los componentes en sí son código propio y se pueden revisar.

## Migration Plan

No hay migración de datos. El cambio vive en la rama `feature/ui-shadcn-jb` y se integra con un pull request.
Rollback: revertir el merge. El backend y la API no cambian, así que no hay compatibilidad que gestionar.
