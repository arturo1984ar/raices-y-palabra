# Raíces y Palabra — Escuela bíblica

Escuela web de 48 unidades, 336 sesiones orientativas, método judío-cristiano y ritmo libre. La clase 1 se desarrolla con lecturas integradas, teoría académica, referencias, conexiones, glosario, ejercicios de recuperación y reflexión. Las restantes sesiones son guías identificadas como tales y se irán desarrollando.

## Programa y aprendizaje

Las fuentes de referencia incluyen El Libro del Pueblo de Dios, Biblia Latinoamericana, Biblia de los Jóvenes, Biblia de Jerusalén y Biblia de Navarra; textos originales, tradición rabínica y Magisterio. Las lecturas integradas de la primera clase son traducciones de estudio propias de los textos originales, no transcripciones de las versiones comerciales. Las fuentes y enlaces se indican junto al contenido.

El progreso se mide por sesiones realizadas; registrar minutos es opcional. Se retiró el temporizador y la edición manual de calificaciones. La primera clase dispone de ocho preguntas objetivas con corrección automática y explicaciones; las respuestas abiertas son reflexiones sin nota. Las copias anteriores conservan los campos históricos de evaluaciones, notas y tiempo. No se presenta la autoevaluación como acreditación ni se bloquea el avance.

## Instalación en celulares (PWA)
En Android, desde Chrome, elegí "Instalar app" o el menú de instalación. En iPhone, Safari > Compartir > Añadir a pantalla de inicio. Tras la primera visita en línea, el contenido estático queda disponible en caché; las fuentes externas requieren Internet. Los avances se sincronizan cuando hay conexión y la sesión está activa.

## Cuentas y sincronización (v3)

La aplicación utiliza Netlify Identity con registro abierto y confirmación de email, y Netlify Database (PostgreSQL) para conservar el progreso por ID de usuario verificado. En cada dispositivo se mantiene una copia local separada por cuenta. El endpoint `/api/progress` exige una identidad autenticada; usa revisiones para detectar escrituras concurrentes, consultas parametrizadas y control de origen. Las notas, trabajos, evaluaciones, vocabulario, conexiones y minutos no se guardan en GitHub. El código y el programa son públicos.

Se puede importar el avance del navegador anterior, únicamente tras confirmarlo desde la cuenta. En conflictos se permite descargar la copia y elegir una versión. El caché de la PWA sólo incluye archivos estáticos; no almacena respuestas de la API. En un dispositivo compartido, cerrar sesión oculta el cuaderno; el almacenamiento local permanece para recuperar cambios pendientes al volver a ingresar con la misma cuenta. No guardar información confidencial, y borrar el almacenamiento del navegador al dejar un dispositivo compartido de forma definitiva (primero descargar/sincronizar).

Despliegue: `npm ci && npm run build`; Netlify aplica las migraciones de `netlify/database/migrations` al desplegar. Habilitar Identity y exigir confirmación de correo desde el panel de Netlify. La autenticación real requiere la URL publicada. `npm test` verifica el programa, el caché, aislamiento local, validación de API y conflicto de revisiones. Verificar la confirmación por email y sincronización entre dispositivos con una cuenta real autorizada.
