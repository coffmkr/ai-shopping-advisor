# Deuda técnica

Lista viva de lo que se sabe que está pendiente o mejorable. Solo contiene lo que sigue abierto: cuando un
punto se resuelve se quita de aquí (su rastro queda en el commit que lo resuelve), y si cambia se actualiza.
Un punto pasa a ser ticket del backlog (README, sección 6) cuando se decide trabajarlo en una iteración.

| # | Área | Qué pasa hoy | Impacto | Cómo resolverlo |
|---|---|---|---|---|
| 1 | Agente buscador | Si el borrador de Claude solo excede un límite de tamaño (más de 5 pros o contras, o uno de más de 120 caracteres), el agente descarta el producto entero. Las instrucciones del modelo ya incluyen los límites, así que hoy no ocurre en las grabaciones, pero el modelo puede volver a excederlos. | Se pierde un buen candidato por un problema de redacción que el administrador podría corregir. | Llevar el candidato al panel con un aviso para que el administrador recorte el texto. Cambia la spec `agente-buscador`: va por OpenSpec. |
| 2 | Eval del agente | La comprobación de palabras propias busca 6 palabras seguidas copiadas del título o las viñetas, que están en inglés. Una frase traducida tal cual al español no la detecta. | La eval puede aprobar un borrador que copia, traducido, el texto del proveedor. | Añadir una señal que funcione entre idiomas, por ejemplo una revisión con un modelo como juez sobre una muestra. |
| 3 | CI | El frontend no tiene lint: el CI solo ejecuta typecheck y tests de componentes. | Problemas de estilo o patrones inseguros en Vue pueden llegar a `main` sin aviso. | Añadir ESLint con `@nuxt/eslint` y el paso `npm run lint` en el job del frontend. |
| 4 | Accesibilidad | Nadie pasa las páginas por una herramienta automática de accesibilidad (axe). La tabla del comparador se construyó accesible (encabezados `<th scope>` y marca de "mejor" que no depende solo del color), pero no se comprueba que no haya errores críticos, como pedía el diseño inicial del comparador. | Un cambio puede romper la accesibilidad (por ejemplo, para quien usa un lector de pantalla) sin que ningún test avise. | Añadir `@axe-core/playwright` a las pruebas E2E y fallar si hay errores críticos en la categoría, el comparador y la ficha. |
