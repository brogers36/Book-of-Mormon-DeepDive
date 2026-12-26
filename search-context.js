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
  var PANEL_INTRO = 'This search touches a topic that people often use to defend a political position with scripture. These passages and statements from modern Church leaders give context.';
  var PANEL_FOOT = 'Each source is linked so you can read the full statement or passage.';

  var TOPICS = [
    {
      id: 'parties',
      label: 'Faithful voters and party loyalty',
      triggers: ['republican', 'republicans', 'democrat', 'democrats', 'gop', 'political party', 'political parties', 'partisan', 'straight ticket', 'vote', 'votes', 'voting', 'voted', 'election', 'elections', 'candidate', 'candidates', 'one party'],
      intro: 'Scripture warns against mixing religious influence with partisan power, and Church leaders say no party is God\'s party. A verse that seems to bless one party or candidate must be read in that light.',
      es: {
        label: 'Votantes fieles y lealtad al partido',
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
        }
      ]
    },
    {
      id: 'nationalism',
      label: 'Nation, flag, and covenant',
      triggers: ['christian nation', 'christian nationalism', 'one nation under god', 'chosen nation', 'chosen country', 'america chosen', 'american exceptionalism', 'exceptionalism', 'manifest destiny', 'god bless america', 'city on a hill', 'founding fathers', 'the founders', 'american covenant', 'national covenant', 'nationalist', 'nationalism', 'white christian'],
      intro: 'The Book of Mormon calls all people to God, not one nation or flag. Church leaders say loyalty to the Constitution and to Christ does not belong to a party or a culture.',
      es: {
        label: 'La nación, la bandera y el convenio',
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
        }
      ]
    },
    {
      id: 'immigration',
      label: 'The stranger and the border',
      triggers: ['immigrant', 'immigrants', 'immigration', 'illegal immigrant', 'illegal immigrants', 'illegal alien', 'illegal aliens', 'illegals', 'border', 'borders', 'border wall', 'refugee', 'refugees', 'asylum', 'stranger', 'strangers', 'foreigner', 'foreigners', 'migrant', 'migrants', 'deport', 'deportation', 'deportations', 'deport them', 'dreamer', 'dreamers'],
      intro: 'Scripture repeatedly tells God\'s people to care for the stranger and to remember that they were once strangers. Church leaders call members to help those in need regardless of legal status and to keep families together.',
      es: {
        label: 'El extranjero y la frontera',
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
        }
      ]
    },
    {
      id: 'poverty',
      label: 'Wealth, poverty, and the ‘lazy poor’',
      triggers: ['poor', 'the poor', 'poverty', 'welfare', 'handout', 'handouts', 'lazy', 'prosperity', 'prosperity gospel', 'rich', 'the rich', 'rich people', 'wealth', 'wealthy', 'beggar', 'beggars', 'socialism', 'socialist', 'communism', 'communist', 'entitlement', 'entitlements', 'class warfare', 'takers'],
      intro: 'The Book of Mormon rejects the excuse that the poor deserve their suffering. It teaches that wealth is a test and that we are all beggars before God.',
      es: {
        label: 'Riqueza, pobreza y los «pobres perezosos»',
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
        }
      ]
    },
    {
      id: 'race',
      label: 'Race, skin, and the mark of Cain',
      triggers: ['skin of blackness', 'white and delightsome', 'black skin', 'dark skin', 'curse of ham', 'seed of cain', 'mark of cain', 'cursed skin', 'interracial', 'mixed race', 'race', 'races', 'racism', 'racist', 'black people', 'african', 'africans', 'lamanite curse'],
      intro: 'The Church has disavowed past theories that skin color was a sign of God\'s disfavor. Church leaders today say all people are alike unto God and condemn racism in any form.',
      es: {
        label: 'Raza, piel y la marca de Caín',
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
        }
      ]
    },
    {
      id: 'war',
      label: 'Captain Moroni, self-defense, and peace',
      triggers: ['captain moroni', 'second amendment', '2nd amendment', 'gun', 'guns', 'firearms', 'militia', 'self defense', 'war', 'wars', 'warfare', 'violence', 'violent', 'insurrection', 'civil war', 'sword', 'swords'],
      intro: 'Captain Moroni is a model of defense, not of aggression. The Book of Mormon says he did not delight in bloodshed, and the Lord commands His people to renounce war and proclaim peace.',
      es: {
        label: 'El capitán Moroni, la defensa propia y la paz',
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
      id: 'conspiracy',
      label: 'Secret combinations and political accusations',
      triggers: ['secret combination', 'secret combinations', 'gadianton', 'gadiantons', 'gadianton robbers', 'deep state', 'new world order', 'conspiracy', 'conspiracies', 'conspiracy theory', 'conspiracy theories', 'illuminati', 'globalist', 'globalists', 'cabal', 'shadow government', 'puppet master', 'puppet masters', 'qanon', 'q anon', 'great reset', 'false flag', 'crisis actor'],
      intro: 'The Book of Mormon describes secret combinations as oath-bound criminal groups that use murder and plunder to gain power. Church leaders point to gangs, drug cartels, and organized crime, and warn against contention.',
      es: {
        label: 'Combinaciones secretas y acusaciones políticas',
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
      triggers: ['abortion', 'abortions', 'aborted', 'abort', 'unborn', 'pro life', 'pro choice', 'prolife', 'prochoice', 'planned parenthood', 'roe v wade', 'roe wade', 'roe'],
      intro: 'Church teaching opposes elective abortion and also names limited exceptions. Church leaders say protecting unborn life is a moral law, not a political position, and the Church does not endorse candidates or parties.',
      es: {
        label: 'El aborto, la vida y las plataformas políticas',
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
      triggers: ['wives submit', 'women submit', 'submit to your husband', 'submission', 'submissive', 'helpmeet', 'help meet', 'women should', 'womens role', 'women s role', 'womans role', 'woman s role', 'gender roles', 'feminism', 'feminist', 'feminists', 'patriarchy', 'patriarchal', 'headship', 'tradwife', 'biblical womanhood'],
      intro: 'The Family Proclamation, issued by the First Presidency and the Twelve, calls husbands and wives ‘equal partners.’ Scripture says men and women are alike unto God.',
      es: {
        label: 'Esposas, esposos y socios iguales',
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
        }
      ]
    }
  ];

  var SPANISH_UI = {
    'Scripture context check': 'Revisión del contexto en las Escrituras',
    'This search touches a topic that people often use to defend a political position with scripture. These passages and statements from modern Church leaders give context.': 'Esta búsqueda toca un tema que a menudo se usa para defender una postura política con las Escrituras. Estos pasajes y declaraciones de líderes modernos de la Iglesia dan el contexto.',
    'Each source is linked so you can read the full statement or passage.': 'Cada fuente está enlazada para que puedas leer el texto completo.',
    'Read source': 'Leer la fuente'
  };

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
      out += '<div class="context-topic"><h3>' + esc(t.label) + '</h3><p class="context-topic-intro">' + esc(t.intro) + '</p>';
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
