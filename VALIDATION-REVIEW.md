# Tercera revisión académica y validación local

**Fecha:** 28 de diciembre de 2026. **Estado:** rama de reconstrucción, sin publicación.

| Control | Segunda revisión | Tercera revisión |
| --- | ---: | ---: |
| Sesiones con material de estudio | 336 | 336 |
| Profundizaciones documentadas | 56 | 65 |
| Palabras de explicación y ejercicio en profundizaciones | 7.289 | 8.569 |
| Grupos de lecturas de profundización | 109 | 128 |
| Fichas bibliográficas | 163 | 230 |
| Páginas consultadas directamente (incluye ficha o resumen público cuando se indica) | 152 | 224 |
| Fichas localizadas solo por índice | 11 | 6 |
| Bloques con concordancia específica registrada | 229 | 480 |
| Bloques que muestran contexto amplio por no tener concordancia particular | 358 | 114 |

## Cotejo bíblico

Se verificaron intervalos de 64 capítulos adicionales mediante lectura del texto español moderno enlazado y el corpus histórico Torres Amat. Se registraron límites comprobados y conversiones específicas; no se extiende automáticamente una concordancia a un intervalo no comparado. Los casos con diferencias de traducción, tradición textual, agrupación o numeración se presentan con nota al estudiante, no como equivalencias exactas. Por ejemplo, Is 9,5–6 corresponde a 9,6–7 en Torres Amat; Ex 22,20–26 a 22,21–27; Sal 22 a Sal 21 en numeración de la Vulgata; Ez 1,26–28 abarca 1,26–28 y el comienzo de 2,1 histórico. Tob 4 y Jdt 8 muestran pasajes paralelos con variantes de extensión y contenido.

El control de las clases del corpus académico devuelve 1.589 bloques (448 con concordancia registrada, 108 con contexto amplio, ninguno ausente). Las profundizaciones devuelven 129 bloques (32 con concordancia registrada, seis con contexto amplio, ninguno ausente). De los 114 bloques contextuales, 112 tienen una cita parcial; dos corresponden a capítulos completos con necesidad de contraste. La primera clase contiene sus lecturas de forma independiente, con prueba de acceso incluida. El aumento de bloques frente a la ronda previa se explica en parte por las nuevas profundizaciones y por la división de Ezequiel en dos capítulos en la edición histórica. Una indicación de concordancia no certifica identidad literal entre traducciones.

Se añadieron 62 fichas de cotejo textual (dos capítulos ya disponían de ficha) y cinco fichas históricas/académicas. Se recuperaron directamente cinco de las once fichas antes indexadas. Las seis que siguen indexadas son 4, 54, 84, 85, 110 y 114; todas disponen de alternativa consultada. Se distingue una ficha o resumen de un libro o capítulo completo.

## Profundización histórica y teológica

Se leyeron 37 fragmentos de teoría señalados por posibles formulaciones absolutas y 47 afirmaciones cronológicas o históricas seleccionadas para contraste. Se ajustó la cronología de Jerusalén, la reconstrucción herodiana, el cambio de hegemonía helenística y el proceso editorial de la Mishná. Se agregaron nueve notas en sesiones 1-2, 23-2, 25-2, 25-6, 28-1, 29-5, 31-1, 39-3 y 42-2: historia de los templos, Ben Sirá y traducción, sucesores de Alejandro, géneros de Macabeos, Mishná y Talmud, revelación y testimonio, bautismo de Juan frente al sacramento cristiano, resurrección corporal y contexto de Gálatas. Cada nota contiene argumento original, localizadores, pasajes y ejercicio. Las fuentes se integran en el catálogo por unidad. En particular, las fichas de Oxford y Cambridge se consultaron en su introducción o resumen público, no como acceso al capítulo íntegro.

Este control dirigido no sustituye la revisión humana especializada del total de las 336 clases. El material sigue distinguiendo la afirmación histórica, el testimonio bíblico, la interpretación y la recepción católica. Se mantiene la revisión exhaustiva de todas las afirmaciones como pendiente.

## Validación técnica sin publicación

El comando `npm run check` verificó el recorrido simulado de las 336 clases, 1.013 preguntas, 48 guías, 65 profundizaciones, 230 fichas, lectura de la edición bíblica, copia de avance, proyecto integrador, PWA y construcción. Se añadieron casos de prueba de concordancias especiales y comprobaciones estructurales de adaptación de columnas y textos extensos a celular. Se corrigió el ajuste de títulos y referencias de gran longitud en la columna de estudio. La caché estática se incrementó a v11.

Ocho pruebas del cliente de cuentas pasan, incluyendo validación de registro, confirmación de correo y recuperación simuladas; dos clientes independientes comunicados con el handler real de la aplicación y almacenamiento/identidad de prueba; conflicto concurrente, elección explícita de versión, reconexión y aislamiento de una tercera cuenta. Las pruebas no utilizan cuentas, correo ni una base de datos reales de Netlify.

La distribución se construye en local y se verifican por HTTP sus recursos; no se requirió un despliegue. La prueba visual de esta versión en navegador real no se realizó: el navegador disponible rechazó el acceso a archivo local. Queda pendiente comprobar la interfaz real en escritorio/móvil, instalación en dispositivos, registro y recepción de correo efectivos, aplicación de migraciones y sincronización real entre dispositivos. No deben confundirse controles de estructura o dobles de prueba con validación visual o servicios activos.

## Condiciones para publicación

Mantener la rama de reconstrucción separada, completar el cotejo restante y la revisión doctrinal especializada. Confirmar configuración de Netlify y disponibilidad de créditos antes de autorizar una única publicación; tras la autorización, realizar pruebas reales de Identity, base de datos y visualización. No se modificó la rama de producción ni se inició un despliegue en esta revisión.
