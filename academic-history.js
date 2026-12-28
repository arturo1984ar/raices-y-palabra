// Cronología transversal. Redacción didáctica original que distingue
// testimonios externos, relatos bíblicos, hipótesis y recepción posterior.
window.RaicesAcademic.historyPeriods = [
  "Orígenes y mundo antiguo",
  "Israel, Judá y el exilio",
  "Segundo Templo y mundo helenístico",
  "Jesús y las primeras comunidades",
  "Transmisión y recepción"
];
window.RaicesAcademic.history = [
  {
    id:"relatos-origen", period:0, date:"II milenio a. C. y transmisión posterior", status:"Contexto cultural documentado",
    title:"Creación, diluvio y memoria de Mesopotamia", units:[3,5,6],
    body:"Las sociedades del antiguo Oriente Próximo dejaron relatos de origen en escritura cuneiforme. En la tradición de Atra-hasis, la humanidad aparece dentro de un mundo poblado por varias divinidades; el diluvio forma parte de una secuencia de tensiones entre ellas y los humanos. El Metropolitan Museum conserva un fragmento de los siglos VII–VI a. C. de una tradición cuyo testimonio escrito es mucho más antiguo. Compararlo con Génesis permite reconocer un horizonte cultural compartido y, al mismo tiempo, diferencias decisivas: el relato bíblico vincula la creación con la voluntad de un único Dios y sitúa la violencia humana dentro de una reflexión moral. El parentesco literario no convierte la Biblia en una simple reproducción de un mito vecino.",
    limit:"La antigüedad de un motivo no determina mecánicamente la fecha de composición de Gn 1–11 ni permite datar la creación o el diluvio como acontecimientos mediante una tablilla.",
    readings:["Gn 1,1–5","Gn 3,1-13; 4,6-10"], sources:[[10,"Ficha de la tablilla: fecha del objeto, argumento y tradición literaria."],[11,"Contexto literario mesopotámico."],[105,"Introducción al Génesis y su estructura."]],
    task:"Diferenciá la fecha de una tablilla conservada, la antigüedad de una tradición y el contenido teológico de Génesis."
  },
  {
    id:"familias-leyes", period:0, date:"Hacia 1750 a. C. (estela); relatos patriarcales sin fecha segura", status:"Objeto fechado y cronología narrativa discutida",
    title:"Familia, parentesco y justicia en el Oriente antiguo", units:[7,8,10,11],
    body:"La estela de Hammurabi reúne decisiones sobre conflictos familiares, económicos y sociales en Babilonia. No es una recopilación de leyes comparable sin matices con un código nacional contemporáneo. Sus disposiciones y las de la Torá muestran sociedades organizadas en torno a casas, tierras, trabajo, deudas y diferencias de condición. También muestran maneras distintas de representar la autoridad y la justicia. En los relatos patriarcales, la herencia, los desplazamientos y la hospitalidad dan contenido a la promesa de descendencia y tierra. En Éxodo, las disposiciones sobre las relaciones sociales aparecen en relación con la alianza y la memoria de la esclavitud. La comparación histórica ayuda a analizar qué intención cumple una norma en cada texto.",
    limit:"La estela fecha un testimonio mesopotámico, no la vida de Abraham, Jacob o José ni la redacción de las leyes de Israel.",
    readings:["Gn 13,5-12; 18,1-8","Ex 21,1-6; 22,20-26"],sources:[[22,"Descripción del Louvre y datación de la estela."],[14,"Estudio de las familias como forma narrativa."],[19,"Recepción cristiana de la ley, no evidencia arqueológica."]],
    task:"Compará la función de la autoridad y la protección de las personas vulnerables en distintas tradiciones; evitá identificarlas sin análisis."
  },
  {
    id:"exodo-israel", period:0,date:"Finales del siglo XIII a. C. (Merneptah)",status:"Inscripción antigua; datación del Éxodo discutida",
    title:"Egipto, memoria del Éxodo y aparición de Israel", units:[9,12,13],
    body:"La estela de victoria del faraón Merneptah incluye una referencia a Israel y constituye un testimonio extrabíblico temprano de su nombre en Canaán hacia finales del siglo XIII a. C. Este dato resulta relevante al estudiar cómo se configuraron comunidades israelitas en el Levante. Es diferente de la cuestión de si un grupo salió de Egipto y cómo ese posible recuerdo llegó a la narración de Éxodo. La arqueología, los testimonios egipcios y la literatura bíblica tienen naturalezas y escalas distintas. Éxodo presenta la liberación, la marcha y la alianza como memoria constitutiva de Israel; Deuteronomio convierte esa memoria en responsabilidad con quienes viven sometidos.",
    limit:"La estela no registra a Moisés ni acredita el itinerario, el número de participantes o una fecha exacta del Éxodo. La reconstrucción histórica sigue debatida.",
    readings:["Ex 1,11-14; 5,6-14","Dt 5,12–15","Jos 6,1-20; Jue 1,1-21"],sources:[[155,"Estudio del marco histórico del Hierro y estela de Merneptah."],[17,"Hipótesis de un contexto histórico del Éxodo; no consenso definitivo."],[106,"Introducción al Éxodo."]],
    task:"Separá los datos que aporta la inscripción, los argumentos históricos propuestos por investigadores y la interpretación creyente del Éxodo."
  },
  {
    id:"david-tel-dan",period:1,date:"Siglos X–IX a. C. (cronología aproximada)",status:"Testimonio epigráfico del siglo IX a. C.",
    title:"Monarquía y la casa de David",units:[14,15,18,36],
    body:"Los relatos de Samuel y Reyes vinculan la monarquía con la elección de David, las tensiones políticas y la centralidad de Jerusalén. Una inscripción aramea fragmentaria, encontrada en Tel Dan y datada habitualmente en el siglo IX a. C., menciona una expresión interpretada mayoritariamente como la casa de David, junto al reino de Israel. Permite hablar de la memoria dinástica fuera de la Biblia y de un contexto de enfrentamientos entre reinos. La inscripción tiene el punto de vista de un rey extranjero que celebra victorias, mientras que Samuel narra promesa, pecado, juicio y continuidad de la dinastía. Los textos mesiánicos fueron releídos siglos después en circunstancias diversas.",
    limit:"La inscripción no establece por sí sola el alcance territorial o administrativo de la monarquía de David y Salomón, todavía discutido.",
    readings:["2 Sam 7,8–16","1 Re 12,4–16","Mc 8,27-35"],sources:[[25,"Descripción y datación de la estela de Tel Dan."],[26,"Recepción cristiana de la promesa mesiánica."]],
    task:"Ubicá la estela y los relatos de Samuel en dos niveles: evidencia externa de una dinastía e interpretación teológica de la promesa."
  },
  {
    id:"asiria",period:1,date:"Siglo VIII a. C.; Samaría 722/721; Judá 701",status:"Cronología histórica y testimonios independientes",
    title:"Asiria: imperio, tributo y profetas",units:[16,17,18],
    body:"Durante el siglo VIII a. C., la expansión asiria transformó profundamente Israel y Judá. La caída de Samaría y la dispersión de parte de su población tuvieron efectos políticos y religiosos duraderos. En 701, Senaquerib dirigió una campaña contra Judá; el prisma real conservado registra su versión de los acontecimientos, incluida la situación de Ezequías en Jerusalén, pero no afirma que conquistara esa ciudad. Reyes e Isaías ofrecen perspectivas de Judá, mientras los oráculos de Amós y Miqueas denuncian injusticias en la vida interna de sus comunidades. Una campaña imperial y un oráculo profético no son el mismo tipo de documento; sus preguntas y destinatarios ayudan a entender qué narran y qué omiten.",
    limit:"Una inscripción de victoria no es una crónica neutral. Tampoco debe confundirse la valoración teológica de una derrota con una explicación de culpa individual.",
    readings:["2 Re 17,6–13","2 Re 18,13–16","Am 5,10–12; Miq 2,1–5"],sources:[[62,"Marco de expansión y dominación imperial asiria."],[29,"Prisma de Senaquerib y registro de la campaña de 701."],[111,"Introducción a Amós y contexto profético."]],
    task:"Construí una tabla de tres columnas: acontecimiento, versión imperial y voz profética. Señalá qué se puede comprobar con cada fuente."
  },
  {
    id:"babilonia",period:1,date:"597 y 587/586 a. C.",status:"Cronología histórica bien establecida",
    title:"Babilonia: deportaciones y destrucción de Jerusalén",units:[16,19,20,22],
    body:"La conquista babilónica de Judá se produjo en etapas. En 597 tuvo lugar una deportación de sectores dirigentes; la destrucción de Jerusalén y su templo se sitúa habitualmente en 587 o 586 a. C. La experiencia no fue idéntica para todos: algunos fueron enviados a Babilonia, otros permanecieron en el territorio y otros se desplazaron hacia diferentes regiones. El exilio planteó preguntas sobre el culto, la alianza y la supervivencia de una comunidad sin su centro político. Jeremías y Ezequiel responden desde situaciones concretas, y el Salmo 137 conserva la voz del desarraigo. Las tradiciones de restauración y de consuelo no niegan la pérdida: interpretan cómo continuar la relación con Dios en una situación transformada.",
    limit:"Los acontecimientos no dan una fecha única para la redacción de todos los libros asociados al exilio ni autorizan a identificar cada sufrimiento con un castigo divino.",
    readings:["2 Re 24,8–17; 2 Re 25,8–12","Ez 33,21–22","Sal 137,1-4; 126,1-3; 104,24"],sources:[[30,"Testimonios sobre el exilio y la vida de la diáspora judeana."],[63,"Marco histórico de Babilonia."],[113,"Contexto de Jeremías."]],
    task:"Relacioná deportación, destrucción, memoria y esperanza. Indicá qué voces aparecen en el relato histórico, el salmo y la profecía."
  },
  {
    id:"persia",period:2,date:"539 a. C.; templo reconstruido hacia 515",status:"Hitos históricos; reconstrucción por etapas",
    title:"Ciro, retorno y configuración del Segundo Templo",units:[2,4,20,21,22],
    body:"La conquista persa de Babilonia cambió el marco político de las comunidades judeanas. Bajo Ciro y sus sucesores se abrió un proceso de restauración de Jerusalén que incluyó el regreso de parte de la población y la reconstrucción del templo. Los libros de Esdras y Nehemías no describen simplemente una vuelta inmediata de todo el pueblo: muestran conflictos, organización del culto, renovación comunitaria y lectura pública de la ley. Isaías 44–45 interpreta a Ciro desde la soberanía de Dios incluso siendo un gobernante extranjero. Muchos judeanos continuaron viviendo fuera de Judá, de modo que el retorno y la diáspora deben estudiarse juntos.",
    limit:"El cilindro de Ciro permite estudiar su política imperial. No contiene una orden específica sobre Jerusalén ni funciona como copia literal de Esd 1.",
    readings:["Esd 6,14–18; Neh 2,17–20","Neh 8,8","Is 40,9–11; 45,1–4"],sources:[[30,"Cilindro de Ciro, documentos babilónicos y diáspora."],[343,"Cronología del período persa y transición al Segundo Templo."]],
    task:"Compará el motivo religioso de Isaías, la narración del retorno y la evidencia de una política imperial. Explicá por qué retorno y diáspora no se excluyen."
  },
  {
    id:"helenismo",period:2,date:"Desde 332 a. C.; siglos III–II a. C.",status:"Hitos políticos documentados",
    title:"Helenismo, lengua griega y culturas en contacto",units:[23,24,25,27],
    body:"La conquista de la región por Alejandro Magno introdujo una nueva etapa política y cultural. Tras su muerte, distintos reinos helenísticos disputaron territorios, y Judea pasó por el dominio ptolemaico y seleúcida. El griego fue una lengua de comunicación importante, sin desplazar por completo el hebreo y el arameo. Las traducciones griegas de las Escrituras son resultado de procesos variados y favorecieron nuevas comunidades de lectores. Eclesiástico permite observar una tradición sapiencial judía transmitida en hebreo y griego. En lugar de imaginar una oposición absoluta entre judaísmo y mundo griego, conviene estudiar intercambios, continuidades, conflictos y elecciones concretas.",
    limit:"El nombre Septuaginta no designa una única traducción simultánea de todos los libros ni existió una lista canónica idéntica en todas las comunidades.",
    readings:["Prov 1,8-9; Ecl 7,23-25; Eclo 15,1-6","Is 40,3-5; Mc 1,2-4; Hch 2,5-11"],sources:[[264,"Historia del imperio seleúcida."],[88,"Ficha de investigación sobre la Septuaginta."],[266,"Introducción al Sirácida."]],
    task:"Diferenciá lengua, identidad religiosa y autoridad política. Explicá por qué traducir un texto no significa abandonar automáticamente su tradición."
  },
  {
    id:"macabeos",period:2,date:"168–164 a. C.; autonomía posterior",status:"Período documentado; cronologías de detalle variables",
    title:"Antíoco IV, resistencia macabea y Janucá",units:[24,25,26,39],
    body:"Las medidas de Antíoco IV y la crisis del culto de Jerusalén desencadenaron un conflicto que condujo a la resistencia macabea y a la recuperación del santuario. La dedicación del templo situada en 164 a. C. es recordada por la tradición de Janucá. Los libros de los Macabeos tienen perspectivas distintas sobre estos sucesos: 1 Macabeos sigue principalmente el desarrollo político; 2 Macabeos subraya, entre otras cuestiones, el martirio, el culto y la esperanza en la justicia divina. Daniel, leído en relación con este período, representa la opresión y la intervención divina mediante visiones simbólicas. La mención de la fiesta en Jn 10 muestra la continuidad de esa memoria en el judaísmo del tiempo de Jesús.",
    limit:"La rededicación del templo no equivale a una independencia política inmediata. El alcance de las medidas de Antíoco y sus motivos requieren examinar fuentes diversas.",
    readings:["1 Mac 4,36-59; 2 Mac 2,19-32; Dn 11,31-35","Jn 10,22","2 Mac 7,9.14"],sources:[[117,"Introducción histórica y literaria a 1 Macabeos."],[37,"Estudio de Daniel en relación con Antíoco IV."],[264,"Marco helenístico y conflicto seleúcida."]],
    task:"Distinguí restauración del culto, autonomía política y esperanza religiosa. Compará qué subrayan los dos libros de los Macabeos."
  },
  {
    id:"qumran",period:2,date:"Siglo III a. C.–siglo I d. C.",status:"Datación de testigos manuscritos",
    title:"Rollos del mar Muerto: pluralidad textual y vida comunitaria",units:[1,2,27,28,47],
    body:"Los manuscritos del desierto de Judea contienen testimonios bíblicos, obras religiosas que no forman parte del canon posterior y textos asociados con prácticas comunitarias diversas. Algunos documentos conservan lecturas muy próximas a testimonios hebreos posteriores; otros permiten reconocer variaciones y diferentes formas de transmisión. La mayoría de los textos está en hebreo, pero también existen documentos en arameo y griego. El hallazgo permite reconstruir el ambiente textual del Segundo Templo sin suponer que cada rollo perteneció al mismo grupo, a un único momento o a un canon cerrado. Su valor para el estudio de Jesús es contextual: pone en evidencia el mundo de lectura y debate en el que surgieron las tradiciones evangélicas.",
    limit:"La vinculación de Qumrán con los esenios es una explicación muy extendida pero discutida. No existe un manuscrito del Nuevo Testamento confirmado en Qumrán.",
    readings:["Is 40,3-5; Mc 1,2-4; Hch 2,5-11","Dt 31,9–11"],sources:[[41,"Introducción a los manuscritos, lenguas y testigos bíblicos."],[4,"Biblioteca digital de los rollos."],[125,"Hipótesis y documentación de la comunidad de Qumrán."]],
    task:"Elegí una ficha de manuscrito. Identificá material, lengua, datación y tipo de texto antes de formular una conclusión sobre el canon."
  },
  {
    id:"roma-herodes",period:3,date:"63 a. C.–6 d. C.",status:"Cronología política documentada; datación del nacimiento discutida",
    title:"Roma, Herodes y los relatos de infancia",units:[26,29,30,31],
    body:"La intervención de Pompeyo en Jerusalén en 63 a. C. abrió una etapa de control romano. Herodes gobernó como rey vinculado a Roma hasta su muerte, convencionalmente fechada en 4 a. C.; sus construcciones transformaron Jerusalén y su templo. Tras la reorganización de sus antiguos territorios, Judea pasó a la administración romana directa en el año 6 d. C. El relato de Mateo 2 sitúa el nacimiento de Jesús durante el reinado de Herodes, mientras Lucas asocia su narración con Augusto y el censo de Quirinio. La diferencia plantea problemas cronológicos expresamente reconocidos en la investigación. Las dos narraciones presentan también cuestiones teológicas de identidad, promesa y pertenencia a Israel.",
    limit:"No hay fecha históricamente verificable del día del nacimiento de Jesús. La cronología no debe forzar la identidad entre el censo de Quirinio y el marco herodiano.",
    readings:["Mt 2,1-6; Lc 2,1-7; 2,39-40","Lc 3,1-14"],sources:[[343,"Pompeyo y período herodiano; consultar los hitos sin asumir una cronología evangélica exacta."],[144,"Notas de Lc 2,1–2 sobre el problema cronológico."],[263,"Estudio histórico del complejo del templo herodiano."]],
    task:"Compará los marcadores políticos de Mateo y Lucas con las fechas documentadas. Indicá qué afirmación queda abierta y qué elementos teológicos comparten."
  },
  {
    id:"galilea",period:3,date:"Primer tercio del siglo I d. C.",status:"Contexto histórico; cronología precisa del ministerio discutida",
    title:"Galilea, Judea y la enseñanza pública de Jesús",units:[1,26,31,32,33,34,35,36],
    body:"La actividad pública de Jesús se desarrolla en el mundo judío bajo condiciones políticas romanas. Los evangelios lo sitúan en aldeas, espacios de culto, caminos y hogares, y lo muestran dialogando acerca de la Torá, la misericordia y el Reino de Dios. Lucas 3 organiza la aparición de Juan Bautista mediante referencias a autoridades de su tiempo. Marcos configura la actividad de Jesús mediante llamados, enseñanzas, sanaciones y controversias. Las parábolas recurren a relaciones agrarias, deudas, trabajo y vida familiar comprensibles para los oyentes. El estudio de estas escenas pide reconocer diferencias sociales y religiosas sin proyectar un judaísmo uniforme ni convertir los debates intrajudíos en descalificaciones de toda una tradición.",
    limit:"Los evangelios seleccionan acontecimientos para expresar su testimonio y no ofrecen un calendario idéntico día a día. Las categorías rabínicas posteriores requieren cautela al aplicarse al siglo I.",
    readings:["Lc 3,1-14; Mc 1,4-8","Mc 2,27-28","Mt 20,1-16; Lc 15,11-32"],sources:[[118,"Introducción a Marcos."],[119,"Introducción a Lucas."],[124,"Testimonio de Josefo sobre autoridades y corrientes judías, con perspectiva propia."]],
    task:"Identificá tres espacios sociales de los relatos y qué preguntas plantean a los lectores. Distinguí el escenario histórico del mensaje narrativo."
  },
  {
    id:"pascua",period:3,date:"En torno al año 30 d. C.",status:"Marco histórico aproximado; recepción creyente",
    title:"Pascua, crucifixión y testimonio de resurrección",units:[37,38,39,45],
    body:"La muerte de Jesús se ubica bajo el gobierno de Poncio Pilato, en torno a una Pascua judía. La relación cronológica entre la cena, la fiesta y la muerte recibe configuraciones diferentes en los sinópticos y en Juan. Las primeras comunidades transmitieron una interpretación pascual de su muerte y anunciaron que Dios lo había resucitado; Pablo conserva en 1 Corintios 15 una tradición recibida acerca de la muerte, la sepultura, la resurrección y las apariciones. La investigación histórica puede estudiar el contexto romano y los testimonios escritos; la afirmación de la resurrección pertenece además a la confesión de fe de la Iglesia y no se reduce a una prueba arqueológica. La memoria de Israel sigue siendo indispensable para leer la cena y sus símbolos.",
    limit:"No es válido trasladar la responsabilidad de la ejecución romana a todos los judíos de entonces o de hoy. Diferenciá también el marco histórico de la afirmación creyente sobre la resurrección.",
    readings:["Ex 12,14; Mc 14,22-25; 1 Cor 11,23-26","Mc 15,33-39; Jn 19,25-30","1 Cor 15,3-8"],sources:[[145,"Relato de Juan 18: contexto y desarrollo de la pasión."],[49,"Catecismo: resurrección y testimonio."],[65,"Nostra aetate, n. 4: rechazo de culpabilización colectiva."]],
    task:"Construí una comparación entre contexto de Pascua, testimonio evangélico y confesión pascual, sin confundir los niveles de explicación."
  },
  {
    id:"iglesias",period:3,date:"Décadas de 40–60 d. C.; anclaje 51–52",status:"Anclaje epigráfico y tradición epistolar",
    title:"Jerusalén, Antioquía y las comunidades de Pablo",units:[40,41,42,43,44],
    body:"Las cartas de Pablo y Hechos permiten estudiar la expansión del movimiento cristiano desde Jerusalén y las redes de comunidades del Mediterráneo. Un anclaje cronológico externo es la inscripción de Delfos, que sitúa el proconsulado de Galión en Acaya aproximadamente en 51–52 d. C.; Hechos 18 relaciona a ese funcionario con la estancia de Pablo en Corinto. Las cartas dan acceso a cuestiones concretas de esas comunidades, como sus divisiones, celebraciones, relaciones entre judíos y no judíos y la consideración de los dones. En Hechos 15, el discernimiento sobre la incorporación de los gentiles aparece como un proceso comunitario. La evidencia epistolar y el relato de Hechos se complementan y deben compararse con atención a su género.",
    limit:"El anclaje de Galión no fija todas las fechas de los viajes de Pablo. Las cartas se escribieron en circunstancias locales y su orden canónico no es una cronología de composición.",
    readings:["Hch 11,19-26","1 Cor 1,10-13; 11,17-22; Flp 1,27","Gal 2,11-16; Rom 14,1-6"],sources:[[344,"Artículo académico abierto, nota 36: inscripción de Delfos y rangos cronológicos propuestos."],[345,"Introducción a 1 Corintios, fundación de la comunidad y problemas de la carta."],[153,"Notas de Hechos 15 sobre el encuentro de Jerusalén."]],
    task:"Distinguí un anclaje documental, una carta que responde a un conflicto y un relato posterior que organiza la memoria de la misión."
  },
  {
    id:"destruccion-70",period:3,date:"66–70 d. C. y consecuencias posteriores",status:"Cronología histórica documentada",
    title:"Destrucción del Segundo Templo",units:[21,26,28,29,45,46],
    body:"La rebelión contra Roma culminó en la toma de Jerusalén y la destrucción de su templo en el año 70. La pérdida tuvo consecuencias religiosas, políticas y sociales muy profundas. No fue el final del judaísmo ni de la vida de las comunidades judías: se desarrollaron nuevas formas de organización, interpretación, oración y transmisión. Los textos cristianos del último tramo del siglo I también expresan recuerdos y preocupaciones relacionados con Jerusalén, el poder imperial y la perseverancia. Marcos 13, por ejemplo, vincula la contemplación del templo con un anuncio de su destrucción y un discurso de vigilancia. El análisis histórico no debe convertir el acontecimiento en una justificación religiosa del sufrimiento de un pueblo.",
    limit:"No todas las transformaciones judías y cristianas ocurrieron en 70 ni deben atribuirse a una sola causa. La relación entre la fecha de un evangelio y sus referencias al templo se discute.",
    readings:["Mc 13,1-2","Heb 9,1-10","Ap 1,9-11"],sources:[[343,"Secuencia del período romano y destrucción del templo."],[118,"Introducción al Evangelio de Marcos."],[265,"Contexto posterior de la tradición rabínica."]],
    task:"Compará la pérdida del Primer y del Segundo Templo. Reconocé diferencias de época, dominación y recepción; evitá extrapolar una explicación única."
  },
  {
    id:"evangelios-apocalipsis",period:3,date:"Segunda mitad del siglo I d. C. (dataciones aproximadas)",status:"Dataciones literarias propuestas",
    title:"Formación de los Evangelios y literatura apocalíptica",units:[3,4,29,44,46,47],
    body:"La escritura de los Evangelios presupone un proceso de memoria, anuncio, transmisión y composición. Marcos suele considerarse el primero de los cuatro evangelios canónicos escritos; Mateo, Lucas y Juan tienen configuraciones literarias propias. Las introducciones académicas distinguen propuestas de datación, relación entre evangelios y organización del testimonio. El Apocalipsis se dirige a iglesias reales de Asia Menor y emplea un lenguaje de visiones con antecedentes en Daniel, Ezequiel y otros textos de Israel. Ambos conjuntos muestran que el género y las circunstancias de producción orientan la interpretación. Una lectura canónica cristiana reconoce su unidad sin borrar sus diferencias de estilo, énfasis y contexto.",
    limit:"Los rangos cronológicos no identifican automáticamente autor, fecha exacta o comunidad de todos los textos. Las visiones de Apocalipsis no son un calendario cifrado de acontecimientos actuales.",
    readings:["Lc 1,1-4; Jn 20,30-31; Mc 13,1-2","Ap 1,1-8; 4,1-11; 5,6-10"],sources:[[118,"Introducción a Marcos, género y probable precedencia literaria."],[119,"Introducción a Lucas."],[122,"Introducción a Apocalipsis y lenguaje simbólico."],[21,"Dei Verbum, n. 19: transmisión evangélica."]],
    task:"Compará la finalidad explícita de Lucas y Juan con los destinatarios de Apocalipsis. Explicá cómo condiciona el género su modo de comunicar."
  },
  {
    id:"mishna-canon",period:4,date:"Siglos I–III d. C. y procesos posteriores",status:"Historia de recepción; dataciones aproximadas",
    title:"Torá oral, Mishná y constitución de colecciones canónicas",units:[2,27,28,47,48],
    body:"La destrucción del templo no suprimió la interpretación judía de las Escrituras. La Mishná, editada en torno al final del siglo II o comienzo del III d. C. y vinculada a Judá ha-Nasí, conserva tradiciones rabínicas organizadas según temas de la vida, el culto y el derecho. Es una fuente fundamental para estudiar la historia del judaísmo, aunque el momento de su edición sea posterior a Jesús. La formación del canon judío y de los cánones cristianos fue también un proceso y no el resultado de una decisión única que se pueda trasladar a todas las comunidades. Los rollos del mar Muerto, las traducciones griegas y los diferentes testimonios de recepción ayudan a reconocer esa diversidad. El método exige distinguir testigos, fecha de compilación y autoridad que una comunidad reconoce.",
    limit:"Una recopilación tardía puede preservar materiales antiguos, pero la antigüedad de cada tradición debe argumentarse; no se puede citar la Mishná como transcripción directa de debates de Jesús.",
    readings:["Dt 6,4-9; Ex 24,3-4","Lc 24,44-45","2 Tim 3,14–17"],sources:[[265,"Resumen de David Kraemer: origen y carácter de la Mishná."],[85,"Investigación sobre formación del canon."],[41,"Diversidad de testimonios escriturísticos en Qumrán."]],
    task:"Armá una ficha de una tradición de Pirkei Avot y distinguí contenido, fecha de edición y uso comparativo con una enseñanza evangélica."
  },
  {
    id:"dialogo-conciliar",period:4,date:"1965 y desarrollos posteriores",status:"Historia doctrinal documentada",
    title:"Vaticano II: Escritura y relación con el pueblo judío",units:[1,4,28,38,42,47,48],
    body:"El Vaticano II promulgó Nostra aetate y Dei Verbum en 1965. La primera declaración reorientó explícitamente la enseñanza católica sobre la relación con el pueblo judío, rechazando las acusaciones colectivas y el antisemitismo. La segunda constitución desarrolló los principios de revelación, inspiración, tradición e interpretación de la Escritura, incluyendo la necesidad de atender las formas literarias y la unidad de la Biblia. Documentos posteriores, como El pueblo judío y sus Escrituras Sagradas en la Biblia cristiana (2001), ofrecen orientaciones exegéticas para comprender los vínculos y las diferencias. Esta recepción católica contemporánea permite fundamentar el método de la escuela sin confundir una orientación eclesial posterior con una reconstrucción de los hechos del siglo I.",
    limit:"La interpretación cristológica católica no autoriza a borrar el sentido propio de las Escrituras de Israel ni a hablar por la tradición judía. Las fuentes magisteriales no son evidencia arqueológica.",
    readings:["Rom 11,17-18","Lc 24,25-27; Lc 24,44-45; Rom 11,17-18"],sources:[[65,"Nostra aetate, n. 4."],[21,"Dei Verbum, nn. 11–16."],[1,"Pontificia Comisión Bíblica, documento de 2001."]],
    task:"Explicá la diferencia entre reconstrucción histórica y recepción doctrinal. Formulá dos criterios de diálogo que puedas aplicar al trabajo final."
  }
];
