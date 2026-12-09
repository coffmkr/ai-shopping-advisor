## 1. Preparación

- [ ] 1.1 Añadir el ticket T7 al README §6 (trazabilidad, backlog priorizado y detalle con criterios de aceptación tomados de `specs/interfaz/spec.md`)
- [ ] 1.2 Confirmar la línea base: `npm run test` en `frontend/` con los 20 tests en verde

## 2. Sistema de diseño y tema

- [ ] 2.1 Instalar y registrar `shadcn-nuxt`, `@nuxtjs/color-mode` y `@nuxt/fonts` en `nuxt.config.ts` (prefijo vacío, `componentDir`, `classSuffix: ''`, `preference: 'system'`, Fraunces e Inter), manteniendo `routeRules` y el plugin de Tailwind
- [ ] 2.2 Ejecutar `shadcn-vue init`, revisar y ajustar `components.json`, `app/lib/utils.ts` y `main.css`, y añadir `button card badge table input textarea label alert separator`
- [ ] 2.3 Definir el tema en `main.css`: variables oklch de `:root` y `.dark` según la tabla del design, tokens `success`, `@theme inline`, `@custom-variant dark`, fuentes serif/sans y cursor pointer en botones. `app.vue` pasa a usar `bg-background text-foreground`
- [ ] 2.4 Ejecutar los 20 tests existentes tras la configuración: siguen en verde (si el alias `@/lib/utils` falla en Vitest, se corrige en `vitest.config.ts`)

## 3. Control de tema (TDD)

- [ ] 3.1 Tests de `ThemeToggle` (deben fallar): con tema claro muestra "Cambiar a tema oscuro" y al activarlo fija la preferencia en oscuro; con tema oscuro muestra "Cambiar a tema claro" y fija la preferencia en claro; es un `button` operable con teclado
- [ ] 3.2 Implementar `ThemeToggle` (Button ghost con icono, `aria-label`, `ClientOnly` con hueco de fallback); tests en verde
- [ ] 3.3 Añadir `ThemeToggle` a las cabeceras de `layouts/default.vue` y `layouts/admin.vue`, con las cabeceras migradas a tokens

## 4. Tienda

- [ ] 4.1 `PriceTierTag`, `BadgeList` y `ScoreList` con `Badge` y tokens
- [ ] 4.2 `ProductCard` con `Card`, imagen sobre panel blanco, sello de nota y `Button as-child` sobre el `<a>` de compra
- [ ] 4.3 Portada (`pages/index.vue`) con hero editorial y categorías en `Card`. `AffiliateNotice` con tokens
- [ ] 4.4 Página de categoría, `CompareToggle` (casilla nativa con estilo del tema) y `CompareBar`
- [ ] 4.5 `RecommendationSheet` y ficha de producto (`data-testid="buy-button"` conservado en el `<a>`)
- [ ] 4.6 `CompareTable` con componentes `Table*` (se conservan `scope`, `data-*` y la marca "Mejor") y página `comparar` con `Alert` (se conserva `data-testid="compare-empty"`)
- [ ] 4.7 Tests de componentes de la tienda en verde, sin cambios en sus aserciones

## 5. Panel de administración

- [ ] 5.1 Login con `Card`, `Label` e `Input` (se conservan `type="email"`, `type="password"` y `role="alert"`)
- [ ] 5.2 `AgentRunList` con `Badge` por estado (texto conservado) y página de búsquedas
- [ ] 5.3 Lista de revisión y detalle del candidato
- [ ] 5.4 `SheetEditor` con `Label`, `Textarea`, `Input` y `Button` (se conservan `name=`, `data-error-for`, `data-testid="reject"` y las casillas nativas)
- [ ] 5.5 Tests de componentes del panel en verde, sin cambios en sus aserciones

## 6. Verificación

- [ ] 6.1 `grep` sin clases `stone-|emerald-|rose-|amber-|sky-` fuera de `app/components/ui`
- [ ] 6.2 `npm run test`, `npm run typecheck` y `make test` en verde
- [ ] 6.3 Verificación en el navegador, en claro y en oscuro, a 375 px y en escritorio: portada, categoría con selección, comparador, ficha, login, búsquedas, revisión y aprobación. Sin errores de hidratación en la consola
- [ ] 6.4 Requisitos de la spec comprobados en el navegador: tema según el sistema, alternancia y persistencia tras recargar sin parpadeo, fuentes servidas desde el dominio propio (sin peticiones a dominios de fuentes externos), botones de compra como `<a href="/go/…" rel="sponsored nofollow noopener" target="_blank">` y salida a Amazon con el tag
- [ ] 6.5 Contraste medido de los pares de tokens principales en ambos temas (≥ 4,5:1 en texto); se ajustan los tokens que no lleguen

## 7. Documentación

- [ ] 7.1 README §1.3 (dirección visual y modo oscuro) y §2.2–2.3 (shadcn-vue, Reka UI, color-mode, fonts, `app/components/ui`)
- [ ] 7.2 `prompts.md`: entrada del rediseño redactada como la petición real resumida (herramienta y modelo, resultado y ajuste humano: el cambio de camino de delegación directa a OpenSpec)
