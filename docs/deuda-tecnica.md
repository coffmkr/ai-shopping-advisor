# Deuda técnica

Lista viva de lo que se sabe que está pendiente o mejorable. Solo contiene lo que sigue abierto: cuando un
punto se resuelve se quita de aquí (su rastro queda en el commit que lo resuelve), y si cambia se actualiza.
Un punto pasa a ser ticket del backlog (README, sección 6) cuando se decide trabajarlo en una iteración.

| # | Área | Qué pasa hoy | Impacto | Cómo resolverlo |
|---|---|---|---|---|
| 1 | Agente buscador | Si el borrador de Claude solo excede un límite de tamaño (más de 5 pros o contras, o uno de más de 120 caracteres), el agente descarta el producto entero. Las instrucciones del modelo ya incluyen los límites, así que hoy no ocurre en las grabaciones, pero el modelo puede volver a excederlos. | Se pierde un buen candidato por un problema de redacción que el administrador podría corregir. | Llevar el candidato al panel con un aviso para que el administrador recorte el texto. Cambia la spec `agente-buscador`: va por OpenSpec. |
| 2 | Eval del agente | La comprobación de palabras propias busca 6 palabras seguidas copiadas del título o las viñetas, que están en inglés. Una frase traducida tal cual al español no la detecta. | La eval puede aprobar un borrador que copia la reseña traducida. | Añadir una señal que funcione entre idiomas, por ejemplo una revisión con un modelo como juez sobre una muestra. |
| 3 | CI | El frontend no tiene lint: el CI solo ejecuta typecheck y tests de componentes. | Problemas de estilo o patrones inseguros en Vue pueden llegar a `main` sin aviso. | Añadir ESLint con `@nuxt/eslint` y el paso `npm run lint` en el job del frontend. |
