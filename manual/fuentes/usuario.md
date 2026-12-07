# Manual de usuario de Veraud

Veraud te ayuda a revisar la calidad de un repositorio a partir de una revisión concreta: una rama y un commit. Esta guía está pensada para quien está empezando: explica qué ves en pantalla y qué puedes hacer en cada paso, sin entrar en detalles técnicos.

Los textos entre comillas (« ») son etiquetas, botones o mensajes tal como aparecen en la interfaz en español. Las capturas proceden de una instalación de prueba con datos sintéticos; las encontrarás también dentro de la aplicación, en **Manual de usuario**.

## Puntos clave

Antes de empezar, diez ideas que conviene tener presentes:

1. **«Analizar» comprueba el acceso antes de trabajar**: verifica el modelo y la credencial de Architecture Context, genera o reutiliza el grafo estructural y después ejecuta el agente. Si no hay configuración válida, **no se genera el grafo**.
2. Si «Analizar» se detiene al verificar, configura la tarjeta **Contexto arquitectónico** en **Configuración → Agentes** (o en **Auditoría**, según tu instalación), pulsa **Verificar acceso** y vuelve a intentarlo.
3. **«Completada» no significa «todo documentado»**; **«Cubierta» no evalúa el cumplimiento** de la arquitectura.
4. **«Parcial» no es un fracaso**: se conservan los resultados útiles. Revisa **Incidentes** y **Cronología**.
5. **Crear o descargar una suite no ejecuta pruebas**; ejecutarla no la regenera; una prueba aprobada no confirma por sí sola una corrección.
6. Una auditoría siempre se aplica a una **rama y un commit concretos**: comprueba la cabecera antes de lanzarla.
7. **Clon superficial** descarga solo la versión más reciente: desmárcalo en el siguiente registro si necesitas historial.
8. Los **cambios de configuración** solo afectan a ejecuciones nuevas; cada auditoría conserva la suya.
9. **Eliminar un proyecto es irreversible**: hay que escribir el nombre completo `propietario/repositorio`.
10. Los hallazgos **inconclusos** y **descartados** no son defectos confirmados: son pistas que requieren tu criterio.

![Flujo de «Analizar»: verificar acceso, generar grafo y extraer contexto](../../frontend/public/manual/flujo-analizar.svg)

*Figura 1. «Analizar» comprueba el acceso antes de crear el grafo.*

## Índice

1. [Cómo empezar](#1-cómo-empezar)
2. [Registrar un proyecto](#2-registrar-un-proyecto)
3. [La lista de proyectos y las tareas](#3-la-lista-de-proyectos-y-las-tareas)
4. [El detalle del proyecto](#4-el-detalle-del-proyecto)
5. [Las siete secciones del proyecto](#5-las-siete-secciones-del-proyecto)
6. [Lanzar una auditoría](#6-lanzar-una-auditoría)
7. [Leer los resultados](#7-leer-los-resultados)
8. [La suite de verificación](#8-la-suite-de-verificación)
9. [Configuración y estado de los servicios](#9-configuración-y-estado-de-los-servicios)
10. [La ayuda dentro de Veraud](#10-la-ayuda-dentro-de-veraud)
11. [Glosario](#11-glosario)
12. [Si algo no sale como esperabas](#12-si-algo-no-sale-como-esperabas)

---

## 1. Cómo empezar

Veraud te acompaña en cuatro pasos sencillos:

1. **Registras un repositorio** de GitHub.
2. **Analizas la versión** que te interesa: una rama y un commit.
3. **Lanzas una auditoría** de calidad sobre esa versión.
4. **Revisas los hallazgos**, sus evidencias y, si quieres, compruebas correcciones sobre otra revisión.

Una auditoría no se limita a decir «correcto» o «incorrecto». Muestra observaciones con distintos grados de certeza, las evidencias que las respaldan y un informe que puedes descargar.

Puedes activar una o varias de estas categorías:

| Categoría | Qué te ayuda a revisar |
| --- | --- |
| **Mantenibilidad** | La estructura del código y lo fácil que es hacerlo evolucionar. |
| **Seguridad** | Riesgos y posibles vulnerabilidades del repositorio. |
| **Adecuación funcional** | Una exploración estática de las capacidades del proyecto. |

> **Nota:** cuando no hay requisitos cargados, la adecuación funcional no muestra un porcentaje de cumplimiento. Se limita a describir lo que se observa en el código.

---

## 2. Registrar un proyecto

1. Abre la aplicación en la dirección del servicio.
2. En la pantalla de inicio, pega la URL del repositorio en el campo *Repository URL*:
   - `https://github.com/propietario/repositorio`
   - o `git@github.com:propietario/repositorio.git`
3. Marca o desmarca **Clon superficial**:
   - **Marcada** (valor predeterminado): se descarga solo la versión más reciente de la rama por defecto. Al principio verás esa rama y ese commit.
   - **Desmarcada**: se descarga el historial completo.
   - La preferencia se guarda en este dispositivo y se aplica al siguiente registro.
4. Pulsa **Registrar proyecto**. El campo se limpia de inmediato y el botón muestra *Espera*; puedes volver a usarlo pasados 2 segundos, aunque el clon todavía esté en curso.

Si el registro termina bien verás una notificación de éxito y el proyecto aparece en la lista. Si falla, la notificación indica el motivo y el campo vuelve a estar disponible.

> No pongas credenciales en la URL: solo se acepta la dirección del repositorio.

![Pantalla de inicio con el campo Repository URL y el botón Registrar proyecto](../../frontend/public/manual/registro.png)

*Figura 2. Registro de un repositorio desde la pantalla de inicio.*

---

## 3. La lista de proyectos y las tareas

La lista muestra el número de proyectos registrados y te permite:

- **Buscar por repositorio**.
- **Filtrar por estado**: *Todos*, *En cola*, *Listo*, *Sincronizando*.
- **Ordenar** por *Título* o *Fecha*, con el botón de dirección.
- **Fijar proyecto / Dejar de fijar proyecto** para destacarlo.
- **Abrir en GitHub**.
- **Inspeccionar** para entrar en el detalle.
- Pasar de página: se muestran 10 proyectos por página y, al cambiar un filtro, vuelves a la primera.

Si aún no has registrado nada verás *Aún no hay proyectos*.

![Lista de proyectos con búsqueda, filtros y panel de tareas](../../frontend/public/manual/proyectos.png)

*Figura 3. Lista de proyectos y panel de tareas.*

### El panel de tareas

Abajo a la derecha aparece el panel de tareas cuando hay trabajo en marcha:

- Muestra las tareas activas al cargar y las novedades en tiempo real.
- Contraído muestra la tarea en curso; expandido muestra todas, de más antigua a más reciente, con su descripción y su estado.
- Se cierra con la **X** y se vuelve a abrir cuando llegan tareas nuevas.
- *No hay tareas en cola* solo se ve con el panel expandido y vacío.

Las notificaciones aparecen sobre el panel, se retiran solas, se pausan al pasar el ratón y se pueden expandir para leer el mensaje completo.

---

## 4. El detalle del proyecto

Al pulsar **Inspeccionar** se abre la página de detalle. La cabecera muestra el nombre del repositorio, la rama y el commit (`En {rama} en {hash}`), además de dos acciones:

- **Sincronizar**: actualiza la copia local desde el remoto. Muestra *Sincronizando* mientras corre y avisa al terminar.
- **Analizar**: comprueba primero el modelo y la credencial de Architecture Context, genera o reutiliza el grafo estructural y, solo después, extrae el contexto. Muestra *Analizando* mientras está en curso y habilita las perspectivas del proyecto.

> **Importante:** si no hay un modelo y credencial válidos para Architecture Context, el análisis se detiene **antes de generar el grafo** y aparece un mensaje que indica dónde configurarlos. No se crea ninguna tarea de grafo ni ejecución del agente. No es un fallo del grafo.

![Cabecera del proyecto con Sincronizar, Analizar y los selectores de versión](../../frontend/public/manual/cabecera.png)

*Figura 4. Cabecera del proyecto: acciones y elección de versión.*

### Elegir la versión

Debajo de la cabecera están los selectores:

- **Origen de la versión**: *Git* o *Analizadas*.
  - En *Git* eliges primero la **Rama** y después el **Commit**.
  - En *Analizadas* eliges una versión guardada. Si no hay ninguna verás *Aún no hay versiones analizadas*.
- Si seleccionas un commit histórico verás «(HEAD desvinculado en {hash})». Elige una rama para volver a vincularlo.
- Al aplicar una versión aparece la notificación *Versión {rama} en {hash corto} aplicada*.

Los nombres largos se recortan en el botón, pero se leen completos al abrir las opciones.

### La barra lateral

El lateral reúne:

- Enlaces a **Inicio** y **Configuración**.
- El botón **Manual de usuario**, que abre la ayuda dentro de la aplicación.
- Las siete secciones del proyecto.
- **Estado de los servicios** y los enlaces de documentación.

La preferencia de expansión se conserva entre visitas. En pantallas estrechas, el lateral pasa a una barra superior que se adapta en varias filas.

---

## 5. Las siete secciones del proyecto

Puedes cambiar de sección sin perder la revisión seleccionada.

### 5.1 Resumen

Muestra la fecha de registro, la última sincronización (*Nunca sincronizado* si no se ha hecho), el enlace a GitHub, el tipo de proyecto, el patrón y la revisión.

Las **Perspectivas del proyecto** se activan después de **Analizar**. Los accesos rápidos son **Contexto de arquitectura** y **Grafo estructural**. Si todavía no hay resultados verás *Aún no analizado — ejecuta Analizar para habilitar estas secciones.*

![Resumen con las perspectivas Contexto de arquitectura y Grafo estructural bloqueadas](../../frontend/public/manual/resumen.png)

*Figura 5. Resumen y perspectivas bloqueadas hasta pulsar Analizar.*

### 5.2 Contexto de arquitectura

Presenta la documentación recuperada para la versión seleccionada:

- **Conocimiento**, **Problemas de conocimiento** y **Errores de validación**.
- La **Cobertura** de las áreas revisadas.
- El motivo de finalización y las limitaciones de cada categoría.

> **Importante:** dos aclaraciones que se confunden con frecuencia:
>
> - **Completada** significa que la exploración terminó correctamente, **no** que todos los detalles estén documentados.
> - **Cubierta** significa que se recuperó información documentada, **no** que se haya evaluado el cumplimiento arquitectónico.

Si no hay datos para la versión verás *Aún no hay contexto de arquitectura para esta versión*.

![Contexto de arquitectura sin datos para la versión seleccionada](../../frontend/public/manual/contexto.png)

*Figura 6. Estado sin contexto de arquitectura para esta versión.*

### 5.3 Grafo estructural

Explora el código en varios niveles: vista general, módulos, clases y funciones. Puedes:

- Filtrar tipos de relación y cambiar la dirección y la profundidad del impacto.
- Seleccionar un nodo para ver su nombre, tipo, ruta, grupo y grados de entrada y salida.
- Abrir el visor de código en el fragmento registrado cuando el elemento tiene archivo y línea.

> **Importante:** el relleno de los nodos indica la confianza en la información y el borde si ha sido revisada. «Sin revisar» **no** significa rechazado, y las notas ámbar son **desviaciones informadas**, no defectos automáticos.

![Grafo estructural vacío con el botón Generar grafo](../../frontend/public/manual/grafo.png)

*Figura 7. Estado inicial del grafo: se genera desde Analizar.*

### 5.4 Análisis

Tras **Analizar**, esta sección reúne:

- **Orientación**: componentes, puntos de partida e incertidumbres.
- **Arquitectura**: organización, conexiones, cobertura de relaciones entre módulos, desviaciones e infraestructura. Incluye el **Diagrama de arquitectura**, con su leyenda de colores y sus notas.
- **Validación semántica**: hallazgos, pendientes y su veredicto.

Cuando una ejecución se interrumpe y hay datos útiles verás *Resultados parciales disponibles — incompletos*.

### 5.5 Auditorías

Aquí se consulta el historial de auditorías y se abre el detalle de cada ejecución. La configuración y el lanzamiento de una auditoría se hacen desde **Análisis**; el apartado siguiente explica el proceso.

### 5.6 Archivos

Muestra el árbol de directorios del proyecto y una vista previa de solo lectura. Si no hay archivos verás *No hay archivos para mostrar*; si la lectura falla, *No se pudo leer el archivo*.

Cuando abres un archivo desde una evidencia, el visor intenta situarse en el fragmento registrado. Si no puede hacerlo, lo indica en lugar de mostrar contenido no verificado.

### 5.7 Configuración del proyecto

Incluye la **Zona de peligro**. **Eliminar proyecto** borra de forma permanente la copia local, las versiones analizadas, las evaluaciones, el historial de auditorías y los informes de este proyecto en el equipo.

Para confirmar hay que escribir el nombre completo del repositorio (`propietario/repositorio`) y pulsar **Eliminar definitivamente**. Si hay ejecuciones abiertas, Veraud pide primero cancelarlas y avisa de que *Aún no se ha borrado nada: reintenta cuando terminen*. Esta acción no se puede deshacer.

---

## 6. Lanzar una auditoría

### Preparar la auditoría

1. Abre la sección **Análisis** y pulsa **Configurar auditoría**. La sección **Auditorías** muestra el historial y el detalle de las ejecuciones.
2. Activa al menos una categoría: **Mantenibilidad**, **Seguridad** o **Adecuación funcional**. El botón **Iniciar auditoría** se habilita cuando hay una categoría configurada y disponible.
3. En **Mantenibilidad**, elige al menos una de **Modularidad**, **Reusabilidad** o **Testabilidad**. Veraud incluye automáticamente lo necesario.
4. En **Adecuación funcional**, no hay requisitos que cargar: la aplicación realiza una exploración estática y no calcula un porcentaje de cumplimiento.
5. Pulsa **Iniciar auditoría** (*Iniciando…* mientras arranca).

![Formulario Configurar auditoría con las categorías disponibles](../../frontend/public/manual/configurar-auditoria.png)

*Figura 8. Configuración de una auditoría.*

> **Importante:** antes de empezar, la aplicación comprueba que haya un modelo y una credencial disponibles. Si falta algo verás un mensaje como *Configura un modelo y credenciales compatibles antes de iniciar* y podrás volver a comprobarlo con **Volver a comprobar agentes**.

Durante la ejecución verás *Auditoría en curso. Los resultados se conservarán aunque la evaluación sea parcial.*

![Estados de una auditoría: En espera, En ejecución, Completada, Parcial y Fallida](../../frontend/public/manual/estados-auditoria.svg)

*Figura 9. Estados posibles de una auditoría.*

### El historial

El bloque **Auditorías del proyecto** lista cada ejecución con su fecha y estado:

- **En espera**, **En ejecución**, **Completada**, **Parcial** o **Fallida**.
- Filtro **Filtrar por estado**: *Todas*, *Completadas*, *Parciales*, *Fallidas*.
- Menú **Más acciones para la auditoría #…**, con *Ver configuración*, *Descargar informe Word* y la opción de consultar el detalle de la ejecución.

> **Importante:** **Parcial** no es un fracaso: significa que hay resultados útiles, aunque no se cubriera todo. Consulta *Incidentes* y *Cronología* para entender el motivo.

> **Precaución:** los cambios de configuración se aplican solo a ejecuciones nuevas. La configuración usada queda registrada para cada auditoría.

![Historial de auditorías del proyecto con sus estados y filtros](../../frontend/public/manual/historial-auditorias.png)

*Figura 10. Historial y filtros por estado.*

---

## 7. Leer los resultados

Al abrir una auditoría verás **Resultados de auditoría · #{id}**, con la fecha, el estado final y las acciones para descargar el informe Word o exportar los hallazgos.

![Detalle de resultados de auditoría con sus pestañas](../../frontend/public/manual/resultados.png)

*Figura 11. Resultados de una auditoría y sus pestañas.*

Las pestañas son:

| Pestaña | Qué encontrarás |
| --- | --- |
| **Resumen General** | El informe organizado por secciones. Es el mejor punto de partida. |
| **Verificación** | El espacio de trabajo de la [suite de verificación](#8-la-suite-de-verificación). |
| **Hallazgos** | Las observaciones con sus referencias a evidencias. |
| **Evidencias** | Selector **Agente ejecutado**, archivos, símbolos, fragmentos y hallazgos vinculados del commit auditado. |
| **Incidentes** | Motivos de un resultado parcial o fallido y opción de reintentar la carga. |
| **Cronología** | Eventos de la ejecución, con filtro y **Actualizar eventos**. |

> **Importante:** los hallazgos se clasifican como **Verificados**, **Inconclusos**, **Descartados** o **Sin revisión**. Los inconclusos y descartados **no son defectos confirmados**: son pistas que requieren tu criterio.

### Descargas

- **Descargar informe Word** genera un documento legible con conclusiones, hallazgos, fragmentos de código y anexos.
- **Exportar hallazgos JSON** descarga los hallazgos para usarlos después.

---

## 8. La suite de verificación

La pestaña **Verificación** convierte los hallazgos de una auditoría en una suite de pruebas que puedes ejecutar sobre otra revisión.

> **Importante:** crear y descargar una suite **no ejecuta** las pruebas. Ejecutar no regenera la suite.

### Crear y descargar

1. Pulsa **Crear suite de verificación** (*Creando suite…*).
2. Cuando exista, pulsa **Descargar suite** para guardar el archivo ZIP.
3. Si todavía no hay suite verás *Crea una suite para poder descargarla o ejecutarla.*

### Ejecutar sobre otra revisión

1. Elige **Usar baseline** para verificar la revisión original de la auditoría.
2. O abre **Versiones posteriores a la auditada** y selecciona un commit. Si no ves el que buscas, pulsa **Cargar más commits**.
3. Pulsa **Ejecutar suite de verificación** (*Ejecutando suite…*).

La verificación se ejecuta sobre el commit elegido sin cambiar tu proyecto ni incluir cambios sin guardar.

![Pestaña Verificación con la suite creada y sus resultados](../../frontend/public/manual/suite.png)

*Figura 12. Suite de verificación y lectura de sus resultados.*

### Leer los resultados

Verás el commit baseline, el commit realmente verificado y los totales de **Aprobadas**, **Violaciones**, **Errores** y **Otros / sin veredicto**. Puedes filtrar los casos y abrir **Ver mensaje completo**.

> **Precaución:** una prueba aprobada solo indica que no observó la condición dentro de su alcance; **no confirma por sí sola una corrección**. El código de referencia pertenece a la revisión baseline.

---

## 9. Configuración y estado de los servicios

La página **Configuración** recuerda la pestaña activa en este dispositivo y tiene cuatro pestañas.

### 9.1 Agentes

Tarjetas con el modelo y la credencial asignados. Desde la tarjeta o el cajón lateral puedes:

- Cambiar modelo y credencial y ajustar parámetros de generación.
- Pulsar **Verificar acceso**. Si hay cambios sin guardar verás *Guarda los cambios antes de verificar el acceso.*
- Dejar el campo de **Máximo de tokens de salida por llamada** vacío para usar el valor predeterminado.

### 9.2 Auditoría

- Tarjetas por categoría de calidad para elegir modelo y credencial; al guardar se aplican a todos los agentes de la categoría y se conservan sus ajustes.
- **Sincronizar catálogo de agentes** para actualizar las opciones disponibles.
- Cajón **Configurar auditoría · {categoría}** con ajustes avanzados, si tu instalación los habilita.
- **Contexto arquitectónico**: tarjeta propia con su modelo y credencial, independiente de Mantenibilidad. Aparece en **Agentes** o, si tu instalación lo habilita, en **Auditoría**. Es la que usa **Analizar**; configúrala y pulsa **Verificar acceso** allí.
- **Suite de verificación**: modelo usado para crear la suite. Ejecutar una suite ya creada no requiere modelo.

> **Importante:** si **Analizar** se detiene al verificar el acceso, ajusta la tarjeta **Contexto arquitectónico** antes de volver a pulsar **Analizar**.

![Pestaña Agentes de Configuración con la tarjeta Contexto arquitectónico](../../frontend/public/manual/configuracion.png)

*Figura 13. Tarjeta «Contexto arquitectónico» en Configuración → Agentes.*

### 9.3 Modelos y credenciales

Dos listas agrupadas por proveedor: **Modelos** y **Credenciales**.

- **Añadir modelo** y **Añadir credencial** abren un diálogo con proveedor, nombre y clave.
- La credencial muestra solo una vista previa de la clave; al editarla, deja el campo vacío para conservar la actual.
- No se puede eliminar un modelo o credencial **En uso**: primero reasigna los agentes que lo usan.

### 9.4 Preferencias

- **Idioma**: *Español* o *English*. Se aplica de inmediato y se guarda en este dispositivo.
- **Notificaciones de tareas**: eliges qué avisos quieres recibir. Las tareas de solo lectura permanecen en silencio salvo que fallen.

### 9.5 Estado de los servicios

El indicador del lateral te dice si los servicios necesarios están disponibles.

---

## 10. La ayuda dentro de Veraud

No hace falta salir de la aplicación para consultar esta guía:

- El botón **Manual de usuario** de la navegación abre un **explorador de documentación** con índice lateral, búsqueda y navegación entre secciones.
- Desde su pie puedes pulsar **Abrir manual completo** para leerlo en una página propia, con más espacio y opción de imprimir o buscar en el navegador.

En el explorador puedes buscar por título o contenido —incluidas las captiones de las figuras—, ocultar/mostrar el índice y pasar de una sección a otra con **Anterior** y **Siguiente**. Las mismas figuras de esta guía aparecen dentro de la aplicación.

---

## 11. Glosario

| Término | Significado |
| --- | --- |
| **Proyecto** | Repositorio registrado, con su copia local en este equipo. |
| **Sincronizar** | Traer los cambios del remoto a esa copia local. |
| **Versión analizada** | Análisis guardado de una rama y un commit concretos. |
| **HEAD desvinculado** | Versión que apunta a un commit histórico sin rama activa. |
| **Auditoría** | Evaluación de calidad lanzada sobre la versión seleccionada. |
| **Evaluación** | Resultado final de una auditoría: *Completada*, *Parcial* o *Fallida*. |
| **Hallazgo** | Observación con evidencia y estado de verificación. |
| **Evidencia** | Fragmento de código o documento citado por un hallazgo, ligado a la revisión auditada. |
| **Baseline** | Revisión sobre la que se creó la suite. |
| **Commit objetivo** | Revisión contra la que se ejecuta la suite. |
| **Suite de verificación** | Archivo reutilizable generado a partir de los hallazgos del baseline. |
| **Inconcluso** | Hallazgo con evidencia parcial; no es un defecto confirmado. |
| **Sin revisar** | Elemento que no fue revisado; no significa rechazado. |
| **Clon superficial** | Clon que descarga solo la versión más reciente de la rama por defecto. |

---

## 12. Si algo no sale como esperabas

| Situación | Qué hacer |
| --- | --- |
| No ves ningún proyecto | Registra una URL de repositorio desde la pantalla de inicio. |
| Solo aparece una rama y un commit | Desmarca **Clon superficial** en el siguiente registro. |
| No hay versiones analizadas | Pulsa **Analizar** en la cabecera del proyecto. |
| **Analizar** se detiene antes del grafo | Revisa la tarjeta **Contexto arquitectónico** en **Configuración → Agentes** (o en **Auditoría**, según tu instalación), verifica el acceso y vuelve a pulsar **Analizar**. |
| La auditoría quedó **Parcial** | Revisa **Incidentes** y **Cronología**; los resultados útiles se conservan. |
| El informe dice *No se identificaron hallazgos en esta auditoría* | Puede ser un resultado válido. Los hallazgos inconclusos no cuentan como defectos confirmados. |
| Falta configuración antes de auditar | Revisa modelos y credenciales en **Configuración** y vuelve a comprobarlo. |
| No puedes eliminar una credencial *En uso* | Reasigna los agentes que la usan y vuelve a intentarlo. |
| La evidencia no resalta líneas | El archivo puede corresponder a otra revisión; la interfaz lo indica y no muestra resaltados. |
| La suite no produce resultados | Recuerda pulsar **Ejecutar suite de verificación**. |
| La interfaz está en inglés | **Configuración → Preferencias → Idioma → Español**. |
| Quieres borrar un proyecto | **Configuración del proyecto → Eliminar proyecto**. Es irreversible. |
