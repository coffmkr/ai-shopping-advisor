> Registro del uso de IA en el proyecto. Los prompts están **resumidos y reescritos** a partir de las conversaciones
> reales con el asistente: conservan la intención, el contexto y las restricciones de cada pedido, sin las
> iteraciones intermedias. Cada prompt indica la herramienta y el modelo usados, el resultado y, cuando
> corresponde, el ajuste humano sobre la salida de la IA.

## Resumen del flujo de trabajo con IA

**Herramientas**


| Herramienta                        | Uso                                                                                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code (app de escritorio)    | Análisis de viabilidad, prototipos desechables, investigación de proveedores y documentación                                                   |
| Navegador integrado de Claude Code | Lectura de documentación oficial (Affiliate.com, Amazon Associates, AliExpress, Canopy) y verificación visual de prototipos y diagramas |
| Servidor MCP de Canopy             | Fuente de datos de productos de amazon.com, consumida con un cliente MCP propio                                                                |
| OpenSpec                           | Spec Driven Development a partir de la implementación                                                                                          |


**Modelos**


| Modelo                             | Uso                                                                         |
| ---------------------------------- | --------------------------------------------------------------------------- |
| Claude Opus 5.5 (Claude Code)      | Razonamiento para viabilidad, arquitectura, modelo de datos y documentación |
| Claude Sonnet 5.5 (en el producto) | Agente buscador: borrador de la ficha de recomendación y notas por criterio |
| Claude Haiku 5.5 (en el producto)  | Asistente conversacional (ampliación): respuesta rápida y de bajo costo     |
| nomic-embed-text vía Ollama (en el producto) | Embeddings de 768 dimensiones para el chat (ampliación)           |


**Contexto avanzado**

- Memoria persistente de Claude Code con la visión del producto y las decisiones sobre proveedores.
- `CLAUDE.md` con las reglas del proyecto (TDD, reglas de dominio no negociables, seguridad).
- OpenSpec con sus comandos para proponer, aplicar y archivar cambios.
- Hook `PreToolUse` de Claude Code que impide al agente leer, editar o subir secretos.

**IA en el ciclo de vida**


| Fase           | Uso de IA                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| Análisis       | Pruebas de viabilidad con APIs reales, investigación de proveedores de afiliación, modelo de negocio |
| Diseño         | Arquitectura, modelo de datos, especificación de la API, historias de usuario y tickets              |
| Implementación | Prototipos de viabilidad; desarrollo con OpenSpec + TDD en la fase de implementación                     |
| Pruebas        | Tests del prototipo de autenticación; estrategia de pirámide de tests y evals de IA                  |
| Despliegue     | Workflow de CI (lint, tests, escaneo de secretos)                                                    |
| Mantenimiento  | Specs vivas con OpenSpec, hooks y `CLAUDE.md` como guardrails permanentes                            |


**Criterio humano**

- **Validar antes de documentar.** Exigí probar cada proveedor con servicios reales y buscar evidencia para
descartarlo, no para confirmarlo. Esto evitó construir sobre Affiliate.com vía ZeroClick, cuyos links no
atribuyen la venta.
- **Decisiones de negocio.** Descarté opciones que la IA propuso o evaluó: AutoDS (dropshipping, otro modelo de
negocio), tarjetas sin imágenes o con fotos propias, y Amazon como único proveedor por las restricciones de cobro
desde Perú.
- **Redefinición del MVP.** Corregí la propuesta inicial de un asesor conversacional como centro del producto: el
MVP es un catálogo tipo e-commerce cuyo valor es la ficha de recomendación y el comparador; el chat es un
complemento.
- **Coherencia del diseño.** Detecté una contradicción de experiencia de usuario (el cliente parecía esperar a la
búsqueda y aprobación) y pedí separar los flujos de curaduría y de compra.
- **Stack.** Elegí AdonisJS por ser un stack que ya trabajé y Nuxt por dominio propio y SSR, en lugar de la propuesta
inicial de la IA (Fastify + React).
- **Alcance y promesas.** Recorté lo que la IA agregó de más a la documentación y ajusté el CI/CD a lo que se puede
cumplir. Ningún commit ni push sin mi revisión.

---



## Índice

1. [Descripción general del producto](#1-descripción-general-del-producto)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Modelo de datos](#3-modelo-de-datos)
4. [Especificación de la API](#4-especificación-de-la-api)
5. [Historias de usuario](#5-historias-de-usuario)
6. [Tickets de trabajo](#6-tickets-de-trabajo)
7. [Pull requests](#7-pull-requests)

---



## 1. Descripción general del producto

**Prompt 1 — Prueba de viabilidad del primer proveedor**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Quiero construir un e-commerce de afiliados donde una IA consulte un catálogo de productos y seleccione recomendaciones con links de referido. Evalúa con evidencia si la API de Affiliate.com, accedida vía ZeroClick, sirve como base del proyecto.

Antes de escribir código, lee la documentación oficial y no inventes campos ni endpoints; si algo no está documentado, indícalo. Construye un prototipo mínimo en Node.js: autenticación con renovación automática del token, compra de créditos (el pago lo hago yo), búsqueda por título e ISBN, un recomendador de 3 productos y una página con tarjetas. Presupuesto máximo de US$0.50, con contador de requests y caché en disco. Ningún secreto en el repositorio.

Pregunta clave: ¿los productos traen un link de afiliado que me atribuya la venta? Entrega un informe con lo que funcionó, lo que no, el costo real y un veredicto.
```

**Resultado:** prototipo funcional y informe `docs/viabilidad/01-affiliate-zeroclick.md`. La conexión y el catálogo
funcionan, pero los links no llevan el ID de afiliado propio: proveedor descartado (US$0.22 gastados).

**Prompt 2 — Visión del producto y criterios para elegir proveedor**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

El producto es una página de recomendación de productos que gana comisión por links de afiliado. El tema es intercambiable (libros, artículos de escritorio, merchandising temático). Un agente de IA debe buscar productos que encajen con el tema, idealmente por MCP o si no por API; luego pasan por una verificación y se publican.

A futuro debe conectarse con varios proveedores y comparar el mismo producto entre plataformas. El público objetivo está en Perú. Evalúa proveedores (Amazon, impact.com, AliExpress, Mercado Libre, otros) según: link de afiliado propio, acceso por MCP o API, riqueza de datos, alcance a Perú y facilidad de cobro.
```

**Resultado:** comparativa de proveedores. Amazon + Canopy (datos por MCP) elegido para el MVP; AliExpress como
candidato a segundo proveedor.
**Ajuste humano:** descarté AutoDS (dropshipping) y prioricé un proveedor que permitiera probar hoy, sin esperar
aprobaciones.

**Prompt 3 — Definición del MVP: roles, ficha de recomendación y alcance**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Define el MVP con tres roles: agente buscador (IA que propone productos), administrador (aprueba lo que se publica) y cliente (navega y compra en Amazon). El cliente debe ver los productos como en cualquier e-commerce, ya filtrados por categoría; el valor del producto es explicar por qué recomendamos cada uno.

Propón qué debe incluir la ficha de cada producto además del "por qué lo recomendamos", agrega un comparador entre productos de la misma categoría y un asistente conversacional con búsqueda semántica sobre el catálogo aprobado. Lo que el cliente pida y no exista queda registrado como demanda; la gestión de esa demanda queda fuera del MVP. Máximo 5 funcionalidades imprescindibles.
```

**Resultado:** sección 1 del README con 5 funcionalidades, ficha de recomendación de 10 bloques y dos flujos
independientes (curaduría y compra).
**Ajuste humano:** uní la generación del link con la aprobación, pedí que el MVP muestre imágenes por ser una demo
no publicada y separé los flujos para que el cliente nunca espere al agente.

---



## 2. Arquitectura del Sistema



### **2.1. Diagrama de arquitectura:**

**Prompt 1 — Separar el proveedor de datos del de afiliación**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

¿Puede el agente buscador conectarse a una fuente de datos de Amazon para buscar y proponer productos sin generar el link de afiliado? La generación del link puede ser un paso separado. Haz un prototipo con productos de escritorio que muestre los productos y su link de afiliado con mi tag, y verifica que todos los links lo lleven.
```

**Resultado:** informe `docs/viabilidad/02-amazon-canopy.md`. Conexión por MCP con Canopy y 12 links con el tag
propio. Hallazgo: Canopy devuelve URLs con el tag de un tercero, por lo que el link siempre se construye en el
sistema. Esto dio origen a los puertos `CatalogProvider` y `AffiliateLinkBuilder`.

### **2.2. Descripción de componentes principales:**

**Prompt 1 — Elección del stack**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Revisa un proyecto de referencia que ya trabajé con AdonisJS e identifica su stack. Para el backend quiero usar el mismo; para el frontend prefiero Nuxt, que es el framework que mejor conozco. Evalúa ventajas y desventajas de esa combinación para un catálogo con SEO, panel de administración y chat, y actualiza la arquitectura y los componentes.
```

**Resultado:** AdonisJS 7 (Lucid, VineJS, Japa) para el backend y Nuxt con SSR para el frontend.
**Ajuste humano:** la IA había propuesto Fastify + React sin considerar mi experiencia con otros frameworks.

### **2.3. Descripción de alto nivel del proyecto y estructura de ficheros**

**Prompt 1 — Prácticas de ingeniería con IA en el proyecto**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Incorpora en la arquitectura y la estructura: Spec Driven Development con OpenSpec, TDD con pirámide de tests, hooks de Claude Code como guardrails, evals de los componentes de IA y CI. Usa las convenciones de AdonisJS y Nuxt para la estructura de carpetas.
```

**Resultado:** arquitectura hexagonal sobre las convenciones de AdonisJS (`services`, `ports`, `adapters`),
estructura con `CLAUDE.md`, `.claude/` y `openspec/`.

### **2.4. Infraestructura y despliegue**

**Prompt 1 — CI realista**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Revisa lo que estamos prometiendo sobre CI/CD. Ajústalo a lo que se puede cumplir en el plazo del proyecto, sin prometer despliegue para una demo local.
```

**Resultado:** un workflow de CI en pull requests y push a `main` (lint, typecheck, tests, escaneo de secretos),
E2E de ejecución manual y despliegue fuera del alcance.
**Ajuste humano:** quité promesas que no iba a sostener en el MVP, como bloquear la rama ante cualquier fallo del CI.

### **2.5. Seguridad**

**Prompt 1 — Reglas de seguridad y cumplimiento**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Define las prácticas de seguridad del proyecto considerando: secretos fuera del repositorio, un agente de IA que procesa contenido externo (títulos, reseñas, mensajes del chat), autenticación del administrador, abuso del chat, privacidad de los visitantes y las reglas del programa de afiliados de Amazon.
```

**Resultado:** sección 2.5 del README. Incluye la regla de construir siempre el link de afiliado en el sistema, la
validación de las salidas del LLM, el rate limit del chat y el uso de imágenes solo en la demo.

### **2.6. Tests**

**Prompt 1 — Estrategia de pruebas**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Plantea la estrategia de tests con TDD: cada criterio de aceptación de las historias debe convertirse en al menos un test. Usa Japa para el backend contra una base de pruebas real, tests de componentes en Nuxt y E2E con Playwright. Como el agente y el chat usan un LLM, propone evals con criterios flexibles en lugar de comparar texto.
```

**Resultado:** pirámide de tests y evals del agente (10 casos) y del chat (15 casos) en la sección 2.6.

---



## 3. Modelo de Datos

**Prompt 1 — Modelo de datos del MVP**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Diseña el modelo de datos en PostgreSQL con pgvector para las 5 funcionalidades del MVP: búsquedas del agente, candidatos y productos aprobados con su ficha de recomendación completa, rúbricas de evaluación por categoría con notas por criterio, productos que combinan entre sí, consultas del chat y clics de afiliado. Usa un diagrama mermaid con claves primarias y foráneas, y describe cada atributo con su tipo y sus restricciones.
```

**Resultado:** 10 entidades, con checks que garantizan que un producto aprobado tenga ficha completa y link de
afiliado.
**Ajuste humano:** las alternativas se calculan en lugar de guardarse, y no se almacenan datos personales de los
visitantes.

---



## 4. Especificación de la API

**Prompt 1 — Endpoints principales**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Documenta en OpenAPI los 3 endpoints principales del MVP, uno por cada paso clave: lanzar el agente buscador, aprobar un candidato con su ficha y el comparador de productos. Incluye los códigos de error que se derivan de los criterios de aceptación y un ejemplo de petición y respuesta.
```

**Resultado:** sección 4 del README con un ejemplo completo del comparador.

---



## 5. Historias de Usuario

**Prompt 1 — Historias de usuario principales**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Escribe las 3 historias de usuario principales, una por cada rol: el agente propone candidatos con su ficha, el administrador publica con link de afiliado y el cliente compara y decide. Usa el formato "Como… quiero… para…" con criterios de aceptación Dado/Cuando/Entonces que se puedan convertir directamente en tests.
```

**Resultado:** sección 5 del README.

---



## 6. Tickets de Trabajo

**Prompt 1 — Tickets de trabajo**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Documenta 3 tickets con el detalle necesario para desarrollarlos de principio a fin: uno de base de datos (esquema, migraciones y semilla), uno de backend (el agente buscador) y uno de frontend (el comparador). Cada ticket debe listar primero los tests que tienen que fallar, siguiendo TDD, y sus criterios de aceptación.
```

**Resultado:** sección 6 del README.

---



## 7. Pull Requests

**Prompt 1 — Pull request de la segunda entrega**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Prepara el pull request de la segunda entrega hacia main. La descripción debe listar los tickets que incluye con su historia de usuario, el camino seguido (OpenSpec o delegación directa) y el change archivado de cada uno, el resultado de los tests y los pasos para probar el flujo principal en local. Documenta el PR en la sección 7 del README.
```

**Resultado:** sección 7 del README y descripción del PR.
**Ajuste humano:** decidí un PR por entrega en lugar de uno por ticket: los commits ya están agrupados por ticket y
la trazabilidad de cada uno queda en su change de OpenSpec.

---

## 8. Iteración tras la revisión de la primera entrega

La revisión de la primera entrega pidió acotar el alcance del MVP, cerrar definiciones técnicas que bloqueaban
tickets y versionar el contexto para la IA. Se trabajó en cuatro pasos, cada uno con una decisión explícita del
autor.

**Prompt 1 — Análisis de la revisión y plan de acción**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Analiza la revisión de la primera entrega. Clasifica cada observación según su naturaleza: decisiones técnicas que requieren criterio del autor y ajustes de documentación derivables del diseño existente. Para cada una, indica en qué secciones del README impacta y en qué orden conviene resolverlas.
```

**Resultado:** dos decisiones abiertas (modelo de embeddings y librería de la cola) y un conjunto de ajustes de
documentación: alcance, endpoints, tickets, semilla, proxy y contexto para la IA.
**Ajuste humano:** decidí cerrar todas las observaciones antes de iniciar la implementación, sobre la rama de la
primera entrega, para que la segunda parta de una base consistente.

**Prompt 2 — Elección del modelo de embeddings**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Evalúa alternativas de modelo de embeddings para la búsqueda semántica del asistente: modelos de nube y modelos locales. Compara dimensión del vector, compatibilidad con el índice HNSW de pgvector, coste, privacidad y facilidad para cambiar de proveedor, y propone dónde calcular el embedding para que la publicación de un producto no dependa de un servicio externo.
```

**Resultado:** `nomic-embed-text` servido con Ollama, columna `vector(768)` con índice HNSW por coseno, y cálculo
asíncrono posterior a la aprobación con un comando de relleno para la semilla.
**Ajuste humano:** descarté la primera recomendación (un modelo de nube) en favor de un modelo local: sin coste
ni envío de datos a terceros para una demo local, y con una dimensión que permite migrar a nube sin cambiar el
esquema.

**Prompt 3 — Cola de trabajos y concurrencia del agente**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Define la cola de trabajos del agente buscador sobre PostgreSQL, sin infraestructura adicional. Especifica la política de concurrencia: qué ocurre si se lanzan dos búsquedas a la vez, en la misma categoría o en categorías distintas. Analiza los conflictos con las restricciones del modelo de datos y refleja la decisión en la API, las historias de usuario y los tests.
```

**Resultado:** pg-boss con un worker de concurrencia 1, 409 si ya hay una búsqueda activa en la categoría
(garantizado por un índice único parcial) y omisión de ASIN existentes. El análisis detectó que dos búsquedas
simultáneas de la misma categoría violarían la unicidad del producto y harían fallar la transacción completa.
**Ajuste humano:** validé que la regla cubre el caso de uso de un único administrador sin limitar búsquedas en
categorías distintas.

**Prompt 4 — Aplicación de los ajustes y contexto para la IA**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Actualiza la documentación técnica con las decisiones tomadas. Reorganiza el alcance en un núcleo de MVP (curaduría, catálogo, comparador y redirección con clic registrado) y una ampliación (asistente conversacional y editor de rúbricas). Completa la API con los endpoints que necesitan los flujos de punta a punta, añade los tickets de aprobación y de catálogo/comparador en el servidor, resuelve la búsqueda de origen de la semilla y el acceso desde un solo origen con Nuxt. Después, versiona el contexto para la IA: CLAUDE.md con stack, arquitectura y reglas de trabajo, el hook que protege los secretos y la configuración de OpenSpec.
```

**Resultado:** README actualizado (secciones 1 a 6 y nueva 3.3 con el diseño de la ampliación), backlog de nueve
tickets con dos nuevos detallados, `CLAUDE.md`, hook `PreToolUse` verificado con casos bloqueados y permitidos, y
`openspec/` configurado con el contexto del proyecto.
**Ajuste humano:** revisé la coherencia entre secciones y el tono de la documentación antes de cerrar la entrega.

**Prompt 5 — Replanificación del backlog con trazabilidad**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Reestructura el backlog de lo general a lo específico: funcionalidades, historias de usuario y tickets, con la traza visible entre niveles. Detecta el trabajo que no cuelga de ninguna historia y propone las historias que faltan. Los tickets deben expresar qué se construye y cómo se acepta, en lenguaje de negocio, priorizados por lo que desbloquean y con el camino de implementación de cada uno (OpenSpec o delegación directa) según el criterio de si el cambio perdura, toca varias capas o necesita trazabilidad.
```

**Resultado:** dos historias nuevas (HU4, acceso al panel; HU5, navegar el catálogo), un backlog de siete tickets
(T0–T6) con su traza F → HU → T, un ticket por historia que la cubre de punta a punta, y la regla de camino en
`CLAUDE.md`. El detalle técnico anterior se conserva en `docs/detalle-tecnico-tickets.md` como insumo para OpenSpec.
**Ajuste humano:** rechacé la primera propuesta, que separaba cada historia en tickets de servidor y de pantalla
con nombres técnicos y mandaba las pantallas por delegación directa. Exigí la traza de requerimiento a ticket y
que las pantallas nuevas formen parte del mismo change que su funcionalidad, reservando la delegación directa
para cambios que no alteran reglas de negocio.

---

## 9. Implementación de la segunda entrega

La implementación siguió el backlog del README (T0–T5), un ticket por vez, con TDD y con el camino que fija la regla
de `CLAUDE.md`: delegación directa para preparar el proyecto (T0) y un change de OpenSpec por historia (T1–T5). Cada
change se propuso y se validó (`openspec validate --strict`) y se commiteó antes de escribir código; al terminar se
archivó, de modo que `openspec/specs/` contiene la especificación viva de las cuatro capacidades.

**Prompt 1 — Preparación del proyecto (T0, delegación directa)**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Prepara el monorepo según el README: backend AdonisJS 7 sobre PostgreSQL, frontend Nuxt con SSR y Tailwind, PostgreSQL en Docker Compose con bases separadas de desarrollo y pruebas, y un Makefile con setup, start y test. El navegador debe hablar solo con Nuxt, que reenvía /api y /go al backend. Deja un endpoint de salud con su test y verifica que la página inicial llega renderizada desde el servidor a través del proxy.
```

**Resultado:** proyecto que arranca con `make setup` y `make start`, variables compartidas en un único archivo de
entorno en la raíz y test de salud en verde.

**Prompt 2 — Implementación por historia con OpenSpec (T1–T5)**

```text
Herramienta: Claude Code + OpenSpec · Modelo: Claude Opus 5.5

Implementa el ticket <Tn> del README con OpenSpec. Propón el change (proposal, spec con escenarios WHEN/THEN, design y tasks) a partir de la historia y sus criterios de aceptación, usando docs/detalle-tecnico-tickets.md como insumo técnico, y valídalo antes de escribir código. En el apply sigue tasks.md en TDD: escribe los tests que deben fallar, comprueba que fallan, implementa lo mínimo para ponerlos en verde y verifica el flujo real a través de Nuxt. Ningún test llama a servicios externos. Al terminar, ejecuta las comprobaciones del proyecto y archiva el change.
```

**Resultado:** catálogo, comparador, acceso al panel, revisión y publicación, y agente buscador; 94 tests de backend
(unitarios y funcionales contra la base de pruebas real) y 20 de componentes en el frontend.
**Ajuste humano:** fijé el orden de trabajo por lo que desbloquea cada ticket (tienda primero, agente al final) y la
semilla con datos reales grabados de Canopy en lugar de datos inventados.

**Prompt 3 — Borrador de la ficha con Claude (T5)**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Implementa el adaptador del puerto LlmClient con el SDK oficial de Anthropic: una llamada por producto con salida estructurada (JSON Schema) que exija una nota por cada criterio de la rúbrica, datos del proveedor delimitados y tratados como datos, fallback del servidor ante rechazos y comprobación de stop_reason. Valida siempre la salida en el servicio del agente y descarta el borrador si el ASIN o los criterios no coinciden. Sin clave de la API, el agente debe seguir funcionando con un borrador básico.
```

**Resultado:** `ClaudeLlmClient` con `claude-sonnet-5-5` y `BasicDraftLlmClient` como alternativa sin clave.

**Hallazgos durante la implementación** (detectados por los tests o por la verificación manual):

- Canopy 3.0 ya no ofrece la herramienta de reseñas prevista en el diseño; el agente trabaja con el detalle del
  producto.
- El Redragon K521 se anuncia con "mechanical feeling" pero no es mecánico: quedó como candidato a rechazar.
- El redirect de AdonisJS heredaba la query string de la petición y rompía el link de afiliado.
- El proxy de Nuxt seguía la redirección hacia Amazon en lugar de devolver el 302 al navegador.
- `migration:fresh` no eliminaba los tipos enumerados de PostgreSQL.
- `make fresh` fallaba con la base ya usada por el worker: pg-boss crea su propio esquema con tipos que
  `migration:fresh` no conoce, así que se elimina ese esquema antes y el worker lo recrea al arrancar.
- La aprobación simultánea del mismo candidato se probó sin transacción global para verificar el bloqueo real.

---

## 10. Rediseño de la interfaz (T7)

Después de la segunda entrega, y antes de las pruebas de punta a punta (T6), quise mejorar el diseño de la tienda.
El cambio no estaba en el backlog, así que se creó el ticket T7 y se trabajó con OpenSpec (change `t7-diseno-ui`).

**Prompt 1 — Pedido del rediseño**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Me gustaría meterle más cariño al diseño. ¿Solo estamos usando Tailwind o algo encima? ¿Y si le metemos shadcn? Antes de seguir con T6 quiero mejorar la UI.
```

**Resultado:** la IA confirmó que el frontend usaba Tailwind sin tema ni componentes compartidos y propuso usar
shadcn-vue. Elegí entre sus opciones una dirección cálida y editorial (crema, terracota, titulares en serif) con
alcance en tienda y panel, y añadí el modo oscuro.

**Prompt 2 — Cambio de camino: de delegación directa a OpenSpec**

```text
Herramienta: Claude Code + OpenSpec · Modelo: Claude Opus 5.5

Antes de seguir: ¿estamos usando SDD para esta parte, con lo que tiene el proyecto, o aquí no aplica? [...] Sí, vamos por OpenSpec.
```

**Resultado:** el change `t7-diseno-ui`, con la capacidad nueva `interfaz` en la spec (tema según el sistema,
elección recordada sin parpadeo, fuentes servidas por la tienda, contraste y señales accesibles, enlaces de
compra), su design y 28 tareas en TDD. Lo revisé y lo aprobé antes de aplicarlo.

**Ajuste humano:**

- La IA propuso hacer el cambio por delegación directa ("ajuste visual") y en un primer momento lo acepté. Al
  empezar la instalación la detuve y pregunté si correspondía SDD: aplicando la regla de `CLAUDE.md`, el cambio va
  por OpenSpec, porque introduce un sistema de diseño que perdura, toca toda la capa de frontend y añade una
  funcionalidad visible (modo oscuro).
- Las restricciones del change las propuso la IA y yo las revisé antes de aprobar: los "Ver en Amazon" siguen
  siendo enlaces patrocinados a `/go`, no se toca la lógica ni la API, los tests existentes pasan sin cambios y las
  fuentes no se cargan desde Google.

**Hallazgos durante la implementación:**

- El instalador de shadcn-vue añadió un `@import` de Google Fonts, lo que incumplía la spec. Se quitó y las fuentes
  se sirven desde la propia tienda con `@nuxt/fonts`.
- El `Checkbox` de shadcn renderiza un `<button>`, así que las casillas siguen siendo nativas con el color del tema.
  De lo contrario se rompían los tests y el envío del formulario.
- Al medir el contraste, el rojo del botón "Rechazar" en oscuro quedaba en 4,07:1. Se aclaró hasta 4,97:1.

---

## 11. Pruebas, evals y revisión (T6 y T8)

Tras el rediseño quedaban las pruebas de punta a punta (T6), las evals del agente buscador (T8) y una revisión de
código de toda la rama antes de cerrar la iteración.

**Prompt 1 — Pruebas de punta a punta e integración continua (T6)**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Empieza con T6 por delegación directa: una prueba E2E de la curaduría y otra de la compra, más el CI en GitHub Actions con lint, typecheck, tests y escaneo de secretos. Ninguna prueba puede llamar a Canopy, Claude ni Amazon, ni tocar mis datos de desarrollo. Explícame cómo se prueba sin los servicios reales antes de avanzar.
```

**Resultado:** dos pruebas de Playwright con Canopy, Claude y Amazon simulados, en una base propia, y el CI.
**Ajuste humano:** la IA programó el modo de pruebas antes de ver fallar el E2E. Lo compensamos ejecutando las
pruebas sin ese modo para verlas fallar.

**Prompt 2 — Evals del agente buscador (T8)**

```text
Herramienta: Claude Code · Modelo: Claude Opus 5.5

Quiero evals del agente que busca productos que midan la respuesta cruda de Claude, antes del filtro de VineJS: reglas duras al 100 % (formato, ASIN y criterios de la rúbrica) y calidad al 90 % (palabras propias, español, contras reales, notas que distinguen). Usa 4 búsquedas de 10 fichas, grabadas con la API real para que la eval corra sin red en make test.
```

**Resultado:** el evaluador con sus tests y 40 borradores reales grabados.
**Hallazgo:** la primera grabación falló con un error 400. El adaptador de Claude nunca había funcionado con una
clave real, y los tests no podían verlo porque usaban respuestas simuladas.
**Ajuste humano:** el arreglo se escribió antes que su test. Pedí añadirlo antes de cerrar T8.

**Prompt 3 — Revisión de código de la rama**

```text
Herramienta: Claude Code (/code-review) · Modelo: Claude Opus 5.5

Haz una revisión adversarial de toda la rama antes de cerrar: bugs reales y reglas de CLAUDE.md incumplidas. Explícame en qué se basa cada hallazgo y no cambies nada hasta que decidamos qué hacer con cada uno.
```

**Resultado:** 7 hallazgos. El importante: la eval se había grabado sin el detalle del producto, así que su 100 %
no representaba producción.
**Ajuste humano:**

- Elegí volver a grabar con datos reales. Aparecieron 2 borradores que excedían los límites de la ficha.
- No acepté ampliar el límite. El arreglo fue indicárselo al modelo en sus instrucciones.
- Un texto largo no debe descartar un producto: lo dejé como deuda técnica para OpenSpec.
- Pedí un commit por ticket de origen y una lista viva de deuda técnica (`docs/deuda-tecnica.md`).
