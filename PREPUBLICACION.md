# Candidata de prepublicación — 28 de diciembre de 2026

## Quinta ronda: historia y control técnico

La reconstrucción conserva sus 12 módulos, 48 unidades, 336 clases, 85 profundizaciones teológicas documentadas, 1.013 preguntas de recuperación automática sin nota y el trabajo integrador de siete etapas. No se incorpora temporizador ni dedicación en minutos.

La Biblioteca y la primera sesión de cada unidad incorporan la cronología histórica transversal: 18 expedientes originales agrupados en cinco períodos. Cada entrada indica su marco temporal, la condición de su evidencia, su contexto, los límites de las afirmaciones documentales, las lecturas bíblicas integradas, las fuentes consultadas, un ejercicio comparativo y enlaces a las unidades pertinentes. No es una cronología literalista de todos los acontecimientos de la Biblia. Abarca contextos históricos, testigos arqueológicos y epigráficos, transmisión literaria, Segundo Templo, Jesús y primeras comunidades, Mishná, canon y recepción conciliar. Distingue datos históricos, relatos bíblicos, hipótesis y afirmaciones de fe.

La ampliación contiene 47 grupos de lecturas (83 bloques). Se comprueba que no haya bloques ausentes o marcados como contexto pendiente. La bibliografía alcanza 309 fichas, tres nuevas con consulta directa: Israel Antiquities Authority (cronología selectiva), Transactions in GIS (2021, nota 36 sobre Galión y rangos cronológicos) y USCCB (introducción castellana a 1 Corintios). Las 48 unidades enlazan las fuentes respectivas en el catálogo. La expansión no constituye aval académico externo, imprimatur ni cotejo versículo por versículo de toda la Biblia.

Se optimizó el contenido de lectura de los expedientes para construir los pasajes extensos solo al desplegarlos. También se evita sincronizar visitas repetidas a la misma sesión si su ubicación no cambió. Una copia local previamente sincronizada cuyo respaldo remoto desapareció requiere autorización explícita, incluso si no tiene modificaciones pendientes. Una confirmación de guardado inválida nunca se trata como sincronización exitosa. Una caída del servicio de identidad devuelve una respuesta de indisponibilidad controlada y no consulta datos de ninguna cuenta.

## Puerta de publicación

| Verificación local | Resultado |
| --- | --- |
| 336 sesiones, contenido y recorrido | Pruebas automatizadas superadas |
| Concordancias asignadas, notas y expedientes históricos | Sin bloques ausentes o contextuales pendientes |
| Bibliografía | 309 fichas, 48 orientaciones y cobertura de las 336 clases |
| Autoevaluación, proyecto, persistencia y seguridad de texto | Pruebas automatizadas superadas |
| Sincronización, conflictos, aislamiento, registro y recuperación | Pruebas con base e identidad simuladas superadas |
| Distribución local y caché PWA | Construcción y prueba HTTP superadas |
| Compatibilidad visual | Controles estructurales y pruebas de renderizado HTML; navegador gráfico local no disponible |
| Revisión académica especialista | Pendiente de revisión humana externa |
| Servicios reales de Netlify | Pendientes de validación tras autorización de publicación |

## Protocolo de una sola publicación autorizada

Antes del despliegue: confirmar el saldo y ciclo de créditos en el panel de la cuenta (no deducir el saldo por la fecha), configuración de rama de producción y disponibilidad del proyecto; ejecutar npm run check contra la candidata exacta; comprobar que el despliegue contiene las funciones y las migraciones de base de datos, e Identity debe tener registro abierto con confirmación de correo. Mantener la rama de reconstrucción separada mientras se prepara. Usar [skip netlify] en commits de trabajo; no abrir un PR que dispare automáticamente una vista previa innecesaria. No realizar cambios en la rama main sin autorización.

Una vez autorizado un despliegue y con crédito suficiente, publicar únicamente la candidata consolidada. En el sitio publicado usar una cuenta de prueba autorizada, no información personal de estudiantes: registro y correo de confirmación; inicio de sesión y recuperación; aislamiento de dos cuentas; prueba de sincronización entre escritorio y teléfono y conflicto controlado; navegación por primera, intermedia y última clase y por la cronología; lectura de los 73 libros; autoevaluaciones; trabajo integrador; conexión intermitente y reinstalación PWA. Validar a 360–390 px y escritorio; comprobar que no se puedan consultar avances sin identidad. Documentar cualquier incidencia y agrupar correcciones antes de decidir un nuevo despliegue. No presentar la comprobación HTTP local ni los servicios simulados como verificación de producción.

En esta ronda no se ha autorizado publicación ni prueba real con cuentas.

### Corrección editorial a partir de la prueba móvil

Lucas 4,16–21: lectura principal en español actual, traducción de estudio propia a partir del griego de Westcott y Hort (1881, dominio público). Se conservan los seis versículos históricos en una comparación desplegable, incluido un aviso accesible y opcional sobre las dos expresiones adicionales de Torres Amat. No se presenta la redacción didáctica como edición oficial; el corpus completo no fue alterado. Se retira la duplicación de la paráfrasis anterior. Se incrementa la versión de caché de la PWA a v14. Cambio destinado exclusivamente a la vista previa de la PR, no a producción.

### Aplicación transversal de la corrección editorial

Se actualizó el lector compartido para las 48 unidades y 336 clases (658 referencias de lectura asignada, incluida la clase inicial individual). También se aplica a las lecturas de profundización, los expedientes históricos y los 73 libros de la Biblioteca. Se recorrieron los 35.807 versículos del corpus; 28.445 muestran alguna actualización editorial, entre ellas las 784 apariciones de Moysés, ahora Moisés. El original permanece intacto y desplegable. No se alteró la correspondencia versicular verificada ni se incorporó una Biblia moderna protegida. Las notas de edición, concordancias y variantes quedaron después de la lectura, en comparación opcional. Se conservaron los matices de numeración imprescindibles y se revisaron de forma expresa los pasajes de la primera clase. Se mantiene la traducción de estudio ya incorporada a Lc 4,16–21. La adaptación se limita a reglas conservadoras y ejemplos comprobados, no certifica un cotejo humano completo de 35.807 versículos y puede conservar vocabulario antiguo. Pruebas: npm run check superado, incluida la cobertura de 658 referencias, comprobación del corpus completo y regresiones específicas de Lc 24,25–27.44–49. Caché v15. Solo vista previa de prueba, sin publicar en main.
