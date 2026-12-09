"""Spanish editorial scenario content and evidence traceability for the PDF report."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

@dataclass
class Case:
    number: int
    title: str
    input: str
    expected: str
    observed: str
    evidence: list[dict[str, Any]] = field(default_factory=list)
    citation: str = ""
    result: dict[str, Any] = field(default_factory=dict)
    resolved_evidence: list[dict[str, Any]] = field(default_factory=list)


@dataclass
class Scenario:
    feature: str
    spec: str
    name: str
    figure_title: str
    intro: str
    environment: str
    parameters: list[str]
    response: str
    method: str
    modules: str
    procedure: str
    dependencies: str
    cases: list[Case]
    evidence_intro: str = "Se incluyen las capturas necesarias para respaldar los estados descritos."


def ev(filename: str, caption: str, crop: tuple[int, int, int, int] | None = None) -> dict[str, Any]:
    result: dict[str, Any] = {"file": filename, "caption": caption}
    if crop:
        result["crop"] = crop
    return result


def case(number: int, title: str, input_text: str, expected: str, observed: str,
         evidence: list[dict[str, Any]] | None = None, citation: str = "") -> Case:
    return Case(number, title, input_text, expected, observed, evidence or [], citation)


SCENARIOS: list[Scenario] = [
    Scenario(
        feature="home", spec="home.spec.ts", name="Inicio y registro de proyectos",
        figure_title="Inicio, registro y acciones sobre el proyecto",
        intro="Se evaluó la pantalla inicial de proyectos, la validación observable del campo de URL, el fijado de un proyecto y la navegación a su detalle.",
        environment="La pantalla Home muestra un proyecto sintético e incorpora el campo Repository URL, la opción Shallow clone, el botón Register project, el listado y las acciones Pin project e Inspect.",
        parameters=[
            "Campo Repository URL vacío.",
            "URL sintética válida: https://github.com/e2e-owner/e2e-sandbox (solo se comprobó que habilitó el botón; no se envió el registro).",
            "URL inválida: not a url at all.",
            "Botones Register project, Pin project, Unpin project e Inspect.",
        ],
        response="La interfaz obtiene la lista de proyectos mediante el módulo de proyectos. El formulario solicita el registro al backend; ante la URL inválida, la pantalla presentó una alerta observable. La suite no verificó una llamada externa a GitHub.",
        method="Se aplicó partición de equivalencia al contrastar el campo vacío, una URL con formato GitHub y una cadena inválida; así se comprobó la habilitación del control y la respuesta ante la entrada no válida. Las acciones de fijado y navegación se verificaron como cambios de estado observables.",
        modules="HomePage, ProjectRegistrationForm, ProjectList, ProjectCard y el mecanismo de notificaciones Toast; servicios de proyectos del backend. La prueba no confirmó el alta exitosa de un repositorio.",
        procedure="Se abrió la pantalla inicial, se verificaron el proyecto de prueba y el control de registro, se introdujeron los valores definidos por cada condición y se observaron la habilitación, alerta, persistencia del pin tras recargar y navegación. El registro se automatizó con Playwright.",
        dependencies="Depende del proyecto e2e-owner/e2e-sandbox, preparado en estado READY. La condición de navegación conduce al detalle cubierto en los Escenarios 2 y 3. Cada prueba usa el mismo entorno sintético preparado; no requiere ejecutar antes otra prueba.",
        cases=[
            case(1, "lists the seeded project with READY badge", "Se abrió Home con el proyecto sintético previamente preparado.", "el listado mostrara e2e-owner/e2e-sandbox y el estado READY", "el botón del proyecto y el estado READY estuvieron visibles", [ev("final-state.png", "Listado inicial con el proyecto sintético en estado READY.")]),
            case(2, "register button is disabled while the URL is empty", "Se dejó Repository URL vacío y, después, se ingresó https://github.com/e2e-owner/e2e-sandbox.", "Register project estuviera deshabilitado con el campo vacío y habilitado después de introducir la URL", "el botón presentó ambos estados esperados; no se pulsó para registrar la URL válida", [ev("final-state.png", "Formulario tras introducir la URL sintética válida; la prueba también comprobó el estado deshabilitado inicial.")]),
            case(3, "registering an invalid URL reports a backend error as a toast", "Se ingresó not a url at all y se pulsó Register project.", "la aplicación presentara una alerta cuyo texto incluyera una referencia a GitHub", "la alerta apareció y el mensaje incluyó la referencia a github verificada por la prueba; no se transcribe el texto íntegro", [ev("invalid-url-toast.png", "Alerta visible tras enviar la URL inválida, después de estabilizar la animación de entrada.", (760, 530, 500, 170))]),
            case(4, "pinning persists across a reload", "Se pulsó Pin project, se recargó la pantalla y luego se restauró el estado inicial pulsando Unpin project.", "el proyecto permaneciera fijado tras recargar y la acción inversa devolviera el control Pin project", "se verificó Unpin project después de recargar y Pin project después de deshacer el fijado; la captura seleccionada respalda el estado fijado posterior a la recarga", [ev("pinned-project-after-reload.png", "Proyecto fijado y acción Unpin project disponible después de recargar.")]),
            case(5, "inspect opens the project detail page", "Se pulsó Inspect sobre el proyecto del listado.", "la ruta del navegador cambiara al detalle del proyecto de prueba, cuyo identificador era 1", "la URL final fue /projects/1. No se dispone de una captura que muestre la barra de direcciones"),
        ],
    ),
    Scenario(
        feature="project-overview", spec="project-overview.spec.ts", name="Resumen del proyecto",
        figure_title="Identidad, revisión y acceso a auditorías desde el resumen",
        intro="Se examinó el resumen del proyecto para comprobar la identidad del repositorio, los controles de operación visibles, la revisión aplicada y el acceso al historial de auditorías.",
        environment="Se accedió al detalle del proyecto de prueba, en la sección Overview. La pantalla expone identidad, estado, controles Sync y Analyze, selección de versión y región Audits.",
        parameters=["Identificador de proyecto de prueba 1.", "Versión main y hash corto f82a056.", "Enlace Audits del resumen."],
        response="ProjectDetailPage presenta los datos del proyecto y el resumen de auditorías. El enlace Audits navega a la pantalla de historial (Escenario 5). Los botones Sync y Analyze solo se comprobaron como visibles.",
        method="Se realizaron comprobaciones funcionales de la información y controles visibles, además de una verificación de transición por navegación al historial. No se ejecutaron Sync ni Analyze.",
        modules="ProjectDetailPage, ProjectHeader, ProjectAuditSummary, VersionSelector y la navegación del proyecto; lectura de proyecto/versiones y auditorías del backend.",
        procedure="Se abrió /projects/1, se verificaron identidad, estado y controles, se comprobó la revisión main con hash corto y se siguió el enlace de auditorías hasta su ruta.",
        dependencies="Requiere el proyecto sintético READY y la versión main creada por el fixture. El enlace se relaciona con el historial documentado en el Escenario 5. No requiere sincronizar ni analizar el repositorio.",
        cases=[
            case(1, "shows repository identity, sync and analysis controls", "Se abrió el detalle del proyecto en Overview.", "se mostraran el encabezado e identidad e2e-owner/e2e-sandbox, el estado READY y los controles Sync y Analyze", "el encabezado, la identidad, el estado READY y ambos controles estuvieron visibles", [ev("final-state.png", "Vista Overview con identidad y controles; la misma captura muestra la rama y el hash de la condición 2.")]),
            case(2, "applied version line identifies main at its short hash", "Se consultó la línea de versión aplicada del proyecto.", "se identificara la rama main y el prefijo de siete caracteres f82a056", "la línea de versión mostró main y el hash corto f82a056", citation="Ilustración 2(a)"),
            case(3, "audit summary routes to the audits section", "Se pulsó el enlace Audits dentro de la región de resumen de auditorías.", "la URL navegara a /projects/1/audits", "la URL final coincidió con la sección de auditorías", [ev("final-state.png", "Historial abierto desde Audits; la captura se recortó para destacar el destino de la navegación.", (250, 130, 980, 550))]),
        ],
    ),
    Scenario(
        feature="project-navigation", spec="project-navigation.spec.ts", name="Navegación del proyecto y consulta de archivos",
        figure_title="Secciones del proyecto y contenido de archivos",
        intro="Se verificó la navegación entre secciones del detalle del proyecto, el tratamiento de una ruta desconocida y la lectura de dos archivos del repositorio sintético.",
        environment="El detalle dispone de navegación Overview, Files y Audits. En Files se presenta el árbol del repositorio y controles para abrir recursos.",
        parameters=["Secciones Overview, Files y Audits.", "Ruta desconocida /projects/1/this-section-does-not-exist.", "Archivos README.md y src/index.ts."],
        response="ProjectSidebar y el enrutamiento de ProjectDetailPage muestran la sección seleccionada. La vista de archivos solicita el árbol y el contenido al servicio de repositorios; la prueba verifica únicamente los recursos indicados.",
        method="Se efectuó una comprobación funcional de navegación entre secciones y de selección de archivos. Para la ruta desconocida se contrastó la decisión observable de fallback a Overview; en las consultas de archivos se verificó el texto presentado.",
        modules="ProjectDetailPage, ProjectSidebar, DirectoryTree, CodeViewer y los hooks de árbol y archivo del proyecto; servicio de lectura de repositorio del backend.",
        procedure="Se abrió /projects/1 y se siguieron las secciones indicadas. Para las variantes de archivos se seleccionaron README.md o src/index.ts y se comprobó el texto mostrado. Para la ruta desconocida se observó el fallback a Overview.",
        dependencies="Depende del repositorio Git sintético con README.md y src/index.ts. No modifica archivos. Los cambios de ruta se verifican independientemente, sin requerir que otro test se ejecute primero.",
        evidence_intro="Las aserciones de URL acreditan la secuencia de navegación y el fallback. Las capturas se limitan a los estados finales de consulta de archivos: no hay una captura que muestre cada transición de sección o la barra de direcciones.",
        cases=[
            case(1, "sidebar switches between sections", "Desde Overview se seleccionaron Files, Audits y nuevamente Overview.", "cada selección cambiara la URL y, en Files, estuviera visible README.md", "se recorrieron las rutas Files, Audits y Overview y README.md quedó visible en Files. No se dispone de capturas de cada transición"),
            case(2, "an unknown section falls back to the overview", "Se navegó directamente a /projects/1/this-section-does-not-exist.", "la ruta volviera al detalle raíz y Overview quedara como sección actual", "la URL volvió al detalle y Overview quedó como sección actual. La captura de esa vista sería idéntica a la de la condición 1 y no se duplica"),
            case(3, "opening a file shows its content", "En Files se seleccionó README.md.", "el contenido visible incluyera Veraud E2E sandbox", "el visor mostró el texto Veraud E2E sandbox", [ev("final-state.png", "Contenido consultado de README.md.")]),
            case(4, "the files section shows src/index.ts content", "En Files se expandió src y se seleccionó index.ts.", "el contenido visible incluyera releaseNotes", "el visor mostró releaseNotes", [ev("final-state.png", "Contenido consultado de src/index.ts.")]),
        ],
    ),
    Scenario(
        feature="architecture-context", spec="architecture-context.spec.ts", name="Consulta del contexto arquitectónico parcial",
        figure_title="Estado parcial y cobertura del contexto arquitectónico",
        intro="Se consultó el contexto arquitectónico guardado para la revisión main y se verificó la presentación de un resultado parcial con categorías cubiertas y pendientes.",
        environment="Desde el detalle del proyecto se abrió Architecture Context. El escenario leyó un artefacto sintético ya persistido para el commit main; no solicitó una nueva generación al agente.",
        parameters=["Proyecto sintético con id 1.", "Revisión main, commit f82a056a9bfe45cb179e2670851358c2fb05fd1d.", "Artefacto de contexto parcial preparado previamente, con el motivo coverage_context_exhausted."],
        response="ProjectDetailPage solicita la disponibilidad y contenido del contexto guardado al backend; ArchitectureContextCard y sus vistas presentan estado, progreso y conocimiento. La prueba no evaluó la calidad semántica del análisis.",
        method="Se efectuó una comprobación funcional de un estado parcial previamente preparado, verificando cómo se presentaron su motivo, progreso y categorías. No se comparó con una ejecución que generara cobertura completa.",
        modules="ProjectDetailPage, ArchitectureContextCard, ArchitectureContextCoverage, ArchitectureContextKnowledgeExplorer y hooks de disponibilidad/lectura; controlador de calidad del backend para el contexto arquitectónico.",
        procedure="Se abrió la sección Architecture Context y se verificaron el estado parcial, el motivo, el progreso accesible y los elementos Gateway y Relationships.",
        dependencies="Depende del artefacto ArchitectureContextArtifact y la versión main insertados por el fixture E2E. La ejecución no lanzó el agente de contexto ni depende de llamadas a proveedor. Es un escenario independiente, no una condición previa para los demás.",
        cases=[case(1, "renders partial coverage distinctly from completed coverage assessment", "Se abrió el contexto guardado para el proyecto y se examinó su indicador de cobertura.", "el estado partial/Partial, Coverage context exhausted, un progreso aria-valuenow de 14, Gateway y Relationships fueran observables", "la interfaz presentó esos estados y el progreso de 1 de 7 áreas. El resultado procedía de la fixture y no se generó durante la prueba", [ev("final-state.png", "Contexto parcial: 1/7 áreas cubiertas, motivo de agotamiento y categorías visibles.", (250, 130, 980, 560))])],
    ),
    Scenario(
        feature="audit-history", spec="audit-history.spec.ts", name="Historial, filtros y detalle de auditorías",
        figure_title="Listado, filtros y rutas de resultados de auditoría",
        intro="Se examinó el listado sintético de auditorías, sus filtros por estado, una ruta de detalle y el fallback de un enlace profundo a la pestaña de revalidación.",
        environment="La sección Audits del proyecto muestra filas de ejecución, enlaces de detalle y pestañas All, Failed y Completed. En la ejecución completa, las pruebas de cancelación se ejecutaron antes que las de historial. Por eso, #6 figura como Cancelled en la ilustración 5(a), aunque la fixture la preparó inicialmente como Running. La prueba de listado verifica las cinco filas y sus enlaces, no el estado de cada una.",
        parameters=["Ejecuciones preparadas en la fixture: en curso #1 y #6, completadas conjuntas #2/#3 y fallida #4.", "Filtros All, Failed y Completed.", "Ruta /projects/1/audits/2 y parámetro tab=revalidation."],
        response="El historial obtiene filas de auditoría del backend y muestra filtros y enlaces. La ruta de detalle renderiza QualityAuditResults; el parámetro de pestaña no reconocida se resuelve en la interfaz como General Overview.",
        method="Se aplicó un enfoque basado en la técnica de decisiones según el filtro seleccionado y el parámetro de pestaña: las filas variaron por estado y una pestaña no disponible volvió a General Overview.",
        modules="QualityAudits, QualityAuditResults, navegación de ProjectDetailPage y servicio/controlador de calidad del backend.",
        procedure="Se abrió el historial, se comprobaron filas y enlaces, se aplicaron Failed, Completed y All, se abrió el detalle de la ejecución #2 y se cargó su ruta con tab=revalidation.",
        dependencies="Requiere las filas y evaluaciones sintéticas de la fixture común. En la ejecución completa, los casos de cancelación del Escenario 6 precedieron al historial y modificaron el estado de #6; la lectura del historial se realizó después. Al ejecutar una funcionalidad por separado, el runner vuelve a preparar la fixture.",
        cases=[
            case(1, "lists the seeded audit rows with their badges", "Se abrió /projects/1/audits con el conjunto sintético de auditorías.", "se mostraran cinco filas/enlaces y la auditoría conjunta figurara en dos filas Maintainability + Security", "el historial presentó cinco filas y enlaces; Maintainability + Security ocupó dos filas. #6 figura Cancelled porque su cancelación se confirmó antes en esta misma ejecución; la condición 2 del Escenario 6 muestra su estado Running previo (Ilustración 6(c)). La prueba de listado no verifica el estado de cada fila", [ev("final-state.png", "Historial completo después de la cancelación confirmada de #6; la fila aparece Cancelled.", (250, 130, 980, 550))]),
            case(2, "filters by status", "Se seleccionaron, en secuencia, Failed, Completed y All.", "Failed dejara una fila, Completed dos filas y All cinco filas", "el historial mostró 1 fila con Failed, 2 con Completed y 5 con All; también aparecieron los enlaces de las filas fallida y conjunta", [ev("failed-audits-filter.png", "Filtro Failed: una auditoría fallida.", (250, 135, 980, 340)), ev("completed-audits-filter.png", "Filtro Completed: dos filas de la auditoría conjunta.", (250, 135, 980, 400))], citation="Ilustración 5(a)"),
            case(3, "audit detail route renders for a completed audit", "Se abrió /projects/1/audits/2.", "el encabezado del detalle identificara la auditoría #2", "el encabezado del detalle identificó la auditoría #2", [ev("final-state.png", "Detalle de auditoría #2. Esta captura es también representativa de la vista resultante de la condición 4.", (250, 75, 980, 420))]),
            case(4, "hidden revalidation deep link falls back to the general results tab", "Se abrió la ruta de detalle con ?tab=revalidation.", "General Overview quedara seleccionada y la pestaña Revalidation no apareciera", "General Overview quedó seleccionada y Revalidation no apareció. La imagen no muestra el parámetro de URL, cuya respuesta se comprobó mediante la navegación", citation="Ilustración 5(d)"),
        ],
    ),
    Scenario(
        feature="audit-cancellation", spec="audit-cancellation.spec.ts", name="Acciones de cancelación de auditorías",
        figure_title="Confirmación, descarte y respuesta a la cancelación",
        intro="Se comprobó la confirmación de cancelación para dos auditorías en curso y la ausencia de la acción en una suite de agente y una auditoría completada.",
        environment="Execution Explorer se abre desde el botón Executions del detalle del proyecto. El panel presenta ejecuciones con estados distintos y, cuando corresponde, Cancel audit.",
        parameters=["Auditoría en curso #1 y auditoría en curso #6.", "Acciones Cancel audit, Keep running y Confirm cancellation.", "Suite de verificación #7 y auditoría conjunta completada #2."],
        response="Execution Explorer presenta el estado y solicita al backend la cancelación cuando se confirma. La prueba observó la respuesta de la interfaz; no verificó persistencia duradera después de cerrar o recargar el panel.",
        method="Se aplicó un enfoque basado en la técnica de decisiones: se comparó la disponibilidad de cancelación según el tipo y estado de ejecución y se comprobaron las opciones del diálogo, mantener o confirmar la cancelación.",
        modules="ExecutionExplorerModal, ExecutionList, ExecutionInspector y acciones del monitor de auditorías; endpoint de cancelación de agent-execution.",
        procedure="Se abrió Execution Explorer, se seleccionó una ejecución, se comprobó la presencia/ausencia de Cancel audit y, en los dos casos en curso, se abrió la confirmación y se eligió Keep running o Confirm cancellation.",
        dependencies="Depende de las ejecuciones sintéticas #1, #2, #6 y #7, preparadas con estados distintos. Cada prueba selecciona explícitamente una ejecución; no se requiere ejecutar primero el escenario de historial.",
        cases=[
            case(1, "keeping a running audit dismisses confirmation without requesting cancellation", "Se abrió la confirmación de la auditoría en curso #1 y se eligió Keep running.", "el diálogo se cerrara, la ejecución siguiera mostrando Running y Cancel audit continuara disponible", "el diálogo se cerró, Running permaneció visible y Cancel audit continuó disponible", [ev("cancellation-confirmation.png", "Confirmación abierta antes de elegir Keep running.", (390, 170, 500, 390)), ev("running-audit-cancellation-dismissed.png", "Diálogo descartado y ejecución aún marcada Running.", (250, 125, 980, 540))]),
            case(2, "a running audit shows the cancel action and asks for confirmation", "En la auditoría en curso #6 se pulsó Cancel audit y luego Confirm cancellation.", "la acción de cancelación estuviera disponible antes de confirmar y dejara de mostrarse después", "la confirmación apareció y el botón ya no estuvo en el panel tras confirmar. En la captura posterior, #6 figura Cancelled; no se comprobó su estado después de recargar", [ev("cancellation-confirmation.png", "Auditoría #6 todavía Running antes de confirmar la cancelación.", (390, 170, 500, 390)), ev("confirmed-cancellation-action-removed.png", "Después de confirmar, #6 aparece Cancelled y la acción ya no está disponible.", (250, 125, 980, 540))]),
            case(3, "agents cannot be cancelled", "Se seleccionó Verification Suite #7.", "no apareciera Cancel audit", "Cancel audit no estuvo presente en el detalle", [ev("final-state.png", "Detalle de suite de agente sin acción de cancelar auditoría.")]),
            case(4, "completed audits are not cancellable", "Se seleccionó la auditoría conjunta Maintainability + Security completada #2.", "no apareciera Cancel audit", "Cancel audit no estuvo presente en el detalle", [ev("final-state.png", "Detalle de la auditoría conjunta completada sin acción de cancelación.")]),
        ],
    ),
    Scenario(
        feature="execution-explorer", spec="execution-explorer.spec.ts", name="Explorador de ejecuciones",
        figure_title="Listado, filtros, detalle y jerarquía de ejecuciones",
        intro="Se evaluó el panel Execution Explorer: su apertura, pestañas, filas y estados; el detalle de ejecuciones con registros de invocación de distintas estructuras; el cambio de idioma y el redimensionamiento del panel jerárquico.",
        environment="El explorador se abre desde Executions en la página de detalle. Incluye pestañas All executions, Audits y Standalone agents, filtros de estado y un inspector de la ejecución seleccionada.",
        parameters=["Ejecuciones sintéticas #1, #2, #4, #5 y #7.", "Pestañas de tipo de ejecución y filtros de estado.", "Selección de ejecución, flechas derecha del teclado para ampliar el panel y preferencia de idioma español."],
        response="El backend proporciona las filas y los registros de invocación; ExecutionExplorerModal compone la lista y el inspector. ExecutionTree presenta relaciones jerárquicas entre registros cuando existen. La prueba observa estructuras y mensajes de estado, no valida su contenido semántico.",
        method="Se comprobaron los estados y tipos de ejecución que determinan las filas, los filtros y la presentación de jerarquías. También se verificó la transición de ancho del panel y su conservación tras recargar, junto con el cambio de etiquetas al seleccionar español.",
        modules="ExecutionExplorerModal, ExecutionList, ExecutionInspector, ExecutionNodeDetail, ExecutionTree y proveedor de ejecuciones; servicios del backend de agent-execution.",
        procedure="Se abrió el panel, se observaron pestañas y filas, se seleccionaron ejecuciones de distinto estado/tipo, se verificaron alertas y jerarquías, se redimensionó con ArrowRight y se recargó para comprobar el ancho persistido. Una prueba cambió el idioma a español antes de navegar.",
        dependencies="Depende de filas de ejecución y registros de invocación sintéticos en estados running, completed, failed y partial; incluye un agente sin hijos y una suite con registros jerárquicos. La prueba de idioma establece español en el almacenamiento local del contexto de página. No existe orden funcional requerido entre estos tests.",
        cases=[
            case(1, "opens with its tabs and the seeded executions", "Se abrió Execution Explorer desde el detalle del proyecto.", "el panel, sus tres pestañas de tipo, filtros de estado y lista de ejecuciones estuvieran visibles", "el panel, las pestañas, los filtros y la lista aparecieron en pantalla", [ev("final-state.png", "Explorador abierto con pestañas, filtros y lista.")]),
            case(2, "shows every seeded execution row", "Se consultó la lista con ejecuciones sintéticas de auditoría, contexto arquitectónico y suite de verificación.", "se mostraran las filas Maintainability #1, Maintainability + Security #2, Maintainability #4, Architecture Context y Verification Suite", "las cinco filas requeridas estuvieron visibles", [ev("final-state.png", "Filas de ejecuciones sintéticas disponibles en el explorador.")]),
            case(3, "standalone agents tab excludes audits", "Se seleccionó la pestaña Standalone agents.", "la auditoría Maintainability #1 no apareciera y sí aparecieran Architecture Context y Verification Suite", "Maintainability #1 no figuró; Architecture Context y Verification Suite sí estuvieron visibles", [ev("final-state.png", "Pestaña de agentes independientes con auditorías excluidas.")]),
            case(4, "failed audit shows its error receipts when selected", "Se seleccionó la auditoría Maintainability #4 con estado Failed.", "se mostrara un elemento alert y Failed, sin acción Cancel audit", "la alerta y el estado Failed fueron visibles, y Cancel audit no apareció; no se comprobó el texto íntegro del error", [ev("failed-audit-alert.png", "Alerta del detalle de auditoría fallida; el texto se presenta sanitizado.")]),
            case(5, "an agent without nested receipts renders detail without a hierarchy", "Se seleccionó Architecture Context #5, que en la fixture tiene un registro de invocación sin hijos.", "se mostrara su encabezado y no hubiera separador/jerarquía", "el encabezado estuvo visible y no se presentó un separador jerárquico", [ev("final-state.png", "Detalle de Architecture Context sin panel jerárquico.")]),
            case(6, "verification suite renders its generator receipts", "Se seleccionó Verification Suite #7.", "aparecieran Finding test generation, Testability probe y un separador del árbol", "se verificaron los dos registros de invocación relacionados y un separador", [ev("verification-suite-agent-tree.png", "Árbol con las etapas de generación de pruebas y testabilidad.")]),
            case(7, "tree pane widens and persists across reloads", "Se amplió dos veces con ArrowRight y se recargó la página para volver a abrir la ejecución #1.", "el panel se ampliara y su ancho tras recargar difiriera como máximo un píxel del valor ampliado", "el ancho aumentó y la comparación después de recargar cumplió la tolerancia de 1 px", [ev("resized-agent-tree-pane.png", "Panel jerárquico después de ampliarlo con el teclado."), ev("agent-tree-pane-after-reload.png", "Ancho del panel después de recargar y volver a abrir la ejecución.")]),
            case(8, "spanish locale renders the explorer in Spanish", "Se fijó el idioma español antes de navegar y se abrió el explorador.", "el diálogo y las pestañas Todas las ejecuciones y Auditorías estuvieran en español", "el diálogo y ambas pestañas se presentaron en español", [ev("final-state.png", "Explorador de ejecuciones con etiquetas en español.")]),
        ],
    ),
    Scenario(
        feature="settings", spec="settings.spec.ts", name="Configuración de la aplicación",
        figure_title="Secciones de configuración, proveedores y agente",
        intro="Se verificó la pantalla Settings, la lista de proveedores presentada por el editor al añadir un modelo y la presencia del agente maintainability.",
        environment="Settings se abre desde la navegación global y ofrece pestañas Agents, Audit, Models & credentials y Preferences.",
        parameters=["Botón Settings y pestañas de configuración.", "Botón Add model y selector de proveedor.", "Agente maintainability en Agents."],
        response="SettingsPage obtiene el catálogo de proveedores y muestra opciones en el editor; AgentsSettings presenta la configuración disponible. La prueba no guardó modelos ni credenciales ni invocó proveedores.",
        method="Se realizaron comprobaciones funcionales de las secciones, opciones de proveedor y agente visible. Se comprobó qué opciones presenta el editor al abrirlo; la prueba no guardó un modelo ni evaluó persistencia.",
        modules="SettingsPage, AgentsSettings, editor de modelos/proveedores, useAiProviders y los componentes de selección de la interfaz.",
        procedure="Se abrió Settings, se comprobaron las cuatro pestañas, se abrió Add model y su selector de proveedor, y se inspeccionó Agents para localizar maintainability.",
        dependencies="Depende del catálogo de proveedores y del agente maintainability preparados por la fixture. No crea ni edita información; no requiere credenciales funcionales ni conexión a proveedores externos.",
        cases=[
            case(1, "opens with the settings tablist and all four tabs", "Se abrió Settings desde Home.", "se vieran Agents, Audit, Models & credentials y Preferences", "las cuatro pestañas estuvieron visibles", [ev("final-state.png", "Pestañas disponibles en Settings.")]),
            case(2, "models editor lists the seeded providers through the API", "Se abrió Models & credentials, Add model y Select a provider.", "se ofrecieran OpenAI, Anthropic, Google y Groq como opciones", "las cuatro opciones fueron visibles; no se seleccionó/guardó un modelo", [ev("model-editor-providers.png", "Opciones de proveedor visibles dentro del editor Add model.", (385, 225, 520, 330))]),
            case(3, "agents pane shows the seeded maintainability agent", "Se abrió la pestaña Agents.", "el panel mostrara una entrada con maintainability", "el nombre del agente apareció en el panel", [ev("final-state.png", "Panel Agents con el agente maintainability visible.")]),
        ],
    ),
    Scenario(
        feature="user-manual", spec="user-manual.spec.ts", name="Consulta y navegación del manual de usuario",
        figure_title="Búsqueda del manual, recuperación y navegación",
        intro="Se examinó el explorador del manual en español, incluyendo una búsqueda sin coincidencias, la recuperación al limpiar el campo, la selección de secciones y el acceso a la página completa.",
        environment="El botón Manual de usuario abre un diálogo con índice, lector de sección y campo de búsqueda. La página completa se abre en /ayuda.",
        parameters=["Idioma español aplicado al contexto del navegador.", "Consulta sin coincidencias: no existe ninguna sección con este texto.", "Consulta suite.", "Secciones Auditorías e Suite de verificación; botón Abrir manual completo."],
        response="HelpModal filtra las secciones cargadas desde el contenido de ayuda de la aplicación y permite navegar a HelpPage. No se identificaron servicios externos necesarios para estas acciones.",
        method="Se aplicó partición de equivalencia al contrastar la consulta sin coincidencias con la búsqueda suite, que encontró Suite de verificación y excluyó Inicio rápido del índice. También se comprobó la selección de sección y la navegación del diálogo a la página completa.",
        modules="HelpModal, HelpPage, HelpContent y recursos de contenido del espacio de nombres help; idioma gestionado por el contexto de la interfaz.",
        procedure="Se abrió el diálogo, se introdujo cada consulta, se comprobó el índice/lector, se limpió la consulta para observar la recuperación y, en el segundo flujo, se seleccionó una sección y se abrió el manual completo.",
        dependencies="Depende del contenido de manual incluido con la aplicación y del idioma español establecido por el test en localStorage. No depende de proveedores, datos del proyecto ni servicios de auditoría.",
        cases=[
            case(1, "empty search shows a recoverable no-results state", "En español se buscó no existe ninguna sección con este texto y después se limpió el campo.", "se mostrara No hay secciones que coincidan con la búsqueda y, al limpiar, regresara 1. Inicio rápido", "apareció el mensaje sin coincidencias y, al limpiar la consulta, volvió a mostrarse el encabezado Inicio rápido", [ev("search-no-results.png", "Estado del índice sin coincidencias para la consulta introducida."), ev("search-cleared-recovery.png", "Sección inicial de nuevo disponible después de limpiar la búsqueda.")]),
            case(2, "searches the user guide by section and opens the full page", "Se abrió 4. Auditorías, se buscó suite, se seleccionó 6. Suite de verificación y se pulsó Abrir manual completo.", "el contador inicial indicara 1 de 8 y, al seleccionar, se abriera 4. Auditorías; la búsqueda suite mostrara 6. Suite de verificación y ocultara 1. Inicio rápido; después, el lector abriera la sección 6 y el manual completo navegara a /ayuda con el enlace #quickstart", "el lector mostró 1 de 8 y 4. Auditorías; la búsqueda suite dejó visible Suite de verificación y ocultó Inicio rápido. Luego se abrió la sección 6 y la página /ayuda mostró Manual de usuario; el diálogo se cerró y el enlace apuntó a #quickstart", [ev("filtered-manual-section.png", "Sección Suite de verificación después de filtrar y seleccionarla."), ev("full-manual-page.png", "Manual completo en /ayuda con el enlace a Inicio rápido.")]),
        ],
    ),
]
