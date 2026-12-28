# Control de calidad de la reconstrucción

## Comprobaciones verificadas antes de publicar

| Área | Resultado |
| --- | --- |
| Programa | 12 módulos, 48 unidades, 336 sesiones completas, ninguna guía de base pendiente |
| Autoevaluaciones | 1.013 preguntas con respuesta y explicación; se sustituyeron 39 preguntas redundantes por otras del contenido de su clase. Prueba de similitud léxica entre preguntas de la misma sesión |
| Biblia | 73 libros, 1.334 capítulos, 35.807 entradas de versículos; lector integrado y referencias bíblicas con capítulos accesibles; 41 grupos de lecturas redundantes fusionados y siete referencias fuera de rango corregidas |
| Bibliografía | 309 fuentes con página consultada (incluidas fichas/resúmenes), cero fichas únicamente indexadas, 48 guías por unidad, 29 referencias complementarias comentadas y cobertura comprobada en las 336 clases |
| Profundizaciones | 85 notas en las 48 unidades, 180 grupos de lecturas adicionales, fuentes específicas; cuarta ronda con 20 notas doctrinales nuevas |
| Concordancias | 114 bloques contextuales pendientes resueltos; 77 capítulos cotejados en la cuarta ronda. 1.589 bloques de lecturas del contenido académico modular y 181 bloques complementarios, sin referencias ausentes ni bloques contextuales pendientes. 607 de esos bloques tienen concordancia cotejada explícitamente; los restantes emplean numeración ordinaria |
| Historia bíblica transversal | 18 expedientes en cinco períodos, conectados con las 48 unidades; 47 grupos de lecturas / 83 bloques sin referencias faltantes ni contextuales pendientes; fuentes, límites de la evidencia y ejercicios; carga de pasajes bajo demanda |
| Trabajo integrador | Siete apartados editables durante la unidad 48, separados por cuenta, sin nota, con copia de texto y respaldo JSON compatible con copias anteriores |
| Cuenta y sincronización | Pruebas simuladas de registro, inicio/cierre, aislamiento, reconexión, conflictos, restauración explícita cuando no existe respaldo remoto y bloqueo de pérdida silenciosa ante error de almacenamiento, confirmación y recuperación simuladas y dos clientes concurrentes contra el handler de la aplicación con base e identidad simuladas; restauración explícita también para respaldo local limpio cuya copia remota desapareció, rechazo de confirmaciones de escritura inválidas y tratamiento de indisponibilidad de identidad |
| PWA | Pruebas simuladas de instalación, caché estático, exclusión de dominios externos y carga de la Biblia desde caché |
| Distribución | npm run check ejecuta pruebas, construcción local y comprobación HTTP de los recursos estáticos del paquete |

Los casos de autenticación y base de datos usan dobles de prueba; la prueba HTTP sirve archivos de la distribución local, no suplanta los servicios de Netlify.

## Pendientes previos o durante la validación de publicación

Revisión editorial y doctrinal humana de la totalidad del material (no equivale a haber comprobado la estructura o la existencia de capítulos). Contraste exhaustivo de las afirmaciones y revisión especializada de pasajes no cotejados individualmente. La cuarta ronda cerró las fichas únicamente indexadas y las concordancias contextuales de las lecturas asignadas; alcance y limitaciones en CLOSURE-REVIEW.md y PREPUBLICACION.md. Prueba visual en navegador real de escritorio y móvil, experiencia de instalación, envío real de correo de confirmación/recuperación y sincronización entre dispositivos con una cuenta de prueba, aplicando la migración y comprobando las opciones de acceso. No presentar la escuela como titulación oficial.

No se ha publicado en Netlify, ni fusionado en producción. Mantener la rama de reconstrucción separada hasta autorización. Ejecutar `npm ci && npm run check` en una copia limpia antes del despliegue. Una vez autorizado, revisar configuración, presupuesto y crédito; realizar una única publicación de la versión validada.
