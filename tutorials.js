/* DeepDive: a short step-by-step tutorial for every section and tool.
   DeepDive 27. The data part also loads in Node for tests. The UI part adds a
   Tutorial button to each section and opens a step dialog. The first visit to
   a section opens its tutorial once; the button reopens it at any time. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveTutorials = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Each step is [titleEn, bodyEn, titleEs, bodyEs]. */
  var tutorials = {
    home: {
      name: ['Home', 'Inicio'],
      steps: [
        ['Choose where to start', 'Discover has Come Follow Me, Topics, the Connection map, and Search. Go deeper has the research studio, prophetic voices, spiritual idiolects, and the Savior in different languages. My study has guided paths, your own path builder, the quiz, and your journal.', 'Elige por dónde empezar', 'Descubrir tiene Ven, sígueme, Temas, el Mapa de conexiones y Buscar. Profundizar tiene el estudio de investigación, las voces proféticas, los idiolectos espirituales y el Salvador en distintos idiomas. Mi estudio tiene rutas guiadas, tu creador de rutas, la prueba de conocimiento y tu diario.'],
        ['Continue where you left off', 'After you open a topic, run a search, or use a guided path, Home shows a Continue card. Tap it to return to that place. The card points to your last piece of study, so you can pick up your work with one tap. Home also shows Today’s spiritual drop once a day: a short lesson, fact, scripture, or idea to try.', 'Continúa donde te quedaste', 'Después de abrir un tema, hacer una búsqueda o usar una ruta guiada, Inicio muestra una tarjeta Continuar. Tócala para volver a ese lugar. La tarjeta te lleva a tu último estudio para que retomes tu trabajo con un toque. Inicio también muestra la Pausa espiritual de hoy una vez al día: una lección breve, un dato, una Escritura o una idea para probar.'],
        ['Move between sections', 'The bar at the top lists every section. Tap Home to come back to these three cards. On a small screen, swipe the section bar sideways to see more.', 'Muévete entre secciones', 'La barra superior muestra todas las secciones. Toca Inicio para volver a estas tres tarjetas. En una pantalla pequeña, desliza la barra de secciones hacia un lado para ver más.'],
        ['Language, colors, text size, and reading mode', 'The Español button switches the app to Spanish and back to English. The sun button switches between the dark and light look. The palette button opens six background colors for the dark look. Pick one to save it on this device. The light look stays white. The A− and A+ buttons change the text size of reading cards, and the app remembers your choice. The 📖 button turns on Reading mode, which hides the bars and extra tools. The 🔍 button opens a search box from any page.', 'Idioma, colores, tamaño del texto y modo lectura', 'El botón Español cambia la aplicación al español y de vuelta al inglés. El botón del sol cambia entre el aspecto oscuro y el claro. El botón de paleta abre seis colores de fondo para el aspecto oscuro. Elige uno para guardarlo en este dispositivo. El aspecto claro sigue siendo blanco. Los botones A− y A+ cambian el tamaño del texto de las tarjetas de lectura, y la aplicación recuerda tu elección. El botón 📖 activa el Modo lectura, que oculta las barras y las herramientas extra. El botón 🔍 abre una caja de búsqueda desde cualquier página.'],
        ['Your notes stay here', 'Saved paths, saved verses, quiz progress, and journal notes stay in this browser on this device. Use Export journal in your journal to keep a backup.', 'Tus notas se quedan aquí', 'Las rutas guardadas, los versículos guardados, el avance de la prueba de conocimiento y las notas del diario se quedan en este navegador y en este dispositivo. Usa Exportar diario en tu diario para guardar una copia.'],
        ['Open a tutorial again', 'Each section has a ? Tutorial button at the top. Tap it any time to read that section’s steps again.', 'Vuelve a abrir un tutorial', 'Cada sección tiene un botón ? Tutorial arriba. Tócalo cuando quieras para leer otra vez los pasos de esa sección.']
      ]
    },
    explore: {
      name: ['Topics', 'Temas'],
      steps: [
        ['Pick or type a topic', 'Tap one of the listed topics, or type any word, question, or reference in the box. The app is not limited to the listed topics. Then press Explore topic.', 'Elige o escribe un tema', 'Toca uno de los temas de la lista, o escribe cualquier palabra, pregunta o referencia en la caja. La aplicación no se limita a los temas de la lista. Luego pulsa Explorar tema.'],
        ['Read the study page', 'Built-in topics show an overview and suggested passages. Any other word shows verses from the full text that mention it, plus study topics that connect to it. When more results exist, tap Show more verses or Show more topics.', 'Lee la página de estudio', 'Los temas incluidos muestran un resumen y pasajes sugeridos. Cualquier otra palabra muestra versículos del texto completo que la mencionan, y temas de estudio que se conectan con ella. Cuando hay más resultados, toca Mostrar más versículos o Mostrar más temas.'],
        ['Open verses and save notes', 'Tap Read scripture to open the verse on the Church website, or Open PDF to see the page in the Book of Mormon PDF. Add to journal starts a note with that reference. Tap 🔊 Listen to hear the reference and summary read aloud; tap Stop to end it. Tap ☆ Save to keep the verse in Saved verses.', 'Abre versículos y guarda notas', 'Toca Leer escritura para abrir el versículo en el sitio de la Iglesia, o Abrir PDF para ver la página en el PDF del Libro de Mormón. Añadir al diario inicia una nota con esa referencia. Toca 🔊 Escuchar para oír la referencia y el resumen en voz alta; toca Detener para terminar. Toca ☆ Guardar para guardar el versículo en Versículos guardados.'],
        ['Follow the connections', 'Tap a connected study topic or a Follow another thread button to open its page. Tap Change topic to pick something else. Open Next: connections and reflection for related links and questions.', 'Sigue las conexiones', 'Toca un tema de estudio conectado o un botón Seguir otra conexión para abrir su página. Toca Cambiar tema para elegir otra cosa. Abre Siguiente: conexiones y reflexión para ver enlaces y preguntas relacionadas.'],
        ['Search the full text', 'Use the Search the full text button at the bottom to run the same term in Search and see every matching verse and page.', 'Busca en el texto completo', 'Usa el botón Buscar en el texto completo al final para llevar el mismo término a Buscar y ver cada versículo y página que coincida.'],
        ['Read in reading mode', 'Tap the 📖 button in the top bar to turn on Reading mode. The top bar and extra tools hide, and the verses show in one calm column. Tap ✕ Exit reading mode or press Esc to go back. Your saved text size still applies.', 'Lee en modo lectura', 'Toca el botón 📖 en la barra superior para activar el Modo lectura. La barra superior y las herramientas extra se ocultan, y los versículos se ven en una sola columna tranquila. Toca ✕ Salir del modo lectura o pulsa Esc para volver. Tu tamaño de texto guardado se mantiene.']
      ]
    },
    map: {
      name: ['Connection map', 'Mapa de conexiones'],
      steps: [
        ['Start a web', 'Pick a topic from the list, or type any topic, word, or reference and press Build the web. You can also press Build connection web on a search result.', 'Empieza una red', 'Elige un tema de la lista, o escribe cualquier tema, palabra o referencia y pulsa Crear la red. También puedes pulsar Crear red de conexiones en un resultado de búsqueda.'],
        ['Read the constellation', 'The center star is your topic. The stars around it are connected study topics. Each line means the app found a reason to connect them. The list below the map gives those reasons.', 'Lee la constelación', 'La estrella central es tu tema. Las estrellas alrededor son temas de estudio conectados. Cada línea indica que la aplicación encontró una razón para conectarlos. La lista debajo del mapa muestra esas razones.'],
        ['Move around', 'Tap a star to open its own web. Drag to move, pinch or use + and − to zoom, and tap ⟲ to reset. Full screen gives the map the whole screen.', 'Muévete por el mapa', 'Toca una estrella para abrir su propia red. Arrastra para mover, pellizca o usa + y − para ampliar, y toca ⟲ para reiniciar. Pantalla completa da todo el espacio al mapa.'],
        ['Study or save a topic', 'In the list, tap a reason with a verse link to read the passage, or tap ✦ to open that topic’s web. Study this topic opens the Topics study page. Add to my study path adds the topic to your path builder.', 'Estudia o guarda un tema', 'En la lista, toca una razón con enlace a un versículo para leer el pasaje, o toca ✦ para abrir la red de ese tema. Estudiar este tema abre la página de estudio de Temas. Añadir a mi ruta de estudio añade el tema a tu creador de rutas.'],
        ['How links are made', 'The app links topics by curated notes, shared words, study guides, and passages. These are study suggestions, not official Church claims.', 'Cómo se hacen los enlaces', 'La aplicación conecta temas por notas seleccionadas, palabras compartidas, guías de estudio y pasajes. Son sugerencias de estudio, no afirmaciones oficiales de la Iglesia.']
      ]
    },
    search: {
      name: ['Search', 'Buscar'],
      steps: [
        ['Type a word or phrase', 'Enter a word or exact phrase and press Search or Enter. Search reads the English text from the PDF of the 2013 edition. You can also tap 🔍 in the top bar or press / to open a search box from any page.', 'Escribe una palabra o frase', 'Escribe una palabra o frase exacta y pulsa Buscar o Intro. Buscar lee el texto en inglés del PDF de la edición de 2013. También puedes tocar 🔍 en la barra superior o pulsar / para abrir una caja de búsqueda desde cualquier página.'],
        ['Read verse results', 'Matching verses show the reference and a short snippet. Tap the reference to read the verse on the Church website, or Open original PDF at page N to check the page. Tap 🔊 Listen on a result to hear the reference and snippet read aloud. Tap ☆ Save to keep it in Saved verses. If there are more results, tap Show more verses or Show more PDF pages.', 'Lee los resultados de versículos', 'Los versículos que coinciden muestran la referencia y un fragmento corto. Toca la referencia para leer el versículo en el sitio de la Iglesia, o Abrir PDF original en la página N para revisar la página. Toca 🔊 Escuchar en un resultado para oír la referencia y el fragmento en voz alta. Toca ☆ Guardar para guardarlo en Versículos guardados. Si hay más resultados, toca Mostrar más versículos o Mostrar más páginas del PDF.'],
        ['Turn a reference into a map', 'Tap Build connection web on a verse result to see its connected topics in the Connection map.', 'Convierte una referencia en un mapa', 'Toca Crear red de conexiones en un resultado de versículo para ver sus temas conectados en el Mapa de conexiones.'],
        ['Use the context check', 'When a search touches a known topic with political proof-texts, a Scripture context check panel appears. It gives a short reply, quotes checked against the source pages, and links to read more. Whole chapter opens the full chapter.', 'Usa la verificación de contexto', 'Cuando una búsqueda toca un tema conocido de textos usados como prueba política, aparece un panel de Verificación de contexto. Da una respuesta corta, citas comprobadas con las páginas de origen y enlaces para leer más. Todo el capítulo abre el capítulo completo.']
      ]
    },
    research: {
      name: ['Research Studio', 'Estudio de investigación'],
      steps: [
        ['Research with a lens', 'Choose an Example topic and an Interpretation lens. The topics in the list are examples, not the only topics: you can start from any subject in Topics or Search. The output separates what the text says from historical, ethical, or personal reflection.', 'Investiga con un enfoque', 'Elige un Tema de ejemplo y un Enfoque de interpretación. Los temas de la lista son ejemplos, no son los únicos temas: puedes empezar por cualquier asunto en Temas o Buscar. El resultado separa lo que dice el texto de la reflexión histórica, ética o personal.'],
        ['Try the worked examples', 'Under Examples of what the research lab can do, open the Zion and social justice example or the Imperfection and grace example. These are samples only. You decide what to study, and the app does not push a topic or a point of view.', 'Prueba los ejemplos desarrollados', 'En Ejemplos de lo que puede hacer el laboratorio de investigación, abre el ejemplo de Sion y justicia social o el de Imperfección y gracia. Son solo muestras. Tú decides qué estudiar, y la aplicación no impone un tema ni un punto de vista.'],
        ['Compare two passages', 'Open Compare passages and explore difficult questions. Pick two references and press Compare passages to see shared themes, different contexts, and possible tensions.', 'Compara dos pasajes', 'Abre Comparar pasajes y explorar preguntas difíciles. Elige dos referencias y pulsa Comparar pasajes para ver temas compartidos, contextos distintos y posibles tensiones.'],
        ['Explore difficult questions', 'Open a question to see a passage to read and a short way to think about it.', 'Explora preguntas difíciles', 'Abre una pregunta para ver un pasaje que leer y una forma breve de pensar en ella.'],
        ['Check the sources', 'Tap the verse links to read each passage in context before you decide what it means.', 'Revisa las fuentes', 'Toca los enlaces de los versículos para leer cada pasaje en contexto antes de decidir qué significa.']
      ]
    },
    linguistic: {
      name: ['Prophetic voices', 'Voces proféticas'],
      steps: [
        ['Choose a voice', 'Tap a voice in any group: Book of Mormon voices, Women of scripture, Modern prophetic voices — men, or Modern prophetic voices — women. You will see a short profile, passages or talk links, and an interpretive question.', 'Elige una voz', 'Toca una voz en cualquier grupo: Voces del Libro de Mormón, Mujeres de las Escrituras, Voces proféticas modernas — hombres o Voces proféticas modernas — mujeres. Verás un perfil breve, pasajes o enlaces a discursos y una pregunta interpretativa.'],
        ['Open a talk link', 'Modern voices link to talks and writings on the official Church website. Each link opens in a new tab. The profiles describe how each voice speaks and what it emphasizes; they do not rank spiritual depth.', 'Abre un enlace a un discurso', 'Las voces modernas enlazan a discursos y escritos del sitio oficial de la Iglesia. Cada enlace se abre en una pestaña nueva. Los perfiles describen cómo habla cada voz y qué enfatiza; no clasifican la profundidad espiritual.'],
        ['Explore phrases and motifs', 'Under Phrase and motif explorer, tap a word or phrase to see the passages where it appears.', 'Explora frases y motivos', 'En Explorador de frases y motivos, toca una palabra o frase para ver los pasajes donde aparece.'],
        ['Search any word', 'For a full word search across the whole book, use Search. The profiles here describe the English text, not ancient spoken language.', 'Busca cualquier palabra', 'Para buscar una palabra en todo el libro, usa Buscar. Los perfiles aquí describen el texto en inglés, no el lenguaje hablado antiguo.']
      ]
    },
    path: {
      name: ['Guided paths', 'Rutas guiadas'],
      steps: [
        ['Choose a path', 'Pick Personal revelation & grace or The social gospel at the top of the page.', 'Elige una ruta', 'Elige Revelación personal y gracia o El evangelio social en la parte superior de la página.'],
        ['Move stop by stop', 'Read the stop, then tap Next → or ← Previous. The counter shows where you are. On the last stop, Next becomes Finish ✓.', 'Avanza paso a paso', 'Lee la etapa y toca Siguiente → o ← Anterior. El contador muestra dónde estás. En la última etapa, Siguiente cambia a Terminar ✓.'],
        ['Read and reflect', 'Open the verse links to read each passage in context. Write your thoughts in the box, and tap Save reflection to journal to keep them.', 'Lee y reflexiona', 'Abre los enlaces de los versículos para leer cada pasaje en contexto. Escribe tus ideas en la caja y toca Guardar reflexión para conservarlas.'],
        ['Start over', 'Tap Restart path to go back to the first stop. Your saved journal notes stay.', 'Empieza de nuevo', 'Toca Reiniciar ruta para volver a la primera etapa. Las notas guardadas en tu diario se quedan.']
      ]
    },
    builder: {
      name: ['Build a path', 'Crear una ruta'],
      steps: [
        ['Pick at least two topics', 'Tap the topics you want. The counter shows how many you selected. Tap Clear selection to start over.', 'Elige al menos dos temas', 'Toca los temas que quieras. El contador muestra cuántos elegiste. Toca Borrar selección para empezar de nuevo.'],
        ['Build the path', 'Press Build my path ✦. The app orders your topics by shared passages and connections, then shows a guided route of readings and questions.', 'Crea la ruta', 'Pulsa Crear mi ruta ✦. La aplicación ordena tus temas por pasajes y conexiones compartidos y muestra una ruta guiada de lecturas y preguntas.'],
        ['Follow your route', 'Read each stop and open the verses. Your selection and progress stay on this device.', 'Sigue tu ruta', 'Lee cada etapa y abre los versículos. Tu selección y tu avance se quedan en este dispositivo.']
      ]
    },
    quiz: {
      name: ['Topic challenge', 'Prueba de conocimiento'],
      steps: [
        ['Pick a topic and start', 'Choose a topic from the list, then press New question.', 'Elige un tema y empieza', 'Elige un tema de la lista y pulsa Nueva pregunta.'],
        ['Answer the question', 'Read the question and tap the passage that fits. The app tells you if you are right and shows the suggested answer when you are not.', 'Responde la pregunta', 'Lee la pregunta y toca el pasaje que corresponde. La aplicación te dice si acertaste y muestra la respuesta sugerida cuando no.'],
        ['Check your score', 'The score shows correct answers out of questions tried. Press New question for another one. This is a practice activity, not a test of doctrine.', 'Revisa tu puntuación', 'La puntuación muestra aciertos sobre preguntas intentadas. Pulsa Nueva pregunta para otra. Es una actividad de práctica, no una prueba de doctrina.']
      ]
    },
    journal: {
      name: ['Journal', 'Diario'],
      steps: [
        ['Write a note', 'Type a study title or reference, then write your thoughts and press Save reflection.', 'Escribe una nota', 'Escribe un título o referencia de estudio, luego escribe tus ideas y pulsa Guardar reflexión.'],
        ['Save from other pages', 'Many study pages have an Add to journal or Save reflection button. They fill the title for you and bring you here.', 'Guarda desde otras páginas', 'Muchas páginas de estudio tienen un botón Añadir al diario o Guardar reflexión. Llenan el título por ti y te traen aquí.'],
        ['Keep a backup', 'Notes stay in this browser on this device. Press Export journal to save a backup file, and Import journal to load it again.', 'Guarda una copia', 'Las notas se quedan en este navegador y en este dispositivo. Pulsa Exportar diario para guardar un archivo de copia, e Importar diario para cargarlo de nuevo.'],
        ['Remove a note', 'Tap Delete under a note to remove it. The app asks you to confirm first.', 'Elimina una nota', 'Toca Eliminar debajo de una nota para quitarla. La aplicación te pide confirmar primero.']
      ]
    },
    saved: {
      name: ['Saved verses', 'Versículos guardados'],
      steps: [
        ['Save a verse', 'Tap ☆ Save on any verse card in Topics, Search, or other reading pages. The button changes to ★ Saved, and the verse goes to Saved verses in My study.', 'Guarda un versículo', 'Toca ☆ Guardar en cualquier tarjeta de versículo en Temas, Buscar o las demás páginas de lectura. El botón cambia a ★ Guardado y el versículo pasa a Versículos guardados en Mi estudio.'],
        ['Open and manage your list', 'Open My study, then Saved verses. Your newest saved verses are first. Tap Read scripture or Open PDF, tap 🔊 Listen to hear the verse, or tap ★ Saved to take it out of the list.', 'Abre y administra tu lista', 'Abre Mi estudio y luego Versículos guardados. Tus versículos guardados más recientes aparecen primero. Toca Leer escritura o Abrir PDF, toca 🔊 Escuchar para oír el versículo o toca ★ Guardado para quitarlo de la lista.'],
        ['Stays on this device', 'Saved verses stay in this browser on this device. Clearing your browser data removes them.', 'Se quedan en este dispositivo', 'Los versículos guardados se quedan en este navegador y en este dispositivo. Si borras los datos del navegador, se eliminan.']
      ]
    },
    cfm: {
      name: ['Come Follow Me', 'Ven, sígueme'],
      steps: [
        ['This week’s lesson', 'Come Follow Me shows the Church’s weekly lesson for this week. The date, title, and reading come from the official manual. Tap Open this week’s lesson at ChurchofJesusChrist.org to read it on the Church website in your language.', 'La lección de esta semana', 'Ven, sígueme muestra la lección semanal de la Iglesia para esta semana. La fecha, el título y la lectura vienen del manual oficial. Toca Abrir la lección de esta semana en ChurchofJesusChrist.org para leerla en el sitio de la Iglesia en tu idioma.'],
        ['Study the theme in DeepDive', 'Under the lesson, tap a Book of Mormon topic to open its study page, or tap a search word to search the whole Book of Mormon. Search reads the English text of the 2013 edition.', 'Estudia el tema en DeepDive', 'Debajo de la lección, toca un tema del Libro de Mormón para abrir su página de estudio, o toca una palabra de búsqueda para buscar en todo el Libro de Mormón. La búsqueda lee el texto en inglés de la edición de 2013.'],
        ['Move between weeks', 'Use Previous and Next or the week list to see any week of the year. Tap Go to this week to come back to the current lesson. The app includes the 2026 Old Testament course and the 2027 New Testament course.', 'Muévete entre semanas', 'Usa Anterior y Siguiente o la lista de semanas para ver cualquier semana del año. Toca Ir a esta semana para volver a la lección actual. La aplicación incluye el curso del Antiguo Testamento de 2026 y el curso del Nuevo Testamento de 2027.'],
        ['Works offline', 'The weekly list and the links to DeepDive topics and searches work without internet. The lesson link opens the Church website when you are online. DeepDive is an independent study tool, not an official Church app.', 'Funciona sin conexión', 'La lista semanal y los enlaces a temas y búsquedas de DeepDive funcionan sin internet. El enlace de la lección abre el sitio de la Iglesia cuando tienes conexión. DeepDive es una herramienta independiente de estudio y no es una aplicación oficial de la Iglesia.']
      ]
    },
    idiolects: {
      name: ['Spiritual idiolects', 'Idiolectos espirituales'],
      steps: [
        ['Start with the definition', 'Spiritual idiolects opens with three short definitions: idiolect, dialect, and spiritual idiolect. The definition of idiolect comes first. The definitions follow your language.', 'Empieza por la definición', 'Idiolectos espirituales abre con tres definiciones breves: idiolecto, dialecto e idiolecto espiritual. La definición de idiolecto aparece primero. Las definiciones siguen tu idioma.'],
        ['Pick a part of the lesson', 'Tap Part 1 to begin, or pick any card from the list: dialects, the idiolect, how God speaks your language, research, and growing your voice. Each part opens on its own screen.', 'Elige una parte de la lección', 'Toca la parte 1 para empezar, o elige cualquier tarjeta de la lista: dialectos, el idiolecto, cómo Dios habla tu idioma, la investigación y crecer en tu voz. Cada parte se abre en su propia pantalla.'],
        ['Go back any time', 'Every part has a Go back button at the top and at the bottom. Tap it to return to the lesson start.', 'Vuelve atrás cuando quieras', 'Cada parte tiene un botón Volver arriba y abajo. Tócalo para volver al inicio de la lección.'],
        ['Lesson text and your language', 'The lesson text, tables, quotes, definitions, buttons, and menus follow your language: English or Spanish. Scripture links open the official Church website, and the research source is named at the end of part 4.', 'Texto de la lección y tu idioma', 'El texto de la lección, las tablas, las citas, las definiciones, los botones y los menús siguen tu idioma: inglés o español. Los enlaces a las Escrituras abren el sitio oficial de la Iglesia y la fuente de la investigación se indica al final de la parte 4.']
      ]
    },
    savior: {
      name: ['The Savior in different languages', 'El Salvador en distintos idiomas'],
      steps: [
        ['Pick a part of the study', 'The Savior in different languages shows a comparative study of 125 languages and language varieties as its own section. The first screen lists every part: summary, method, patterns, findings, the data table, and references. Tap any card to open that part.', 'Elige una parte del estudio', 'El Salvador en distintos idiomas muestra un estudio comparativo de 125 lenguas y variedades lingüísticas como una sección propia. La primera pantalla lista las partes del estudio, desde el resumen y el alcance hasta la tabla de datos, el desglose y las referencias. Toca una tarjeta para abrir esa parte.'],
        ['Explore the 125 languages', 'Open Data table to filter the 125 languages by region, translation strategy, or confidence level, or type a word in the search box. The language list is always in alphabetical order by language name, for every filter or search. Tap a language to see its word, sound guide, meaning, and word-part breakdown.', 'Explora las 125 lenguas', 'Abre Tabla de datos para filtrar las 125 lenguas por región, estrategia de traducción o nivel de confianza, o escribe una palabra en el buscador. La lista de lenguas siempre está en orden alfabético por nombre de lengua, para cada filtro o búsqueda. Toca una lengua para ver su palabra, guía de sonido, significado y desglose de la palabra.'],
        ['Go back any time', 'Every part and every language card has a Go back button at the top and at the bottom. Tap it to return to the list you came from. Go back from the main list to reach the section start.', 'Vuelve atrás cuando quieras', 'Cada parte y cada tarjeta de lengua tiene un botón Volver arriba y otro abajo. Tócalo para volver a la lista desde donde llegaste. Cuando vuelves desde una parte, regresas al inicio de la sección.'],
        ['Report text and your language', 'The report text, language names, notes, and references follow your language (English or Spanish). The counts and bars in Corpus overview come from the data table. The original figures are not included.', 'Texto del informe y tu idioma', 'El texto del informe, los nombres de las lenguas, las notas y las referencias siguen tu idioma (inglés o español). Los conteos y las barras de Vista general del corpus salen de la tabla de datos. Las figuras originales no están incluidas.']
      ]
    }
  };

  return { tutorials: tutorials };
});

/* ------------------------------------------------------------------ */
/* Browser UI: tutorial button per section and a step-by-step dialog.  */
/* ------------------------------------------------------------------ */
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  var api = window.DeepDiveTutorials;
  if (!api || !api.tutorials) return;
  var T = api.tutorials;
  var SEEN_KEY = 'deepdive-tutorials-seen';

  var es = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
  var L = function (en, sp) { return es() ? sp : en; };
  function seen() { try { var v = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function markSeen(id) { try { var v = seen(); v[id] = 1; localStorage.setItem(SEEN_KEY, JSON.stringify(v)); } catch (e) {} }

  var state = { id: null, index: 0, open: false, opener: null, prevOverflow: '' };

  function start() {
    var style = document.createElement('style');
    style.textContent = [
      '.dd27-tut-btn{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px 2px;padding:7px 14px;border-radius:999px;border:1px solid #6f87b0;background:#16293f;color:#ffe1a5;font-size:13px;font-weight:700;cursor:pointer}',
      '.dd27-tut-btn:hover,.dd27-tut-btn:focus-visible{border-color:#9fc0ea;background:#203a58}',
      '#home .dd27-tut-btn{margin:6px 0 16px}',
      '.dd27-overlay{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:#050b16cc}',
      '.dd27-overlay.hidden{display:none!important}',
      '.dd27-card{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;background:linear-gradient(145deg,#1b2b43,#152339);border:1px solid #6b7ab5;border-radius:18px;box-shadow:0 24px 60px #000a;padding:20px 22px;color:#e9efff}',
      '.dd27-top{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.dd27-kicker{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#9ad7e8}',
      '.dd27-close{background:transparent;border:1px solid #5d7091;border-radius:999px;width:34px;height:34px;padding:0;font-size:16px;color:#cfe0f7;cursor:pointer}',
      '.dd27-close:hover{border-color:#9fc0ea;background:#203a58}',
      '.dd27-card h3{margin:12px 0 6px;font:700 22px Georgia,serif;color:#ffe7ac}',
      '.dd27-card p{margin:0;color:#d9e7fa;line-height:1.6;font-size:15px}',
      '.dd27-dots{display:flex;gap:6px;margin-top:14px}',
      '.dd27-dot{width:8px;height:8px;border-radius:50%;background:#3d5274}',
      '.dd27-dot.on{background:#f0c878}',
      '.dd27-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:18px;flex-wrap:wrap}',
      '.dd27-step{font-size:12.5px;color:#9fb0e6;font-weight:700}',
      '.dd27-actions{display:flex;gap:8px;margin-left:auto}',
      '.dd27-actions button{padding:9px 15px;border-radius:999px}',
      'body.v11-light .dd27-tut-btn{background:#eef3fa;border-color:#c4d0e4;color:#7a4e0e}',
      'body.v11-light .dd27-card{background:#fff;border-color:#b9c8de;color:#1d2d3d}',
      'body.v11-light .dd27-card h3{color:#7a4e0e}',
      'body.v11-light .dd27-card p{color:#2a3b55}',
      'body.v11-light .dd27-kicker{color:#167b95}',
      'body.v11-light .dd27-close{color:#22364f;border-color:#c4d0e4}',
      'body.v11-light .dd27-dot{background:#c9d6e8}',
      'body.v11-light .dd27-dot.on{background:#b7832e}',
      'body.v11-light .dd27-step{color:#3d5068}'
    ].join('');
    document.head.appendChild(style);

    var overlay = document.createElement('div');
    overlay.id = 'dd27Tutorial';
    overlay.className = 'dd27-overlay hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'dd27TutTitle');
    overlay.innerHTML = '<div class="dd27-card" role="document">' +
      '<div class="dd27-top"><span class="dd27-kicker" id="dd27TutKicker"></span><button type="button" class="dd27-close" id="dd27TutClose">✕</button></div>' +
      '<div class="dd27-dots" id="dd27TutDots"></div>' +
      '<h3 id="dd27TutTitle" tabindex="-1"></h3>' +
      '<p id="dd27TutBody"></p>' +
      '<div class="dd27-foot"><span class="dd27-step" id="dd27TutStep"></span>' +
      '<div class="dd27-actions"><button type="button" id="dd27TutPrev"></button><button type="button" class="primary" id="dd27TutNext"></button></div></div>' +
      '</div>';
    document.body.appendChild(overlay);

    var kicker = overlay.querySelector('#dd27TutKicker');
    var dots = overlay.querySelector('#dd27TutDots');
    var titleEl = overlay.querySelector('#dd27TutTitle');
    var bodyEl = overlay.querySelector('#dd27TutBody');
    var stepEl = overlay.querySelector('#dd27TutStep');
    var prevBtn = overlay.querySelector('#dd27TutPrev');
    var nextBtn = overlay.querySelector('#dd27TutNext');
    var closeBtn = overlay.querySelector('#dd27TutClose');

    function render() {
      var t = T[state.id];
      if (!t) return;
      var off = es() ? 2 : 0;
      var total = t.steps.length;
      var step = t.steps[state.index];
      kicker.textContent = t.name[es() ? 1 : 0] + ' · ' + L('Tutorial', 'Tutorial');
      titleEl.textContent = step[off];
      bodyEl.textContent = step[off + 1];
      dots.innerHTML = t.steps.map(function (_, i) { return '<span class="dd27-dot' + (i === state.index ? ' on' : '') + '"></span>'; }).join('');
      stepEl.textContent = L('Step ' + (state.index + 1) + ' of ' + total, 'Paso ' + (state.index + 1) + ' de ' + total);
      prevBtn.textContent = L('← Back', '← Atrás');
      nextBtn.textContent = state.index === total - 1 ? L('Done ✓', 'Listo ✓') : L('Next →', 'Siguiente →');
      prevBtn.hidden = state.index === 0;
      closeBtn.setAttribute('aria-label', L('Close tutorial', 'Cerrar tutorial'));
    }

    function openTutorial(id, opener) {
      if (!T[id]) return;
      state.id = id;
      state.index = 0;
      state.open = true;
      state.opener = opener || document.activeElement;
      state.prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      render();
      overlay.classList.remove('hidden');
      nextBtn.focus();
    }

    function closeTutorial() {
      if (!state.open) return;
      var id = state.id;
      state.open = false;
      state.id = null;
      overlay.classList.add('hidden');
      document.body.style.overflow = state.prevOverflow;
      markSeen(id);
      var back = state.opener;
      if (back && back.focus && document.body.contains(back) && back.offsetParent !== null) {
        try { back.focus(); } catch (e) {}
      }
    }

    function go(delta) {
      var t = T[state.id];
      if (!t) return;
      var next = state.index + delta;
      if (next < 0) return;
      if (next >= t.steps.length) { closeTutorial(); return; }
      state.index = next;
      render();
      titleEl.focus();
    }

    nextBtn.onclick = function () { go(1); };
    prevBtn.onclick = function () { go(-1); };
    closeBtn.onclick = closeTutorial;
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeTutorial(); });
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeTutorial(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    /* A Tutorial button at the top of every section. */
    var relabel = [];
    Object.keys(T).forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dd27-tut-btn';
      btn.setAttribute('data-tutorial', id);
      function label() { btn.textContent = '? ' + L('Tutorial', 'Tutorial'); btn.setAttribute('aria-label', L('Open the tutorial for this section', 'Abrir el tutorial de esta sección')); }
      label();
      if (id === 'home') {
        var intro = section.querySelector('[data-i18n="welcomeText"]');
        if (intro && intro.parentNode) intro.parentNode.insertBefore(btn, intro.nextSibling);
        else section.appendChild(btn);
      } else {
        var firstPanel = section.querySelector('.panel');
        if (firstPanel && firstPanel.parentNode) firstPanel.parentNode.insertBefore(btn, firstPanel);
        else section.insertBefore(btn, section.firstChild);
      }
      btn.onclick = function () { openTutorial(id, btn); };
      relabel.push(label);
    });
    if (document.getElementById('v12Language')) {
      document.getElementById('v12Language').addEventListener('click', function () { setTimeout(function () { relabel.forEach(function (fn) { fn(); }); }, 250); });
    }

    function activeSection() {
      var s = document.querySelector('main>section:not(.hidden)');
      return s ? s.id : 'home';
    }
    function autoShow() {
      if (state.open) return;
      var id = activeSection();
      if (T[id] && !seen()[id]) openTutorial(id, null);
    }

    /* Open the tutorial on the first visit to each section. */
    if (typeof window.tab === 'function') {
      var prevTab = window.tab;
      window.tab = function (id) {
        var r = prevTab.apply(this, arguments);
        setTimeout(autoShow, 300);
        return r;
      };
    }
    setTimeout(function () { if (activeSection() === 'home') autoShow(); }, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
