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
  var PANEL_INTRO = 'Political movements — especially right-wing and conservative ones — often quote scripture to defend their agenda. These passages and statements from modern Church leaders say something different.';
  var PANEL_FOOT = 'Each source is linked so you can read the full statement or passage.';
  var CLAIM_PREFIX = 'Common political claim: ';
  var REPLY_PREFIX = 'In short: ';

  var TOPICS = [
    {
      id: 'parties',
      label: 'Faithful voters and party loyalty',
      claim: 'God backs one political party, and faithful Christians should vote a straight ticket for it.',
      reply: 'Church leaders say no party is God\'s party, and members may belong to any party.',
      triggers: ['republican', 'republicans', 'democrat', 'democrats', 'gop', 'political party', 'political parties', 'partisan', 'straight ticket', 'vote', 'votes', 'voting', 'voted', 'election', 'elections', 'candidate', 'candidates', 'one party', 'conservative', 'conservatives', 'conservatism', 'right wing', 'tea party', 'maga', 'make america great again', 'trump', 'trumpism', 'libertarian', 'libertarians', 'libertarianism', 'paleoconservative', 'paleoconservatives', 'alt right', "god's party", "god's candidate", 'chosen candidate', 'vote the bible', 'voting the bible', 'single issue voter', 'single issue voters', 'conservative christian', 'conservative christians'],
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
            text: 'No creemos que sea justo mezclar la influencia religiosa con el gobierno civil, de modo que se favorezca a una sociedad religiosa y se proscriba a otra en sus privilegios espirituales, negando a sus miembros sus derechos individuales como ciudadanos.'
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
            text: 'Nunca debemos afirmar que un Santo de los Últimos Días fiel no pueda pertenecer a un determinado partido ni votar por un determinado candidato.'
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
            text: 'Y que la ley de la tierra que sea constitucional, que apoye ese principio de libertad para mantener los derechos y privilegios, pertenece a toda la humanidad y es justificable ante mí.'
          }
        },
        {
          source: 'Articles of Faith 1:11',
          text: 'We claim the privilege of worshiping Almighty God according to the dictates of our own conscience, and allow all men the same privilege, let them worship how, where, or what they may.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/pgp/a-of-f/1?lang=eng&id=p11#p11',
          es: {
            source: 'Artículos de Fe 1:11',
            text: 'Reclamamos el privilegio de adorar a Dios Todopoderoso según los dictados de nuestra propia conciencia, y concedemos a todos los hombres el mismo privilegio: que adoren cómo, dónde o lo que deseen.'
          }
        },
        {
          source: 'President Dallin H. Oaks, Washington National Cathedral address, September 2026',
          text: 'Our loyalty is based on the Constitution and its principles and processes, not to particular officeholders.',
          url: 'https://www.thechurchnews.com/leaders/2026/09/16/president-dallin-oaks-invites-understanding-solutions-washington-national-cathedral',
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
            text: 'Como seguidores de Cristo, debemos procurar vivir en paz y con amor con otros hijos de Dios que no comparten nuestros valores ni tienen las obligaciones del convenio que hemos asumido. En un gobierno democrático debemos buscar la «justicia para todos».'
          }
        },
        {
          source: '2 Nephi 26:33',
          text: 'And he inviteth them all to come unto him and partake of his goodness; and he denieth none that come unto him, black and white, bond and free, male and female; and he remembereth the heathen; and all are alike unto God, both Jew and Gentile.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/2-ne/26?lang=eng&id=p33#p33',
          es: {
            source: '2 Nefi 26:33',
            text: 'Y a todos invita a venir a Él y participar de su bondad; y a ninguno de los que a Él vienen desecha, sea negro o blanco, esclavo o libre, varón o mujer; y se acuerda de los paganos; y todos son iguales ante Dios, tanto judíos como gentiles.'
          }
        },
        {
          source: 'President Dallin H. Oaks, Washington National Cathedral address, September 2026',
          text: 'More recently, I have come to understand better the distress of other minorities who feel that some of us are invoking constitutional rights like free exercise of religion and freedom of speech to deny or challenge their own core beliefs and their basic constitutional rights.',
          url: 'https://www.thechurchnews.com/leaders/2026/09/16/president-dallin-oaks-invites-understanding-solutions-washington-national-cathedral',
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
            text: 'Pero el extranjero que habitare con vosotros será como uno nacido entre vosotros, y lo amarás como a ti mismo, porque extranjeros fuisteis en la tierra de Egipto; yo soy Jehová vuestro Dios.'
          }
        },
        {
          source: 'Matthew 25:35',
          text: 'For I was an hungred, and ye gave me meat: I was thirsty, and ye gave me drink: I was a stranger, and ye took me in.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/25?lang=eng&id=p35#p35',
          es: {
            source: 'Mateo 25:35',
            text: 'Porque tuve hambre, y me disteis de comer; tuve sed, y me disteis de beber; fui extranjero, y me recogisteis.'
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
            text: 'Quizá digas: El hombre se ha traído a sí mismo su miseria; por tanto, retendré mi mano y no le daré de mi alimento ni le impartiré de mi sustancia para que no sufra, porque justos son sus castigos— Pero yo te digo, oh hombre, que quien hace esto tiene gran motivo de arrepentirse; y a menos que se arrepienta de lo que ha hecho, perecerá para siempre y no tendrá parte en el reino de Dios.'
          }
        },
        {
          source: 'Jacob 2:18–19',
          text: 'But before ye seek for riches, seek ye for the kingdom of God. And after ye have obtained a hope in Christ ye shall obtain riches, if ye seek them; and ye will seek them for the intent to do good—to clothe the naked, and to feed the hungry, and to liberate the captive, and administer relief to the sick and the afflicted.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/jacob/2?lang=eng&id=p18-p19#p18',
          es: {
            source: 'Jacob 2:18–19',
            text: 'Pero antes de buscar riquezas, buscad el reino de Dios. Y después que hayáis obtenido una esperanza en Cristo, obtendréis riquezas si las buscáis; y las buscaréis con el fin de hacer bien: vestir al desnudo, alimentar al hambriento, liberar al cautivo y administrar alivio al enfermo y al afligido.'
          }
        },
        {
          source: 'Elder Jeffrey R. Holland, October 2014 general conference',
          text: 'For one thing, we can, as King Benjamin taught, cease withholding our means because we see the poor as having brought their misery upon themselves. Perhaps some have created their own difficulties, but don\'t the rest of us do exactly the same thing?',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2014/10/are-we-not-all-beggars?lang=eng',
          es: {
            source: 'Élder Jeffrey R. Holland, conferencia general de octubre de 2014',
            text: 'Por un lado, podemos, como enseñó el rey Benjamín, dejar de retener nuestros medios porque vemos a los pobres como que ellos mismos se han causado su miseria. Quizá algunos hayan creado sus propias dificultades, pero ¿no hacemos exactamente lo mismo los demás?'
          }
        },
        {
          source: 'Doctrine and Covenants 52:40',
          text: 'And remember in all things the poor and the needy, the sick and the afflicted, for he that doeth not these things, the same is not my disciple.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/52?lang=eng&id=p40#p40',
          es: {
            source: 'Doctrina y Convenios 52:40',
            text: 'Y acordaos en todas las cosas de los pobres y los necesitados, de los enfermos y los afligidos, porque el que no hace estas cosas, no es mi discípulo.'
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
            text: 'Y a todos invita a venir a Él y participar de su bondad; y a ninguno de los que a Él vienen desecha, sea negro o blanco, esclavo o libre, varón o mujer; y se acuerda de los paganos; y todos son iguales ante Dios, tanto judíos como gentiles.'
          }
        },
        {
          source: '‘Race and the Priesthood’, Gospel Topics Essays (2013)',
          text: 'Today, the Church disavows the theories advanced in the past that black skin is a sign of divine disfavor or curse, or that it reflects unrighteous actions in a premortal life; that mixed-race marriages are a sin; or that blacks or people of any other race or ethnicity are inferior in any way to anyone else. Church leaders today unequivocally condemn all racism, past and present, in any form.',
          url: 'https://www.churchofjesuschrist.org/study/manual/gospel-topics-essays/race-and-the-priesthood?lang=eng',
          es: {
            source: '«La raza y el sacerdocio», Ensayos sobre temas del Evangelio (2013)',
            text: 'Hoy en día, la Iglesia desautoriza las teorías que se avanzaron en el pasado de que la piel negra es una señal de disfavor o maldición divina, o de que refleja acciones injustas en una vida premortal; de que los matrimonios entre personas de distintas razas son pecado; o de que los negros o las personas de cualquier otra raza u origen étnico son inferiores de alguna manera a cualquier otra persona. Los líderes de la Iglesia hoy en día condenan inequívocamente todo racismo, pasado y presente, en cualquier forma.'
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
            text: 'Y se enseñó a los nefitas que se defendieran de sus enemigos, aunque fuera derramando sangre si era necesario; y también se les enseñó que nunca dieran motivo de ofensa, y que nunca alzaran la espada excepto contra un enemigo, excepto que fuera para preservar sus vidas.'
          }
        },
        {
          source: 'Alma 48:16',
          text: 'And also, that God would make it known unto them whither they should go to defend themselves against their enemies, and by so doing, the Lord would deliver them; and this was the faith of Moroni, and his heart did glory in it; not in the shedding of blood but in doing good, in preserving his people, yea, in keeping the commandments of God, yea, and resisting iniquity.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/48?lang=eng&id=p16#p16',
          es: {
            source: 'Alma 48:16',
            text: 'Y también, que Dios les haría saber adónde debían ir para defenderse de sus enemigos, y que así el Señor los libraría; y esta era la fe de Moroni, y en esto se gloriaba su corazón: no en derramar sangre, sino en hacer el bien, en preservar a su pueblo, sí, en guardar los mandamientos de Dios, sí, y en resistir la iniquidad.'
          }
        },
        {
          source: 'Doctrine and Covenants 98:16',
          text: 'Therefore, renounce war and proclaim peace, and seek diligently to turn the hearts of the children to their fathers, and the hearts of the fathers to the children;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p16#p16',
          es: {
            source: 'Doctrina y Convenios 98:16',
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente volver el corazón de los hijos a los padres, y el corazón de los padres a los hijos;'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2022 general conference',
          text: 'Any war is a horrifying violation of everything the Lord Jesus Christ stands for and teaches.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2022',
            text: 'Toda guerra es una violación horrorosa de todo lo que el Señor Jesucristo representa y enseña.'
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
            text: 'Y así podían asesinar, saquear, robar y cometer fornicaciones y toda clase de iniquidades, en contra de las leyes de su país y también de las leyes de su Dios.'
          }
        },
        {
          source: 'Ether 8:19',
          text: 'For the Lord worketh not in secret combinations, neither doth he will that man should shed blood, but in all things hath forbidden it, from the beginning of man.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/ether/8?lang=eng&id=p19#p19',
          es: {
            source: 'Éter 8:19',
            text: 'Porque el Señor no obra en combinaciones secretas, ni quiere que el hombre derrame sangre, sino que en todas las cosas lo ha prohibido desde el principio del hombre.'
          }
        },
        {
          source: 'Elder M. Russell Ballard, October 1997 general conference',
          text: 'The Book of Mormon teaches that secret combinations engaged in crime present a serious challenge, not just to individuals and families but to entire civilizations. Among today\'s secret combinations are gangs, drug cartels, and organized crime families.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/1997/10/standing-for-truth-and-right?lang=eng',
          es: {
            source: 'Élder M. Russell Ballard, conferencia general de octubre de 1997',
            text: 'El Libro de Mormón enseña que las combinaciones secretas dedicadas al crimen presentan un serio desafío, no solo para las personas y las familias, sino para civilizaciones enteras. Entre las combinaciones secretas de hoy se encuentran las pandillas, los cárteles de la droga y las familias del crimen organizado.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2024 general conference',
          text: 'We need to love and do good to all. We need to avoid contention and be peacemakers in all our communications. This does not mean to compromise our principles and priorities but to cease harshly attacking others for theirs.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2024/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2024',
            text: 'Necesitamos amar y hacer bien a todos. Necesitamos evitar la contención y ser pacificadores en todas nuestras comunicaciones. Esto no significa transigir con nuestros principios y prioridades, sino dejar de atacar duramente a otros por los suyos.'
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
            text: 'Amarás a tu prójimo como a ti mismo. No hurtarás; ni cometerás adulterio, ni matarás, ni harás cosa alguna semejante a ello.'
          }
        },
        {
          source: 'General Handbook, 38.6',
          text: 'The Church opposes elective abortion for personal or social convenience... The only possible exceptions are when: Pregnancy resulted from rape or incest. A competent physician determines that the life or health of the mother is in serious jeopardy. A competent physician determines that the fetus has severe defects that will not allow the baby to survive beyond birth.',
          url: 'https://www.churchofjesuschrist.org/study/manual/general-handbook/38-church-policies-and-guidelines?lang=eng',
          es: {
            source: 'Manual General, 38.6',
            text: 'La Iglesia se opone al aborto electivo por conveniencia personal o social... Las únicas excepciones posibles son cuando: El embarazo resultó de violación o incesto. Un médico competente determina que la vida o la salud de la madre corre grave peligro. Un médico competente determina que el feto tiene defectos graves que no le permitirán sobrevivir más allá del nacimiento.'
          }
        },
        {
          source: 'Elder Neil L. Andersen, April 2025 general conference',
          text: 'Nurturing and protecting life that is yet unborn is not a political position. It is a moral law confirmed by the Lord through His prophets.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/04/21andersen?lang=eng',
          es: {
            source: 'Élder Neil L. Andersen, conferencia general de abril de 2025',
            text: 'Cuidar y proteger la vida que aún no ha nacido no es una postura política. Es una ley moral confirmada por el Señor por medio de sus profetas.'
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
            text: 'Ya no hay judío ni griego; no hay esclavo ni libre; no hay varón ni mujer; porque todos vosotros sois uno en Cristo Jesús.'
          }
        },
        {
          source: 'The Family: A Proclamation to the World (1995)',
          text: 'By divine design, fathers are to preside over their families in love and righteousness and are responsible to provide the necessities of life and protection for their families. Mothers are primarily responsible for the nurture of their children. In these sacred responsibilities, fathers and mothers are obligated to help one another as equal partners.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/the-family-a-proclamation-to-the-world/the-family-a-proclamation-to-the-world?lang=eng',
          es: {
            source: '«La Familia: Una Proclamación para el Mundo» (1995)',
            text: 'Por designio divino, los padres deben presidir sus familias con amor y rectitud y son responsables de proveer las necesidades de la vida y la protección de sus familias. Las madres son principalmente responsables de la crianza de sus hijos. En estas responsabilidades sagradas, los padres y las madres tienen la obligación de ayudarse mutuamente como socios iguales.'
          }
        },
        {
          source: 'Elder Ronald A. Rasband, October 2025 general conference',
          text: 'Preside does not mean dominate, and nurture does not mean a secondary role. God has given men and women different but equal and essential roles that complement each other.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/10/21rasband?lang=eng',
          es: {
            source: 'Élder Ronald A. Rasband, conferencia general de octubre de 2025',
            text: 'Presidir no significa dominar, y criar no significa un papel secundario. Dios ha dado a hombres y mujeres roles diferentes pero iguales y esenciales que se complementan.'
          }
        },
        {
          source: 'Elder Ronald A. Rasband, October 2025 general conference',
          text: 'Equal is a word that matters. Over the years, as Sister Rasband and I have worked together in what the proclamation describes as our ‘sacred responsibilities,’ we have shaped an equally yoked marriage.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2025/10/21rasband?lang=eng',
          es: {
            source: 'Élder Ronald A. Rasband, conferencia general de octubre de 2025',
            text: '«Igual» es una palabra que importa. Con los años, mientras la hermana Rasband y yo hemos trabajado juntos en lo que la proclamación describe como nuestras «responsabilidades sagradas», hemos forjado un matrimonio unido en igualdad.'
          }
        }
      ]
    },
    {
      id: 'elections',
      label: 'Stolen elections and political violence',
      claim: 'The last election was stolen, and faithful citizens should fight to take their country back.',
      reply: 'Church leaders condemn political violence and teach members to accept election results and obey the law.',
      triggers: ['stolen election', 'stolen elections', 'election was stolen', 'election stolen', 'elections stolen', 'voter fraud', 'voting fraud', 'ballot fraud', 'election fraud', 'rigged election', 'rigged elections', 'stop the steal', 'steal the election', 'election denier', 'election deniers', 'election denial', 'january 6', 'jan 6', 'j6', 'january 6th', 'jan 6th', 'capitol riot', 'capitol attack', 'insurrection', 'insurrections', 'civil war', 'civil wars', 'second civil war', 'take back our country', 'take our country back', 'take the country back', 'oath keepers', 'proud boys', 'boogaloo', 'political violence', 'constitutional sheriffs', 'county supremacy', 'nullification', 'states rights', 'secession', 'secede'],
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
            text: 'Creemos en estar sujetos a los reyes, presidentes, gobernantes y magistrados, y en obedecer, honrar y sostener la ley.'
          }
        },
        {
          source: 'Doctrine and Covenants 134:5',
          text: 'We believe that all men are bound to sustain and uphold the respective governments in which they reside... and that sedition and rebellion are unbecoming every citizen thus protected, and should be punished accordingly;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/134?lang=eng&id=p5#p5',
          es: {
            source: 'Doctrina y Convenios 134:5',
            text: 'Creemos que todos los hombres están obligados a sostener y respaldar a los respectivos gobiernos en que residen... y que la sedición y la rebelión no son dignas de ningún ciudadano así protegido, y deben ser castigadas en consecuencia;'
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
          text: 'And blessed are the peacemakers, for they shall be called the children of God.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/3-ne/12?lang=eng&id=p9#p9',
          es: {
            source: '3 Nefi 12:9',
            text: 'Y bienaventurados los pacificadores, porque ellos serán llamados hijos de Dios.'
          }
        },
        {
          source: 'Alma 48:14',
          text: 'Now the Nephites were taught to defend themselves against their enemies, even to the shedding of blood if it were necessary; yea, and they were also taught never to give an offense, yea, and never to raise the sword except it were against an enemy, except it were to preserve their lives.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/alma/48?lang=eng&id=p14#p14',
          es: {
            source: 'Alma 48:14',
            text: 'Y se enseñó a los nefitas que se defendieran de sus enemigos, aunque fuera derramando sangre si era necesario; y también se les enseñó que nunca dieran motivo de ofensa, y que nunca alzaran la espada excepto contra un enemigo, excepto que fuera para preservar sus vidas.'
          }
        },
        {
          source: 'Doctrine and Covenants 98:16',
          text: 'Therefore, renounce war and proclaim peace, and seek diligently to turn the hearts of the children to their fathers, and the hearts of the fathers to the children;',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/98?lang=eng&id=p16#p16',
          es: {
            source: 'Doctrina y Convenios 98:16',
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente volver el corazón de los hijos a los padres, y el corazón de los padres a los hijos;'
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
            text: 'Creemos que los gobiernos fueron instituidos por Dios para el beneficio del hombre; y que él hace responsables a los hombres por sus actos en relación con ellos, tanto al hacer las leyes como al administrarlas, para el bien y la seguridad de la sociedad.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2022 general conference',
          text: 'The Church of Jesus Christ is committed to serving those in need, and it is also committed to cooperating with others in that effort.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2022',
            text: 'La Iglesia de Jesucristo se ha comprometido a servir a los necesitados y también a colaborar con otros en ese esfuerzo.'
          }
        },
        {
          source: 'Doctrine and Covenants 52:40',
          text: 'And remember in all things the poor and the needy, the sick and the afflicted, for he that doeth not these things, the same is not my disciple.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/52?lang=eng&id=p40#p40',
          es: {
            source: 'Doctrina y Convenios 52:40',
            text: 'Y acordaos en todas las cosas de los pobres y los necesitados, de los enfermos y los afligidos, porque el que no hace estas cosas, no es mi discípulo.'
          }
        },
        {
          source: 'Jacob 2:18–19',
          text: 'But before ye seek for riches, seek ye for the kingdom of God. And after ye have obtained a hope in Christ ye shall obtain riches, if ye seek them; and ye will seek them for the intent to do good—to clothe the naked, and to feed the hungry, and to liberate the captive, and administer relief to the sick and the afflicted.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/bofm/jacob/2?lang=eng&id=p18-p19#p18',
          es: {
            source: 'Jacob 2:18–19',
            text: 'Pero antes de buscar riquezas, buscad el reino de Dios. Y después que hayáis obtenido una esperanza en Cristo, obtendréis riquezas si las buscáis; y las buscaréis con el fin de hacer bien: vestir al desnudo, alimentar al hambriento, liberar al cautivo y administrar alivio al enfermo y al afligido.'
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
            text: 'Y el segundo es semejante: Amarás a tu prójimo como a ti mismo.'
          }
        },
        {
          source: 'Matthew 7:1–2',
          text: 'Judge not, that ye be not judged. For with what judgment ye judge, ye shall be judged: and with what measure ye mete, it shall be measured to you again.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/nt/matt/7?lang=eng&id=p1-p2#p1',
          es: {
            source: 'Mateo 7:1–2',
            text: 'No juzguéis, para que no seáis juzgados. Porque con el juicio con que juzgáis, seréis juzgados; y con la medida con que medís, se os volverá a medir.'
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
            text: 'La caridad es el antídoto contra la contención. La caridad es el don espiritual que nos ayuda a despojarnos del hombre natural, que es egoísta, defensivo, orgulloso y celoso. La caridad es la característica principal de un verdadero seguidor de Jesucristo. La caridad define a un pacificador.'
          }
        },
        {
          source: 'President Dallin H. Oaks, October 2024 general conference',
          text: 'We need to love and do good to all. We need to avoid contention and be peacemakers in all our communications. This does not mean to compromise our principles and priorities but to cease harshly attacking others for theirs.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2024/10/18oaks?lang=eng',
          es: {
            source: 'Presidente Dallin H. Oaks, conferencia general de octubre de 2024',
            text: 'Necesitamos amar y hacer bien a todos. Necesitamos evitar la contención y ser pacificadores en todas nuestras comunicaciones. Esto no significa transigir con nuestros principios y prioridades, sino dejar de atacar duramente a otros por los suyos.'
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
            text: 'Tomó, pues, Jehová Dios al hombre, y lo puso en el huerto de Edén, para que lo labrara y lo guardase.'
          }
        },
        {
          source: 'Doctrine and Covenants 59:20',
          text: 'And it pleaseth God that he hath given all these things unto man; for unto this end were they made to be used, with judgment, not to excess, neither by extortion.',
          url: 'https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/59?lang=eng&id=p20#p20',
          es: {
            source: 'Doctrina y Convenios 59:20',
            text: 'Y agrada a Dios que haya dado todas estas cosas al hombre; porque con este fin fueron hechas para ser usadas con juicio, no en exceso, ni por extorsión.'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2000 general conference',
          text: 'As beneficiaries of the divine Creation, what shall we do? We should care for the earth, be wise stewards over it, and preserve it for future generations. And we are to love and care for one another.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2000/04/the-creation?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2000',
            text: 'Como beneficiarios de la Creación divina, ¿qué haremos? Debemos cuidar la tierra, ser sabios administradores de ella y preservarla para las generaciones futuras. Y debemos amarnos y cuidarnos unos a otros.'
          }
        },
        {
          source: 'Elder Gérald Caussé, October 2022 general conference',
          text: 'As God\'s children, we have received the charge to be stewards, caretakers, and guardians of His divine creations.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/10/31causse?lang=eng',
          es: {
            source: 'Élder Gérald Caussé, conferencia general de octubre de 2022',
            text: 'Como hijos de Dios, hemos recibido el encargo de ser administradores, cuidadores y guardianes de Sus creaciones divinas.'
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
            text: 'Por tanto, renunciad a la guerra y proclamad la paz, y procurad diligentemente volver el corazón de los hijos a los padres, y el corazón de los padres a los hijos;'
          }
        },
        {
          source: 'President Russell M. Nelson, April 2022 general conference',
          text: 'Any war is a horrifying violation of everything the Lord Jesus Christ stands for and teaches.',
          url: 'https://www.churchofjesuschrist.org/study/general-conference/2022/04/47nelson?lang=eng',
          es: {
            source: 'Presidente Russell M. Nelson, conferencia general de abril de 2022',
            text: 'Toda guerra es una violación horrorosa de todo lo que el Señor Jesucristo representa y enseña.'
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
    }
  ];

  var SPANISH_UI = {
    'Scripture context check': 'Revisión del contexto en las Escrituras',
    'Political movements — especially right-wing and conservative ones — often quote scripture to defend their agenda. These passages and statements from modern Church leaders say something different.': 'Los movimientos políticos —especialmente los de derecha y conservadores— suelen citar las Escrituras para defender su agenda. Estos pasajes y declaraciones de líderes modernos de la Iglesia dicen algo diferente.',
    'Each source is linked so you can read the full statement or passage.': 'Cada fuente está enlazada para que puedas leer el texto completo.',
    'Read source': 'Leer la fuente'
  };
  var CLAIM_PREFIX_ES = 'Afirmación política común: ';
  var REPLY_PREFIX_ES = 'En resumen: ';

  function normalize(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }

  var NEEDLES = null;
  function needles() {
    if (!NEEDLES) {
      NEEDLES = [];
      TOPICS.forEach(function (t) {
        t.triggers.forEach(function (g) {
          var n = normalize(g);
          if (n) NEEDLES.push({ topic: t, phrase: ' ' + n + ' ' });
        });
      });
    }
    return NEEDLES;
  }

  /* Whole-word phrase matching on the normalized query. */
  function match(query) {
    var q = normalize(query);
    if (!q) return [];
    var padded = ' ' + q + ' ';
    var out = [];
    needles().forEach(function (n) {
      if (out.indexOf(n.topic) >= 0) return;
      if (padded.indexOf(n.phrase) >= 0) out.push(n.topic);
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

  /* Return the context panel HTML for a query, or an empty string. */
  function html(query, lang) {
    var hits = match(query);
    if (!hits.length) return '';
    var out = '<div class="context-note" role="note">';
    out += '<p class="result-group">' + esc(PANEL_TITLE) + '</p>';
    out += '<p class="context-intro">' + esc(PANEL_INTRO) + '</p>';
    hits.forEach(function (t) {
      out += '<div class="context-topic"><h3>' + esc(t.label) + '</h3>' +
        '<p class="context-claim">' + esc(CLAIM_PREFIX + t.claim) + '</p>' +
        '<p class="context-reply">' + esc(REPLY_PREFIX + t.reply) + '</p>' +
        '<p class="context-topic-intro">' + esc(t.intro) + '</p>';
      t.points.forEach(function (p) {
        out += '<div class="context-point"><p class="context-quote">\u201c' + esc(p.text) + '\u201d</p>' +
          '<div class="context-meta"><small class="context-source">' + esc(p.source) + '</small>' +
          '<a href="' + esc(localUrl(p.url, lang)) + '" target="_blank" rel="noopener">Read source \u2197</a></div></div>';
      });
      out += '</div>';
    });
    out += '<p class="context-foot">' + esc(PANEL_FOOT) + '</p></div>';
    return out;
  }

  /* English -> Spanish text map. The page's locale layer looks up whole text
     nodes here, so the notes translate and restore with the rest of the UI. */
  function buildSpanish() {
    var m = {};
    var k;
    for (k in SPANISH_UI) m[k] = SPANISH_UI[k];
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
