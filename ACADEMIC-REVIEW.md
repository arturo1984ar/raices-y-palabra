# Segunda revisión académica y cotejo de fuentes

**Fecha:** 28 de diciembre de 2026. **Estado:** versión de trabajo; no publicada.

Este informe complementa [la primera revisión editorial](EDITORIAL-REVIEW.md). Se priorizaron puntos en los que conviene separar la afirmación del texto, la hipótesis histórica, la recepción en una tradición y la doctrina católica.

| Resultado | Alcance |
| --- | --- |
| Profundizaciones originales | 56 sesiones distintas, con al menos una en cada una de las 48 unidades; 7.289 palabras de explicación y actividad |
| Lecturas adicionales | 109 grupos de referencias, 110 bloques bíblicos accesibles en la aplicación, sin capítulos ausentes |
| Bibliografía | 163 fichas únicas: 152 páginas consultadas y 11 fichas indexadas con alternativas directamente consultadas |
| Verificación bibliográfica | 13 de las 24 fichas anteriormente indexadas se localizaron en acceso directo o versiones equivalentes; 39 fuentes adicionales al catálogo inicial (124) |
| Concordancia | 18 capítulos adicionales cotejados por contenido; 212 bloques de las lecturas anteriores tienen concordancia específica documentada (antes 26), y 17 de las nuevas |
| Contexto amplio | 342 bloques del material anterior (antes 526) y 16 de los nuevos siguen mostrando capítulo íntegro cuando no se ha establecido una correspondencia particular; de esos 358, 354 tienen referencia parcial a versículos |
| Pruebas | `npm run check` completo: pruebas de todas las sesiones, notas, fuentes, guías, pasajes, autoevaluaciones, PWA, distribución y servicios simulados |

## Desarrollo integrado

El archivo `academic-evidence.js` contiene las profundizaciones, leídas dentro del apartado de formación de cada sesión, con argumento, fuentes con localizador, texto bíblico integrado y ejercicio de contraste. Se revisaron, entre otros, el alcance de los hallazgos de Qumrán para la formación del canon, la relación entre literatura y evidencia arqueológica, la interpretación de los relatos de conquista, el contexto histórico del censo de Lucas, la cronología de la última Cena en los Evangelios, la identificación del Siervo de Isaías, el lenguaje apocalíptico y la relación entre judaísmo y cristianismo. La recepción de las fuentes se distingue de su condición documental; las notas no convierten una conjetura histórica en un dogma ni una enseñanza confesional en una conclusión arqueológica.

Las profundizaciones se vinculan automáticamente con la bibliografía de la sesión y el catálogo filtrado por unidad. Los textos externos se enlazan; la Biblia que se muestra dentro de la escuela sigue siendo la edición histórica Torres Amat, no una copia de una versión moderna con derechos reservados. Las alternativas bibliográficas aparecen como tales, sin atribuirles identidad con la ficha original. Algunas fuentes académicas de acceso restringido permiten consultar solo el resumen o ficha; el catálogo lo indica.

Entre las fuentes directamente consultadas se incorporaron el documento de 2015 [sobre los dones y la llamada de Dios](https://www.christianunity.va/content/unitacristiani/en/commissione-per-i-rapporti-religiosi-con-l-ebraismo/commissione-per-i-rapporti-religiosi-con-l-ebraismo-crre/documenti-della-commissione/en/es.html), la declaración conjunta sobre la justificación de 1999, documentos magisteriales y textos bíblicos modernos para cotejo, así como estudios de historia y patrimonio. Los localizadores y enlaces exactos utilizados se encuentran en `bibliography.js`.

## Intervalos revisados

| Referencia moderna | Alcance comprobado |
| --- | --- |
| Dt 6 | 4–9, 13–16 y 20–25; v. 13 conserva una frase del v. 12 moderno |
| Lv 19 | 2–34 |
| Dn 7 | 2–27 |
| Ex 12 | 1–32 |
| Is 53 | 1–12; diferencias de interpretación en 7–9 |
| Is 7 | 1–7 y 10–17; 1–9 como conjunto; orden de frases y traducción de 7,14 explicitados |
| 1 Re 8 | 22–53 |
| Lv 23 | 1–44 |
| Jr 31 | 31–34 |
| 2 Sam 7 | 8–22 |
| Is 40 | 1–11; diferencias de puntuación en v. 3 |
| Lv 25 | 1–13 y 16–28; 8–17 como conjunto, agrupación diferente en vv. 14–15 |
| Ex 19 | 3–19 |
| Lv 16 | 2–34 |
| Is 49 | 1–16 |
| Dn 12 | 1–3 |
| Os 6 | 4–6; 1–6 como conjunto, agrupación diferente de los primeros versículos |
| Ex 20 | 1–17; traducción histórica del v. 14 aclarada |

Cada correspondencia enlaza al pasaje moderno consultado; las pruebas aseguran que el motor no extrapole un rango verificado a versículos no comprobados. Para los textos pendientes se mantiene el capítulo completo y, donde corresponde, una advertencia explícita.

## Límites y siguiente etapa

No se trata de una certificación teológica universitaria ni de una revisión humana de cada afirmación de las 336 sesiones. La revisión profundiza 56 sesiones y todas las unidades, sobre una estructura completa de 336 clases; sigue pendiente el cotejo exhaustivo del contenido restante y de la numeración no verificada. Las once fichas indexadas no se presentan como páginas leídas directamente. El control visual real en escritorio y celular y las pruebas de registro, envío de correos y sincronización real entre dispositivos quedan pendientes. No se modifiaron parámetros de Netlify, no se fusionó producción, ni se disparó una publicación.
