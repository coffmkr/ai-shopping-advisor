## Why

Implementa el ticket nuevo **T7 — Diseño de la interfaz y modo oscuro**. Es transversal: afecta a la presentación
de **HU5** (catálogo), **HU3** (comparador), **HU4** (acceso al panel) y **HU2** (revisión), pero no a su
comportamiento. El ticket no estaba en el backlog. Se añade al README §6 como parte de este change, con
estimación de 5 puntos y la entrega final como objetivo.

El frontend funciona, pero usa Tailwind sin capa de diseño. No hay tokens de color, ni tipografía propia, ni
componentes compartidos, y cada componente repite clases sueltas (`stone-*`, `emerald-*`). El resultado es una
tienda correcta pero genérica, que no transmite lo que la diferencia: una guía de compras curada, con el porqué
de cada recomendación. Se hace ahora, antes de las pruebas de punta a punta (T6), para que el E2E recorra la
interfaz definitiva.

## What Changes

- Sistema de diseño compartido con **shadcn-vue** (componentes sobre Reka UI copiados en el repositorio) encima del
  Tailwind v4 actual.
- Tema **cálido editorial** definido con variables CSS: fondo crema, primario terracota, tinta marrón oscura,
  colores semánticos de éxito y peligro, titulares en serif (Fraunces) y texto en Inter. Las fuentes se alojan en
  la propia tienda.
- **Modo oscuro**: sigue la preferencia del sistema por defecto, el visitante y el administrador pueden alternarlo
  y la elección se recuerda entre visitas. La página llega del servidor sin parpadeo de tema.
- Rediseño visual de toda la tienda (portada, categoría, ficha, comparador, barra de comparación, aviso de
  afiliado) y del panel (login, búsquedas, revisión y editor de la ficha) usando los componentes compartidos.
- Sin cambios de comportamiento. Los enlaces de compra, la redirección `/go`, las llamadas a la API, los datos
  que se muestran y los textos y estados que ya verifican los tests siguen igual.

## Capabilities

### New Capabilities

- `interfaz`: requisitos transversales de presentación. Tema claro y oscuro (preferencia del sistema, alternancia
  y persistencia, sin parpadeo), fuentes servidas por la propia tienda, contraste accesible en ambos temas,
  señales que no dependen solo del color y enlaces de compra que siguen siendo enlaces de afiliado hacia `/go`.

### Modified Capabilities

(ninguna: los requisitos de `catalogo`, `acceso-admin` y `curaduria` no cambian; solo cambia su presentación)

## Fuera de alcance

- Cambios en el backend, la API, el modelo de datos o las reglas de dominio.
- Nuevas pantallas o funcionalidades (filtros, búsqueda, cuentas de visitante).
- Logotipo o identidad gráfica: la marca es tipográfica.
- Selector de tema con más de dos opciones visibles (claro/oscuro). La preferencia "sistema" es el valor inicial.
- Pruebas de punta a punta e integración continua (T6).

## Impact

- `frontend/`: nuevas dependencias (`shadcn-nuxt`, `reka-ui` y utilidades de shadcn-vue, `@nuxtjs/color-mode`,
  `@nuxt/fonts`, iconos lucide), `components.json`, `app/components/ui/**` generado, `app/lib/utils.ts`, tema en
  `app/assets/css/main.css`, componente nuevo `ThemeToggle`, y cambios de marcado y clases en `app.vue`, los dos
  layouts, todas las páginas y los 11 componentes existentes.
- Tests: los 20 tests de componentes actuales deben seguir pasando sin cambiar sus aserciones. Se añaden tests
  para el tema.
- Documentación: README (§1.3 diseño, §2.2–2.3 stack y estructura, §6 ticket T7) y `prompts.md`.
- `backend/`: sin cambios.
