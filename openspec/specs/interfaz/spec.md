# interfaz Specification

## Purpose
Define los requisitos transversales de presentación de la tienda y del panel: tema claro y oscuro, tipografía
servida por la propia tienda, accesibilidad visual y la forma de los enlaces de compra, sea cual sea el diseño.

## Requirements

### Requirement: Tema claro y oscuro
La tienda y el panel SHALL ofrecer un tema claro y uno oscuro. En la primera visita el tema MUST seguir la
preferencia de color del sistema operativo del usuario. Si el sistema no expresa preferencia, el tema MUST ser el
claro.

#### Scenario: Sistema en modo oscuro
- **WHEN** un visitante cuyo sistema prefiere el modo oscuro abre la tienda por primera vez
- **THEN** la página se muestra con el tema oscuro

#### Scenario: Sistema sin preferencia
- **WHEN** un visitante cuyo sistema no expresa preferencia de color abre la tienda por primera vez
- **THEN** la página se muestra con el tema claro

### Requirement: Alternar el tema
Todas las páginas de la tienda y del panel SHALL tener un control visible en la cabecera para cambiar entre el
tema claro y el oscuro. El control MUST tener un nombre accesible que indique la acción, ser operable con teclado
y aplicar el cambio sin recargar la página. La elección MUST recordarse en el navegador para las visitas
siguientes y prevalecer sobre la preferencia del sistema.

#### Scenario: Cambiar a oscuro
- **WHEN** un visitante con el tema claro activa el control de tema
- **THEN** la página pasa al tema oscuro sin recargarse y el control indica que ahora cambiaría al tema claro

#### Scenario: La elección se recuerda
- **WHEN** un visitante elige el tema oscuro y vuelve a abrir la tienda más tarde en el mismo navegador
- **THEN** la página se muestra con el tema oscuro aunque su sistema prefiera el claro

#### Scenario: Control operable con teclado
- **WHEN** un usuario llega al control de tema con el tabulador y lo activa con Enter o Espacio
- **THEN** el tema cambia y el control muestra un indicador de foco visible

### Requirement: Sin parpadeo de tema
La página MUST mostrarse desde el primer pintado con el tema que corresponde (el elegido o el del sistema), sin
mostrar antes el otro tema, incluido cuando la página llega renderizada desde el servidor.

#### Scenario: Recarga con tema oscuro elegido
- **WHEN** un visitante que eligió el tema oscuro recarga la ficha de un producto
- **THEN** la ficha se pinta directamente en oscuro, sin un destello del tema claro

### Requirement: Fuentes servidas por la tienda
Las fuentes tipográficas de la interfaz MUST servirse desde el propio dominio de la tienda. El navegador del
visitante MUST NOT hacer peticiones a servicios de fuentes de terceros, para no compartir su IP ni su navegación.

#### Scenario: Carga de la portada
- **WHEN** un visitante abre la portada
- **THEN** todas las fuentes se descargan desde el dominio de la tienda y no hay peticiones a dominios de
  servicios de fuentes externos

### Requirement: Contraste y señales accesibles
En ambos temas, el texto de la interfaz SHALL tener un contraste de al menos 4,5:1 con su fondo (3:1 para texto
grande y para indicadores gráficos como las barras de nota). La información que se expresa con color (el mejor de
cada criterio, pros y contras, estados de una búsqueda, errores) MUST ir acompañada de texto o de un icono con
nombre accesible.

#### Scenario: Mejor por criterio en oscuro
- **WHEN** el visitante ve el comparador con el tema oscuro
- **THEN** la celda del mejor producto de cada criterio muestra el texto "Mejor" además del resaltado de color

#### Scenario: Estado de una búsqueda
- **WHEN** el administrador ve la lista de búsquedas
- **THEN** cada búsqueda muestra su estado con una etiqueta de texto ("En cola", "Buscando…", "Completada",
  "Fallida") además de su color

### Requirement: Enlaces de compra
Todos los botones "Ver en Amazon" de la tienda (tarjetas, ficha y comparador) MUST seguir siendo enlaces que
llevan a la redirección `/go/{id}` de la tienda, se abren en una pestaña nueva y están marcados como enlaces
patrocinados (`rel` con `sponsored`, `nofollow` y `noopener`), con independencia de su aspecto visual.

#### Scenario: Botón de compra en la ficha
- **WHEN** el visitante inspecciona el botón "Ver en Amazon" de la ficha de un producto
- **THEN** es un enlace a `/go/{id}` con origen de la ficha, `target` de pestaña nueva y `rel` con `sponsored`,
  `nofollow` y `noopener`

#### Scenario: Botón de compra en el comparador con tema oscuro
- **WHEN** el visitante pulsa "Ver en Amazon" en una columna del comparador con el tema oscuro
- **THEN** sale a Amazon por la redirección `/go/{id}` con origen `compare`, igual que con el tema claro

### Requirement: Diseño adaptable
La tienda y el panel SHALL poder usarse en pantallas desde 360 px de ancho hasta escritorio, sin desplazamiento
horizontal de la página. La tabla del comparador es la única excepción: se desplaza dentro de su contenedor y
mantiene fija la columna de criterios.

#### Scenario: Categoría en móvil
- **WHEN** un visitante abre una categoría en una pantalla de 375 px de ancho
- **THEN** las tarjetas se muestran en una sola columna y la página no se desplaza en horizontal

#### Scenario: Comparador en móvil
- **WHEN** un visitante abre el comparador con cuatro productos en una pantalla de 375 px de ancho
- **THEN** la tabla se desplaza en horizontal dentro de su contenedor y la columna de criterios queda fija
