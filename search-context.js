/* DeepDive: automatic scripture context notes for political proof-text searches.
   Some searches use a verse to defend a political position. When a search
   touches one of these topics, the search page shows a short, sourced note
   with counterpoints from scripture and from modern Church leaders. The notes
   are always on; the user does not select them. Every quote comes from the
   standard works or from a published Church source. Works in Node for tests. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SearchContext = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PANEL_TITLE = 'Scripture context check';
  var PANEL_INTRO = 'Political movements often quote scripture to defend their agenda. These passages and statements from modern Church leaders say something different.';
  var CLAIM_PREFIX = 'Common political claim: ';
  var REPLY_PREFIX = 'In short: ';
  var CHAPTER_LABEL = 'Whole chapter';
  var SHOW_ALL_LABEL = 'Show all quotes';
  var SHOW_FEWER_LABEL = 'Show fewer quotes';

  /* The quote toggle tells how many quotes are still hidden. */
  function moreLabel(n) {
    return n === 1 ? 'Show 1 more quote' : 'Show ' + n + ' more quotes';
  }
  var ALSO_PREFIX = 'Also: ';
  var SHOW_FEWER_TOPICS_LABEL = 'Show fewer topics';
  var SHARE_LABEL = 'Share this note';

  var TOPICS = [
    {
      id: 'parties',
      label: 'Faithful voters and party loyalty',
      claim: 'God backs one political party, and faithful Christians should vote a straight ticket for it.',
      reply: 'Church leaders say no party is God\'s party, and members may belong to any party.',
      triggers: ['republican', 'republicans', 'democrat', 'democrats', 'gop', 'political party', 'political parties', 'partisan', 'straight ticket', 'vote', 'votes', 'voting', 'voted', 'candidate', 'candidates', 'one party', 'conservative', 'conservatives', 'conservatism', 'right wing', 'tea party', 'maga', 'make america great again', 'trump', 'trumpism', 'libertarian', 'libertarians', 'libertarianism', 'paleoconservative', 'paleoconservatives', 'alt right', "god's party", "god's candidate", 'chosen candidate', 'vote the bible', 'voting the bible', 'single issue voter', 'single issue voters', 'conservative christian', 'conservative christians'],
      triggersEs: ['republicano', 'republicana', 'republicanos', 'republicanas', 'democrata', 'democratas', 'partido politico', 'partidos politicos', 'partidista', 'partidismo', 'votar', 'voto', 'votos', 'votante', 'votantes', 'candidato', 'candidatos', 'un solo partido', 'conservador', 'conservadora', 'conservadores', 'conservadurismo', 'ala derecha', 'derecha politica', 'tea party', 'maga', 'trump', 'trumpismo', 'libertario', 'libertaria', 'libertarios', 'libertarismo', 'alt right', 'el partido de dios', 'candidato de dios', 'candidato elegido', 'fanatico de partido', 'fanaticos de partido', 'lealtad al partido', 'lealtad partidaria'],
      intro: 'Scripture warns against mixing religious influence with partisan power, and Church leaders say no party is God\'s party. A verse that seems to bless one party or candidate must be read in that light.',
      es: {
        label: 'Votantes fieles y lealtad al partido',
        claim: 'Dios respalda a un solo partido político, y los cristianos fieles deben votar por lista completa para ese partido.',
        reply: 'Los líderes de la Iglesia dicen que ningún partido es el de Dios y que los miembros pueden pertenecer a cualquier partido.',
        intro: 'Las Escrituras advierten contra mezclar la influencia religiosa con el poder partidista, y los líderes de la Iglesia dicen que ningún partido es el partido de Dios. Un versículo que parece bendecir a un partido o candidato debe leerse a la luz de esta advertencia.'
      },
      points: [
        {
          source: 'Doctrine and Covenants 134:9',
          text: 'We do not believe it just to mingle religious influence with civil government, whereby one religious society is fostered and another proscribed in its spiritual privileges, and the individual rights of its members, as citizens, denied.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/134?lang=eng&id=p9#p9',
          es: {
            source: 'Doctrina y Convenios 134:9',
            text: 'No creemos que sea justo confundir influencias religiosas con el gobierno civil, mediante lo cual se ampara a una sociedad religiosa, mientras que a otra le son proscritos sus privilegios espirituales, y se niegan los derechos individuales de sus miembros como ciudadanos.'
          }
        },
        {
          source: 'Church statement, Political Neutrality and Participation',
          text: 'The Church does not endorse, promote or oppose political parties and their platforms or candidates for political office.',
          url: 'https://newsroom.churchofjesuschrist.org/official-statement/political-neutrality',
          es: {
            source: 'Declaración de la Iglesia, «Neutralidad política y participación»',
            text: 'La Iglesia no respalda, promueve ni se opone a partidos políticos, sus plataformas ni a candidatos a cargos públicos.'
          }
        },
        {
          source: 'First Presidency letter, June 1, 2023',
          text: 'Merely voting a straight ticket or voting based on ‘tradition’ without careful study of candidates and their positions on important issues is a threat to democracy and inconsistent with revealed standards.',
          url: 'https://www.thechurchnews.com/leaders/2023/6/6/23751117/first-presidency-letter-emphasizes-participation-in-elections-reaffirms-political-neutrality',
          es: {
            source: 'Carta de la Primera Presidencia, 1 de junio de 2023',
            text: 'Votar simplemente por lista completa o votar basándose en la ‘tradición’, sin estudiar cuidadosamente a los candidatos y sus posiciones sobre temas importantes, es una amenaza para la democracia e incompatible con las normas reveladas.'
          }
        },
        {
          source: 'President Dallin H. Oaks, April 2021 general conference',
          text: 'We should never assert that a faithful Latter-day Saint cannot belong to a particular party or vote for a particular candidate.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2021/04/51oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de abril de 2021',
            text: 'Nunca debemos afirmar que un fiel Santo de los Últimos Días no pueda pertenecer a un partido en particular o votar por un candidato determinado.'
          }
        },
        {
          source: 'First Presidency and Quorum of the Twelve, January 15, 2021',
          text: 'While The Church of Jesus Christ of Latter-day Saints is neutral in matters of party politics, we remind our members—whatever their individual political views—to be united in our commitment to the Savior Jesus Christ and His teachings.',
          url: 'https://newsroom.churchofjesuschrist.org/article/church-leaders-condemn-violence-and-lawless-behavior-during-times-of-unrest',
          es: {
            source: 'Primera Presidencia y Quórum de los Doce, 15 de enero de 2021',
            text: 'Aunque La Iglesia de Jesucristo de los Santos de los Últimos Días es neutral en asuntos de política partidista, recordamos a nuestros miembros —cualesquiera que sean sus opiniones políticas individuales— que estén unidos en nuestro compromiso con el Salvador Jesucristo y sus enseñanzas.'
          }
        }
      ]
    },
    {
      id: 'nationalism',
      label: 'Christian nationalism and ‘America First’',
      claim: 'America is a Christian nation chosen by God, and its laws should favor Christians and “real Americans.”',
      reply: 'God belongs to all people, and the Constitution protects every faith, not one culture.',
      triggers: ['christian nation', 'christian nationalism', 'christian nationalist', 'christian nationalists', 'religious nationalism', 'one nation under god', 'chosen nation', 'chosen country', 'america chosen', 'american exceptionalism', 'exceptionalism', 'manifest destiny', 'god bless america', 'city on a hill', 'founding fathers', 'the founders', 'american covenant', 'national covenant', 'white christian', 'white christians', 'america first', 'christian right', 'religious right', 'moral majority', 'christian coalition', 'dominionism', 'dominion theology', 'theonomy', 'seven mountains', 'seven mountain mandate', 'project 2025', 'judeo christian', "god's country", 'reclaim america', 'take back our country', 'take our country back', 'drain the swamp', 'national sovereignty', 'nativism', 'nativist', 'nativists'],
      triggersEs: ['nacion cristiana', 'nacionalismo cristiano', 'nacionalista cristiano', 'nacionalistas cristianos', 'nacionalismo religioso', 'una nacion bajo dios', 'nacion elegida', 'pais elegido', 'estados unidos elegido', 'excepcionalismo', 'excepcionalismo estadounidense', 'excepcionalismo americano', 'destino manifiesto', 'dios bendiga a estados unidos', 'dios bendiga a america', 'ciudad sobre un monte', 'padres fundadores', 'fundadores', 'convenio estadounidense', 'convenio nacional', 'cristiano blanco', 'cristianos blancos', 'estados unidos primero', 'america primero', 'derecha cristiana', 'derecha religiosa', 'mayoria moral', 'dominionismo', 'teologia del dominio', 'project 2025', 'proyecto 2025', 'recuperar nuestro pais', 'recuperar nuestra nacion', 'tomar de vuelta nuestro pais', 'tomar de vuelta nuestra nacion', 'dios eligio a estados unidos', 'estados unidos es elegido', 'nacion especial de dios', 'patriotismo cristiano', 'cruzada nacionalista', 'poder nacional cristiano'],
      intro: 'The Book of Mormon calls all people to God, not one nation or flag. Church leaders say loyalty to the Constitution and to Christ does not belong to a party or a culture.',
      es: {
        label: 'Nacionalismo cristiano y «Estados Unidos primero»',
        claim: 'Estados Unidos es una nación cristiana elegida por Dios, y sus leyes deben favorecer a los cristianos y a los «verdaderos estadounidenses».',
        reply: 'Dios pertenece a todos los pueblos, y la Constitución protege toda fe, no una sola cultura.',
        intro: 'El Libro de Mormón llama a todas las personas a acercarse a Dios, no a una nación ni a una bandera. Los líderes de la Iglesia dicen que la lealtad a la Constitución y a Cristo no pertenece a un partido ni a una cultura.'
      },
      points: [
        {
          source: 'Doctrine and Covenants 98:5',
          text: 'And that law of the land which is constitutional, supporting that principle of freedom in maintaining rights and privileges, belongs to all mankind, and is justifiable before me.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p5#p5',
          es: {
            source: 'Doctrina y Convenios 98:5',
            text: 'Y la ley del país que es constitucional, que apoya ese principio de libertad en la preservación de derechos y privilegios, pertenece a toda la humanidad y es justificable ante mí.'
          }
        },
        {
          source: 'Articles of Faith 1:11',
          text: 'We claim the privilege of worshiping Almighty God according to the dictates of our own conscience, and allow all men the same privilege, let them worship how, where, or what they may.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p11#p11',
          es: {
            source: 'Artículos de Fe 1:11',
            text: 'Reclamamos el derecho de adorar a Dios Todopoderoso conforme a los dictados de nuestra propia conciencia, y concedemos a todos los hombres el mismo privilegio: que adoren cómo, dónde o lo que deseen.'
          }
        },
        {
          source: 'President Dallin H. Oaks, Washington National Cathedral address, September 2026',
          text: 'Our loyalty is based on the Constitution and its principles and processes, not to particular office holders.',
          url: 'https://www.churchofjesuschrist.org/study/broadcasts/miscellaneous-events/2026/09/11oaks?lang=eng',
          esUrl: 'https://www.churchofjesuschrist.org/study/broadcasts/miscellaneous-events/2026/09/11oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, discurso en la Catedral Nacional de Washington, septiembre de 2026',
            text: 'Nuestra lealtad se basa en la Constitución y en sus principios y procesos, no en determinados funcionarios.'
          }
        },
        {
          source: 'President Dallin H. Oaks, April 2026 general conference',
          text: 'As followers of Christ, we should seek to live peaceably and lovingly with other children of God who do not share our values and do not have the covenant obligations we have assumed. In a democratic government we should seek ‘fairness for all.’',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2026/04/49oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de abril de 2026',
            text: 'Como seguidores de Cristo, debemos tratar de vivir en paz y amor con otros hijos de Dios que no comparten nuestros valores ni tienen las obligaciones por convenio que nosotros hemos asumido. En un gobierno democrático deberíamos procurar la equidad para todos.'
          }
        },
        {
          source: '2 Nephi 26:33',
          text: 'And he inviteth them all to come unto him and partake of his goodness; and he denieth none that come unto him, black and white, bond and free, male and female; and he remembereth the heathen; and all are alike unto God, both Jew and Gentile.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/2-ne/26?lang=eng&id=p33#p33',
          es: {
            source: '2 Nefi 26:33',
            text: 'Y él invita a todos ellos a que vengan a él y participen de su bondad; y a nadie de los que a él vienen desecha, sean negros o blancos, esclavos o libres, varones o mujeres; y se acuerda de los paganos; y todos son iguales ante Dios, tanto los judíos como los gentiles.'
          }
        },
        {
          source: 'President Dallin H. Oaks, Washington National Cathedral address, September 2026',
          text: 'More recently, I have come to understand better the distress of other minorities who feel that some of us are invoking constitutional rights like free exercise of religion and freedom of speech to deny or challenge their own core beliefs and their basic constitutional rights.',
          url: 'https://www.churchofjesuschrist.org/study/broadcasts/miscellaneous-events/2026/09/11oaks?lang=eng',
          esUrl: 'https://www.churchofjesuschrist.org/study/broadcasts/miscellaneous-events/2026/09/11oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, discurso en la Catedral Nacional de Washington, septiembre de 2026',
            text: 'Más recientemente, he llegado a comprender mejor la angustia de otras minorías que sienten que algunos de nosotros invocamos derechos constitucionales como el libre ejercicio de la religión y la libertad de expresión para negar o cuestionar sus propias creencias fundamentales y sus derechos constitucionales básicos.'
          }
        }
      ]
    },
    {
      id: 'immigration',
      label: 'The stranger and the border',
      claim: 'Immigrants and refugees are invaders, and tough borders are a Christian duty.',
      reply: 'Scripture tells God\'s people to love the stranger and help those in need, whatever their legal status.',
      triggers: ['immigrant', 'immigrants', 'immigration', 'illegal immigrant', 'illegal immigrants', 'illegal alien', 'illegal aliens', 'illegals', 'border', 'borders', 'border wall', 'border security', 'border patrol', 'border crisis', 'build the wall', 'refugee', 'refugees', 'asylum', 'stranger', 'strangers', 'foreigner', 'foreigners', 'migrant', 'migrants', 'migrant caravan', 'caravan', 'caravans', 'deport', 'deportation', 'deportations', 'mass deportation', 'deportation force', 'deport them', 'dreamer', 'dreamers', 'daca', 'invasion', 'invaders', 'invading', 'illegal invasion', 'anchor baby', 'anchor babies', 'birthright citizenship', 'sanctuary city', 'sanctuary cities', 'catch and release', 'ice raids', 'ice raid', 'remain in mexico', 'title 42', 'legal immigration', 'illegal crossing', 'zero tolerance', 'family separation'],
      triggersEs: ['inmigrante', 'inmigrantes', 'inmigracion', 'inmigrante ilegal', 'inmigrantes ilegales', 'inmigracion ilegal', 'extranjero', 'extranjeros', 'forastero', 'forasteros', 'frontera', 'fronteras', 'muro fronterizo', 'seguridad fronteriza', 'patrulla fronteriza', 'crisis fronteriza', 'construir el muro', 'refugiado', 'refugiados', 'asilo', 'migrante', 'migrantes', 'caravana', 'caravanas', 'caravana de migrantes', 'deportar', 'deportacion', 'deportaciones', 'deportacion masiva', 'fuerza de deportacion', 'deportarlos', 'deportarlas', 'dreamer', 'dreamers', 'sonadores', 'sonadoras', 'reforma migratoria', 'reforma inmigratoria', 'leyes de inmigracion', 'sistema de inmigracion', 'inmigracion legal', 'inmigracion masiva', 'inmigrantes criminales', 'criminales inmigrantes', 'ciudadania por nacimiento', 'bebe ancla', 'bebes ancla', 'redadas', 'redadas de inmigracion'],
      intro: 'Scripture repeatedly tells God\'s people to care for the stranger and to remember that they were once strangers. Church leaders call members to help those in need regardless of legal status and to keep families together.',
      es: {
        label: 'El extranjero y la frontera',
        claim: 'Los inmigrantes y refugiados son invasores, y defender las fronteras con dureza es un deber cristiano.',
        reply: 'Las Escrituras dicen al pueblo de Dios que ame al extranjero y ayude a los necesitados, sea cual sea su situación migratoria.',
        intro: 'Las Escrituras repiten que el pueblo de Dios debe cuidar al extranjero y recordar que alguna vez fue extranjero. Los líderes de la Iglesia llaman a los miembros a ayudar a los necesitados sin importar su situación migratoria y a mantener unidas a las familias.'
      },
      points: [
        {
          source: 'Leviticus 19:34',
          text: 'But the stranger that dwelleth with you shall be unto you as one born among you, and thou shalt love him as thyself; for ye were strangers in the land of Egypt: I am the Lord your God.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/ot/lev/19?lang=eng&id=p34#p34',
          es: {
            source: 'Levítico 19:34',
            text: 'Como a un natural de vosotros tendréis al extranjero que peregrine entre vosotros; y lo amarás como a ti mismo, porque extranjeros fuisteis en la tierra de Egipto. Yo, Jehová, vuestro Dios.'
          }
        },
        {
          source: 'Matthew 25:35',
          text: 'For I was an hungred, and ye gave me meat: I was thirsty, and ye gave me drink: I was a stranger, and ye took me in.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/25?lang=eng&id=p35#p35',
          es: {
            source: 'Mateo 25:35',
            text: 'Porque tuve hambre, y me disteis de comer; tuve sed, y me disteis de beber; fui forastero, y me recogisteis;'
          }
        },
        {
          source: 'President Dallin H. Oaks, Chicago, December 2019',
          text: 'Many of our own ancestors or early members migrated to new countries to seek religious freedom and to escape persecution or other hardships. Frequently they had to rely on the kindness of others in their new countries to help with their basic needs.',
          url: 'https://www.thechurchnews.com/2019/12/5/23215734/president-oaks-addresses-immigrants-spanish-language-chicago',
          es: {
            source: 'Presidente Dallin H. Oaks, Chicago, diciembre de 2019',
            text: 'Muchos de nuestros propios antepasados o primeros miembros emigraron a nuevos países para buscar libertad religiosa y escapar de la persecución u otras dificultades. Con frecuencia tuvieron que depender de la bondad de otras personas en sus nuevos países para satisfacer sus necesidades básicas.'
          }
        },
        {
          source: 'Church statement on immigration, January 2025',
          text: 'We seek to provide basic food and clothing, as our capacity allows, to those in need, regardless of their immigration status. We are especially concerned about keeping families together.',
          url: 'https://newsroom.churchofjesuschrist.org/article/church-reaffirms-immigration-principles-love-law-family-unity',
          es: {
            source: 'Declaración de la Iglesia sobre la inmigración, enero de 2025',
            text: 'Procuramos proporcionar alimentos y ropa básicos, según nuestra capacidad, a quienes los necesitan, independientemente de su situación migratoria. Nos preocupa especialmente mantener unidas a las familias.'
          }
        },
        {
          source: 'President Dieter F. Uchtdorf, May 2016',
          text: 'Sometimes as Church members we have to see where we are coming from before we say, ‘We cannot help everyone. There are too many. That is too much. You cannot ask for so much.’ Fortunately, Quincy did not say that. They accepted us.',
          url: 'https://www.thechurchnews.com/2016/5/26/23214277/president-uchtdorf-recalls-being-a-refugee-asks-members-to-reach-out',
          es: {
            source: 'Presidente Dieter F. Uchtdorf, mayo de 2016',
            text: 'A veces, como miembros de la Iglesia, tenemos que ver de dónde venimos antes de decir: «No podemos ayudar a todos. Son demasiados. Es demasiado. No puedes pedirnos tanto». Afortunadamente, Quincy no dijo eso. Nos aceptaron.'
          }
        }
      ]
    },
    {
      id: 'poverty',
      label: 'Wealth, poverty, and the ‘lazy poor’',
      claim: 'The poor are poor because they are lazy, and God rewards the hardworking with wealth.',
      reply: 'The Book of Mormon says the poor are not to blame, and wealth is a test, not a reward.',
      triggers: ['poor', 'the poor', 'poverty', 'poor are', 'welfare', 'lazy', 'lazy poor', 'prosperity', 'prosperity gospel', 'word of faith', 'seed faith', 'name it and claim it', 'abundance gospel', 'wealth gospel', 'get rich quick', 'rich', 'the rich', 'rich people', 'wealth', 'wealthy', 'beggar', 'beggars', 'entitlement', 'entitlements', 'takers', 'bootstraps', 'pull yourself up', 'self reliance', 'individual responsibility', 'personal responsibility', 'working poor', 'poverty line', 'welfare queen', 'welfare queens', 'food stamps', 'homeless', 'homelessness', 'panhandler', 'panhandlers'],
      triggersEs: ['pobre', 'pobres', 'la pobreza', 'pobreza', 'pobres son', 'perezoso', 'perezosos', 'perezosa', 'perezosas', 'mano de obra', 'bienestar', 'estado de bienestar', 'asistencia social', 'programas sociales', 'prosperidad', 'evangelio de la prosperidad', 'evangelio de prosperidad', 'palabra de fe', 'riqueza', 'rico', 'ricos', 'gente rica', 'mendigo', 'mendigos', 'mendicidad', 'aprovechados', 'aprovechadas', 'cargar por su cuenta', 'levantarse por si mismo', 'levantarse por si misma', 'autorresponsabilidad', 'responsabilidad individual', 'responsabilidad personal', 'trabajador pobre', 'trabajadores pobres', 'linea de pobreza', 'reina del bienestar', 'limosna', 'dar limosna', 'dar a los pobres', 'ayudar a los pobres', 'desigualdad', 'clase baja', 'clase trabajadora', 'sin techo', 'personas sin hogar', 'depender del gobierno', 'vivir del gobierno', 'chupar del estado', 'holgazan', 'holgazanes', 'holgazana', 'holgazanas', 'pobres perezosos'],
      intro: 'The Book of Mormon rejects the excuse that the poor deserve their suffering. It teaches that wealth is a test and that we are all beggars before God.',
      es: {
        label: 'Riqueza, pobreza y los «pobres perezosos»',
        claim: 'Los pobres son pobres porque son perezosos, y Dios recompensa con riqueza a los que trabajan duro.',
        reply: 'El Libro de Mormón dice que los pobres no tienen la culpa, y que la riqueza es una prueba, no un premio.',
        intro: 'El Libro de Mormón rechaza la excusa de que los pobres merecen su sufrimiento. Enseña que la riqueza es una prueba y que todos somos mendigos ante Dios.'
      },
      points: [
        {
          source: 'Mosiah 4:17–18',
          text: 'Perhaps thou shalt say: The man has brought upon himself his misery; therefore I will stay my hand, and will not give unto him of my food, nor impart unto him of my substance that he may not suffer, for his punishments are just— But I say unto you, O man, whosoever doeth this the same hath great cause to repent; and except he repenteth of that which he hath done he perisheth forever, and hath no interest in the kingdom of God.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/mosiah/4?lang=eng&id=p17-p18#p17',
          es: {
            source: 'Mosías 4:17–18',
            text: 'Tal vez dirás: El hombre ha traído sobre sí su miseria; por tanto, detendré mi mano y no le daré de mi alimento, ni le impartiré de mis bienes para evitar que padezca, porque sus castigos son justos. Mas, ¡oh hombre!, yo te digo que quien esto hiciere tiene gran necesidad de arrepentirse; y a menos que se arrepienta de lo que ha hecho, perece para siempre, y no tiene parte en el reino de Dios.'
          }
        },
        {
          source: 'Jacob 2:18–19',
          text: 'But before ye seek for riches, seek ye for the kingdom of God. And after ye have obtained a hope in Christ ye shall obtain riches, if ye seek them; and ye will seek them for the intent to do good—to clothe the naked, and to feed the hungry, and to liberate the captive, and administer relief to the sick and the afflicted.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/jacob/2?lang=eng&id=p18-p19#p18',
          es: {
            source: 'Jacob 2:18–19',
            text: 'Pero antes de buscar riquezas, buscad el reino de Dios. Y después de haber logrado una esperanza en Cristo obtendréis riquezas, si las buscáis; y las buscaréis con el fin de hacer bien: para vestir al desnudo, alimentar al hambriento, libertar al cautivo y suministrar auxilio al enfermo y al afligido.'
          }
        },
        {
          source: 'Elder Jeffrey R. Holland, October 2014 general conference',
          text: 'For one thing, we can, as King Benjamin taught, cease withholding our means because we see the poor as having brought their misery upon themselves. Perhaps some have created their own difficulties, but don\'t the rest of us do exactly the same thing?',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2014/10/are-we-not-all-beggars?lang=eng',
          es: {
            source: 'Élder Jeffrey R. Holland, conferencia general de octubre de 2014',
            text: 'Por un lado podemos, como enseñó el rey Benjamín, dejar de retener nuestros medios por creer que los pobres han traído su miseria sobre sí. Puede que algunos sean los causantes de sus propias dificultades, pero ¿acaso no sucede exactamente lo mismo con el resto de nosotros?'
          }
        },
        {
          source: 'Doctrine and Covenants 52:40',
          text: 'And remember in all things the poor and the needy, the sick and the afflicted, for he that doeth not these things, the same is not my disciple.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/52?lang=eng&id=p40#p40',
          es: {
            source: 'Doctrina y Convenios 52:40',
            text: 'Y recordad en todas las cosas a los pobres y a los necesitados, a los enfermos y a los afligidos, porque el que no hace estas cosas no es mi discípulo.'
          }
        }
      ]
    },
    {
      id: 'race',
      label: 'Race, skin, and the mark of Cain',
      claim: 'God marked some races as cursed or inferior, and nations must stay racially pure.',
      reply: 'The Church rejects the old curse theories and says all races are equal before God.',
      triggers: ['skin of blackness', 'white and delightsome', 'black skin', 'dark skin', 'curse of ham', 'seed of cain', 'mark of cain', 'cursed skin', 'interracial', 'mixed race', 'race', 'races', 'racism', 'racist', 'black people', 'african', 'africans', 'lamanite curse', 'white nationalism', 'white nationalist', 'white nationalists', 'white supremacy', 'white supremacist', 'white supremacists', 'white power', 'ethnostate', 'white ethnostate', 'great replacement', 'replacement theory', 'white genocide', 'race war', 'racial holy war', 'rahowa', '14 words', 'scientific racism', 'race science', 'race realism', 'racial realism', 'eugenics', 'lost cause', 'confederate', 'confederacy', 'confederate flag', 'confederate monument', 'heritage not hate', 'dixie', 'jim crow', 'segregation', 'segregationist', 'segregationists', 'apartheid', 'separate but equal', 'miscegenation', 'critical race theory', 'crt', 'dei', 'diversity equity and inclusion', 'anti racism', 'equity'],
      triggersEs: ['piel de negrura', 'piel negra', 'piel oscura', 'negra', 'negro', 'negros', 'negras', 'blanco y deleitable', 'blancos y deleitables', 'blanca y deleitable', 'maldicion de cam', 'maldicion de can', 'semilla de can', 'semilla de cain', 'marca de can', 'marca de cain', 'piel maldita', 'mestizaje', 'raza', 'razas', 'racismo', 'racista', 'racistas', 'gente negra', 'personas negras', 'africano', 'africanos', 'africana', 'africanas', 'afroamericano', 'afroamericanos', 'raza mixta', 'matrimonio interracial', 'nacionalismo blanco', 'nacionalista blanco', 'nacionalistas blancos', 'supremacia blanca', 'supremacista blanco', 'supremacistas blancos', 'poder blanco', 'etnoestado', 'etnoestado blanco', 'reemplazo blanco', 'genocidio blanco', 'teoria del reemplazo', 'gran reemplazo', 'segregacion', 'segregacionista', 'apartheid', 'esclavitud', 'esclavo', 'esclavos', 'maldicion lamanita', 'llamanitas malditos', 'bandera confederada', 'confederado', 'confederados', 'estatuas confederadas', 'dixie', 'supremacia racial', 'jerarquia racial'],
      intro: 'The Church has disavowed past theories that skin color was a sign of God\'s disfavor. Church leaders today say all people are alike unto God and condemn racism in any form.',
      es: {
        label: 'Raza, piel y la marca de Caín',
        claim: 'Dios marcó a algunas razas como malditas o inferiores, y las naciones deben mantenerse racialmente puras.',
        reply: 'La Iglesia rechaza las antiguas teorías de la maldición y dice que todas las razas son iguales ante Dios.',
        intro: 'La Iglesia ha desconocido teorías pasadas que presentaban el color de la piel como señal del disgusto de Dios. Los líderes de la Iglesia hoy dicen que todos somos iguales ante Dios y condenan el racismo en todas sus formas.'
      },
      points: [
        {
          source: '2 Nephi 26:33',
          text: 'And he inviteth them all to come unto him and partake of his goodness; and he denieth none that come unto him, black and white, bond and free, male and female; and he remembereth the heathen; and all are alike unto God, both Jew and Gentile.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/2-ne/26?lang=eng&id=p33#p33',
          es: {
            source: '2 Nefi 26:33',
            text: 'Y él invita a todos ellos a que vengan a él y participen de su bondad; y a nadie de los que a él vienen desecha, sean negros o blancos, esclavos o libres, varones o mujeres; y se acuerda de los paganos; y todos son iguales ante Dios, tanto los judíos como los gentiles.'
          }
        },
        {
          source: '‘Race and the Priesthood’, Gospel Topics Essays (2013)',
          text: 'Today, the Church disavows the theories advanced in the past that black skin is a sign of divine disfavor or curse, or that it reflects unrighteous actions in a premortal life; that mixed-race marriages are a sin; or that blacks or people of any other race or ethnicity are inferior in any way to anyone else. Church leaders today unequivocally condemn all racism, past and present, in any form.',
          url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics-essays/race-and-the-priesthood?lang=eng',
          es: {
            source: '«La raza y el sacerdocio», Ensayos sobre temas del Evangelio (2013)',
            text: 'Actualmente, la Iglesia rechaza las teorías formuladas en el pasado que consideraban la piel negra como una señal de desaprobación o maldición divina, o como un reflejo de malas acciones hechas en la vida preterrenal; o que veían los matrimonios interraciales como un pecado; y a las personas de raza negra, o de cualquier otra raza o etnia, como inferiores de algún modo a cualquier otra persona. Los líderes de la Iglesia condenan actualmente en forma inequívoca todo racismo, pasado y presente y de cualquier manera que se manifieste.'
          }
        },
        {
          source: 'President Russell M. Nelson, October 2020 general conference',
          text: 'Your standing before God is not determined by the color of your skin. Favor or disfavor with God is dependent upon your devotion to God and His commandments and not the color of your skin.',
          url: 'https://newsroom.churchofjesuschrist.org/article/president-nelson-october-2020-general-conference',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de octubre de 2020',
            text: 'Tu posición ante Dios no se determina por el color de tu piel. El favor o el desagrado de Dios dependen de tu devoción a Dios y a sus mandamientos, y no del color de tu piel.'
          }
        },
        {
          source: 'President Russell M. Nelson, June 2020',
          text: 'Any of us who has prejudice toward another race needs to repent!',
          url: 'https://newsroom.churchofjesuschrist.org/article/president-nelson-shares-social-post-encouraging-understanding-and-civility',
          es: {
            source: 'Presidente Russell M. Nelson, junio de 2020',
            text: '¡Cualquiera de nosotros que tenga prejuicios contra otra raza necesita arrepentirse!'
          }
        },
        {
          source: 'President Russell M. Nelson, June 2020',
          text: 'We abhor the reality that some would deny others respect and the most basic of freedoms because of the color of his or her skin.',
          url: 'https://newsroom.churchofjesuschrist.org/article/president-nelson-shares-social-post-encouraging-understanding-and-civility',
          es: {
            source: 'Presidente Russell M. Nelson, junio de 2020',
            text: 'Nos repugna que algunos nieguen a otros el respeto y las libertades más básicas por el color de su piel.'
          }
        }
      ]
    },
    {
      id: 'war',
      label: 'Captain Moroni, self-defense, and peace',
      claim: 'God backs the sword, and a strong nation should win wars and prepare for more.',
      reply: 'Captain Moroni fought only to defend his people, and the Lord commands His people to renounce war.',
      triggers: ['captain moroni', 'war', 'wars', 'warfare', 'warlord', 'warlords', 'violence', 'violent', 'sword', 'swords'],
      triggersEs: ['capitan moroni', 'guerra', 'guerras', 'guerrero', 'guerreros', 'guerra civil', 'violencia', 'violento', 'violenta', 'violentos', 'violencias', 'espada', 'espadas', 'derramar sangre', 'ejercito', 'ejercitos', 'batalla', 'batallas', 'combate', 'combates', 'matar', 'matanza', 'masacre', 'masacres', 'guerra justa', 'guerra santa', 'defensa propia', 'legitima defensa', 'autodefensa', 'revolucion', 'rebelion', 'insurreccion', 'tierra arrasada', 'luchar', 'lucha armada', 'conflicto armado', 'conflictos armados', 'soldado', 'soldados'],
      intro: 'Captain Moroni is a model of defense, not of aggression. The Book of Mormon says he did not delight in bloodshed, and the Lord commands His people to renounce war and proclaim peace.',
      es: {
        label: 'El capitán Moroni, la defensa propia y la paz',
        claim: 'Dios respalda la espada, y una nación fuerte debe ganar guerras y prepararse para más.',
        reply: 'El capitán Moroni peleó solo para defender a su pueblo, y el Señor manda a su pueblo renunciar a la guerra.',
        intro: 'El capitán Moroni es un modelo de defensa, no de agresión. El Libro de Mormón dice que no se deleitaba en derramar sangre, y el Señor manda a su pueblo renunciar a la guerra y proclamar la paz.'
      },
      points: [
        {
          source: 'Alma 48:14',
          text: 'Now the Nephites were taught to defend themselves against their enemies, even to the shedding of blood if it were necessary; yea, and they were also taught never to give an offense, yea, and never to raise the sword except it were against an enemy, except it were to preserve their lives.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/48?lang=eng&id=p14#p14',
          es: {
            source: 'Alma 48:14',
            text: 'Ahora bien, se enseñaba a los nefitas a defenderse contra sus enemigos, aun hasta la efusión de sangre, si necesario fuese; sí, y también se les enseñaba a nunca provocar a nadie, sí, y a nunca levantar la espada, salvo que fuese contra un enemigo, y que fuese para defender sus vidas.'
          }
        },
        {
          source: 'Alma 48:16',
          text: 'And also, that God would make it known unto them whither they should go to defend themselves against their enemies, and by so doing, the Lord would deliver them; and this was the faith of Moroni, and his heart did glory in it; not in the shedding of blood but in doing good, in preserving his people, yea, in keeping the commandments of God, yea, and resisting iniquity.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/48?lang=eng&id=p16#p16',
          es: {
            source: 'Alma 48:16',
            text: 'y también, que Dios les manifestaría a dónde debían ir para defenderse de sus enemigos, y haciendo esto, el Señor los libraría; y esta era la fe de Moroni, y su corazón se gloriaba en ello; no en la efusión de sangre, sino en hacer bien, en preservar a su pueblo, sí, en obedecer los mandamientos de Dios, sí, y en resistir la iniquidad.'
          }
        },
        {
          source: 'Doctrine and Covenants 98:16',
          text: 'Therefore, renounce war and proclaim peace, and seek diligently to turn the hearts of the children to their fathers, and the hearts of the fathers to the children;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p16#p16',
          es: {
            source: 'Doctrina y Convenios 98:16',
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente hacer volver el corazón de los hijos a sus padres, y el corazón de los padres a los hijos;'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2022 general conference',
          text: 'Any war is a horrifying violation of everything the Lord Jesus Christ stands for and teaches.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2022',
            text: 'Cualquier guerra es una horrorosa transgresión de todo lo que el Señor Jesucristo enseña y de lo que Él representa.'
          }
        }
      ]
    },
    {
      id: 'conspiracy',
      label: 'Secret combinations and political accusations',
      claim: 'A secret cabal of elites is destroying the nation, and Christians must expose it.',
      reply: 'The Book of Mormon condemns secret crime, not public institutions, and Church leaders warn against contention.',
      triggers: ['secret combination', 'secret combinations', 'gadianton', 'gadiantons', 'gadianton robbers', 'deep state', 'new world order', 'conspiracy', 'conspiracies', 'conspiracy theory', 'conspiracy theories', 'illuminati', 'globalist', 'globalists', 'cabal', 'shadow government', 'puppet master', 'puppet masters', 'qanon', 'q anon', 'great reset', 'false flag', 'crisis actor', 'plandemic', 'scamdemic', 'vaccine mandate', 'vaccine mandates', 'mask mandate', 'mask mandates', 'lockdowns', 'lockdown', 'forced vaccine', 'medical freedom', 'health freedom', 'event 201', 'cultural marxism', 'cultural marxist', 'cultural marxists', 'pizzagate', 'adrenochrome', 'pedophile ring', 'global elites', 'ruling class', 'agenda 21', 'agenda 2030', 'depopulation', 'population control', 'chemtrail', 'chemtrails'],
      triggersEs: ['combinacion secreta', 'combinaciones secretas', 'gadianton', 'gadiantones', 'ladrones de gadianton', 'estado profundo', 'nuevo orden mundial', 'conspiracion', 'conspiraciones', 'teoria de la conspiracion', 'teorias de la conspiracion', 'iluminati', 'globalista', 'globalistas', 'cabildo', 'gobierno en la sombra', 'titiritero', 'titiriteros', 'qanon', 'q anon', 'gran reinicio', 'bandera falsa', 'falsa bandera', 'actor de crisis', 'actores de crisis', 'plandemia', 'scamdemic', 'mandato de vacunas', 'mandatos de vacunas', 'mandato de mascarilla', 'mandatos de mascarilla', 'confinamiento', 'confinamientos', 'cuarentena', 'cuarentenas', 'toque de queda', 'vacuna', 'vacunas', 'bill gates', 'soros', 'george soros', 'deep state', 'nwo', 'elite global', 'elites globales', 'control mental', 'manipulacion', 'engano'],
      intro: 'The Book of Mormon describes secret combinations as oath-bound criminal groups that use murder and plunder to gain power. Church leaders point to gangs, drug cartels, and organized crime, and warn against contention.',
      es: {
        label: 'Combinaciones secretas y acusaciones políticas',
        claim: 'Una cábala secreta de élites está destruyendo la nación, y los cristianos deben denunciarla.',
        reply: 'El Libro de Mormón condena el crimen secreto, no las instituciones públicas, y los líderes de la Iglesia advierten contra la contención.',
        intro: 'El Libro de Mormón describe las combinaciones secretas como grupos criminales unidos por juramentos que usan el asesinato y el saqueo para obtener poder. Los líderes de la Iglesia señalan a las pandillas, los cárteles de la droga y el crimen organizado, y advierten contra la contención.'
      },
      points: [
        {
          source: 'Helaman 6:23',
          text: 'And thus they might murder, and plunder, and steal, and commit whoredoms and all manner of wickedness, contrary to the laws of their country and also the laws of their God.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/hel/6?lang=eng&id=p23#p23',
          es: {
            source: 'Helamán 6:23',
            text: 'Y así podrían asesinar, y robar, y hurtar, y cometer fornicaciones y toda clase de iniquidades en oposición a las leyes de su patria, así como a las leyes de su Dios.'
          }
        },
        {
          source: 'Ether 8:19',
          text: 'For the Lord worketh not in secret combinations, neither doth he will that man should shed blood, but in all things hath forbidden it, from the beginning of man.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/ether/8?lang=eng&id=p19#p19',
          es: {
            source: 'Éter 8:19',
            text: 'porque el Señor no obra por medio de combinaciones secretas, ni quiere que los hombres viertan sangre, sino que lo ha prohibido en todas las cosas, desde el principio del hombre.'
          }
        },
        {
          source: 'Elder M. Russell Ballard, October 1997 general conference',
          text: 'The Book of Mormon teaches that secret combinations engaged in crime present a serious challenge, not just to individuals and families but to entire civilizations. Among today\'s secret combinations are gangs, drug cartels, and organized crime families.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/1997/10/standing-for-truth-and-right?lang=eng',
          es: {
            source: 'Élder M. Russell Ballard, conferencia general de octubre de 1997',
            text: 'El Libro de Mormón nos enseña que las combinaciones secretas entregadas al delito presentan un serio desafío, no solamente a las personas y a las familias, sino a civilizaciones enteras. Entre las combinaciones secretas de nuestra época se encuentran las pandillas, las organizaciones de narcotraficantes y las mafias.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2024 general conference',
          text: 'We need to love and do good to all. We need to avoid contention and be peacemakers in all our communications. This does not mean to compromise our principles and priorities but to cease harshly attacking others for theirs.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2024/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2024',
            text: 'Necesitamos amar y hacer el bien a todos. Necesitamos evitar la contención y ser pacificadores en todas nuestras comunicaciones. Esto no significa comprometer nuestros principios y prioridades, sino dejar de atacar duramente a los demás por los suyos.'
          }
        }
      ]
    },
    {
      id: 'abortion',
      label: 'Abortion, life, and political platforms',
      claim: 'A faithful Christian must vote for the party that promises to ban abortion, with no exceptions.',
      reply: 'The Church calls unborn life a moral law, not a party issue, and it endorses no party or candidate.',
      triggers: ['abortion', 'abortions', 'aborted', 'abort', 'unborn', 'pro life', 'pro choice', 'prolife', 'prochoice', 'planned parenthood', 'roe v wade', 'roe wade', 'roe', 'abortion ban', 'abortion bans', 'heartbeat bill', 'heartbeat law', 'fetal personhood', 'personhood', 'anti abortion', 'dobbs', 'overturn roe'],
      triggersEs: ['aborto', 'abortos', 'abortado', 'abortados', 'abortada', 'abortadas', 'no nacido', 'no nacidos', 'no nacida', 'no nacidas', 'pro vida', 'provida', 'pro eleccion', 'proeleccion', 'planned parenthood', 'paternidad planificada', 'roe v wade', 'roe wade', 'prohibicion del aborto', 'prohibiciones del aborto', 'ley del latido', 'leyes del latido', 'ley del corazon', 'personalidad fetal', 'antiaborto', 'anti aborto', 'dobbs', 'anular roe', 'revocar roe', 'derecho al aborto', 'derechos de aborto', 'aborto legal', 'aborto ilegal', 'abortar', 'interrupcion del embarazo', 'interrumpir el embarazo', 'derechos reproductivos', 'eleccion reproductiva', 'salud reproductiva', 'embarazo no deseado'],
      intro: 'Church teaching opposes elective abortion and also names limited exceptions. Church leaders say protecting unborn life is a moral law, not a political position, and the Church does not endorse candidates or parties.',
      es: {
        label: 'El aborto, la vida y las plataformas políticas',
        claim: 'Un cristiano fiel debe votar por el partido que promete prohibir el aborto, sin excepciones.',
        reply: 'La Iglesia llama a la vida por nacer una ley moral, no un tema de partido, y no respalda a ningún partido ni candidato.',
        intro: 'La doctrina de la Iglesia se opone al aborto electivo y también menciona excepciones limitadas. Los líderes de la Iglesia dicen que proteger la vida por nacer es una ley moral, no una postura política, y la Iglesia no respalda a candidatos ni partidos.'
      },
      points: [
        {
          source: 'Doctrine and Covenants 59:6',
          text: 'Thou shalt love thy neighbor as thyself. Thou shalt not steal; neither commit adultery, nor kill, nor do anything like unto it.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/59?lang=eng&id=p6#p6',
          es: {
            source: 'Doctrina y Convenios 59:6',
            text: 'Amarás a tu prójimo como a ti mismo. No hurtarás; no cometerás adulterio; no matarás, ni harás ninguna cosa semejante.'
          }
        },
        {
          source: 'General Handbook, 38.6',
          text: 'Elective abortion for personal or social convenience is contrary to God\'s plan and His commandments. Members must not submit to, perform, arrange for, pay for, consent to, or encourage an abortion. The only possible exceptions are when: Pregnancy resulted from rape or incest. A competent physician determines that the life or health of the mother is in serious jeopardy. A competent physician determines that the fetus has severe defects that will not allow the baby to survive beyond birth.',
          url: 'https://www.churchofjesuschrist.org/study/manual/general-handbook/38-church-policies-and-guidelines?lang=eng',
          es: {
            source: 'Manual General, 38.6',
            text: 'El aborto voluntario por conveniencia personal o social es contrario al plan de Dios y a Sus mandamientos. Los miembros no deben someterse a un aborto, realizarlo, hacer los arreglos para que se lleve a cabo, pagar el procedimiento, dar consentimiento para que se efectúe ni recomendarlo. Las únicas posibles excepciones se producen cuando: El embarazo es el resultado de una violación o incesto. Un médico competente determina que la vida o la salud de la madre corren un serio peligro. Un médico competente determina que el feto tiene defectos graves que no permitirán a la criatura sobrevivir después del nacimiento.'
          }
        },
        {
          source: 'Elder Neil L. Andersen, April 2025 general conference',
          text: 'Nurturing and protecting life that is yet unborn is not a political position. It is a moral law confirmed by the Lord through His prophets.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/04/21andersen?lang=eng',
          es: {
            source: 'Élder Neil L. Andersen, conferencia general de abril de 2025',
            text: 'El nutrir y proteger la vida que aún no ha nacido no es una posición política; es una ley moral confirmada por el Señor por medio de Sus profetas.'
          }
        },
        {
          source: 'Church statement, Political Neutrality and Participation',
          text: 'The Church does not endorse, promote or oppose political parties and their platforms or candidates for political office.',
          url: 'https://newsroom.churchofjesuschrist.org/official-statement/political-neutrality',
          es: {
            source: 'Declaración de la Iglesia, «Neutralidad política y participación»',
            text: 'La Iglesia no respalda, promueve ni se opone a partidos políticos, sus plataformas ni a candidatos a cargos públicos.'
          }
        }
      ]
    },
    {
      id: 'gender',
      label: 'Wives, husbands, and equal partners',
      claim: 'A wife must submit to her husband, and a Christian nation should keep women in the home.',
      reply: 'The Family Proclamation calls husbands and wives equal partners, not master and servant.',
      triggers: ['wives submit', 'women submit', 'submit to your husband', 'submission', 'submissive', 'helpmeet', 'help meet', 'women should', 'womens role', 'women s role', 'womans role', 'woman s role', 'gender roles', 'feminism', 'feminist', 'feminists', 'patriarchy', 'patriarchal', 'headship', 'tradwife', 'biblical womanhood', 'wives obey', 'obey your husband', 'women belong', 'women belong in the home', 'stay at home mom', 'stay at home wife', 'quiverfull', 'male headship', 'complementarianism', 'submissive wife', 'submissive wives'],
      triggersEs: ['esposas sometanse', 'mujeres sometanse', 'sometanse a su esposo', 'sumision', 'sumisa', 'sumisas', 'sumiso', 'sumisos', 'ayuda idonea', 'mujeres deben', 'rol de la mujer', 'roles de la mujer', 'roles de genero', 'rol de genero', 'feminismo', 'feminista', 'feministas', 'patriarcado', 'patriarcal', 'cabeza del hogar', 'tradwife', 'esposa tradicional', 'mujer biblica', 'esposas obedezcan', 'obedezcan a su esposo', 'mujeres pertenecen', 'las mujeres pertenecen al hogar', 'mujer pertenece al hogar', 'ama de casa', 'quiverfull', 'liderazgo masculino', 'cabeza masculina', 'complementarismo', 'complementarista', 'sumision femenina', 'mujeres en la casa', 'mujeres calladas', 'mujer sumisa', 'esposa sumisa', 'padre cabeza', 'jefe de familia', 'subordinacion de la mujer', 'igualdad de genero', 'igualdad de las mujeres', 'sacerdocio de la mujer', 'ordenacion de mujeres', 'ordenar mujeres', 'mujeres ordenadas', 'estereotipos de genero', 'masculinidad', 'feminidad', 'machismo', 'misoginia', 'violencia domestica', 'matrimonio tradicional', 'familia tradicional', 'esposa ideal', 'mujer ideal', 'roles tradicionales', 'rol tradicional de la mujer', 'hogar tradicional'],
      intro: 'The Family Proclamation, issued by the First Presidency and the Twelve, calls husbands and wives ‘equal partners.’ Scripture says men and women are alike unto God.',
      es: {
        label: 'Esposas, esposos y socios iguales',
        claim: 'Una esposa debe someterse a su esposo, y una nación cristiana debe mantener a las mujeres en el hogar.',
        reply: 'La Proclamación sobre la familia llama a esposos y esposas socios iguales, no amo y sirviente.',
        intro: 'La Proclamación sobre la familia, emitida por la Primera Presidencia y los Doce, llama a esposos y esposas «socios iguales». Las Escrituras dicen que hombres y mujeres son iguales ante Dios.'
      },
      points: [
        {
          source: 'Galatians 3:28',
          text: 'There is neither Jew nor Greek, there is neither bond nor free, there is neither male nor female: for ye are all one in Christ Jesus.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/gal/3?lang=eng&id=p28#p28',
          es: {
            source: 'Gálatas 3:28',
            text: 'Ya no hay judío, ni griego; no hay esclavo, ni libre; no hay varón, ni mujer; porque todos vosotros sois uno en Cristo Jesús.'
          }
        },
        {
          source: 'The Family: A Proclamation to the World (1995)',
          text: 'By divine design, fathers are to preside over their families in love and righteousness and are responsible to provide the necessities of life and protection for their families. Mothers are primarily responsible for the nurture of their children. In these sacred responsibilities, fathers and mothers are obligated to help one another as equal partners.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/the-family-a-proclamation-to-the-world/the-family-a-proclamation-to-the-world?lang=eng',
          es: {
            source: '«La Familia: Una Proclamación para el Mundo» (1995)',
            text: 'Por designio divino, el padre debe presidir la familia con amor y rectitud y es responsable de proveer las cosas necesarias de la vida para su familia y de proporcionarle protección. La madre es principalmente responsable del cuidado de sus hijos. En estas sagradas responsabilidades, el padre y la madre, como compañeros iguales, están obligados a ayudarse el uno al otro.'
          }
        },
        {
          source: 'Elder Ronald A. Rasband, October 2025 general conference',
          text: 'Preside does not mean dominate, and nurture does not mean a secondary role. God has given men and women different but equal and essential roles that complement each other.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/10/21rasband?lang=eng',
          es: {
            source: 'Élder Ronald A. Rasband, conferencia general de octubre de 2025',
            text: 'Presidir no significa dominar y el cuidado no es una función secundaria. Dios ha dado al hombre y la mujer funciones diferentes, pero iguales y esenciales, que se complementan entre sí.'
          }
        },
        {
          source: 'Elder Ronald A. Rasband, October 2025 general conference',
          text: 'Equal is a word that matters. Over the years, as Sister Rasband and I have worked together in what the proclamation describes as our ‘sacred responsibilities,’ we have shaped an equally yoked marriage.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/10/21rasband?lang=eng',
          es: {
            source: 'Élder Ronald A. Rasband, conferencia general de octubre de 2025',
            text: 'Iguales es una palabra importante. A lo largo de los años, al trabajar juntos en lo que la proclamación describe como nuestras “sagradas responsabilidades”, la hermana Rasband y yo hemos dado forma a un matrimonio unido en yugo igual.'
          }
        }
      ]
    },
    {
      id: 'elections',
      label: 'Stolen elections and political violence',
      claim: 'The last election was stolen, and faithful citizens should fight to take their country back.',
      reply: 'Church leaders condemn political violence and teach members to accept election results and obey the law.',
      triggers: ['election', 'elections', 'stolen election', 'stolen elections', 'election was stolen', 'election stolen', 'elections stolen', 'voter fraud', 'voting fraud', 'ballot fraud', 'election fraud', 'rigged election', 'rigged elections', 'stop the steal', 'steal the election', 'election denier', 'election deniers', 'election denial', 'january 6', 'jan 6', 'j6', 'january 6th', 'jan 6th', 'capitol riot', 'capitol attack', 'insurrection', 'insurrections', 'civil war', 'civil wars', 'second civil war', 'take back our country', 'take our country back', 'take the country back', 'oath keepers', 'proud boys', 'boogaloo', 'political violence', 'constitutional sheriffs', 'county supremacy', 'nullification', 'states rights', 'secession', 'secede'],
      triggersEs: ['eleccion', 'elecciones', 'eleccion robada', 'elecciones robadas', 'fraude electoral', 'fraude de votacion', 'fraude de boletas', 'eleccion amanada', 'amaño electoral', 'amanar la eleccion', 'detener el robo', 'parar el robo', 'robo de la eleccion', 'negacionista de elecciones', 'negacion de elecciones', '6 de enero', 'enero 6', 'asalto al capitolio', 'ataque al capitolio', 'toma del capitolio', 'insurreccion', 'insurrecciones', 'guerra civil', 'segunda guerra civil', 'guerra civil inminente', 'golpe de estado', 'conspiracion electoral', 'colegio electoral', 'votos electorales', 'conteo de votos', 'recuento', 'recuento de votos', 'boletas', 'papeletas', 'urnas', 'seguridad electoral', 'integridad electoral', 'interferencia electoral', 'injerencia electoral', 'hackeo electoral', 'auditoria electoral', 'auditorias electorales', 'stop the steal', 'detengan el robo', 'violencia politica', 'violencia electoral', 'juicio politico'],
      intro: 'Church leaders condemn political violence and teach members to honor democratic processes, accept election results, and obey the law. No political cause justifies breaking it.',
      es: {
        label: 'Elecciones robadas y violencia política',
        claim: 'Las últimas elecciones fueron robadas, y los ciudadanos fieles deben luchar para recuperar su país.',
        reply: 'Los líderes de la Iglesia condenan la violencia política y enseñan a los miembros a aceptar los resultados electorales y obedecer la ley.',
        intro: 'Los líderes de la Iglesia condenan la violencia política y enseñan a los miembros a honrar los procesos democráticos, aceptar los resultados de las elecciones y obedecer la ley. Ninguna causa política justifica quebrantarla.'
      },
      points: [
        {
          source: 'Articles of Faith 1:12',
          text: 'We believe in being subject to kings, presidents, rulers, and magistrates, in obeying, honoring, and sustaining the law.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p12#p12',
          es: {
            source: 'Artículos de Fe 1:12',
            text: 'Creemos en estar sujetos a los reyes, presidentes, gobernantes y magistrados; en obedecer, honrar y sostener la ley.'
          }
        },
        {
          source: 'Doctrine and Covenants 134:5',
          text: 'We believe that all men are bound to sustain and uphold the respective governments in which they reside... and that sedition and rebellion are unbecoming every citizen thus protected, and should be punished accordingly;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/134?lang=eng&id=p5#p5',
          es: {
            source: 'Doctrina y Convenios 134:5',
            text: 'Creemos que todos los hombres están obligados a sostener y apoyar a los gobiernos respectivos de los países donde residan... que no convienen la sedición ni la rebelión a ningún ciudadano así protegido, y deben ser castigadas como corresponde;'
          }
        },
        {
          source: 'First Presidency and Quorum of the Twelve, January 15, 2021',
          text: 'We condemn violence and lawless behavior, including the recent violence in Washington, D.C. and any suggestion of further violence.',
          url: 'https://newsroom.churchofjesuschrist.org/article/church-leaders-condemn-violence-and-lawless-behavior-during-times-of-unrest',
          es: {
            source: 'Primera Presidencia y Quórum de los Doce, 15 de enero de 2021',
            text: 'Condenamos la violencia y la conducta ilegal, incluida la reciente violencia en Washington, D.C., y cualquier sugerencia de más violencia.'
          }
        },
        {
          source: 'President Dallin H. Oaks, quoted in Gospel Topics: Religion vs. Violence',
          text: 'We peacefully accept the results of elections, and we will not participate in violence threatened by those disappointed with the outcome.',
          url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/religion-vs-violence?lang=eng',
          esUrl: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics/religion-vs-violence?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, citado en Temas del Evangelio: «Religión contra violencia»',
            text: 'Aceptamos pacíficamente los resultados de las elecciones y no participaremos en la violencia que amenazan quienes están descontentos con el resultado.'
          }
        }
      ]
    },
    {
      id: 'guns',
      label: 'Guns, militia, and the Second Amendment',
      claim: 'God commands Christians to keep guns and form militias to defend liberty against the government.',
      reply: 'Scripture allows defense of home and family, but it calls members to be peacemakers, not to fight.',
      triggers: ['second amendment', '2nd amendment', '2a', 'shall not be infringed', 'gun', 'guns', 'gun rights', 'firearm', 'firearms', 'handgun', 'handguns', 'rifle', 'rifles', 'shotgun', 'shotguns', 'ar 15', 'ar15', 'assault rifle', 'assault rifles', 'assault weapon', 'assault weapons', 'ammo', 'ammunition', 'concealed carry', 'open carry', 'stand your ground', 'castle doctrine', 'militia', 'militias', 'well regulated militia', 'minuteman', 'minutemen', 'molon labe', 'come and take it', "don't tread on me", 'dont tread on me', 'nra', 'gun lobby', 'self defense', 'armed protest', 'armed protests'],
      triggersEs: ['segunda enmienda', '2a enmienda', 'enmienda dos', 'enmienda constitucional', 'no sera infringida', 'no infringida', 'arma', 'armas', 'arma de fuego', 'armas de fuego', 'pistola', 'pistolas', 'revolver', 'revolveres', 'rifle', 'rifles', 'escopeta', 'escopetas', 'ar 15', 'ar15', 'rifle de asalto', 'rifles de asalto', 'arma de asalto', 'armas de asalto', 'municion', 'municiones', 'portar oculta', 'portacion oculta', 'portar arma oculta', 'portar abierta', 'portacion abierta', 'defiende tu terreno', 'doctrina del castillo', 'milicia', 'milicias', 'milicia bien regulada', 'minutemen', 'molon labe', 'come and take it', 'no me pisoteen', 'derechos de armas', 'derecho a portar armas', 'control de armas', 'leyes de armas', 'tiroteo', 'tiroteos', 'masacre con armas', 'autodefensa armada', 'legitima defensa armada', 'seguridad armada', 'arma de defensa'],
      intro: 'Scripture allows defense of home and family, but it never blesses armed aggression or political violence. Church leaders call members to be peacemakers and to renounce contention.',
      es: {
        label: 'Armas, milicias y la Segunda Enmienda',
        claim: 'Dios manda a los cristianos tener armas y formar milicias para defender la libertad frente al gobierno.',
        reply: 'Las Escrituras permiten defender el hogar y la familia, pero llaman a los miembros a ser pacificadores, no a luchar.',
        intro: 'Las Escrituras permiten defender el hogar y la familia, pero nunca bendicen la agresión armada ni la violencia política. Los líderes de la Iglesia llaman a los miembros a ser pacificadores y a renunciar a la contención.'
      },
      points: [
        {
          source: '3 Nephi 12:9',
          text: 'And blessed are all the peacemakers, for they shall be called the children of God.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/12?lang=eng&id=p9#p9',
          es: {
            source: '3 Nefi 12:9',
            text: 'Y bienaventurados son todos los pacificadores, porque ellos serán llamados hijos de Dios.'
          }
        },
        {
          source: 'Alma 48:14',
          text: 'Now the Nephites were taught to defend themselves against their enemies, even to the shedding of blood if it were necessary; yea, and they were also taught never to give an offense, yea, and never to raise the sword except it were against an enemy, except it were to preserve their lives.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/48?lang=eng&id=p14#p14',
          es: {
            source: 'Alma 48:14',
            text: 'Ahora bien, se enseñaba a los nefitas a defenderse contra sus enemigos, aun hasta la efusión de sangre, si necesario fuese; sí, y también se les enseñaba a nunca provocar a nadie, sí, y a nunca levantar la espada, salvo que fuese contra un enemigo, y que fuese para defender sus vidas.'
          }
        },
        {
          source: 'Doctrine and Covenants 98:16',
          text: 'Therefore, renounce war and proclaim peace, and seek diligently to turn the hearts of the children to their fathers, and the hearts of the fathers to the children;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p16#p16',
          es: {
            source: 'Doctrina y Convenios 98:16',
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente hacer volver el corazón de los hijos a sus padres, y el corazón de los padres a los hijos;'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2023 general conference',
          text: 'Contention is a choice. Peacemaking is a choice.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2023/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2023',
            text: 'La contención es una elección. Ser pacificador es una elección.'
          }
        }
      ]
    },
    {
      id: 'economy',
      label: 'Taxes, markets, and ‘government handouts’',
      claim: 'Taxes are theft, government is the problem, and the free market should rule without restraint.',
      reply: 'Scripture says government exists for the good of the people, and the Lord commands care for the poor.',
      triggers: ['tax', 'taxes', 'taxation', 'taxation is theft', 'tax cuts', 'tax cut', 'taxpayer', 'taxpayers', 'estate tax', 'inheritance tax', 'wealth tax', 'wealth taxes', 'redistribution', 'free market', 'free markets', 'capitalism', 'capitalist', 'capitalists', 'laissez faire', 'trickle down', 'reaganomics', 'reagan', 'supply side', 'deregulation', 'small government', 'big government', 'government is the problem', 'limited government', 'welfare state', 'social safety net', 'handouts', 'handout', 'government handouts', 'subsidies', 'subsidy', 'bailout', 'bailouts', 'corporate welfare', 'crony capitalism', 'oligarch', 'oligarchs', 'monopoly', 'monopolies', 'minimum wage', 'living wage', 'union', 'unions', 'labor union', 'labor unions', 'collective bargaining', 'right to work', 'workers rights', 'worker rights', 'labor rights', 'sweatshop', 'sweatshops', 'child labor', 'wage theft', 'universal basic income', 'ubi', 'social security', 'medicare', 'medicaid', 'socialism', 'socialist', 'socialists', 'communism', 'communist', 'communists', 'makers and takers', 'moochers', 'looters', 'class warfare', 'class war', 'wealth gap', 'income inequality', 'inequality', 'greed is good'],
      triggersEs: ['impuesto', 'impuestos', 'impuesto sobre la renta', 'impuestos sobre la renta', 'recorte de impuestos', 'recortes de impuestos', 'contribuyente', 'contribuyentes', 'impuesto al patrimonio', 'impuestos al patrimonio', 'impuesto a las herencias', 'impuesto a la herencia', 'redistribucion', 'libre mercado', 'mercados libres', 'capitalismo', 'capitalista', 'capitalistas', 'laissez faire', 'trickle down', 'teoria del goteo', 'reagan', 'reaganomics', 'supply side', 'desregulacion', 'poca regulacion', 'gobierno pequeno', 'gobierno grande', 'el gobierno es el problema', 'gobierno limitado', 'red de seguridad social', 'ayudas gubernamentales', 'manoouts', 'socialismo', 'socialista', 'socialistas', 'comunismo', 'comunista', 'comunistas', 'control de precios', 'salario minimo', 'sindicatos', 'sindicato', 'libre empresa', 'deuda nacional', 'deficit', 'presupuesto federal', 'recortes al seguro social', 'seguro social', 'medicare', 'medicaid', 'obamacare', 'impuesto plano', 'impuesto justo', 'fair tax', 'impuesto al consumo', 'arancel', 'aranceles', 'globalismo economico', 'globalizacion', 'multinacionales', 'corporaciones', 'grandes empresas', 'bancos', 'banqueros', 'wall street', 'rescate financiero', 'burbuja', 'inflacion', 'recesion', 'depresion', 'desempleo', 'economia de libre mercado', 'intervencion economica', 'planificacion central', 'control gubernamental', 'regulacion gubernamental', 'burocracia', 'burocratas', 'bienestar social'],
      intro: 'Scripture says government exists for the good of the people and that the Lord commands care for the poor. Church leaders praise cooperation between the Church, other groups, and governments to serve those in need.',
      es: {
        label: 'Impuestos, mercados y las «ayudas del gobierno»',
        claim: 'Los impuestos son un robo, el gobierno es el problema y el libre mercado debe reinar sin límites.',
        reply: 'Las Escrituras dicen que el gobierno existe para el bien del pueblo, y el Señor manda cuidar a los pobres.',
        intro: 'Las Escrituras dicen que el gobierno existe para el bien del pueblo y que el Señor manda cuidar a los pobres. Los líderes de la Iglesia elogian la cooperación entre la Iglesia, otros grupos y los gobiernos para servir a los necesitados.'
      },
      points: [
        {
          source: 'Doctrine and Covenants 134:1',
          text: 'We believe that governments were instituted of God for the benefit of man; and that he holds men accountable for their acts in relation to them, both in making laws and administering them, for the good and safety of society.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/134?lang=eng&id=p1#p1',
          es: {
            source: 'Doctrina y Convenios 134:1',
            text: 'Creemos que Dios instituyó los gobiernos para el beneficio del hombre, y que él hace a los hombres responsables de sus hechos con relación a dichos gobiernos, tanto en la formulación de leyes como en la administración de estas, para el bien y la protección de la sociedad.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2022 general conference',
          text: 'The Church of Jesus Christ is committed to serving those in need, and it is also committed to cooperating with others in that effort.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2022',
            text: 'La Iglesia de Jesucristo tiene el compromiso de servir a los necesitados y también el compromiso de colaborar con los demás en ese empeño.'
          }
        },
        {
          source: 'Doctrine and Covenants 52:40',
          text: 'And remember in all things the poor and the needy, the sick and the afflicted, for he that doeth not these things, the same is not my disciple.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/52?lang=eng&id=p40#p40',
          es: {
            source: 'Doctrina y Convenios 52:40',
            text: 'Y recordad en todas las cosas a los pobres y a los necesitados, a los enfermos y a los afligidos, porque el que no hace estas cosas no es mi discípulo.'
          }
        },
        {
          source: 'Jacob 2:18–19',
          text: 'But before ye seek for riches, seek ye for the kingdom of God. And after ye have obtained a hope in Christ ye shall obtain riches, if ye seek them; and ye will seek them for the intent to do good—to clothe the naked, and to feed the hungry, and to liberate the captive, and administer relief to the sick and the afflicted.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/jacob/2?lang=eng&id=p18-p19#p18',
          es: {
            source: 'Jacob 2:18–19',
            text: 'Pero antes de buscar riquezas, buscad el reino de Dios. Y después de haber logrado una esperanza en Cristo obtendréis riquezas, si las buscáis; y las buscaréis con el fin de hacer bien: para vestir al desnudo, alimentar al hambriento, libertar al cautivo y suministrar auxilio al enfermo y al afligido.'
          }
        }
      ]
    },
    {
      id: 'neighbors',
      label: 'Gay, transgender, and ‘culture war’ neighbors',
      claim: 'Scripture commands Christians to oppose gay and transgender people and to make hostility toward them a test of faith.',
      reply: 'Church leaders call members to treat every person with respect, dignity, and love.',
      triggers: ['gay', 'gays', 'homosexual', 'homosexuals', 'homosexuality', 'lesbian', 'lesbians', 'transgender', 'transgendered', 'trans', 'transgenderism', 'queer', 'lgbt', 'lgbtq', 'lgbtqia', 'lgbtq+', 'same sex', 'same sex marriage', 'gay marriage', 'gay marriages', 'sodom', 'sodomite', 'sodomites', 'sodomy', 'groomer', 'groomers', 'woke', 'wokeism', 'woke mind', 'woke agenda', 'woke ideology', 'trans agenda', 'transgender agenda', 'gay agenda', 'gender ideology', 'gender affirming', 'gender affirming care', 'drag queen', 'drag queens', 'family values', 'christian values', 'traditional marriage', 'traditional family', 'biblical marriage', 'one man one woman', 'culture war', 'culture wars', 'cancel culture', 'parents rights', 'parental rights', 'indoctrination', 'school board', 'school boards', 'sex education', 'gender theory', 'gay lifestyle', 'homosexual lifestyle'],
      triggersEs: ['gay', 'gays', 'homosexual', 'homosexuales', 'homosexualidad', 'lesbiana', 'lesbianas', 'transgenero', 'transgeneros', 'trans', 'transgenerista', 'transgenerismo', 'queer', 'lgbt', 'lgbtq', 'lgbtqia', 'lgbtq+', 'mismo sexo', 'matrimonio del mismo sexo', 'matrimonio gay', 'matrimonios gay', 'sodoma', 'sodomita', 'sodomitas', 'sodomia', 'groomer', 'groomers', 'woke', 'wokismo', 'agenda woke', 'ideologia woke', 'agenda trans', 'agenda transgenero', 'agenda gay', 'ideologia de genero', 'afirmacion de genero', 'cuidado de afirmacion de genero', 'terapia de conversion', 'disforia de genero', 'cirugia de cambio de sexo', 'cambio de sexo', 'transicion', 'bloqueadores de pubertad', 'hormonas de genero', 'menores trans', 'ninos trans', 'cultura woke', 'guerra cultural', 'izquierda progresista', 'progresismo', 'progre', 'familia tradicional', 'valores familiares', 'derechos lgbt', 'derechos gay', 'derechos trans', 'matrimonio igualitario', 'diversidad sexual', 'identidad de genero', 'orientacion sexual', 'drag queen', 'drag queens', 'lectura de drag', 'adoctrinamiento', 'adoctrinamiento sexual', 'pedofilo', 'pedofilia', 'cultura de la cancelacion', 'movimiento woke', 'progresista', 'progresistas', 'izquierda', 'izquierdista', 'izquierdistas'],
      intro: 'Church teaching on marriage has not changed, but Church leaders also condemn contempt and harsh attacks. They call members to treat every person with respect, dignity, and love.',
      es: {
        label: 'Vecinos gay, transgénero y la «guerra cultural»',
        claim: 'Las Escrituras mandan a los cristianos oponerse a las personas homosexuales y transgénero y convertir la hostilidad hacia ellas en una prueba de fe.',
        reply: 'Los líderes de la Iglesia llaman a los miembros a tratar a cada persona con respeto, dignidad y amor.',
        intro: 'La doctrina de la Iglesia sobre el matrimonio no ha cambiado, pero los líderes de la Iglesia también condenan el desprecio y los ataques duros. Llaman a los miembros a tratar a cada persona con respeto, dignidad y amor.'
      },
      points: [
        {
          source: 'Matthew 22:39',
          text: 'And the second is like unto it, Thou shalt love thy neighbour as thyself.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/22?lang=eng&id=p39#p39',
          es: {
            source: 'Mateo 22:39',
            text: 'Y el segundo es semejante a este: Amarás a tu prójimo como a ti mismo.'
          }
        },
        {
          source: 'Matthew 7:1–2',
          text: 'Judge not, that ye be not judged. For with what judgment ye judge, ye shall be judged: and with what measure ye mete, it shall be measured to you again.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/7?lang=eng&id=p1-p2#p1',
          es: {
            source: 'Mateo 7:1–2',
            text: 'No juzguéis, para que no seáis juzgados. Porque con el juicio con que juzgáis seréis juzgados, y con la medida con que medís, se os volverá a medir.'
          }
        },
        {
          source: 'First Presidency and Quorum of the Twelve, January 15, 2021',
          text: 'As His followers, we should treat one another and all of God\'s children with respect, dignity, and love.',
          url: 'https://newsroom.churchofjesuschrist.org/article/church-leaders-condemn-violence-and-lawless-behavior-during-times-of-unrest',
          es: {
            source: 'Primera Presidencia y Quórum de los Doce, 15 de enero de 2021',
            text: 'Como sus seguidores, debemos tratarnos unos a otros y a todos los hijos de Dios con respeto, dignidad y amor.'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2023 general conference',
          text: 'Charity is the antidote to contention. Charity is the spiritual gift that helps us to cast off the natural man, who is selfish, defensive, prideful and jealous. Charity is the principal characteristic of a true follower of Jesus Christ. Charity defines a peacemaker.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2023/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2023',
            text: 'La caridad es el antídoto de la contención. La caridad es el don espiritual que nos ayuda a despojarnos del hombre natural, el cual es egoísta, se pone a la defensiva y es soberbio y celoso. La caridad es la característica principal de un verdadero seguidor de Jesucristo. La caridad define a un pacificador.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2024 general conference',
          text: 'We need to love and do good to all. We need to avoid contention and be peacemakers in all our communications. This does not mean to compromise our principles and priorities but to cease harshly attacking others for theirs.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2024/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2024',
            text: 'Necesitamos amar y hacer el bien a todos. Necesitamos evitar la contención y ser pacificadores en todas nuestras comunicaciones. Esto no significa comprometer nuestros principios y prioridades, sino dejar de atacar duramente a los demás por los suyos.'
          }
        }
      ]
    },
    {
      id: 'creation',
      label: 'Climate, pollution, and ‘drill, baby, drill’',
      claim: 'God gave the earth for people to use, so environmental limits are a liberal myth.',
      reply: 'Scripture says the earth is the Lord\'s, and Church leaders call care for it a sacred duty.',
      triggers: ['climate', 'climate change', 'global warming', 'climate hoax', 'climate crisis', 'environment', 'environmental', 'environmentalism', 'environmentalist', 'environmentalists', 'drill baby drill', 'drill', 'drilling', 'oil', 'fossil fuel', 'fossil fuels', 'pipeline', 'pipelines', 'public lands', 'public land', 'conservation', 'pollution', 'pollute', 'creation care', 'stewardship', 'dominion', 'subdue the earth', 'paris agreement', 'green new deal', 'esg', 'windmill', 'windmills', 'wind power', 'solar power', 'electric vehicle', 'electric vehicles', 'carbon', 'carbon tax', 'emissions', 'epa', 'clean air', 'clean water', 'recycling', 'recycle', 'endangered species', 'wilderness', 'national parks', 'extraction', 'fracking', 'coal', 'keystone', 'keystone xl', 'anwr', 'arctic drilling', 'offshore drilling', 'mining', 'deforestation', 'rainforest', 'rainforests', 'biodiversity', 'sustainability', 'sustainable', 'green energy', 'renewable', 'renewables'],
      triggersEs: ['clima', 'cambio climatico', 'calentamiento global', 'crisis climatica', 'emergencia climatica', 'engano climatico', 'mentira climatica', 'medio ambiente', 'medioambiente', 'ambiental', 'ambientalismo', 'ambientalista', 'ambientalistas', 'perfora bebe perfora', 'perforar', 'perforacion', 'petroleo', 'combustible fosil', 'combustibles fosiles', 'gas natural', 'oleoducto', 'oleoductos', 'gasoducto', 'gasoductos', 'tierras publicas', 'tierra publica', 'conservacion', 'conservacionismo', 'contaminacion', 'contaminar', 'cuidado de la creacion', 'administracion de la tierra', 'mayordomia', 'dominio', 'someter la tierra', 'acuerdo de paris', 'nuevo acuerdo verde', 'green new deal', 'esg', 'molino de viento', 'molinos de viento', 'energia eolica', 'energia solar', 'paneles solares', 'energia limpia', 'energias renovables', 'renovables', 'energia nuclear', 'carbono', 'huella de carbono', 'emisiones', 'gases de efecto invernadero', 'efecto invernadero', 'desarrollo sostenible', 'sostenibilidad', 'mineria', 'deforestacion', 'tala de arboles', 'especies en peligro', 'plastico', 'reciclaje', 'reciclar', 'cuidar la tierra', 'mayordomo de la tierra', 'proteccion del medio ambiente', 'crisis del clima', 'calentamiento del planeta', 'fracking', 'fraccionamiento hidraulico', 'perforacion petrolera', 'energia fosil', 'arboles', 'bosques'],
      intro: 'Scripture says the earth belongs to the Lord and that people must care for it. Church leaders call care for the earth a sacred responsibility, and the Lord commands people to use its resources with judgment, not to excess.',
      es: {
        label: 'El clima, la contaminación y el «drill, baby, drill»',
        claim: 'Dios dio la tierra para que las personas la usen, así que los límites ambientales son un mito de la izquierda.',
        reply: 'Las Escrituras dicen que la tierra es del Señor, y los líderes de la Iglesia llaman a cuidarla un deber sagrado.',
        intro: 'Las Escrituras dicen que la tierra pertenece al Señor y que las personas deben cuidarla. Los líderes de la Iglesia llaman al cuidado de la tierra una responsabilidad sagrada, y el Señor manda usar sus recursos con juicio, no con exceso.'
      },
      points: [
        {
          source: 'Genesis 2:15',
          text: 'And the Lord God took the man, and put him into the garden of Eden to dress it and to keep it.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/ot/gen/2?lang=eng&id=p15#p15',
          es: {
            source: 'Génesis 2:15',
            text: 'Tomó, pues, Jehová Dios al hombre y le puso en el huerto de Edén, para que lo labrase y lo guardase.'
          }
        },
        {
          source: 'Doctrine and Covenants 59:20',
          text: 'And it pleaseth God that he hath given all these things unto man; for unto this end were they made to be used, with judgment, not to excess, neither by extortion.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/59?lang=eng&id=p20#p20',
          es: {
            source: 'Doctrina y Convenios 59:20',
            text: 'Y complace a Dios haber dado todas estas cosas al hombre; porque para este fin fueron creadas, para usarse con juicio, no en exceso, ni por extorsión.'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2000 general conference',
          text: 'As beneficiaries of the divine Creation, what shall we do? We should care for the earth, be wise stewards over it, and preserve it for future generations. And we are to love and care for one another.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2000/04/the-creation?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2000',
            text: 'En calidad de beneficiarios de la Creación divina, ¿qué debemos hacer? Debemos cuidar la tierra, ser mayordomos sabios de ella y conservarla para las futuras generaciones. Además, debemos amarnos y cuidarnos los unos a los otros.'
          }
        },
        {
          source: 'Elder Gérald Caussé, October 2022 general conference',
          text: 'As God\'s children, we have received the charge to be stewards, caretakers, and guardians of His divine creations.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/10/31causse?lang=eng',
          es: {
            source: 'Élder Gérald Caussé, conferencia general de octubre de 2022',
            text: 'Como hijos de Dios hemos recibido el mandato de ser mayordomos, cuidadores y guardas de Sus divinas creaciones.'
          }
        }
      ]
    },
    {
      id: 'militarism',
      label: 'Foreign wars and ‘peace through strength’',
      claim: 'A strong nation should spend what it takes to dominate its enemies, and God helps the strongest army.',
      reply: 'Jesus told His followers to love their enemies, and Church leaders plead for peaceful solutions.',
      triggers: ['imperialism', 'imperialist', 'imperialists', 'empire', 'empires', 'militarism', 'militarist', 'militarists', 'militaristic', 'peace through strength', 'war hawks', 'war hawk', 'neoconservative', 'neoconservatives', 'neocon', 'neocons', 'neoconservatism', 'bush doctrine', 'regime change', 'nation building', 'military spending', 'defense spending', 'defense budget', 'military budget', 'war budget', 'pentagon', 'war machine', 'military industrial complex', 'military-industrial complex', 'project for the new american century', 'pnac', 'axis of evil', 'war on terror', 'global war on terror', 'forever wars', 'endless wars', 'airstrike', 'airstrikes', 'drone strike', 'drone strikes', 'nato', 'preemptive war', 'preemptive strike', 'shock and awe', 'bombing', 'bomb', 'bombs', 'invade', 'occupation', 'occupying', 'troops', 'troop surge', 'draft', 'conscription', 'nuclear weapons', 'nuclear', 'warheads', 'missile', 'missiles', 'arms race', 'deterrence', 'first strike', 'isolationism', 'isolationist', 'isolationists'],
      triggersEs: ['imperialismo', 'imperialista', 'imperialistas', 'imperio', 'imperios', 'militarismo', 'militarista', 'militaristas', 'militarizado', 'paz mediante la fuerza', 'paz a traves de la fuerza', 'halcones de la guerra', 'halcon de la guerra', 'neoconservador', 'neoconservadores', 'neocon', 'neocons', 'neoconservadurismo', 'doctrina bush', 'cambio de regimen', 'construccion de naciones', 'construir naciones', 'gasto militar', 'gastos militares', 'presupuesto militar', 'presupuesto de defensa', 'presupuesto de guerra', 'pentagono', 'maquina de guerra', 'complejo militar industrial', 'complejo industrial militar', 'proyecto para el nuevo siglo estadounidense', 'proyecto para el nuevo siglo', 'pnac', 'guerra preventiva', 'guerras preventivas', 'intervencion militar', 'intervencionismo', 'intervencionistas', 'ocupacion militar', 'bases militares', 'tropas', 'fuerzas armadas', 'ejercito estadounidense', 'imperio estadounidense', 'hegemonia', 'hegemonico', 'policia mundial', 'guerra en irak', 'guerra de irak', 'guerra de afganistan', 'guerra contra el terror', 'guerra contra el terrorismo', 'guerra eterna', 'guerras interminables', 'derrocar regimenes', 'derrocar regimen', 'cambiar regimenes', 'ayuda militar', 'armas para la guerra', 'otan', 'onu', 'imperial', 'imperiales', 'potencia militar', 'poderio militar', 'intervencion extranjera', 'guerras extranjeras', 'guerra extranjera', 'belicismo', 'belicoso', 'belicosa', 'calentamiento de la guerra', 'conflicto internacional', 'conflictos internacionales', 'imperialismo estadounidense', 'expansionismo', 'hegemonia global'],
      intro: 'Jesus told His followers to love their enemies, and the Lord commands His people to renounce war and proclaim peace. Church leaders plead with nations to seek peaceful solutions.',
      es: {
        label: 'Guerras lejanas y la «paz mediante la fuerza»',
        claim: 'Una nación fuerte debe gastar lo necesario para dominar a sus enemigos, y Dios ayuda al ejército más poderoso.',
        reply: 'Jesús dijo a sus seguidores que amaran a sus enemigos, y los líderes de la Iglesia suplican soluciones pacíficas.',
        intro: 'Jesús dijo a sus seguidores que amaran a sus enemigos, y el Señor manda a su pueblo renunciar a la guerra y proclamar la paz. Los líderes de la Iglesia suplican a las naciones que busquen soluciones pacíficas.'
      },
      points: [
        {
          source: 'Matthew 5:44',
          text: 'But I say unto you, Love your enemies, bless them that curse you, do good to them that hate you, and pray for them which despitefully use you, and persecute you;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/5?lang=eng&id=p44#p44',
          es: {
            source: 'Mateo 5:44',
            text: 'Pero yo os digo: Amad a vuestros enemigos, bendecid a los que os maldicen, haced bien a los que os aborrecen, y orad por los que os ultrajan y os persiguen;'
          }
        },
        {
          source: 'Doctrine and Covenants 98:16',
          text: 'Therefore, renounce war and proclaim peace, and seek diligently to turn the hearts of the children to their fathers, and the hearts of the fathers to the children;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p16#p16',
          es: {
            source: 'Doctrina y Convenios 98:16',
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente hacer volver el corazón de los hijos a sus padres, y el corazón de los padres a los hijos;'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2022 general conference',
          text: 'Any war is a horrifying violation of everything the Lord Jesus Christ stands for and teaches.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2022',
            text: 'Cualquier guerra es una horrorosa transgresión de todo lo que el Señor Jesucristo enseña y de lo que Él representa.'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2022 general conference',
          text: 'As followers of Jesus Christ, we plead with leaders of nations to find peaceful resolutions to their differences.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/04/11nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2022',
            text: 'Como seguidores de Jesucristo, suplicamos a los líderes de las naciones que encuentren soluciones pacíficas a sus diferencias.'
          }
        }
      ]
    },
    {
      id: 'sharing',
      label: '‘All things common’ and forced sharing',
      claim: 'Scripture commands the state to take from the rich and make everyone equal by force.',
      reply: 'The Book of Mormon teaches voluntary giving and stewardship, not forced equality.',
      triggers: ['all things common', 'all things in common', 'no poor among them', 'law of consecration', 'united order', 'forced sharing', 'share the wealth', 'tax the rich', 'eat the rich', 'redistribute wealth', 'wealth redistribution', 'redistribution of wealth', 'means of production', 'classless society', 'from each according', 'to each according', 'collectivism', 'collectivist', 'collectivists', 'marxism', 'marxist', 'marxists', 'marx', 'proletariat', 'bourgeoisie', 'expropriate', 'expropriation', 'nationalize', 'nationalization', 'dictatorship of the proletariat', 'equality of outcome'],
      triggersEs: ['todas las cosas en comun', 'todas las cosas comunes', 'ningun pobre entre ellos', 'no habia pobres entre ellos', 'ley de consagracion', 'orden unida', 'compartir forzado', 'compartir a la fuerza', 'comparte la riqueza', 'compartir la riqueza', 'impuestos a los ricos', 'impuesto a los ricos', 'comerse a los ricos', 'redistribuir la riqueza', 'redistribucion de la riqueza', 'medios de produccion', 'sociedad sin clases', 'de cada cual segun su capacidad', 'de cada uno segun su capacidad', 'a cada cual segun su necesidad', 'a cada uno segun su necesidad', 'colectivismo', 'colectivista', 'colectivistas', 'marxismo', 'marxista', 'marxistas', 'marx', 'proletariado', 'burguesia', 'expropiar', 'expropiacion', 'nacionalizacion', 'nacionalizar', 'comunismo', 'comunista', 'comunistas', 'socialismo', 'socialista', 'socialistas', 'economia planificada', 'gran salto adelante', 'soviet', 'sovietico', 'sovieticos', 'urss', 'cuba', 'venezuela', 'kibutz', 'kibbutz', 'comuna', 'comunas', 'vida comunitaria', 'todo compartido', 'propiedad comun', 'sin propiedad privada', 'abolir la propiedad privada', 'reparto de tierras', 'repartir la tierra', 'igualitarismo', 'igualitarista', 'utopia', 'utopico', 'utopica', 'control estatal', 'estado propietario', 'estatismo', 'estatista', 'intervencion estatal', 'comunidad de bienes', 'bienes en comun', 'bienes comunes', 'fondo comun', 'caja comun', 'economia cooperativa', 'cooperativa', 'cooperativismo', 'mutualismo', 'anarquismo', 'anarquista', 'anarquistas', 'anarcocomunismo', 'propiedad colectiva', 'bienes compartidos', 'todo en comun', 'dinero comun', 'todos comparten', 'compartir los bienes', 'repartir la riqueza', 'reparto de la riqueza', 'justicia distributiva', 'igualdad economica'],
      intro: 'The Book of Mormon and modern revelation teach that we should share with the poor freely. Consecration is a covenant of the heart; it is not a government program that takes property by force.',
      es: {
        label: '«Todas las cosas en común» y el reparto forzado',
        claim: 'Las Escrituras mandan al Estado quitar a los ricos y hacer que todos sean iguales por la fuerza.',
        reply: 'El Libro de Mormón enseña a dar con voluntad y a administrar con responsabilidad, no la igualdad forzada.',
        intro: 'El Libro de Mormón y la revelación moderna enseñan que debemos compartir con los pobres libremente. La consagración es un convenio del corazón, no un programa de gobierno que quita la propiedad por la fuerza.'
      },
      points: [
        {
          source: 'Acts 5:4',
          text: 'Whiles it remained, was it not thine own? and after it was sold, was it not in thine own power?',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/acts/5?lang=eng&id=p4#p4',
          es: {
            source: 'Hechos 5:4',
            text: 'Reteniéndola, ¿no te quedaba a ti? Y vendida, ¿no estaba en tu poder?'
          }
        },
        {
          source: 'Mosiah 18:27',
          text: 'And again Alma commanded that the people of the church should impart of their substance, every one according to that which he had; if he have more abundantly he should impart more abundantly; and of him that had but little, but little should be required; and to him that had not should be given.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/mosiah/18?lang=eng&id=p27#p27',
          es: {
            source: 'Mosíah 18:27',
            text: 'Y además, Alma mandó que el pueblo de la iglesia diera de sus bienes, cada uno de conformidad con lo que tuviera; si tenía en más abundancia, debía dar más abundantemente; y del que tenía poco, solo poco se debía requerir; y al que no tuviera, se le habría de dar.'
          }
        },
        {
          source: 'Doctrine and Covenants 104:13',
          text: 'For it is expedient that I, the Lord, should make every man accountable, as a steward over earthly blessings, which I have made and prepared for my creatures.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/104?lang=eng&id=p13#p13',
          es: {
            source: 'Doctrina y Convenios 104:13',
            text: 'Porque conviene que yo, el Señor, haga a todo hombre responsable, como mayordomo de las bendiciones terrenales que he dispuesto y preparado para mis criaturas.'
          }
        },
        {
          source: 'Revelations in Context, ‘The Law’',
          text: 'The law clarified that consecration did not envision communal ownership of property. Rather, it required the willing to acknowledge that the Lord was the owner of all and that each of the Saints was to be a hardworking “Steward over his own property” and thus accountable to the actual owner, the Lord, who required that the Saints freely offer their surplus to His storehouse to be used to relieve poverty and build Zion.',
          url: 'https://www.churchofjesuschrist.org/study/manual/revelations-in-context/the-law?lang=eng',
          es: {
            source: 'Revelaciones en contexto, «La ley»',
            text: 'La ley aclaraba que la consagración no comprendía la propiedad común de los bienes. Más bien, esto requería el estar dispuestos a reconocer que el Señor es el propietario de todo, y que cada uno de los santos debe ser un industrioso “administrador de sus propios bienes” y, en consecuencia, responsable ante el verdadero propietario: el Señor, quien requería que los santos ofrecieran libremente sus excedentes a su almacén para que se utilizaran para aliviar la pobreza y edificar Sion.'
          }
        }
      ]
    },
    {
      id: 'openborders',
      label: '‘Love the stranger’ and open borders',
      claim: 'Scripture commands open borders, and a nation sins when it enforces any immigration law.',
      reply: 'Scripture tells God\'s people to love the stranger, and it also tells them to obey the law.',
      triggers: ['open borders', 'open border', 'no borders', 'abolish ice', 'abolish the border', 'borders are violence', 'no one is illegal', 'no human is illegal', 'undocumented', 'undocumented immigrant', 'undocumented immigrants', 'undocumented worker', 'undocumented workers', 'unrestricted immigration', 'open immigration', 'right to migrate', 'migration is a right', 'freedom of movement', 'free movement', 'sanctuary for all', 'sanctuary movement', 'decriminalize migration', 'decriminalize immigration', 'someone is illegal', 'illegalization'],
      triggersEs: ['fronteras abiertas', 'frontera abierta', 'sin fronteras', 'sin frontera', 'abolir ice', 'abolir la frontera', 'abolir la migracion ice', 'las fronteras son violencia', 'nadie es ilegal', 'ningun ser humano es ilegal', 'ningun humano es ilegal', 'indocumentado', 'indocumentados', 'indocumentada', 'indocumentadas', 'inmigrante indocumentado', 'inmigrantes indocumentados', 'trabajador indocumentado', 'trabajadores indocumentados', 'inmigracion sin restricciones', 'inmigracion abierta', 'derecho a migrar', 'migrar es un derecho', 'libertad de movimiento', 'libre movimiento', 'santuario para todos', 'movimiento santuario', 'despenalizar la migracion', 'despenalizar la inmigracion', 'no a la deportacion', 'ciudades santuario', 'ciudad santuario', 'estado santuario', 'estados santuario', 'prohibir la deportacion', 'empresas santuario', 'todo el mundo es bienvenido', 'refugiados son bienvenidos', 'inmigrantes son bienvenidos', 'acoger a los inmigrantes', 'acoger al extranjero', 'derechos de los inmigrantes', 'derechos humanos de los inmigrantes', 'amnistia', 'amnistia migratoria', 'regularizacion', 'papeles para todos', 'documentos para todos', 'ciudadania para todos', 'sin papeles', 'sin documentos', 'movilidad libre', 'libre circulacion', 'circulacion libre', 'sin control fronterizo', 'abrir la frontera', 'abrir fronteras', 'cerrar ice', 'eliminar ice', 'desfinanciar ice', 'desmantelar ice', 'fin de las fronteras', 'abolicion de la frontera', 'abolicion de fronteras', 'fronteras son violencia', 'frontera es violencia', 'todos son bienvenidos', 'bienvenidos los inmigrantes', 'derecho a quedarse', 'residencia para todos', 'libre transito', 'migracion libre', 'inmigracion libre'],
      intro: 'Scripture commands care for the stranger, and it also commands respect for lawful government. Church leaders call for laws that balance love for neighbors, family unity, and the rule of law.',
      es: {
        label: '«Amar al extranjero» y las fronteras abiertas',
        claim: 'Las Escrituras mandan fronteras abiertas, y una nación peca cuando hace cumplir cualquier ley de inmigración.',
        reply: 'Las Escrituras dicen al pueblo de Dios que ame al extranjero, y también que obedezca la ley.',
        intro: 'Las Escrituras mandan cuidar al extranjero y también respetar al gobierno legítimo. Los líderes de la Iglesia piden leyes que equilibren el amor al prójimo, la unidad familiar y el imperio de la ley.'
      },
      points: [
        {
          source: 'Articles of Faith 1:12',
          text: 'We believe in being subject to kings, presidents, rulers, and magistrates, in obeying, honoring, and sustaining the law.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p12#p12',
          es: {
            source: 'Artículos de Fe 1:12',
            text: 'Creemos en estar sujetos a los reyes, presidentes, gobernantes y magistrados; en obedecer, honrar y sostener la ley.'
          }
        },
        {
          source: 'Doctrine and Covenants 134:5',
          text: 'We believe that all men are bound to sustain and uphold the respective governments in which they reside... and that sedition and rebellion are unbecoming every citizen thus protected, and should be punished accordingly;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/134?lang=eng&id=p5#p5',
          es: {
            source: 'Doctrina y Convenios 134:5',
            text: 'Creemos que todos los hombres están obligados a sostener y apoyar a los gobiernos respectivos de los países donde residan... que no convienen la sedición ni la rebelión a ningún ciudadano así protegido, y deben ser castigadas como corresponde;'
          }
        },
        {
          source: 'Church statement, Immigration (Newsroom)',
          text: 'We acknowledge that every nation has the right to enforce its laws and secure its borders.',
          url: 'https://newsroom.churchofjesuschrist.org/official-statement/immigration',
          es: {
            source: 'Declaración de la Iglesia, «Inmigración» (Sala de Prensa)',
            text: 'Reconocemos que toda nación tiene el derecho de hacer cumplir sus leyes y asegurar sus fronteras.'
          }
        },
        {
          source: 'Church statement on immigration, January 2025',
          text: 'The Church of Jesus Christ of Latter-day Saints obeys the law. ... We follow Jesus Christ by loving our neighbors.',
          url: 'https://newsroom.churchofjesuschrist.org/article/church-reaffirms-immigration-principles-love-law-family-unity',
          es: {
            source: 'Declaración de la Iglesia sobre la inmigración, enero de 2025',
            text: 'La Iglesia de Jesucristo de los Santos de los Últimos Días obedece la ley. ... Seguimos a Jesucristo al amar a nuestro prójimo.'
          }
        }
      ]
    }
  ];

  var SPANISH_UI = {
    'Scripture context check': 'Revisión del contexto en las Escrituras',
    'Political movements often quote scripture to defend their agenda. These passages and statements from modern Church leaders say something different.': 'Los movimientos políticos suelen citar las Escrituras para defender su agenda. Estos pasajes y declaraciones de líderes modernos de la Iglesia dicen algo diferente.',
    'Whole chapter': 'Todo el capítulo',
    'Show all quotes': 'Mostrar todas las citas',
    'Show fewer quotes': 'Mostrar menos citas',
    'Also:': 'También:',
    'Show fewer topics': 'Mostrar menos temas',
    'Share this note': 'Compartir esta nota',
    'Copied': 'Copiado'
  };
  var CLAIM_PREFIX_ES = 'Afirmación política común: ';
  var REPLY_PREFIX_ES = 'En resumen: ';

  function normalize(s) {
    return String(s == null ? '' : s).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  var NEEDLES = null;
  function needles() {
    if (!NEEDLES) {
      NEEDLES = [];
      TOPICS.forEach(function (t) {
        [].concat(t.triggers, t.triggersEs || []).forEach(function (g) {
          var n = normalize(g);
          if (n) NEEDLES.push({ topic: t, phrase: ' ' + n + ' ' });
        });
      });
    }
    return NEEDLES;
  }

  /* Whole-word phrase matching on the normalized query. A short trigger that
     sits inside a longer trigger from another topic does not add that topic
     (for example, "culture war" does not also show the war note). */
  function match(query) {
    var q = normalize(query);
    if (!q) return [];
    var padded = ' ' + q + ' ';
    var hits = [];
    needles().forEach(function (n) {
      var from = 0, at;
      while ((at = padded.indexOf(n.phrase, from)) >= 0) {
        hits.push({ topic: n.topic, start: at, end: at + n.phrase.length });
        from = at + 1;
      }
    });
    var kept = hits.filter(function (h) {
      return !hits.some(function (o) {
        return o.topic !== h.topic && (o.end - o.start) > (h.end - h.start) && o.start <= h.start && o.end >= h.end;
      });
    });
    var out = [];
    TOPICS.forEach(function (t) {
      if (kept.some(function (k) { return k.topic === t; })) out.push(t);
    });
    return out;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Use the Spanish page on Church sites when the interface is in Spanish. */
  function localUrl(url, lang) {
    if (!url) return '#';
    if (lang === 'spa' && /churchofjesuschrist\.org/.test(url) && !/newsroom\./.test(url)) {
      return url.replace(/([?&]lang=)eng\b/, '$1spa');
    }
    return url;
  }

  /* A point with esUrl links to that page in Spanish. Use it as given, because
     esUrl may point to the English page when no Spanish page exists. */
  function sourceUrl(p, lang) {
    if (lang === 'spa' && p.esUrl) return p.esUrl;
    return localUrl(p.url, lang);
  }

  /* Verse links point to one verse (id=...). The chapter link drops the verse
     anchor so the reader can see the whole chapter. Talks have no chapter. */
  function chapterUrl(url, lang) {
    if (!url || !/\/study\/scriptures\//.test(url) || !/[?&]id=/.test(url)) return '';
    var u = url.replace(/[?&]id=[^#&]+/, '').replace(/#.*$/, '');
    return localUrl(u, lang);
  }

  /* Return the context panel HTML for a query, or an empty string. */
  function pointHtml(p, lang, extra) {
    var cu = chapterUrl(p.url, lang);
    return '<div class="context-point' + (extra ? ' context-extra' : '') + '"><p class="context-quote">\u201c' + esc(p.text) + '\u201d</p>' +
      '<div class="context-meta">' +
      '<a class="context-source" href="' + esc(sourceUrl(p, lang)) + '"' + (p.esUrl ? ' data-keep-lang' : '') + ' target="_blank" rel="noopener">' + esc(p.source) + ' \u2197</a>' +
      (cu ? '<a class="context-chapter" href="' + esc(cu) + '" target="_blank" rel="noopener">' + CHAPTER_LABEL + ' \u2197</a>' : '') +
      '</div></div>';
  }

  /* The first quote shows at once. Older notes stay one click away, so the
     panel stays short. */
  function topicHtml(t, lang) {
    var out = '<div class="context-topic"><h3>' + esc(t.label) + '</h3>' +
      '<p class="context-claim">' + esc(CLAIM_PREFIX + t.claim) + '</p>' +
      '<p class="context-reply">' + esc(REPLY_PREFIX + t.reply) + '</p>';
    t.points.forEach(function (p, i) {
      out += pointHtml(p, lang, i > 0);
    });
    if (t.points.length > 1) {
      var more = t.points.length - 1;
      out += '<button type="button" class="context-toggle context-quotes-toggle" aria-expanded="false" data-more="' + more + '">' + moreLabel(more) + '</button>';
    }
    out += '</div>';
    return out;
  }

  function html(query, lang) {
    var hits = match(query);
    if (!hits.length) return '';
    var out = '<div class="context-note" role="note">';
    out += '<div class="context-head"><h2 class="result-group">' + esc(PANEL_TITLE) + '</h2>' +
      '<button type="button" class="context-share" data-query="' + esc(query) + '">' + SHARE_LABEL + '</button></div>';
    out += '<p class="context-intro">' + esc(PANEL_INTRO) + '</p>';
    out += topicHtml(hits[0], lang);
    if (hits.length > 1) {
      out += '<button type="button" class="context-toggle context-topics-toggle" aria-expanded="false" data-first-label="' + esc(hits[1].label) + '"><span class="ctx-prefix">' + ALSO_PREFIX + '</span><span class="ctx-label">' + esc(hits[1].label) + '</span></button>';
      out += '<div class="context-extra-topics">';
      hits.slice(1).forEach(function (t) { out += topicHtml(t, lang); });
      out += '</div>';
    }
    out += '</div>';
    return out;
  }

  /* English -> Spanish text map. The page's locale layer looks up whole text
     nodes here, so the notes translate and restore with the rest of the UI. */
  function buildSpanish() {
    var m = {};
    var k;
    for (k in SPANISH_UI) m[k] = SPANISH_UI[k];
    for (var n = 1; n <= 10; n++) {
      m[moreLabel(n)] = n === 1 ? 'Mostrar 1 cita m\u00e1s' : 'Mostrar ' + n + ' citas m\u00e1s';
    }
    TOPICS.forEach(function (t) {
      m[t.label] = t.es.label;
      m[t.intro] = t.es.intro;
      m[CLAIM_PREFIX + t.claim] = CLAIM_PREFIX_ES + t.es.claim;
      m[REPLY_PREFIX + t.reply] = REPLY_PREFIX_ES + t.es.reply;
      t.points.forEach(function (p) {
        m[p.source] = p.es.source;
        m[p.text] = p.es.text;
        m['\u201c' + p.text + '\u201d'] = '\u201c' + p.es.text + '\u201d';
      });
    });
    return m;
  }

  var SPANISH = buildSpanish();

  return {
    TOPICS: TOPICS,
    spanish: SPANISH,
    match: match,
    html: html,
    normalize: normalize
  };
});
