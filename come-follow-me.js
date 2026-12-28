/* DeepDive: Come Follow Me weekly lessons.
   Shows the current lesson of the Church's Come, Follow Me course and connects
   it to DeepDive topics and Book of Mormon searches. The lesson list was read
   from the official manuals on 27 December 2026 (Old Testament 2026 and New
   Testament 2027). Add the next year when the Church publishes it.
   Week row: [number, start, end, datesEn, datesEs, titleEn, readingEn,
              titleEs, readingEs, topics, searchTerms] */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveCFM = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var WORKS = 'https://www.churchofjesuschrist.org/study/manual/';
  var YEARS = [
    { year: 2026, slug: "come-follow-me-for-home-and-church-old-testament-2026", name: ["Old Testament","Antiguo Testamento"], weeks: [
      [1, "2025-12-29", "2026-01-04", "December 29–January 4", "29 diciembre – 4 enero", "The First Testament of Jesus Christ", "Introduction to the Old Testament", "El primer testamento de Jesucristo", "Introducción al Antiguo Testamento", ["Revelation","Covenants","Jesus Christ"], ["scriptures","prophets","covenant"]],
      [2, "2026-01-05", "2026-01-11", "January 5–11", "5 – 11 enero", "“This Is My Work and My Glory”", "Moses 1; Abraham 3", "“Esta es mi obra y mi gloria”", "Moisés 1; Abraham 3", ["Revelation","Identity and Divine Potential","Jesus Christ"], ["Moses","glory","eternal life"]],
      [3, "2026-01-12", "2026-01-18", "January 12–18", "12 – 18 enero", "“In the Beginning God Created the Heaven and the Earth”", "Genesis 1–2; Moses 2–3; Abraham 4–5", "“En el principio creó Dios los cielos y la tierra”", "Génesis 1–2; Moisés 2–3; Abraham 4–5", ["Identity and Divine Potential","Family","Agency"], ["create","image","Adam"]],
      [4, "2026-01-19", "2026-01-25", "January 19–25", "19 – 25 enero", "The Fall of Adam and Eve", "Genesis 3–4; Moses 4–5", "La caída de Adán y Eva", "Génesis 3–4; Moisés 4–5", ["Agency","Justice and Mercy","Repentance"], ["temptation","fallen","repent"]],
      [5, "2026-01-26", "2026-02-01", "January 26–February 1", "26 enero – 1 febrero", "“Teach These Things Freely unto Your Children”", "Genesis 5; Moses 6", "“Enseñ[a] estas cosas sin reserva a tus hijos”", "Génesis 5; Moisés 6", ["Repentance","Baptism","Family"], ["repent","baptized","children"]],
      [6, "2026-02-02", "2026-02-08", "February 2–8", "2 – 8 febrero", "“The Lord Called His People Zion”", "Moses 7", "“El Señor llamó Sion a su pueblo”", "Moisés 7", ["Economic Equality","Charity and Love","Justice and Mercy"], ["Zion","common","love"]],
      [7, "2026-02-09", "2026-02-15", "February 9–15", "9 – 15 febrero", "“Noah Found Grace in the Eyes of the Lord”", "Genesis 6–11; Moses 8", "“Noé halló gracia ante los ojos de Jehová”", "Génesis 6–11; Moisés 8", ["Repentance","Grace and Atonement","Faith"], ["Noah","grace","baptism"]],
      [8, "2026-02-16", "2026-02-22", "February 16–22", "16 – 22 febrero", "“To Be a Greater Follower of Righteousness”", "Genesis 12–17; Abraham 1–2", "“Ser un seguidor más fiel de la rectitud”", "Génesis 12–17; Abraham 1–2", ["Covenants","Faith","Identity and Divine Potential"], ["covenant","seed","blessing"]],
      [9, "2026-02-23", "2026-03-01", "February 23–March 1", "23 febrero – 1 marzo", "“Is Any Thing Too Hard for the Lord?”", "Genesis 18–23", "“¿Hay para Dios alguna cosa difícil?”", "Génesis 18–23", ["Prayer","Justice and Mercy","Faith"], ["prayer","mercy","Lord"]],
      [10, "2026-03-02", "2026-03-08", "March 2–8", "2 – 8 marzo", "“Let God Prevail”", "Genesis 24–33", "“Que Dios prevalezca”", "Génesis 24–33", ["Covenants","Family","Identity and Divine Potential"], ["Jacob","Israel","covenant"]],
      [11, "2026-03-09", "2026-03-15", "March 9–15", "9 – 15 marzo", "“The Lord Was with Joseph”", "Genesis 37–41", "“Jehová estaba con José”", "Génesis 37–41", ["Pride and Humility","Forgiveness","Agency"], ["Joseph","pride","forgive"]],
      [12, "2026-03-16", "2026-03-22", "March 16–22", "16 – 22 marzo", "“God Meant It unto Good”", "Genesis 42–50", "“Dios lo encaminó a bien”", "Génesis 42–50", ["Forgiveness","Family","Grace and Atonement"], ["forgive","mercy","family"]],
      [13, "2026-03-23", "2026-03-29", "March 23–29", "23 – 29 marzo", "“I Have Remembered My Covenant”", "Exodus 1–6", "“Me he acordado de mi convenio”", "Éxodo 1–6", ["Covenants","Revelation","Leadership"], ["Moses","covenant","deliver"]],
      [14, "2026-03-30", "2026-04-05", "March 30–April 5", "30 marzo – 5 abril", "“He Will Swallow Up Death in Victory”", "Easter", "“Destruirá a la muerte para siempre”", "Pascua de Resurrección", ["Resurrection","Grace and Atonement","Jesus Christ"], ["resurrection","death","victory"]],
      [15, "2026-04-06", "2026-04-12", "April 6–12", "6 – 12 abril", "“Remember This Day, in Which Ye Came Out from Egypt”", "Exodus 7–13", "“Tened memoria de este día, en el cual habéis salido de Egipto”", "Éxodo 7–13", ["Justice and Mercy","Faith","Covenants"], ["deliver","sacrifice","remember"]],
      [16, "2026-04-13", "2026-04-19", "April 13–19", "13 – 19 abril", "“Stand Still, and See the Salvation of the Lord”", "Exodus 14–18", "“Estad firmes y ved la salvación [de] Jehová”", "Éxodo 14–18", ["Faith","Prayer","War and Peace"], ["stand still","salvation","prayer"]],
      [17, "2026-04-20", "2026-04-26", "April 20–26", "20 – 26 abril", "“All That the Lord Hath Spoken We Will Do”", "Exodus 19–20; 24; 31–34", "“Todo lo que Jehová ha dicho haremos”", "Éxodo 19–20; 24; 31–34", ["Covenants","Agency","Pride and Humility"], ["commandments","covenant","sabbath"]],
      [18, "2026-04-27", "2026-05-03", "April 27–May 3", "27 abril – 3 mayo", "“Holiness to the Lord”", "Exodus 35–40; Leviticus 1; 4; 16; 19", "“Santidad a Jehová”", "Éxodo 35–40; Levítico 1; 4; 16; 19", ["Covenants","Jesus Christ","Baptism"], ["sacrifice","offering","altar"]],
      [19, "2026-05-04", "2026-05-10", "May 4–10", "4 – 10 mayo", "“Rebel Not Ye against the Lord, Neither Fear”", "Numbers 11–14; 20–24; 27", "“No seáis rebeldes contra Jehová, ni temáis”", "Números 11–14; 20–24; 27", ["Faith","Pride and Humility","Leadership"], ["wilderness","rebel","fear"]],
      [20, "2026-05-11", "2026-05-17", "May 11–17", "11 – 17 mayo", "“Beware Lest Thou Forget the Lord”", "Deuteronomy 6–8; 15; 18; 29–30; 34", "“Cuídate de no olvidarte de Jehová”", "Deuteronomio 6–8; 15; 18; 29–30; 34", ["Covenants","Family","Faith"], ["remember","commandments","covenant"]],
      [21, "2026-05-18", "2026-05-24", "May 18–24", "18 – 24 mayo", "“Be Strong and of a Good Courage”", "Joshua 1–8; 23–24", "“Esfuérzate y sé valiente”", "Josué 1–8; 23–24", ["Leadership","War and Peace","Faith"], ["courage","strong","faith"]],
      [22, "2026-05-25", "2026-05-31", "May 25–31", "25 – 31 mayo", "“The Lord Raised Up a Deliverer”", "Judges 2–4; 6–8; 13–16", "“Jehová levantó un libertador”", "Jueces 2–4; 6–8; 13–16", ["Leadership","Agency","Pride and Humility"], ["deliver","pride","judge"]],
      [23, "2026-06-01", "2026-06-07", "June 1–7", "1 – 7 junio", "“My Heart Rejoiceth in the Lord”", "Ruth; 1 Samuel 1–7", "“Mi corazón se regocija en Jehová”", "Rut; 1 Samuel 1–7", ["Women in the Book of Mormon","Prayer","Family"], ["prayer","faith","family"]],
      [24, "2026-06-08", "2026-06-14", "June 8–14", "8 – 14 junio", "“The Lord Looketh on the Heart”", "1 Samuel 8–10; 13; 15–16", "“Jehová mira el corazón”", "1 Samuel 8–10; 13; 15–16", ["Leadership","Agency","Pride and Humility"], ["heart","king","pride"]],
      [25, "2026-06-15", "2026-06-21", "June 15–21", "15 – 21 junio", "“The Battle Is the Lord’s”", "1 Samuel 17–18; 24–26; 2 Samuel 5–7", "“De Jehová es la batalla”", "1 Samuel 17–18; 24–26; 2 Samuel 5–7", ["Leadership","Covenants","War and Peace"], ["battle","covenant","deliver"]],
      [26, "2026-06-22", "2026-06-28", "June 22–28", "22 – 28 junio", "“Hear Thou in Heaven Their Prayer”", "2 Samuel 11–12; 1 Kings 3; 6–9; 11", "“Escucha tú en los cielos su oración”", "2 Samuel 11–12; 1 Reyes 3; 6–9; 11", ["Prayer","Repentance","Forgiveness"], ["prayer","repent","forgive"]],
      [27, "2026-06-29", "2026-07-05", "June 29–July 5", "29 junio – 5 julio", "“If the Lord Be God, Follow Him”", "1 Kings 12–13; 17–22", "“Si Jehová es Dios, seguidle”", "1 Reyes 12–13; 17–22", ["Revelation","Faith","Leadership"], ["prophet","faith","prayer"]],
      [28, "2026-07-06", "2026-07-12", "July 6–12", "6 – 12 julio", "“There Is a Prophet in Israel”", "2 Kings 2–7", "“Hay profeta en Israel”", "2 Reyes 2–7", ["Faith","Grace and Atonement","Leadership"], ["prophet","heal","faith"]],
      [29, "2026-07-13", "2026-07-19", "July 13–19", "13 – 19 julio", "“He Trusted in the Lord God of Israel”", "2 Kings 16–25", "“En Jehová Dios de Israel puso su esperanza”", "2 Reyes 16–25", ["Pride and Humility","Covenants","Faith"], ["trust","covenant","pride"]],
      [30, "2026-07-20", "2026-07-26", "July 20–26", "20 – 26 julio", "“Our Eyes Are upon Thee”", "2 Chronicles 14–20; 26; 30", "“A ti volvemos nuestros ojos”", "2 Crónicas 14–20; 26; 30", ["Prayer","Faith","Leadership"], ["prayer","seek","eyes"]],
      [31, "2026-07-27", "2026-08-02", "July 27–August 2", "27 julio – 2 agosto", "“I Am Doing a Great Work”", "Ezra 1; 3–7; Nehemiah 2; 4–6; 8", "“Yo estoy ocupado en una gran obra”", "Esdras 1; 3–7; Nehemías 2; 4–6; 8", ["Revelation","Leadership","Covenants"], ["scriptures","law","work"]],
      [32, "2026-08-03", "2026-08-09", "August 3–9", "3 – 9 agosto", "“Thou Art Come … for Such a Time as This”", "Esther", "“Para esta hora tú has llegado”", "Ester", ["Women in the Book of Mormon","Agency","Faith"], ["fast","deliver","courage"]],
      [33, "2026-08-10", "2026-08-16", "August 10–16", "10 – 16 agosto", "“Yet Will I Trust in Him”", "Job 1–3; 12–14; 19; 21–24; 38–40; 42", "“En él confiaré”", "Job 1–3; 12–14; 19; 21–24; 38–40; 42", ["The Divine Beauty of Imperfection","Faith","Justice and Mercy"], ["trial","trust","hope"]],
      [34, "2026-08-17", "2026-08-23", "August 17–23", "17 – 23 agosto", "“The Lord Is My Shepherd”", "Psalms 1–2; 8; 19–33; 40; 46", "“Jehová es mi pastor”", "Salmos 1–2; 8; 19–33; 40; 46", ["Prayer","Faith","Jesus Christ"], ["shepherd","prayer","trust"]],
      [35, "2026-08-24", "2026-08-30", "August 24–30", "24 – 30 agosto", "“I Will Declare What He Hath Done for My Soul”", "Psalms 49–51; 61–66; 69–72; 77–78; 85–86", "“Contaré lo que ha hecho por mi alma”", "Salmos 49–51; 61–66; 69–72; 77–78; 85–86", ["Prayer","Repentance","Grace and Atonement"], ["mercy","forgive","soul"]],
      [36, "2026-08-31", "2026-09-06", "August 31–September 6", "31 agosto – 6 septiembre", "“Let Every Thing That Hath Breath Praise the Lord”", "Psalms 102–103; 110; 116–119; 127–128; 135–139; 146–150", "“¡Todo lo que respira alabe a JAH!”", "Salmos 102–103; 110; 116–119; 127–128; 135–139; 146–150", ["Faith","Revelation","Prayer"], ["praise","breath","word"]],
      [37, "2026-09-07", "2026-09-13", "September 7–13", "7 – 13 septiembre", "“He Shall Direct Thy Paths”", "Proverbs 1–4; 15–16; 22; 31; Ecclesiastes 1–3; 11–12", "“Él enderezará tus veredas”", "Proverbios 1–4; 15–16; 22; 31; Eclesiastés 1–3; 11–12", ["Agency","Pride and Humility","Revelation"], ["wisdom","pride","path"]],
      [38, "2026-09-14", "2026-09-20", "September 14–20", "14 – 20 septiembre", "“God Is My Salvation”", "Isaiah 1–12", "“Dios es mi salvación”", "Isaías 1–12", ["Jesus Christ","Repentance","Justice and Mercy"], ["salvation","redeem","Isaiah"]],
      [39, "2026-09-21", "2026-09-27", "September 21–27", "21 – 27 septiembre", "“A Marvellous Work and a Wonder”", "Isaiah 13–14; 22; 24–30; 35", "“Una obra maravillosa y un prodigio”", "Isaías 13–14; 22; 24–30; 35", ["Pride and Humility","Revelation","Resurrection"], ["marvelous","pride","Isaiah"]],
      [40, "2026-09-28", "2026-10-04", "September 28–October 4", "28 septiembre – 4 octubre", "“Comfort Ye My People”", "Isaiah 40–49", "“Consolad a mi pueblo”", "Isaías 40–49", ["Jesus Christ","Grace and Atonement","Identity and Divine Potential"], ["comfort","redeem","Isaiah"]],
      [41, "2026-10-05", "2026-10-11", "October 5–11", "5 – 11 octubre", "“He Hath Borne Our Griefs, and Carried Our Sorrows”", "Isaiah 50–57", "“Llevó él nuestras enfermedades y sufrió nuestros dolores”", "Isaías 50–57", ["Grace and Atonement","Jesus Christ","Repentance"], ["sorrows","heal","Isaiah"]],
      [42, "2026-10-12", "2026-10-18", "October 12–18", "12 – 18 octubre", "“The Redeemer Shall Come to Zion”", "Isaiah 58–66", "“Vendrá el Redentor a Sion”", "Isaías 58–66", ["Caring for the Poor","Charity and Love","Jesus Christ"], ["redeemer","fast","poor"]],
      [43, "2026-10-19", "2026-10-25", "October 19–25", "19 – 25 octubre", "“Before I Formed Thee in the Belly I Knew Thee”", "Jeremiah 1–3; 7; 16–18; 20", "“Antes que te formase en el vientre, te conocí”", "Jeremías 1–3; 7; 16–18; 20", ["Revelation","Leadership","Repentance"], ["Jeremiah","prophet","repent"]],
      [44, "2026-10-26", "2026-11-01", "October 26–November 1", "26 octubre – 1 noviembre", "“I Will Turn Their Mourning into Joy”", "Jeremiah 31–33; 36–39; Lamentations 1; 3", "“Cambiaré su duelo en gozo”", "Jeremías 31–33; 36–39; Lamentaciones 1; 3", ["Grace and Atonement","Forgiveness","Covenants"], ["mourning","joy","covenant"]],
      [45, "2026-11-02", "2026-11-08", "November 2–8", "2 – 8 noviembre", "“A New Spirit Will I Put within You”", "Ezekiel 1–3; 33–34; 36–37; 47", "“Pondré un espíritu nuevo dentro de vosotros”", "Ezequiel 1–3; 33–34; 36–37; 47", ["Holy Ghost","Repentance","Resurrection"], ["spirit","heart","bones"]],
      [46, "2026-11-09", "2026-11-15", "November 9–15", "9 – 15 noviembre", "“There Is No Other God That Can Deliver”", "Daniel 1–7", "“No hay dios que pueda librar como este”", "Daniel 1–7", ["Faith","Revelation","Leadership"], ["deliver","faith","prayer"]],
      [47, "2026-11-16", "2026-11-22", "November 16–22", "16 – 22 noviembre", "“I Will Love Them Freely”", "Hosea 1–6; 10–14; Joel", "“Los amaré por mi propia voluntad”", "Oseas 1–6; 10–14; Joel", ["Charity and Love","Grace and Atonement","Repentance"], ["love","mercy","repent"]],
      [48, "2026-11-23", "2026-11-29", "November 23–29", "23 – 29 noviembre", "“Seek the Lord, and Ye Shall Live”", "Amos; Obadiah; Jonah", "“Buscad a Jehová y vivid”", "Amós; Abdías; Jonás", ["Revelation","Leadership","Repentance"], ["seek","prophet","mercy"]],
      [49, "2026-11-30", "2026-12-06", "November 30–December 6", "30 noviembre – 6 diciembre", "“He Delighteth in Mercy”", "Micah; Nahum; Habakkuk; Zephaniah", "“[Él] se deleita en la misericordia”", "Miqueas; Nahúm; Habacuc; Sofonías", ["Justice and Mercy","Pride and Humility","Caring for the Poor"], ["mercy","pride","poor"]],
      [50, "2026-12-07", "2026-12-13", "December 7–13", "7 – 13 diciembre", "“Holiness unto the Lord”", "Haggai 1–2; Zechariah 1–4; 7–14", "“Santidad a Jehová”", "Hageo 1–2; Zacarías 1–4; 7–14", ["Covenants","Leadership","Revelation"], ["temple","covenant","prophet"]],
      [51, "2026-12-14", "2026-12-20", "December 14–20", "14 – 20 diciembre", "“I Have Loved You, Saith the Lord”", "Malachi", "“Yo os he amado, dice Jehová”", "Malaquías", ["Covenants","Charity and Love","Repentance"], ["tithe","love","covenant"]],
      [52, "2026-12-21", "2026-12-27", "December 21–27", "21 – 27 diciembre", "“We Have Waited for Him, and He Will Save Us”", "Christmas", "“Le hemos esperado, y nos salvará”", "Navidad", ["Jesus Christ","Family","Charity and Love"], ["joy","child","born"]]
    ] },
    { year: 2027, slug: "come-follow-me-for-home-and-church-new-testament-2027", name: ["New Testament","Nuevo Testamento"], weeks: [
      [1, "2026-12-28", "2027-01-03", "December 28–January 3", "28 diciembre – 3 enero", "“Be It unto Me According to Thy Word”", "Matthew 1; Luke 1", "“Hágase conmigo conforme a tu palabra”", "Mateo 1; Lucas 1", ["Jesus Christ","Women in the Book of Mormon","Faith"], ["Mary","faith","willing"]],
      [2, "2027-01-04", "2027-01-10", "January 4–10", "4 – 10 enero", "We Have Come to Worship Him", "Matthew 2; Luke 2", "Venimos a adorarle", "Mateo 2; Lucas 2", ["Jesus Christ","Family","Revelation"], ["Mary","angel","worship"]],
      [3, "2027-01-11", "2027-01-17", "January 11–17", "11 – 17 enero", "“We Have Found the Messiah”", "John 1", "“Hemos hallado al Mesías”", "Juan 1", ["Jesus Christ","Faith","Identity and Divine Potential"], ["Messiah","light","witness"]],
      [4, "2027-01-18", "2027-01-24", "January 18–24", "18 – 24 enero", "“Prepare Ye the Way of the Lord”", "Matthew 3; Mark 1; Luke 3", "“Preparad el camino del Señor”", "Mateo 3; Marcos 1; Lucas 3", ["Baptism","Holy Ghost","Repentance"], ["baptized","repent","Holy Ghost"]],
      [5, "2027-01-25", "2027-01-31", "January 25–31", "25 – 31 enero", "“The Spirit of the Lord Is upon Me”", "Matthew 4; Luke 4–5", "“El Espíritu del Señor está sobre mí”", "Mateo 4; Lucas 4–5", ["Jesus Christ","Identity and Divine Potential","Faith"], ["tempted","follow me","gospel"]],
      [6, "2027-02-01", "2027-02-07", "February 1–7", "1 – 7 febrero", "“Ye Must Be Born Again”", "John 2–4", "“Os es necesario nacer de nuevo”", "Juan 2–4", ["Baptism","Holy Ghost","Repentance"], ["born again","water","Spirit"]],
      [7, "2027-02-08", "2027-02-14", "February 8–14", "8 – 14 febrero", "“Blessed Are Ye”", "Matthew 5; Luke 6", "“Bienaventurados sois”", "Mateo 5; Lucas 6", ["Charity and Love","Forgiveness","Pride and Humility"], ["meek","merciful","poor in spirit"]],
      [8, "2027-02-15", "2027-02-21", "February 15–21", "15 – 21 febrero", "“He Taught Them as One Having Authority”", "Matthew 6–7", "“Les enseñaba como quien tiene autoridad”", "Mateo 6–7", ["Prayer","Charity and Love","Justice and Mercy"], ["prayer","judge","treasure"]],
      [9, "2027-02-22", "2027-02-28", "February 22–28", "22 – 28 febrero", "“Thy Faith Hath Saved Thee”", "Matthew 8; Mark 2–4; Luke 7", "“Tu fe te ha salvado”", "Mateo 8; Marcos 2–4; Lucas 7", ["Faith","Grace and Atonement","The Divine Beauty of Imperfection"], ["heal","faith","sick"]],
      [10, "2027-03-01", "2027-03-07", "March 1–7", "1 – 7 marzo", "“These Twelve Jesus Sent Forth”", "Matthew 9–10; Mark 5; Luke 9", "“A estos doce envió Jesús”", "Mateo 9–10; Marcos 5; Lucas 9", ["Leadership","Revelation","Jesus Christ"], ["twelve","disciples","authority"]],
      [11, "2027-03-08", "2027-03-14", "March 8–14", "8 – 14 marzo", "“I Will Give You Rest”", "Matthew 11–12; Luke 11", "“Yo os haré descansar”", "Mateo 11–12; Lucas 11", ["Grace and Atonement","Prayer","Pride and Humility"], ["rest","yoke","prayer"]],
      [12, "2027-03-15", "2027-03-21", "March 15–21", "15 – 21 marzo", "“What Is the Kingdom of God Like?”", "Matthew 13; Luke 8; 13", "“¿A qué es semejante el reino de Dios?”", "Mateo 13; Lucas 8; 13", ["Faith","Revelation","Identity and Divine Potential"], ["mysteries","seed","kingdom"]],
      [13, "2027-03-29", "2027-04-04", "March 29–April 4", "29 marzo – 4 abril", "“Be Not Afraid”", "Matthew 14; Mark 6; John 5–6", "“No tengáis miedo”", "Mateo 14; Marcos 6; Juan 5–6", ["Faith","Jesus Christ","Charity and Love"], ["fear not","bread","faith"]],
      [14, "2027-03-22", "2027-03-28", "March 22–28", "22 – 28 marzo", "“O Grave, Where Is Thy Victory?”", "Easter Week", "“¿Dónde [está], oh sepulcro, tu victoria?”", "Semana Santa", ["Resurrection","Grace and Atonement","Jesus Christ"], ["resurrection","death","victory"]],
      [15, "2027-04-05", "2027-04-11", "April 5–11", "5 – 11 abril", "“Thou Art the Christ”", "Matthew 15–17; Mark 7–9", "“Tú eres el Cristo”", "Mateo 15–17; Marcos 7–9", ["Jesus Christ","Revelation","Faith"], ["testimony","Christ","transfigured"]],
      [16, "2027-04-12", "2027-04-18", "April 12–18", "12 – 18 abril", "“What Shall I Do to Inherit Eternal Life?”", "Matthew 18; Luke 10", "“¿Qué debo hacer para heredar la vida eterna?”", "Mateo 18; Lucas 10", ["Charity and Love","Forgiveness","Covenants"], ["eternal life","neighbor","mercy"]],
      [17, "2027-04-19", "2027-04-25", "April 19–25", "19 – 25 abril", "“I Am the Good Shepherd”", "John 7–10", "“Yo soy el buen pastor”", "Juan 7–10", ["Jesus Christ","Revelation","Holy Ghost"], ["shepherd","voice","sheep"]],
      [18, "2027-04-26", "2027-05-02", "April 26–May 2", "26 abril – 2 mayo", "“Rejoice with Me; for I Have Found My Sheep Which Was Lost”", "Luke 12–17; John 11", "“Alegraos conmigo, porque he hallado mi oveja que se había perdido”", "Lucas 12–17; Juan 11", ["Repentance","Forgiveness","Grace and Atonement"], ["lost","found","resurrection"]],
      [19, "2027-05-03", "2027-05-09", "May 3–9", "3 – 9 mayo", "“What Lack I Yet?”", "Matthew 19–20; Mark 10; Luke 18", "“¿Qué más me falta?”", "Mateo 19–20; Marcos 10; Lucas 18", ["Identity and Divine Potential","Caring for the Poor","Agency"], ["perfect","rich","charity"]],
      [20, "2027-05-10", "2027-05-16", "May 10–16", "10 – 16 mayo", "“Behold, Thy King Cometh”", "Matthew 21–23; Mark 11; Luke 19–20; John 12", "“He aquí, tu Rey viene”", "Mateo 21–23; Marcos 11; Lucas 19–20; Juan 12", ["Jesus Christ","Pride and Humility","Leadership"], ["king","temple","humble"]],
      [21, "2027-05-17", "2027-05-23", "May 17–23", "17 – 23 mayo", "“The Son of Man Shall Come”", "Joseph Smith—Matthew 1; Matthew 24–25; Mark 12–13; Luke 21", "“El Hijo del Hombre ven[drá]”", "José Smith—Mateo 1; Mateo 24–25; Marcos 12–13; Lucas 21", ["Revelation","Faith","War and Peace"], ["signs","watch","coming"]],
      [22, "2027-05-24", "2027-05-30", "May 24–30", "24 – 30 mayo", "“In Remembrance”", "Matthew 26; Mark 14; John 13", "“En memoria”", "Mateo 26; Marcos 14; Juan 13", ["Covenants","Jesus Christ","Grace and Atonement"], ["sacrament","bread","remember"]],
      [23, "2027-05-31", "2027-06-06", "May 31–June 6", "31 mayo – 6 junio", "“Continue Ye in My Love”", "John 14–17", "“Permaneced en mi amor”", "Juan 14–17", ["Charity and Love","Holy Ghost","Prayer"], ["comforter","love","peace"]],
      [24, "2027-06-07", "2027-06-13", "June 7–13", "7 – 13 junio", "“Not My Will, but Thine, Be Done”", "Luke 22; John 18", "“No se haga mi voluntad, sino la tuya”", "Lucas 22; Juan 18", ["Grace and Atonement","Jesus Christ","Agency"], ["atonement","will","suffer"]],
      [25, "2027-06-14", "2027-06-20", "June 14–20", "14 – 20 junio", "“It Is Finished”", "Matthew 27; Mark 15; Luke 23; John 19", "“¡Consumado es!”", "Mateo 27; Marcos 15; Lucas 23; Juan 19", ["Jesus Christ","Grace and Atonement","Resurrection"], ["cross","sacrifice","suffer"]],
      [26, "2027-06-21", "2027-06-27", "June 21–27", "21 – 27 junio", "“He Is Risen”", "Matthew 28; Mark 16; Luke 24; John 20–21", "“Ha resucitado”", "Mateo 28; Marcos 16; Lucas 24; Juan 20–21", ["Resurrection","Jesus Christ","Faith"], ["resurrection","risen","witness"]],
      [27, "2027-06-28", "2027-07-04", "June 28–July 4", "28 junio – 4 julio", "“Ye Shall Be Witnesses unto Me”", "Acts 1–5", "“Me seréis testigos”", "Hechos 1–5", ["Leadership","Revelation","Holy Ghost"], ["Holy Ghost","witnesses","called"]],
      [28, "2027-07-05", "2027-07-11", "July 5–11", "5 – 11 julio", "“What Wilt Thou Have Me to Do?”", "Acts 6–9", "“¿Qué quieres que yo haga?”", "Hechos 6–9", ["Repentance","Grace and Atonement","Forgiveness"], ["repent","grace","forgive"]],
      [29, "2027-07-12", "2027-07-18", "July 12–18", "12 – 18 julio", "“The Word of God Grew and Multiplied”", "Acts 10–15", "“La palabra del Señor crecía y se multiplicaba”", "Hechos 10–15", ["Racism and Prejudice","Charity and Love","Covenants"], ["alike","gospel","all men"]],
      [30, "2027-07-19", "2027-07-25", "July 19–25", "19 – 25 julio", "“The Lord Had Called Us for to Preach the Gospel”", "Acts 16–21", "“Dios nos llamaba para que […] anunciásemos el evangelio”", "Hechos 16–21", ["Leadership","Faith","Prayer"], ["preach","teach","prayer"]],
      [31, "2027-07-26", "2027-08-01", "July 26–August 1", "26 julio – 1 agosto", "“Be of Good Cheer … : Thou Hast Testified of Me”", "Acts 22–28", "“Ten ánimo […], has testificado de mí”", "Hechos 22–28", ["Faith","Charity and Love","Prayer"], ["joy","good cheer","prayer"]],
      [32, "2027-08-02", "2027-08-08", "August 2–8", "2 – 8 agosto", "“The Power of God unto Salvation”", "Romans 1–6", "“Poder de Dios para salvación”", "Romanos 1–6", ["Grace and Atonement","Faith","Jesus Christ"], ["salvation","faith","gospel"]],
      [33, "2027-08-09", "2027-08-15", "August 9–15", "9 – 15 agosto", "“Overcome Evil with Good”", "Romans 7–16", "“Vence el mal con el bien”", "Romanos 7–16", ["Agency","Justice and Mercy","Forgiveness"], ["overcome","evil","good"]],
      [34, "2027-08-16", "2027-08-22", "August 16–22", "16 – 22 agosto", "“Be Perfectly Joined Together”", "1 Corinthians 1–7", "“Que estéis perfectamente unidos”", "1 Corintios 1–7", ["Pride and Humility","Charity and Love","Family"], ["contention","pride","one"]],
      [35, "2027-08-23", "2027-08-29", "August 23–29", "23 – 29 agosto", "“Ye Are the Body of Christ”", "1 Corinthians 8–13", "“Vosotros sois el cuerpo de Cristo”", "1 Corintios 8–13", ["Charity and Love","Covenants","Family"], ["charity","body","together"]],
      [36, "2027-08-30", "2027-09-05", "August 30–September 5", "30 agosto – 5 septiembre", "“In Christ Shall All Be Made Alive”", "1 Corinthians 14–16", "“En Cristo todos serán vivificados”", "1 Corintios 14–16", ["Resurrection","Jesus Christ","Faith"], ["resurrection","hope","death"]],
      [37, "2027-09-06", "2027-09-12", "September 6–12", "6 – 12 septiembre", "“Be Ye Reconciled to God”", "2 Corinthians 1–7", "“Reconciliaos con Dios”", "2 Corintios 1–7", ["Forgiveness","Grace and Atonement","Repentance"], ["forgive","forgiven","mercy"]],
      [38, "2027-09-13", "2027-09-19", "September 13–19", "13 – 19 septiembre", "“God Loveth a Cheerful Giver”", "2 Corinthians 8–13", "“Dios ama al dador alegre”", "2 Corintios 8–13", ["Caring for the Poor","Charity and Love","Economic Equality"], ["give","poor","cheerful"]],
      [39, "2027-09-20", "2027-09-26", "September 20–26", "20 – 26 septiembre", "“Walk in the Spirit”", "Galatians", "“Andad en el Espíritu”", "Gálatas", ["Holy Ghost","Agency","Grace and Atonement"], ["Spirit","faith","works"]],
      [40, "2027-09-27", "2027-10-03", "September 27–October 3", "27 septiembre – 3 octubre", "“Gather Together in One All Things in Christ”", "Ephesians", "“Reunir todas las cosas en Cristo”", "Efesios", ["Covenants","Jesus Christ","Family"], ["gather","covenant","one"]],
      [41, "2027-10-04", "2027-10-10", "October 4–10", "4 – 10 octubre", "“I Can Do All Things Through Christ Which Strengtheneth Me”", "Philippians; Colossians", "“Todo lo puedo en Cristo que me fortalece”", "Filipenses; Colosenses", ["Faith","Grace and Atonement","Prayer"], ["strengthen","peace","joy"]],
      [42, "2027-10-11", "2027-10-17", "October 11–17", "11 – 17 octubre", "“Perfect That Which Is Lacking in Your Faith”", "1 and 2 Thessalonians", "“Complet[a] lo que falta a [tu] fe”", "1 y 2 Tesalonicenses", ["Faith","Repentance","Identity and Divine Potential"], ["faith","perfect","lack"]],
      [43, "2027-10-18", "2027-10-24", "October 18–24", "18 – 24 octubre", "“Be Thou an Example of the Believers”", "1 and 2 Timothy; Titus; Philemon", "“Sé ejemplo de los creyentes”", "1 y 2 Timoteo; Tito; Filemón", ["Leadership","Charity and Love","Covenants"], ["example","believe","teacher"]],
      [44, "2027-10-25", "2027-10-31", "October 25–31", "25 – 31 octubre", "“Come Boldly unto the Throne of Grace”", "Hebrews 1–6", "“Acerquémonos […] confiadamente al trono de la gracia”", "Hebreos 1–6", ["Jesus Christ","Grace and Atonement","Prayer"], ["grace","mercy","priest"]],
      [45, "2027-11-01", "2027-11-07", "November 1–7", "1 – 7 noviembre", "“An High Priest of Good Things to Come”", "Hebrews 7–13", "“Sumo sacerdote de las cosas buenas por venir”", "Hebreos 7–13", ["Covenants","Jesus Christ","Grace and Atonement"], ["priest","covenant","offering"]],
      [46, "2027-11-08", "2027-11-14", "November 8–14", "8 – 14 noviembre", "“Be Ye Doers of the Word, and Not Hearers Only”", "James", "“Sed hacedores de la palabra, y no tan solamente oidores”", "Santiago", ["Faith","Agency","Charity and Love"], ["faith","works","doers"]],
      [47, "2027-11-15", "2027-11-21", "November 15–21", "15 – 21 noviembre", "“Rejoice with Joy Unspeakable and Full of Glory”", "1 and 2 Peter", "“Alegr[aos] con gozo inefable y glorificado”", "1 y 2 Pedro", ["Faith","The Divine Beauty of Imperfection","Grace and Atonement"], ["trial","hope","joy"]],
      [48, "2027-11-22", "2027-11-28", "November 22–28", "22 – 28 noviembre", "“God Is Love”", "1–3 John; Jude", "“Dios es amor”", "1–3 Juan; Judas", ["Charity and Love","Jesus Christ","Faith"], ["love","witness","eternal life"]],
      [49, "2027-11-29", "2027-12-05", "November 29–December 5", "29 noviembre – 5 diciembre", "“Glory, and Power, Be unto … the Lamb For Ever”", "Revelation 1–5", "“Al Cordero, sean […] la gloria y el poder, para siempre jamás”", "Apocalipsis 1–5", ["Jesus Christ","Resurrection","Faith"], ["glory","power","throne"]],
      [50, "2027-12-06", "2027-12-12", "December 6–12", "6 – 12 diciembre", "“They Overcame … by the Blood of the Lamb”", "Revelation 6–14", "“Han vencido por medio de la sangre del Cordero”", "Apocalipsis 6–14", ["Grace and Atonement","Faith","Identity and Divine Potential"], ["overcome","blood","victory"]],
      [51, "2027-12-13", "2027-12-19", "December 13–19", "13 – 19 diciembre", "“He That Overcometh Shall Inherit All Things”", "Revelation 15–22", "“El que venciere heredará todas las cosas”", "Apocalipsis 15–22", ["Resurrection","Covenants","Faith"], ["overcome","inherit","glory"]],
      [52, "2027-12-20", "2027-12-26", "December 20–26", "20 – 26 diciembre", "“Good Tidings of Great Joy”", "Christmas", "“Nuevas de gran gozo”", "Navidad", ["Jesus Christ","Family","Charity and Love"], ["joy","born","child"]]
    ] }
  ];
  var TOPIC_ES = {
    'Faith': 'Fe', 'Jesus Christ': 'Jesucristo', 'Grace and Atonement': 'Gracia y Expiación',
    'Prayer': 'Oración', 'Holy Ghost': 'Espíritu Santo', 'Covenants': 'Convenios',
    'Repentance': 'Arrepentimiento', 'Forgiveness': 'Perdón', 'Charity and Love': 'Caridad y amor',
    'Agency': 'Albedrío', 'Justice and Mercy': 'Justicia y misericordia', 'Revelation': 'Revelación',
    'Identity and Divine Potential': 'Identidad y potencial divino',
    'Women in the Book of Mormon': 'Las mujeres en el Libro de Mormón', 'Leadership': 'Liderazgo',
    'War and Peace': 'Guerra y paz', 'Pride and Humility': 'Orgullo y humildad', 'Baptism': 'Bautismo',
    'Resurrection': 'Resurrección', 'Family': 'Familia',
    'Spiritual Language & Idiolects': 'Lenguaje espiritual e idiolectos',
    'The Divine Beauty of Imperfection': 'La belleza divina de la imperfección',
    'Caring for the Poor': 'Cuidar de los pobres', 'Neglecting the Poor': 'Desatender a los pobres',
    'Racism and Prejudice': 'Racismo y prejuicios', 'Economic Equality': 'Igualdad económica'
  };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function byStart(a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; }
  function buildYear(y) {
    return y.weeks.map(function (r) {
      return { id: y.year + '-' + pad(r[0]), year: y.year, yearName: y.name, slug: y.slug, n: r[0],
        start: r[1], end: r[2], dates: [r[3], r[4]], title: [r[5], r[7]], reading: [r[6], r[8]],
        topics: r[9], terms: r[10] };
    }).sort(byStart);
  }
  var ALL = [];
  YEARS.forEach(function (y) { y.list = buildYear(y); ALL = ALL.concat(y.list); });
  ALL.sort(byStart);
  ALL.forEach(function (w, i) { w.index = i; });

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function currentWeek(iso) {
    iso = iso || todayISO();
    for (var i = 0; i < ALL.length; i++) if (ALL[i].start <= iso && iso <= ALL[i].end) return ALL[i];
    return null;
  }
  function nearestWeek(iso) {
    iso = iso || todayISO();
    var cur = currentWeek(iso);
    if (cur) return cur;
    var pick = ALL[0];
    for (var i = 0; i < ALL.length; i++) if (ALL[i].start <= iso) pick = ALL[i];
    return pick;
  }
  function lessonUrl(w, lang) { return WORKS + w.slug + '/' + pad(w.n) + '?lang=' + (lang === 'es' ? 'spa' : 'eng'); }
  function allResourcesUrl(lang) { return 'https://www.churchofjesuschrist.org/study/come-follow-me?lang=' + (lang === 'es' ? 'spa' : 'eng'); }

  var api = { years: YEARS, weeks: ALL, topicEs: TOPIC_ES, todayISO: todayISO, currentWeek: currentWeek,
    nearestWeek: nearestWeek, lessonUrl: lessonUrl, allResourcesUrl: allResourcesUrl };

  /* ---------------- Page section ---------------- */
  function init(api) {
    var panel = document.getElementById('cfmPanel');
    var grid = document.querySelector('#home .v12-choice-grid');
    if (!panel && !grid) return;
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
      });
    };
    var isEs = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
    var L = function (en, sp) { return isEs() ? sp : en; };
    var lang = function () { return isEs() ? 'es' : 'en'; };
    var byId = function (id) {
      for (var i = 0; i < api.weeks.length; i++) if (api.weeks[i].id === id) return api.weeks[i];
      return null;
    };
    var selected = api.nearestWeek().id;
    var cta = null;

    function options(w) {
      var k = isEs() ? 1 : 0, out = '';
      var years = api.years.slice().sort(function (a, b) {
        return a.year === w.year ? -1 : b.year === w.year ? 1 : a.year - b.year;
      });
      years.forEach(function (y) {
        out += '<optgroup label="' + esc(y.year + ' · ' + y.name[k]) + '">';
        y.list.forEach(function (x) {
          out += '<option value="' + x.id + '"' + (x.id === w.id ? ' selected' : '') + '>' +
            esc(y.year + ' · ') + L('Week ', 'Semana ') + x.n + ' · ' + esc(x.dates[k]) + ' · ' + esc(x.reading[k]) + '</option>';
        });
        out += '</optgroup>';
      });
      return out;
    }

    function render() {
      if (!panel) return;
      var w = byId(selected) || api.nearestWeek();
      selected = w.id;
      var cur = api.currentWeek();
      var k = isEs() ? 1 : 0;
      var topicName = function (name) { return isEs() ? (api.topicEs[name] || name) : name; };
      var html = '<h2>' + L('Come Follow Me', 'Ven, sígueme') + '</h2>' +
        '<p class="muted dd-cfm-intro">' + L('Come Follow Me gives the Church’s lesson for the week. Pick a topic or a search word to study the same theme in the Book of Mormon.', 'Ven, sígueme da la lección de la Iglesia de la semana. Elige un tema o una palabra para estudiar el mismo tema en el Libro de Mormón.') + '</p>' +
        '<p class="muted dd-cfm-yearnote">' + L('Courses: ', 'Cursos: ') + esc(api.years.map(function (y) { return y.year + ' ' + y.name[k]; }).join(' · ')) + L('. The week list is grouped by year and course.', '. La lista de semanas se agrupa por año y curso.') + '</p>' +
        '<div class="dd-cfm-card">' +
          '<div class="dd-cfm-kicker">' + (cur && cur.id === w.id ? L('This week', 'Esta semana') : L('Come Follow Me', 'Ven, sígueme')) + ' · ' + esc(w.year + ' · ' + w.yearName[k]) + '</div>' +
          '<div class="dd-cfm-dates">' + L('Week ', 'Semana ') + w.n + L(' of 52', ' de 52') + ' · ' + esc(w.dates[k]) + '</div>' +
          '<h3 class="dd-cfm-title">' + esc(w.title[k]) + '</h3>' +
          (w.reading[k] && w.reading[k] !== w.title[k] ? '<p class="dd-cfm-reading"><span>' + L('Reading', 'Lectura') + '</span> ' + esc(w.reading[k]) + '</p>' : '') +
          '<a class="dd-cfm-official" href="' + api.lessonUrl(w, lang()) + '" target="_blank" rel="noopener">' + L('Open this week’s lesson at ChurchofJesusChrist.org ↗', 'Abrir la lección de esta semana en ChurchofJesusChrist.org ↗') + '</a>' +
        '</div>' +
        '<div class="dd-cfm-rel">' +
          '<h4>' + L('Study this theme in DeepDive', 'Estudia este tema en DeepDive') + '</h4>' +
          '<p class="dd-cfm-sub">' + L('Book of Mormon topics', 'Temas del Libro de Mormón') + '</p>' +
          '<div class="dd-cfm-chips">' + w.topics.map(function (name) {
            return '<button type="button" class="dd-cfm-chip dd-cfm-topic" data-topic="' + esc(name) + '"><span aria-hidden="true">✦</span> ' + esc(topicName(name)) + '</button>';
          }).join('') + '</div>' +
          '<p class="dd-cfm-sub">' + L('Search the Book of Mormon', 'Buscar en el Libro de Mormón') + '</p>' +
          '<div class="dd-cfm-chips">' + w.terms.map(function (q) {
            return '<button type="button" class="dd-cfm-chip dd-cfm-search" data-q="' + esc(q) + '"><span aria-hidden="true">⌕</span> ' + esc(q) + '</button>';
          }).join('') + '</div>' +
          '<p class="dd-cfm-note">' + L('The search looks for these English words in the 2013 English edition.', 'La búsqueda usa estas palabras en inglés de la edición inglesa de 2013.') + '</p>' +
        '</div>' +
        '<div class="dd-cfm-controls">' +
          '<button type="button" id="ddCfmPrev" class="dd-cfm-nav"' + (w.index === 0 ? ' disabled' : '') + '>' + L('← Previous', '← Anterior') + '</button>' +
          '<select id="ddCfmPick" aria-label="' + L('Choose a week', 'Elige una semana') + '">' + options(w) + '</select>' +
          '<button type="button" id="ddCfmNext" class="dd-cfm-nav"' + (w.index === api.weeks.length - 1 ? ' disabled' : '') + '>' + L('Next →', 'Siguiente →') + '</button>' +
        '</div>' +
        '<div class="dd-cfm-foot">' +
          (!cur || cur.id !== w.id ? '<button type="button" id="ddCfmToday" class="dd-cfm-today">' + L('Go to this week', 'Ir a esta semana') + '</button>' : '') +
          '<a class="dd-cfm-more" href="' + api.allResourcesUrl(lang()) + '" target="_blank" rel="noopener">' + L('All Come Follow Me resources ↗', 'Todos los recursos de Ven, sígueme ↗') + '</a>' +
        '</div>';
      panel.innerHTML = html;
      var prev = panel.querySelector('#ddCfmPrev'), next = panel.querySelector('#ddCfmNext'), pick = panel.querySelector('#ddCfmPick');
      if (prev) prev.onclick = function () { go(-1, 'ddCfmPrev'); };
      if (next) next.onclick = function () { go(1, 'ddCfmNext'); };
      if (pick) pick.onchange = function () { selected = pick.value; render(); if (window.ddReveal && panel) window.ddReveal(panel, true); };
      var today = panel.querySelector('#ddCfmToday');
      if (today) today.onclick = function () {
        selected = api.nearestWeek().id;
        render();
        if (window.ddReveal && panel) window.ddReveal(panel, true);
        var p = panel.querySelector('#ddCfmPick');
        if (p) try { p.focus(); } catch (e) {}
      };
      panel.querySelectorAll('.dd-cfm-topic').forEach(function (b) {
        b.onclick = function () { openTopic(b.getAttribute('data-topic')); };
      });
      panel.querySelectorAll('.dd-cfm-search').forEach(function (b) {
        b.onclick = function () { runSearch(b.getAttribute('data-q')); };
      });
    }

    function go(delta, focusId) {
      var w = byId(selected) || api.nearestWeek();
      var x = api.weeks[w.index + delta];
      if (!x) return;
      selected = x.id;
      render();
      var b = panel && panel.querySelector('#' + focusId);
      if (b && !b.disabled) try { b.focus(); } catch (e) {}
      if (window.ddReveal && panel) window.ddReveal(panel, true);
    }

    /* Open a DeepDive topic study page for the week's theme. */
    function openTopic(name) {
      if (typeof window.tab === 'function') window.tab('explore');
      if (typeof window.study === 'function') window.study(name);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    }

    /* Run the app's full-text search for a week's word or phrase. */
    function runSearch(q) {
      if (typeof window.tab === 'function') window.tab('search');
      var inp = document.getElementById('searchInput');
      if (inp) inp.value = q;
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      setTimeout(function () { var b = document.getElementById('searchBtn'); if (b) b.click(); }, 50);
    }

    function labelCta() {
      if (!cta) return;
      var w = api.nearestWeek();
      var cur = api.currentWeek();
      var k = isEs() ? 1 : 0;
      cta.innerHTML = '<span class="dd-cfm-cta-ico" aria-hidden="true">✝</span> <strong>' + L('Come Follow Me', 'Ven, sígueme') + '</strong> · ' +
        (cur ? L('this week', 'esta semana') : L('latest week', 'última semana')) + ' · ' + w.year + ': ' + esc(w.reading[k]) + ' →';
      cta.setAttribute('aria-label', L('Open Come Follow Me', 'Abrir Ven, sígueme'));
    }

    if (grid) {
      cta = document.createElement('button');
      cta.type = 'button'; cta.id = 'ddCfmCta'; cta.className = 'dd-cfm-cta';
      grid.after(cta);
      cta.onclick = function () {
        if (typeof window.tab === 'function') window.tab('cfm');
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      };
    }
    render();
    labelCta();
    var langBtn = document.getElementById('v12Language');
    if (langBtn) langBtn.addEventListener('click', function () {
      setTimeout(function () { render(); labelCta(); }, 140);
    });
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined') init(api);
  return api;
});
