# Guía para documentar pruebas de caja negra existentes

## 1. Objetivo y alcance de la tarea

Elabora el **Documento de Pruebas de Caja Negra** del proyecto a partir de las pruebas que ya existen, siguiendo la estructura, orden, terminología y estilo narrativo del **Anexo 9: Documento de Pruebas de Caja Negra** del documento de referencia (`casos de prueba (1).pdf`, páginas 1–29 del PDF, numeración impresa 186–214). Ignora el resto de los anexos.

La tarea consiste en **documentar las pruebas existentes**, no en diseñar una nueva estrategia de pruebas, ampliar la cobertura, modificar la aplicación ni sustituir el formato de referencia por una plantilla genérica de QA.

- Inspecciona el código de las pruebas, sus nombres, datos, acciones, aserciones, resultados de ejecución, evidencias y las funcionalidades asociadas.
- Utiliza el código de producción únicamente para identificar interfaces, módulos, dependencias, parámetros y contexto funcional. El comportamiento esperado debe fundamentarse en los requisitos, especificaciones o aserciones existentes; no lo deduzcas automáticamente del comportamiento implementado.
- No inventes pruebas, resultados, mensajes, capturas, dispositivos, versiones, requisitos ni errores. No des por aprobada una prueba solamente porque existe o porque contiene una aserción.
- Prioriza resultados y evidencias disponibles. Si falta evidencia de ejecución, indícalo explícitamente; solo ejecuta las pruebas existentes o captura evidencias adicionales si está autorizado y el entorno lo permite. No cambies las pruebas ni el código para hacerlas pasar. No ejecutes operaciones destructivas sobre datos reales.
- Redacta en español formal, preciso y natural, con párrafos breves y enumeraciones donde corresponda. Utiliza el pasado para acciones efectivamente ejecutadas y distingue las pruebas definidas de las efectivamente ejecutadas.
- El resultado debe ser un documento Markdown autocontenido, con las imágenes reales referenciadas mediante rutas relativas y conservando los apartados de la sección 3 de esta guía. La guía y sus ejemplos no deben aparecer en el documento final.

## 2. Procedimiento de análisis previo

Antes de redactar, realiza una inspección sistemática de los recursos disponibles:

1. Localiza las pruebas de caja negra ya implementadas o documentadas, manuales o automatizadas. Revisa también informes de ejecución, registros, capturas y documentación funcional.
2. Identifica la funcionalidad que cubre cada prueba y agrupa las pruebas por operación o flujo funcional. Un **escenario** corresponde a una funcionalidad; las distintas variantes de entrada, estados o acciones se enumeran dentro de ese escenario. No crees un escenario por cada método de test si varios verifican la misma funcionalidad.
3. Para cada prueba, determina sus precondiciones, entradas concretas, acciones, aserciones o comportamiento esperado, resultado observado (si existe evidencia), método de prueba aplicable, módulos involucrados y evidencias disponibles.
4. Verifica la trazabilidad entre el nombre de la prueba, su condición numerada, el resultado y la evidencia. Puedes mantener una matriz de trabajo interna, sin incluirla como una sección nueva del documento final.
5. Identifica el entorno realmente utilizado, las dependencias entre funcionalidades y los errores demostrados por las pruebas. Distingue un fallo funcional de un problema del entorno o de la propia automatización.
6. Redacta los escenarios en un orden funcional coherente, respetando las dependencias cuando existan. Asegúrate de representar todas las pruebas de caja negra pertinentes, sin duplicar variantes equivalentes ni omitirlas del texto.

**Criterio de clasificación:** una prueba es de caja negra por su enfoque sobre entradas, acciones y salidas observables, no por ser manual, instrumentada o automatizada. No incluyas pruebas de lógica interna que no correspondan al alcance. La automatización es un medio de ejecución, no la técnica de diseño de la prueba.

## 3. Estructura obligatoria del documento final

Mantén los siguientes encabezados y su orden. La descripción inicial y el listado técnico se redactan una sola vez; el bloque de escenario se repite por cada funcionalidad.

```text
Documento de Pruebas de Caja Negra

Descripción del Caso de Prueba:
    Tipo de prueba a realizar:
    Descripción:

Escenario 1: [Funcionalidad]
    Datos de Entrada:
        [Identificación breve de la funcionalidad]
        Entorno:
        Parámetros:
        Respuesta de otros módulos:
        Condiciones iniciales:
    Datos de Salida:
        Resultados entregados:
        Estado final de las variables:
            Ilustración: [Título]
            [Capturas de las pruebas]
            Fuente: [Procedencia]
    Requisitos de configuración para hacer la prueba:
        Método de Prueba:
        Módulos:
        Hardware y Software:
    Procedimientos o herramientas necesarios:
    Dependencias o relación con otros casos de prueba:

Escenario 2: [Funcionalidad]
    [Repetir estructura completa]

...

Listado técnico:
    Archivos Involucrados:
    Sistemas y Bibliotecas:
    Errores:
    Notas:
```

No añadas portada, marco teórico, objetivos independientes, matriz de cobertura, heurísticas de Nielsen, conclusiones ni anexos nuevos salvo petición expresa. El documento de referencia no contiene esas secciones dentro del Anexo 9. Mantén la presentación narrativa de los resultados; no la sustituyas por fichas o tablas de casos de prueba.

### 3.1. Descripción del Caso de Prueba

**Tipo de prueba a realizar:** escribe `Pruebas de Caja Negra`.

**Descripción:** explica brevemente qué aspectos del proyecto se evaluaron: funcionalidades, interfaces, respuesta ante entradas válidas e inválidas, integridad de datos o archivos, diferentes situaciones de uso, respuestas de la aplicación y secuencia de mensajes. Incluye únicamente aspectos efectivamente cubiertos por las pruebas disponibles.

Este bloque es general. No enumeres aquí cada caso de prueba ni coloques capturas.

### 3.2. Escenario N: [Nombre de la funcionalidad]

Utiliza una numeración correlativa y un nombre descriptivo de la operación. Si las pruebas tienen identificadores propios o están relacionadas con una historia de usuario, puedes mencionarlos en el texto para facilitar la trazabilidad, sin cambiar la organización original.

#### Datos de Entrada

Comienza con una oración breve que indique la funcionalidad evaluada (por ejemplo, `Inicio de sesión de un usuario en la aplicación`). El original no utiliza un encabezado separado para esta oración.

**Entorno:** describe el contexto funcional de la prueba: módulo o pantalla de origen, cómo se accede a la funcionalidad, campos o controles disponibles y flujo general. Incluye las condiciones previas relevantes. No confundas este apartado con la configuración de hardware y software.

**Parámetros:** enumera los elementos de entrada o interacción que intervienen en las pruebas: campos de texto, valores numéricos, selectores, interruptores, botones, archivos, códigos QR, permisos, fechas, etc. Utiliza los nombres reales de la interfaz cuando estén disponibles. Evita enumerar parámetros internos que el usuario no manipula ni observa, salvo que sean entradas de la interfaz pública bajo prueba.

**Respuesta de otros módulos:** describe las interacciones funcionales con otros módulos, pantallas o servicios: desde dónde se invoca la operación, qué servicio recibe la solicitud y qué otro módulo muestra o utiliza el resultado. No conviertas este apartado en un análisis de la lógica interna ni incluyas fragmentos de código. Si no hay interacciones identificadas, indícalo sin inventarlas.

**Condiciones iniciales:** enumera las variantes que realmente cubren las pruebas existentes, respetando su significado y sus datos concretos. El original utiliza este apartado tanto para estados iniciales como para entradas y acciones de prueba; conserva ese uso, pero expresa las precondiciones necesarias cuando corresponda.

Ejemplo ilustrativo (solo si las pruebas reales cubren estas situaciones):

1. Se dejaron vacíos los campos de correo electrónico y contraseña.
2. Se ingresó un correo electrónico con formato incorrecto.
3. Se ingresaron credenciales válidas de un usuario registrado.

No combines condiciones que tienen resultados distintos ni agregues variantes que no hayan sido diseñadas. Si una variante solo está definida en el código y no hay ejecución comprobada, utiliza una redacción que no implique ejecución (por ejemplo, `La prueba contempla el ingreso de...`).

#### Datos de Salida

**Resultados entregados:** redacta lo ocurrido para cada condición numerada anteriormente. Conserva el estilo del original: párrafos que comienzan con expresiones como `Para la condición 1...`, `Para las condiciones 2 y 3...` o `Finalmente, para la condición 4...`. Agrupa condiciones solo cuando compartan el mismo resultado comprobado.

- Indica la respuesta observable: mensaje mostrado, pantalla de destino, registro creado/modificado/eliminado, operación rechazada, ausencia de información, cierre inesperado, etc.
- Distingue el comportamiento esperado del obtenido dentro del mismo párrafo cuando sea necesario. Si coinciden, indícalo; si difieren, describe la discrepancia. No confundas el rechazo correcto de una entrada inválida con un fallo de la prueba.
- Si existe un informe de ejecución de una prueba automatizada aprobada, puedes documentar que se cumplió la aserción verificada. No afirmes detalles adicionales que la aserción o la evidencia no demuestren (por ejemplo, un texto exacto de alerta si solo se verificó la presencia de un elemento).
- Una aserción no ejecutada expresa una expectativa, no un resultado observado. En ese caso escribe el resultado esperado y deja explícito que no se dispone de un resultado de ejecución verificable.
- Si la prueba falló, diferencia un defecto observado de un fallo de infraestructura o automatización. No ocultes los fallos ni atribuyas causas sin respaldo.
- Referencia las ilustraciones correspondientes cuando existan: `... tal como se observa en la Ilustración 2(b)`.

**Estado final de las variables:** presenta las evidencias gráficas reales de la ejecución. En el documento de referencia, pese al nombre del apartado, se muestran capturas de interfaces, mensajes, estados finales y, ocasionalmente, el recurso de entrada. No se muestran volcados de memoria ni código fuente. Sigue las instrucciones de la sección 4 de esta guía.

#### Requisitos de configuración para hacer la prueba

**Método de Prueba:** identifica la técnica de caja negra que describe el diseño de las pruebas existentes y justifica su aplicación en un párrafo breve. El documento original utiliza principalmente:

- **Partición de equivalencia:** cuando se evalúan categorías de entradas válidas e inválidas (campos vacíos, formatos incorrectos, tipos de datos, credenciales, etc.). Identifica las categorías realmente cubiertas.
- **Técnica de decisiones:** cuando se evalúan alternativas de comportamiento según condiciones (permisos concedidos o denegados, datos disponibles o ausentes, selección realizada o no, servicio habilitado o deshabilitado, etc.). Describe las decisiones que realmente se prueban. No afirmes que se utilizó una tabla de decisión formal si no existe.

Si las pruebas existentes corresponden claramente a otra técnica, como análisis de valores límite, identifícala y justifícala con las entradas comprobadas. Si no puede determinarse la técnica, declara esa limitación; no inventes un diseño de pruebas. No atribuyas retroactivamente al autor una técnica que no haya documentado; puedes indicar que el patrón observado es compatible con ella. Las herramientas de automatización se documentan en los apartados técnicos y no reemplazan la técnica de prueba.

**Módulos:** identifica las clases, pantallas, componentes, servicios o módulos del proyecto que participan en la funcionalidad evaluada. Usa sus nombres reales y resume su intervención. La inspección del código para identificar módulos no implica que las pruebas deban evaluar la implementación interna.

**Hardware y Software:** describe el entorno real de ejecución: dispositivo físico o emulador, sistema operativo y versión, software o herramientas empleadas y conectividad, servicios o requisitos adicionales pertinentes. Diferencia la versión mínima compatible de la versión realmente utilizada. Mantén este apartado en cada escenario aunque algunos datos se repitan, como en la referencia. Si un dato no está disponible, indica que no se ha podido verificar; no sustituyas información faltante con valores plausibles.

#### Procedimientos o herramientas necesarios

Redacta un párrafo o una secuencia breve que explique cómo se ejecutan las pruebas: preparación, acceso a la pantalla o interfaz, introducción de los datos, acción realizada y verificación de la respuesta. Describe el flujo que representan las pruebas existentes, no un procedimiento nuevo.

Para pruebas automatizadas, menciona la herramienta utilizada y explica en términos funcionales qué acciones reproduce y qué resultados verifica. Si dispones del comando o configuración de ejecución real, puedes incluirlo de manera breve cuando ayude a reproducir la prueba. No adjuntes el código completo de los tests.

#### Dependencias o relación con otros casos de prueba

Indica los estados, datos, permisos, servicios y operaciones previas requeridos para ejecutar el escenario, así como las funcionalidades posteriores en las que se comprueba su resultado. Utiliza referencias a otros escenarios cuando corresponda.

Diferencia una dependencia funcional (por ejemplo, debe existir un usuario registrado) de una dependencia de ejecución (por ejemplo, el test requiere un registro preparado mediante un fixture). No afirmes que un test debe ejecutarse después de otro si se prepara independientemente.

### 3.3. Listado técnico

Redacta este bloque una sola vez, después del último escenario.

**Archivos Involucrados:** consolida los archivos, clases y componentes relevantes de las funcionalidades evaluadas y los archivos de prueba correspondientes, cuando existan. Utiliza nombres o rutas reales y describe brevemente su función. No enumeres todo el repositorio ni adjuntes código fuente.

**Sistemas y Bibliotecas:** enumera sistemas, frameworks, servicios, bibliotecas y herramientas de prueba realmente involucrados. No incluyas tecnologías por el mero hecho de ser dependencias del proyecto si no tienen relación con las funcionalidades evaluadas. Especifica versiones únicamente cuando estén verificadas.

**Errores:** consolida los defectos funcionales efectivamente observados durante las pruebas. Describe la condición que los produce, la respuesta incorrecta, el escenario relacionado y el impacto observable. Separa los fallos del entorno o del propio test de los defectos de aplicación. Si no se detectaron defectos en las pruebas ejecutadas, indícalo limitando la afirmación a ese alcance; si no hay resultados suficientes, no afirmes que no existen errores.

**Notas:** presenta observaciones, recomendaciones u oportunidades de mejora que surjan de las pruebas disponibles, distinguiéndolas de los errores y sin presentar propuestas como funcionalidades ya implementadas. Si no existen observaciones adicionales respaldadas, indícalo brevemente.

## 4. Evidencias gráficas: selección, presentación y relación con el texto

### 4.1. Criterio general

El documento de referencia agrupa capturas representativas dentro de **Estado final de las variables**, inmediatamente después de los resultados y antes de los requisitos de configuración. Las imágenes ilustran el comportamiento de la aplicación, no sirven de decoración. No exige una captura por cada condición, pero las afirmaciones importantes deben quedar respaldadas por evidencia verificable, sea gráfica o de ejecución.

Cada imagen debe vincularse con una condición y un resultado real. Prioriza capturas de la interfaz en el momento de la respuesta, y añade estados previos o intermedios cuando sean necesarios para comprenderla. Si una misma captura representa varias variantes equivalentes, indícalo y no la presentes como evidencia independiente de cada ejecución.

### 4.2. Qué muestra el documento de referencia y cómo adaptarlo

Los siguientes ejemplos son patrones visuales extraídos del Anexo 9, no escenarios que deban añadirse al proyecto automáticamente. Las páginas son las del PDF.

| Escenario original | Páginas de evidencia | Imágenes de referencia | Criterio para el proyecto propio |
|---|---|---|---|
| Registro de usuario | 3 | Dos formularios con datos erróneos o incompletos. | Mostrar entradas inválidas y su respuesta; añadir el resultado de registro exitoso si se dispone de él. |
| Inicio de sesión | 6 | Tres capturas con alertas de validación y una con el perfil tras acceder. | Contrastar rechazos y acceso correcto; conservar los mensajes realmente mostrados. |
| Permisos | 9 | Dos pantallas de permisos (activados y desactivados) y una del perfil. | Mostrar las decisiones y, si están disponibles, los resultados de cada alternativa. |
| Detalle de datos médicos | 12–13 | Vista de peso vacía, gráfica de calorías quemadas con información y vista de calorías de comidas sin datos. | Contrastar estados con datos, sin datos y, si procede, falta de permisos; preferir la misma pantalla para facilitar la comparación. |
| Escaneo QR | 16 | Menú de acceso, interfaz de cámara y código QR usado como entrada. | Mostrar recurso de entrada, acción y resultado observable, no solo el acceso al escáner. |
| Edición de perfil | 19–20 | Evidencias de la selección de imagen y edición del perfil. | Mostrar estado original, edición y resultado guardado cuando existan evidencias. |
| Creación de cita | 23 | Calendario, cita visible, detalle y confirmación. | Documentar las etapas necesarias y el resultado final; incluir evidencia de fallos si están disponibles. |
| Gamificación | 26 | Notificación del servicio Game Center y alerta de indisponibilidad. | Contrastar los estados de disponibilidad y sus respuestas. |

Las capturas originales no cubren de forma individual todas las condiciones descritas. No copies esa falta de trazabilidad ni atribuyas a una captura un resultado que no muestra.

### 4.3. Qué capturas seleccionar según las pruebas existentes

| Tipo de funcionalidad | Evidencias adecuadas, si la prueba y sus resultados las respaldan |
|---|---|
| Registro o formulario | Datos ingresados, mensaje de validación y registro creado o confirmación de éxito. |
| Autenticación | Alerta de rechazo y pantalla de destino después del acceso válido. |
| Listado o consulta | Información obtenida y estado vacío o de error, según las variantes probadas. |
| Búsqueda o filtrado | Criterio aplicado y resultados correspondientes; estado sin coincidencias si se probó. |
| Edición | Dato anterior, modificación y dato resultante después de guardar. |
| Eliminación | Registro existente, confirmación si la hay y estado posterior de la lista. |
| Permisos o roles | Estado de autorización y respuesta observable ante acceso concedido o denegado. |
| Carga de archivos o imágenes | Recurso de entrada, procesamiento si es relevante y resultado o rechazo. |
| Reportes o cálculos | Parámetros utilizados y resultado generado, con valores legibles. |
| Navegación | Pantalla de origen y destino cuando el cambio sea el objetivo de la prueba. |
| Servicios externos o desconexión | Respuesta ante disponibilidad o indisponibilidad comprobada. |
| Cierre inesperado o fallo no capturable | Registro de ejecución, informe de error o grabación auténtica, si existe; indicar la limitación de la evidencia gráfica. |

Si solo existe un informe de pruebas automatizadas, úsalo como evidencia complementaria de la ejecución, no como sustituto ficticio de una captura de la interfaz. Si no existen imágenes, conserva el apartado e indica que no se dispone de capturas verificables, identificando la evidencia alternativa disponible. No generes imágenes simuladas ni utilices capturas de diseño, datos inventados o imágenes del PDF de referencia como evidencias de tu aplicación.

### 4.4. Formato y ubicación de las imágenes

- Coloca las capturas dentro del escenario al que pertenecen, bajo `Estado final de las variables:`.
- Introduce las imágenes con una frase breve, un título descriptivo (`Ilustración N: [Funcionalidad o resultado]`) y una fuente debajo (`Fuente: Elaboración propia` solo si se trata realmente de capturas propias del proyecto).
- Agrupa imágenes de una misma funcionalidad bajo una ilustración; añade letras `(a)`, `(b)`, `(c)` y una descripción de cada captura que indique a qué condición corresponde. La numeración y las letras son mejoras de trazabilidad compatibles con el formato original, no requisitos explícitos de dicho PDF.
- Para interfaces móviles, presenta preferentemente dos o tres capturas por fila al maquetar el documento, conservando proporciones y legibilidad. Para interfaces de escritorio, utiliza una o dos según su tamaño. No es necesario añadir marcos decorativos de teléfonos.
- En Markdown puro, utiliza enlaces de imagen relativos y pies descriptivos. No dependas de HTML, CSS o tablas con imágenes para la distribución si el renderizador de destino no los admite. Al convertir a Word/PDF, se pueden organizar las capturas de forma horizontal como en el original.
- Conserva los archivos de evidencia junto al documento (por ejemplo, `evidencias/escenario-01/`), verifica que todas las rutas existan, evita duplicados y protege contraseñas, tokens y datos personales. Cualquier ocultación debe preservar el significado de la prueba y no alterar su resultado.
- No coloques referencias a imágenes inexistentes en el documento final. Si no está disponible una captura, declara la limitación.

### 4.5. Ejemplo de trazabilidad narrativa y visual

Este fragmento es ficticio y únicamente explica la forma de redactar. Sustituye los valores, los mensajes y las rutas por los recursos reales; no copies el ejemplo como resultado del proyecto.

```markdown
**Condiciones iniciales:**

1. Se dejaron vacíos los campos de correo electrónico y contraseña.
2. Se ingresaron credenciales válidas de un usuario registrado.

### Datos de Salida:

**Resultados entregados:**

Para la condición 1, se esperaba que la aplicación rechazara la solicitud.
La aplicación mostró un mensaje de campos obligatorios y no permitió el acceso,
como se observa en la Ilustración 1(a).

Para la condición 2, se esperaba el acceso a la pantalla principal.
La aplicación inició sesión correctamente y mostró dicha pantalla,
como se observa en la Ilustración 1(b).

**Estado final de las variables:**

Se adjuntan las capturas de las pruebas realizadas.

**Ilustración 1: Ventana de inicio de sesión de la aplicación**

![Condición 1: mensaje de validación](evidencias/escenario-01/01-campos-vacios.png)

(a) Condición 1: rechazo del inicio de sesión por campos vacíos.

![Condición 2: acceso a la pantalla principal](evidencias/escenario-01/02-acceso-correcto.png)

(b) Condición 2: acceso correcto a la pantalla principal.

*Fuente: Elaboración propia.*
```

El vínculo debe ser verificable: **condición numerada → acción de la prueba → resultado observado → captura o evidencia correspondiente**. No describas una confirmación, persistencia o transición que la evidencia disponible no permita acreditar.

## 5. Plantilla de redacción del documento final

Usa esta plantilla como esqueleto. Sustituye todos los marcadores entre corchetes por información obtenida del proyecto. Repite el bloque de escenario completo tantas veces como corresponda y numera las ilustraciones de forma correlativa.

```markdown
# Documento de Pruebas de Caja Negra

## Descripción del Caso de Prueba:

**Tipo de prueba a realizar:**

Pruebas de Caja Negra.

**Descripción:**

[Alcance general de las pruebas existentes.]

## Escenario 1: [Nombre de la funcionalidad]

### Datos de Entrada:

[Identificación breve de la funcionalidad.]

**Entorno:**

[Contexto funcional, interfaz y condiciones previas.]

**Parámetros:**

- [Elemento de entrada o interacción real.]
- [Elemento de entrada o interacción real.]

**Respuesta de otros módulos:**

[Interacción funcional con otros módulos o servicios.]

**Condiciones iniciales:**

1. [Primera variante de prueba.]
2. [Segunda variante de prueba.]
3. [Otras variantes, si existen.]

### Datos de Salida:

**Resultados entregados:**

Para la condición 1, [resultado esperado y respuesta observada, o falta de ejecución verificable].

Para la condición 2, [resultado correspondiente].

[Continuar hasta cubrir todas las condiciones. Referenciar las evidencias disponibles.]

**Estado final de las variables:**

[Introducción de las evidencias o declaración de que no hay capturas disponibles.]

**Ilustración 1: [Título descriptivo]**

[Insertar referencias relativas a capturas reales existentes, con pies y números de condición. Omitir la ilustración si no existe evidencia gráfica.]

*Fuente: [Procedencia real].*

### Requisitos de configuración para hacer la prueba:

**Método de Prueba:**

[Técnica de caja negra aplicable y justificación según las pruebas existentes.]

**Módulos:**

[Componentes reales involucrados.]

**Hardware y Software:**

[Entorno utilizado, herramientas, versiones y requisitos comprobados.]

### Procedimientos o herramientas necesarios:

[Secuencia de ejecución y verificación, incluyendo herramienta de automatización si aplica.]

### Dependencias o relación con otros casos de prueba:

[Precondiciones, datos, permisos y escenarios relacionados.]

## Escenario 2: [Nombre de la funcionalidad]

[Repetir estructura completa.]

## Listado técnico:

### Archivos Involucrados:

[Archivos y componentes relevantes, consolidados.]

### Sistemas y Bibliotecas:

[Tecnologías y herramientas realmente utilizadas.]

### Errores:

[Errores observados y escenarios asociados, o limitación de evidencia.]

### Notas:

[Observaciones y recomendaciones respaldadas.]
```

## 6. Comprobación final antes de entregar

Usa esta lista como control interno; no la incluyas en el documento de pruebas.

- [ ] Se respetó exclusivamente la estructura del Anexo 9 y su orden.
- [ ] Las pruebas existentes están agrupadas por funcionalidad, sin omitir variantes relevantes ni inventar casos nuevos.
- [ ] Cada condición numerada tiene un resultado correspondiente o una declaración explícita de falta de ejecución verificable.
- [ ] Los resultados distinguen lo esperado de lo realmente observado; las aserciones no ejecutadas no se presentan como éxitos.
- [ ] Las técnicas de prueba se justifican con los casos existentes, sin confundirlas con frameworks de automatización.
- [ ] Los módulos, archivos, herramientas y datos de configuración corresponden al proyecto real.
- [ ] Las capturas pertenecen a la ejecución real del proyecto y muestran lo que se afirma en el texto.
- [ ] Las imágenes están ubicadas bajo el apartado correcto, con título, procedencia, pie y referencia a la condición correspondiente.
- [ ] Todas las rutas de imágenes son relativas y válidas; las evidencias faltantes se indican sin inventar archivos.
- [ ] Los errores se consolidan al final y se distinguen de las limitaciones de ejecución y las recomendaciones.
- [ ] No quedan marcadores de plantilla ni ejemplos ficticios presentados como resultados del proyecto.
- [ ] No se modificaron las pruebas ni la aplicación como parte de esta tarea de documentación.

Entrega el documento Markdown final y, cuando existan o se hayan obtenido de forma autorizada, sus archivos de evidencia asociados. Indica por separado las limitaciones encontradas durante la elaboración (por ejemplo, resultados o capturas faltantes), sin agregar secciones ajenas al formato solicitado dentro del documento.
