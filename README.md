# Raíces y Palabra — Escuela bíblica

Aplicación web personal de estudio bíblico con un programa de 48 unidades, 7 sesiones orientativas por unidad (336 en total), método judío-cristiano y ritmo libre. La clase inicial está desarrollada; el resto del programa contiene guías de estudio, lecturas, preguntas de investigación y trabajos, que se podrán profundizar progresivamente.

## Abrir la aplicación
Abrí `index.html` directamente en un navegador moderno. La aplicación es autocontenida y no necesita instalar dependencias.

## Uso con GitHub
Este proyecto es un sitio estático. Puede versionarse en un repositorio GitHub y desplegarse con cualquier alojamiento web estático (por ejemplo, Netlify o GitHub Pages). Serví la carpeta raíz: el punto de entrada es `index.html`. No se requiere compilación, credenciales, servidor ni dependencias. Para una dirección independiente de tu usuario de GitHub, elegí un subdominio neutro del proveedor o un dominio propio.

El progreso se guarda en el almacenamiento local del navegador, no dentro del repositorio. No hay un servidor, cuenta de usuario ni sincronización automática entre dispositivos. Descargar la copia JSON desde Progreso y restaurarla en otro navegador permite transferirlo. No incluyas esas copias personales en un repositorio público.

## Contenido y método
Las fuentes principales son El Libro del Pueblo de Dios, Biblia Latinoamericana, Biblia de los Jóvenes, Biblia de Jerusalén y Biblia de Navarra; también se incluyen Tanaj, Septuaginta, ediciones críticas, tradición rabínica y Magisterio de la Iglesia Católica. Se usan referencias y síntesis originales, no se reproducen ediciones bíblicas completas. Las citas, fechas de las fuentes y diferencias de interpretación deben revisarse durante cada clase.

El código, estilos, estructura y programa están reunidos en `index.html`; podés editarlo sin proceso de compilación. Guardá tus notas y calificaciones, y prepará las respuestas para su corrección por el tutor. La aplicación no asigna automáticamente calificaciones teológicas.

## Privacidad
La aplicación no envía datos a nuestro servidor ni recopila analíticas. Las consultas a bibliotecas externas se abren por decisión del estudiante. Guardá copias de tus avances: borrar datos del navegador también borra las notas locales.

## Instalación en celulares (PWA)
En Android, desde Chrome, elegí "Instalar app" en la escuela (o "Instalar aplicación" en el menú). En iPhone, desde Safari, usá Compartir > Añadir a pantalla de inicio > Abrir como app web. Se abre en modo independiente. Luego de la primera visita en línea, el contenido propio queda disponible sin conexión; las fuentes externas requieren Internet. El progreso sigue guardado en el navegador o el almacenamiento de la app. Exportá una copia antes de instalar o cambiar de dispositivo.

## Cuentas y sincronización (v3)

La aplicación utiliza Netlify Identity con registro abierto y confirmación de email, y Netlify Database (PostgreSQL) para conservar el progreso por ID de usuario verificado. En cada dispositivo se mantiene una copia local separada por cuenta. El endpoint `/api/progress` exige una identidad autenticada; usa revisiones para detectar escrituras concurrentes, consultas parametrizadas y control de origen. Las notas, trabajos, evaluaciones, vocabulario, conexiones y minutos no se guardan en GitHub. El código y el programa son públicos.

Se puede importar el avance del navegador anterior, únicamente tras confirmarlo desde la cuenta. En conflictos se permite descargar la copia y elegir una versión. El caché de la PWA sólo incluye archivos estáticos; no almacena respuestas de la API. En un dispositivo compartido, cerrar sesión oculta el cuaderno; el almacenamiento local permanece para recuperar cambios pendientes al volver a ingresar con la misma cuenta. No guardar información confidencial, y borrar el almacenamiento del navegador al dejar un dispositivo compartido de forma definitiva (primero descargar/sincronizar).

Despliegue: `npm ci && npm run build`; Netlify aplica las migraciones de `netlify/database/migrations` al desplegar. Habilitar Identity y exigir confirmación de correo desde el panel de Netlify. La autenticación real requiere la URL publicada. `npm test` verifica el programa, el caché, aislamiento local, validación de API y conflicto de revisiones. Verificar la confirmación por email y sincronización entre dispositivos con una cuenta real autorizada.
