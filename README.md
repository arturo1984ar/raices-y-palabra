# Raíces y Palabra — Escuela bíblica

Escuela web de 48 unidades, 336 sesiones orientativas, método judío-cristiano y ritmo libre. Las cuatro unidades del primer módulo contienen sus siete clases desarrolladas, 28 sesiones en total. Los módulos 2 a 12 cuentan además con 308 materiales de estudio de base (un marco histórico y teológico por unidad, síntesis de pasajes, explicación específica, práctica y autoevaluación). No quedan sesiones solamente con guías vacías: las 336 cuentan con contenido de estudio. No se considera concluida la revisión académica ni la ampliación de lecturas. El contenido nuevo está separado de la interfaz en `academic-content.js` y los archivos `academic-module-XX.js`. Cada nueva clase incorpora introducción, objetivos, pasajes seleccionados, formación, actividades, fuentes y autoevaluación.

## Programa y aprendizaje

Las fuentes de referencia incluyen El Libro del Pueblo de Dios, Biblia Latinoamericana, Biblia de los Jóvenes, Biblia de Jerusalén y Biblia de Navarra; textos originales, tradición rabínica y Magisterio. Las lecturas nuevas son redacciones didácticas de pasajes seleccionados, no transcripciones de las versiones comerciales ni traducciones oficiales. Las referencias permiten contrastar con las ediciones de la biblioteca. Las fuentes y enlaces se indican junto al contenido.

El progreso se mide por sesiones realizadas, sin temporizador, objetivos de dedicación ni registro de minutos. Se mantienen los datos históricos de tiempo solo por compatibilidad con copias anteriores. Las clases avanzadas y los materiales de base disponen de preguntas objetivas con corrección automática y explicaciones; las respuestas abiertas son reflexiones sin nota. Los intentos de cada sesión se guardan independientemente. Las copias anteriores conservan los campos históricos de evaluaciones, notas y tiempo. No se presenta la autoevaluación como acreditación ni se bloquea el avance.

## Instalación en celulares (PWA)
En Android, desde Chrome, elegí "Instalar app" o el menú de instalación. En iPhone, Safari > Compartir > Añadir a pantalla de inicio. Tras la primera visita en línea, el contenido estático queda disponible en caché; las fuentes externas requieren Internet. Los avances se sincronizan cuando hay conexión y la sesión está activa.

## Cuentas y sincronización (v3)

La aplicación utiliza Netlify Identity con registro abierto y confirmación de email, y Netlify Database (PostgreSQL) para conservar el progreso por ID de usuario verificado. En cada dispositivo se mantiene una copia local separada por cuenta. El endpoint `/api/progress` exige una identidad autenticada; usa revisiones para detectar escrituras concurrentes, consultas parametrizadas y control de origen. Las notas, trabajos, evaluaciones, vocabulario, conexiones y minutos no se guardan en GitHub. El código y el programa son públicos.

Se puede importar el avance del navegador anterior, únicamente tras confirmarlo desde la cuenta. En conflictos se permite descargar la copia y elegir una versión. El caché de la PWA sólo incluye archivos estáticos; no almacena respuestas de la API. En un dispositivo compartido, cerrar sesión oculta el cuaderno; el almacenamiento local permanece para recuperar cambios pendientes al volver a ingresar con la misma cuenta. No guardar información confidencial, y borrar el almacenamiento del navegador al dejar un dispositivo compartido de forma definitiva (primero descargar/sincronizar).

Despliegue: `npm ci && npm run build`; Netlify aplica las migraciones de `netlify/database/migrations` al desplegar. Habilitar Identity y exigir confirmación de correo desde el panel de Netlify. La autenticación real requiere la URL publicada. `npm test` verifica el programa, el caché, aislamiento local, validación de API y conflicto de revisiones. Verificar la confirmación por email y sincronización entre dispositivos con una cuenta real autorizada.

## Reconstrucción académica (rama de trabajo)

Estado: 336 de 336 sesiones con contenido (28 clases avanzadas de unidades 1–4 y 308 materiales de base de unidades 5–48). No quedan guías sin contenido. Las 308 sesiones de base todavía no alcanzan el nivel de desarrollo de las 28 clases avanzadas. Los materiales de base tienen síntesis de pasajes y requieren ampliar las lecturas íntegras, la bibliografía académica, la profundidad y revisión editorial. No publicar ni fusionar en `main` hasta terminar el contenido, revisar las referencias y probar registro, sincronización, caché, navegación y construcción completa. Las lecturas seleccionadas requieren revisión editorial y contraste de las referencias antes de publicación.
