# Revisión editorial y bibliografía integral

**Actualización posterior:** las cifras de este informe corresponden a la primera etapa. Para el catálogo actualizado, las profundizaciones y las concordancias adicionales, véase [ACADEMIC-REVIEW.md](ACADEMIC-REVIEW.md).

Fecha de revisión: 28 de diciembre de 2026. Rama de trabajo: `reconstruccion-academica`. No constituye aprobación doctrinal ni publicación.

## Alcance y resultados

| Control | Resultado |
| --- | --- |
| Cobertura sistemática | 48 unidades, 336 clases; introducciones, teoría, referencias, actividades y 1.013 preguntas conservadas |
| Inventario inicial de enlaces | 91 URL distintas entre los materiales, bibliografía y primera clase; 84 abiertas directamente durante el primer recorrido y siete que requirieron búsqueda adicional |
| Catálogo consolidado | 124 fichas únicas por URL (100 páginas consultadas directamente; 24 identificadas mediante ficha o índice, cuya apertura directa no quedó confirmada) |
| Orientación de lectura | 48 guías originales en castellano con indicación de fuentes y propósito; fichas complementarias para 25 sesiones concretas |
| Lecturas complementarias | 29 referencias diferentes no contenidas en la edición católica integrada; cada una con una síntesis didáctica y una o más fuentes identificadas |
| Redundancia | 29 coincidencias de una misma referencia y 12 casos de un pasaje incluido dentro de otro: 41 grupos fusionados, conservando las orientaciones didácticas |
| Referencias bíblicas | 653 grupos distribuidos en las 335 clases parametrizadas; otras cinco lecturas en la primera clase. De las 335 clases, 1.586 pasajes interpretados por el lector y 1.587 bloques resueltos en capítulos, sin capítulos inexistentes |
| Concordancias | Siete referencias cuyos extremos no coincidían con la numeración histórica corregidas; 26 bloques con concordancia particular cotejada. Se conservan 526 bloques de contexto amplio cuando no hay cotejo exacto de versículos |
| Pruebas | `npm run check`: paso de pruebas de contenido, aplicación, lector bíblico, PWA, API simulada, cuentas y distribución local |

## Método bibliográfico

Cada ficha del catálogo (`bibliography.js`) contiene título, institución o autor identificado, idioma, tipo de fuente, URL, orientación de estudio y estado de comprobación. Las fuentes se pueden buscar y filtrar por tipo, unidad y palabra clave en Biblioteca. Los enlaces repetidos de un mismo recurso se consolidan en una ficha; cada clase conserva etiquetas y orientaciones que distinguen el capítulo o apartado requerido. Allí donde una obra solo ofrece públicamente un resumen, índice o ficha editorial, no se indica que su texto completo esté disponible.

Se distinguen documentos del Magisterio eclesial, fuentes bíblicas/textuales y judías, estudios académicos, introducciones, recursos históricos y objetos arqueológicos. Se explicita el carácter de las síntesis en castellano: son orientaciones didácticas originales y no transcripciones de traducciones comerciales, ni sustituyen al texto de autores contemporáneos. La edición católica Torres Amat completa está integrada; las fuentes externas siguen requiriendo Internet. Las notas de lecturas complementarias distinguen qué documentos no son libros del canon católico.

### Resolución de enlaces pendientes del primer recorrido

| Recurso | Actuación |
| --- | --- |
| Documento de la Pontificia Comisión Bíblica de 2001 | Se sustituyó URL duplicada por la versión oficial consultada; se normalizó el título completo |
| Israel Museum, Digital Dead Sea Scrolls | Se mantuvo la colección identificada en el índice, marcada como apertura directa no confirmada |
| Metropolitan Museum, recurso sobre la antigüedad de Israel | Se sustituyó el PDF no abierto por su ficha institucional de catálogo consultada |
| My Jewish Learning, Bible 101 y Creating the Jewish Canon | Indexados, no confirmados por apertura directa; en la primera clase se añadieron fuentes alternativas de JPS y una obra académica de Timothy H. Lim (ficha/resumen público) |
| USCCB, Isaías 56 | Se comprobó una ruta alternativa |
| USCCB, Isaías 61 | Se identificó en índice, sin marcar la apertura directa como confirmada |

También se sustituyó una hoja colaborativa por una introducción institucional a Shavuot, identificada mediante índice. Se incorporaron fuentes específicas para Flavio Josefo, 1QS, los manuscritos de Isaías, el Salmo 151, la Mishná, y apartados del Catecismo. Las 24 fichas indexadas no se presentan como documentos íntegramente consultados.

## Concordancias y precisión textual

Las citas del programa usan numeración moderna; el corpus local conserva la edición de Torres Amat (1883–1884). En las concordancias cotejadas se muestra la referencia histórica correspondiente y un enlace al texto moderno, sin cambiar las citas académicas:

| Cita moderna | Torres Amat |
| --- | --- |
| Gn 32,23–33 | 32,22–32 |
| Gn 50,24–26 | 50,23–25 |
| Gn 50,24–25 | 50,23–24 |
| Gn 50,22–26 | 50,22–25 |
| Ex 40,34–38 | 40,32–36 |
| Jue 21,25 | 21,24 (reúne contenido de dos versículos modernos) |
| 1 Re 5,15–32 | 5,1–18 |
| 1 Re 5, capítulo completo | 4,21–34 y 5,1–18 |
| 1 Tes 4,13–18 | 4,12–17 |

Se cotejaron además Gn 32,6–12 y los rangos seleccionados dentro de Is 61,1–4; Is 58,5–8 y Lv 25,8–12. Se verifican automáticamente los extremos de los rangos, con las conversiones específicas de Salmos y Joel. La validación de extremos no prueba por sí misma que el contenido de todos los versículos corresponda a la cita moderna: se mantiene el capítulo contextual cuando la numeración requiere contraste.

La primera clase y el lector explican ahora una diferencia textual que antes podía confundir al estudiante: la mención a la retribución en Lc 4,19 en la tradición de la Vulgata seguida por Torres Amat, frente al texto crítico griego y la traducción moderna de referencia. Fuentes: [USCCB, Lucas 4](https://bible.usccb.org/bible/luke/4), [El Libro del Pueblo de Dios, Lucas 4](https://www.vatican.va/archive/ESL0506/_PVM.HTM), [Vulgata latina](https://www.biblegateway.com/passage/?search=Lucas+4%3A19-21&version=VULGATE) (la última identificada en índice). La clase 2-6 y el lector incluyen además una nota explícita que distingue la historia textual del final largo de Marcos de su recepción en el canon católico, con [las notas de USCCB a Marcos 16](https://bible.usccb.org/bible/mark/16).

## Alcance pendiente

La revisión sistemática de referencias, duplicados, atribuciones, guías y concordancias seleccionadas no constituye un cotejo exhaustivo de cada afirmación histórica, exegética y teológica de las 336 clases. Debe continuarse ese contraste por módulo, incluyendo las citas internas de teoría y las preguntas, las diferencias de versificación restantes y las fichas que solo pudieron localizarse mediante índices. Una revisión académica/doctrinal por especialistas es deseable antes de presentar el programa como formación definitiva. También quedan la prueba visual real en escritorio y móvil y la comprobación de registro, verificación de correo y sincronización en el entorno autorizado. Mantener la rama separada y realizar una única publicación después de la validación y autorización expresa.
