# Control de calidad de la reconstrucción

## Comprobaciones verificadas antes de publicar

| Área | Resultado |
| --- | --- |
| Programa | 12 módulos, 48 unidades, 336 sesiones completas, ninguna guía de base pendiente |
| Autoevaluaciones | 1.013 preguntas con respuesta y explicación; se sustituyeron 39 preguntas redundantes por otras del contenido de su clase. Prueba de similitud léxica entre preguntas de la misma sesión |
| Biblia | 73 libros, 1.334 capítulos, 35.807 entradas de versículos; lector integrado y referencias bíblicas con capítulos accesibles |
| Bibliografía | Referencias identificadas y URL HTTPS; 60 URL distintas de la colección académica. Esto no confirma disponibilidad de cada sitio ni exactitud de cada atribución |
| Trabajo integrador | Siete apartados editables durante la unidad 48, separados por cuenta, sin nota, con copia de texto y respaldo JSON compatible con copias anteriores |
| Cuenta y sincronización | Pruebas simuladas de registro, inicio/cierre, aislamiento, reconexión, conflictos, restauración explícita cuando no existe respaldo remoto y bloqueo de pérdida silenciosa ante error de almacenamiento |
| PWA | Pruebas simuladas de instalación, caché estático, exclusión de dominios externos y carga de la Biblia desde caché |
| Distribución | npm run check ejecuta pruebas, construcción local y comprobación HTTP de los recursos estáticos del paquete |

Los casos de autenticación y base de datos usan dobles de prueba; la prueba HTTP sirve archivos de la distribución local, no suplanta los servicios de Netlify.

## Pendientes previos o durante la validación de publicación

Revisión editorial y doctrinal humana de la totalidad del material (no equivale a haber comprobado la estructura o la existencia de capítulos). Contraste punto por punto de las citas, diferencias de versificación entre ediciones y enlaces externos. Prueba visual en navegador real de escritorio y móvil, experiencia de instalación, envío real de correo de confirmación/recuperación y sincronización entre dispositivos con una cuenta de prueba, aplicando la migración y comprobando las opciones de acceso. No presentar la escuela como titulación oficial.

No se ha publicado en Netlify, ni fusionado en producción. Mantener la rama de reconstrucción separada hasta autorización. Ejecutar `npm ci && npm run check` en una copia limpia antes del despliegue. Una vez autorizado, revisar configuración, presupuesto y crédito; realizar una única publicación de la versión validada.
