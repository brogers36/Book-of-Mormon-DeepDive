/* DeepDive: "The Savior in different languages" — an explorable section for the
   comparative study of 125 languages and language varieties (2 October 2026).
   The data part also loads in Node for tests. The UI part renders the hub, the report
   chapters, the 125-language explorer, and a Go back button on every view. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DeepDiveSavior = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* Spanish report text, notes, references and per-language fields live in savior-study-es.js. */
  var ES = (typeof window !== 'undefined' && window.DeepDiveSaviorEs) ||
    (typeof module === 'object' && module.exports ? (function () { try { return require('./savior-study-es.js'); } catch (e) { return {}; } })() : {});

  /* One row per language variety:
     [language, region, form, transliteration, literal gloss, strategy, source, confidence, IPA, breakdown].
     Source: "The Savior in different languages", comparative study, 2 October 2026. */
  var RAW = [
    ["English","Europe","Savior","savior","one who saves","Agentive one who saves","WT","high","/ˈseɪvjər/","save + -er; agent noun “one who saves.”"],
    ["Spanish","Europe","Salvador","salvador","savior / redeemer","Salvation or redeemer","WT/DCC","high","/salβaˈðoɾ/","salva- “save” + -dor “agent”; historically a Romance agent noun."],
    ["Portuguese","Europe","Salvador","salvador","savior / redeemer","Salvation or redeemer","WT","high","/sawvaˈdoʁ/","salva- “save” + -dor “agent.”"],
    ["Catalan","Europe","Salvador","salvador","savior","Salvation or redeemer","WT","high","/səlβəˈðo/","salva- “save” + -dor “agent.”"],
    ["Galician","Europe","Salvador","salvador","savior","Salvation or redeemer","WT","high","/salβaˈðoɾ/","salva- “save” + -dor “agent.”"],
    ["French","Europe","Sauveur","sauveur","one who saves","Agentive one who saves","WT/DCC","high","/soˈvœʁ/","sauv- “save” + -eur “agent.”"],
    ["Italian","Europe","Salvatore","salvatore","savior / redeemer","Salvation or redeemer","LR","high","/salvaˈtoːre/","salva- “save” + -tore “agent.”"],
    ["Sardinian","Europe","Sarbadore","sarbadore","savior","Salvation or redeemer","LR","medium","/sarbadore/","Sarbadore centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Occitan","Europe","Salvador","salvador","savior","Salvation or redeemer","LR","medium","/salvador/","Salvador centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Romanian","Europe","Mântuitor","mântuitor","redeemer / savior","Salvation or redeemer","WT/DCC","high","/mɨntuˈitor/","mântui- “redeem/save” + -tor “agent.”"],
    ["Latin","Europe","Salvator","salvator","savior","Salvation or redeemer","WT","high","/salˈwaːtor/","salvā- “save” + -tor “agent.”"],
    ["German","Europe","Heiland","heiland","one who brings salvation","Salvation or redeemer","DCC","high","/ˈhaɪ̯lant/","heil “salvation/health” + -and, an inherited agentive formation."],
    ["Dutch","Europe","Verlosser","verlosser","redeemer / liberator","Salvation or redeemer","LR","medium","/vərˈlɔsər/","verlos- “redeem/release” + -er “agent.”"],
    ["Afrikaans","Africa","Verlosser","verlosser","redeemer / savior","Salvation or redeemer","LR","medium","/fərˈlɔsər/","verlos- “redeem/release” + -er “agent.”"],
    ["Danish","Europe","Frelser","frelser","one who saves","Agentive one who saves","LR","medium","/frelser/","Frelser is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Norwegian","Europe","Frelser","frelser","one who saves","Agentive one who saves","DCC","high","/ˈfreːlsər/","frel- “save/free” + -ser “agent.”"],
    ["Swedish","Europe","Frälsare","frälsare","one who saves","Agentive one who saves","WT/DCC","high","/ˈfrɛlːsare/","fräls- “save” + -are “agent.”"],
    ["Icelandic","Europe","Frelsari","frelsari","one who saves","Agentive one who saves","DCC","high","/ˈfrɛlsarɪ/","frels- “save/free” + -ari “agent.”"],
    ["Faroese","Europe","Frelsari","frelsari","one who saves","Agentive one who saves","LR","medium","/frelsari/","Frelsari is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Finnish","Europe","Vapahtaja","vapahtaja","one who makes free / saves","Agentive one who saves","LR","medium","/ˈʋɑpɑhtɑjɑ/","vapaht- “save/free” + -aja “agent.”"],
    ["Estonian","Europe","Päästja","päästja","one who saves","Agentive one who saves","WT","high","/ˈpæːstjɑ/","pääst- “save/free” + -ja “agent.”"],
    ["Latvian","Europe","Pestītājs","pestītājs","redeemer / savior","Salvation or redeemer","WT","high","/ˈpɛstiːtaːjs/","pestī- “save” + -tājs “agent.”"],
    ["Lithuanian","Europe","Išganytojas","išganytojas","one who brings salvation","Salvation or redeemer","LR","medium","/iganjtodʒas/","Išganytojas centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Polish","Europe","Zbawiciel","zbawiciel","savior / redeemer","Salvation or redeemer","WT/DCC","high","/ˈzbavʲit͡ɕɛl/","zbaw- “save” + -iciel “agent/nominalizer.”"],
    ["Czech","Europe","Spasitel","spasitel","savior","Deliverer or liberator","WT","high","/ˈspasɪtɛl/","spas- “save” + -itel “agent.”"],
    ["Slovak","Europe","Spasiteľ","spasiteľ","savior","Deliverer or liberator","DCC","high","/ˈspasiːtɛl/","spas- “save” + -iteľ “agent.”"],
    ["Slovenian","Europe","Odrešenik","odrešenik","redeemer / savior","Salvation or redeemer","LR","medium","/odreenik/","Odrešenik centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Croatian","Europe","Spasitelj","spasitelj","savior","Deliverer or liberator","DCC","high","/spasǐtɛʎ/","spas- “save” + -itelj “agent.”"],
    ["Serbian","Europe","Спаситељ","spasitelj","savior","Deliverer or liberator","LR","medium","/spasiteldʒ/","Спаситељ centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Bulgarian","Europe","Спасител","spasitel","savior","Deliverer or liberator","BT","medium","/spasitel/","Спасител centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Macedonian","Europe","Спасител","spasitel","savior","Deliverer or liberator","WT","high","/spasitel/","Спасител centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Russian","Europe","Спаситель","spasitel","savior","Deliverer or liberator","WT/DCC","high","/spɐˈsʲitʲɪlʲ/","spas- “save” + -itelʲ “agent.”"],
    ["Ukrainian","Europe","Спаситель","spasytel","savior","Deliverer or liberator","WT","high","/spɐsɪˈtɛlʲ/","spas- “save” + -ytelʲ “agent.”"],
    ["Belarusian","Europe","Збаўца","zbawca","savior","Salvation or redeemer","WT","high","/zbawca/","Збаўца centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Greek","Europe","Σωτήρας","sotíras","savior","Agentive one who saves","LR","medium","/soˈtiras/","sōtēr “savior”; agent noun from the root “save.”"],
    ["Albanian","Europe","Shpëtimtar","shpëtimtar","savior / deliverer","Deliverer or liberator","DCC","high","/ʃpəˈtimtaɾ/","shpët- “save/escape” + -imtar “agent.”"],
    ["Hungarian","Europe","Megváltó","megváltó","redeemer","Salvation or redeemer","DCC","high","/ˈmɛɡvaːltoː/","meg- “completely” + vált- “redeem/change” + -ó nominalizer."],
    ["Basque","Europe","Salbatzaile","salbatzaile","savior","Agentive one who saves","LR","medium","/salbatzaile/","Salbatzaile is analyzed as an agentive or nominalized expression meaning “one who savior”; segmentation is provisional."],
    ["Irish","Europe","Slánaitheoir","slánaitheoir","one who saves","Agentive one who saves","LR","medium","/slnaitheoir/","Slánaitheoir is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Welsh","Europe","Gwaredwr","gwaredwr","deliverer / liberator","Deliverer or liberator","LR","medium","/gwaredwr/","Gwaredwr centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Scottish Gaelic","Europe","Slànaighear","slànaighear","one who saves","Agentive one who saves","LR","medium","/slnaighear/","Slànaighear is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Maltese","Europe","Salvatur","salvatur","savior","Salvation or redeemer","WT","high","/salvatur/","Salvatur centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Arabic","Middle East","مُخَلِّص","muḵalliṣ","one who saves / redeems","Agentive one who saves","WT","high","/muˈxalːisˤ/","m- + ḵalliṣ “redeem/save”; active-participant pattern."],
    ["Classical Syriac","Middle East","ܦܳܪܽܘܩܳܐ","pāruqā","savior / deliverer","Deliverer or liberator","LR","high","/paːˈruːqaː/","ܦܳܪܽܘܩܳܐ pāruqā is lexically glossed “savior, deliverer”; it foregrounds release or deliverance."],
    ["Hebrew","Middle East","מוֹשִׁיעַ","mōshíaʿ","one who saves","Agentive one who saves","WT","high","/moˈʃi.aʕ/","mōšīaʿ, a causative participle from y-š-ʿ “save.”"],
    ["Persian","Middle East","نجات‌دهنده","nejāt-dahande","one who delivers / saves","Deliverer or liberator","LR","medium","/neʒɑːt dɑːˈhænde/","nejāt “rescue” + dahande “giver.”"],
    ["Turkish","Middle East","Kurtarıcı","kurtarıcı","one who rescues","Agentive one who saves","LR","medium","/kuɾtɑˈɾɯd͡ʒɯ/","kurtar- “rescue” + -ıcı “agent.”"],
    ["Armenian","Caucasus","Փրկիչ","Pʻrkičʻ","savior","Deliverer or liberator","WT","high","/pʰɾkiˈt͡ʃʰ/","Փրկիչ centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Georgian","Caucasus","მხსნელი","mkhsneli","one who saves","Agentive one who saves","LR","medium","/mkhsneli/","მხსნელი is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Azerbaijani","Caucasus","Xilaskar","xilaskar","savior / redeemer","Salvation or redeemer","LR","medium","/xilaskar/","Xilaskar centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Kazakh","Central Asia","Құтқарушы","qūтqarūshy","one who rescues","Agentive one who saves","LR","medium","/qqarʃj/","Құтқарушы is analyzed as an agentive or nominalized expression meaning “one who rescues”; segmentation is provisional."],
    ["Uzbek","Central Asia","Najotkor","najotkor","savior","Salvation or redeemer","LR","medium","/nadʒotkor/","Najotkor centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Tajik","Central Asia","Наҷотдиҳанда","naҷotdihanda","one who saves","Agentive one who saves","LR","medium","/naotdihanda/","Наҷотдиҳанда is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Swahili","Africa","Mwokozi","mwokozi","one who saves","Agentive one who saves","GB/BT","high","/mwoˈkozi/","m- + okoa “save” + -zi “agent.”"],
    ["Amharic","Africa","አዳኝ","adanɨ","savior / deliverer","Deliverer or liberator","BT","medium","/adan/","አዳኝ centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Tigrinya","Africa","መድኃኒ","medḥāni","savior / healer","Salvation or redeemer","LR","medium","/medni/","መድኃኒ centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Somali","Africa","Badbaadiye","badbaadiye","one who saves","Agentive one who saves","LR","medium","/badbaːˈdi.je/","badbaadi “save” + -ye “agent/nominalizer.”"],
    ["Oromo","Africa","Fayyisaa","fayyisaa","one who saves / gives life","Agentive one who saves","LR","medium","/fajjisaa/","Fayyisaa is analyzed as an agentive or nominalized expression meaning “one who saves / gives life”; segmentation is provisional."],
    ["Hausa","Africa","Mai Ceto","mai ceto","one who saves","Agentive one who saves","BT","medium","/mai ceto/","Mai Ceto is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Yoruba","Africa","Olùgbàlà","olùgbàlà","one who rescues","Agentive one who saves","LR","medium","/o.lù.ɡ͡bà.lá/","olù- “one who” + gbàlà “rescue.”"],
    ["Igbo","Africa","Onye nzọpụta","onye nzọpụta","one who saves","Agentive one who saves","LR","medium","/onje nzpta/","onye “person/one who” + nzọpụta “salvation.”"],
    ["Akan","Africa","Gyefo","gyefo","savior / redeemer","Salvation or redeemer","LR","medium","/gjefo/","gye “save” + -fo “person/agent.”"],
    ["Zulu","Africa","Msindisi","msindisi","savior","Salvation or redeemer","LR","medium","/msinˈdisi/","m- + sindis- “save” + -i “agent.”"],
    ["Xhosa","Africa","Msindisi","msindisi","savior","Salvation or redeemer","LR","medium","/msinˈdisi/","m- + sindis- “save” + -i “agent.”"],
    ["Sesotho","Africa","Mopholosi","mopholosi","one who saves","Agentive one who saves","LR","medium","/mɔpʰoˈlɔsi/","mo- “person” + pholosi “one who saves.”"],
    ["Shona","Africa","Muponesi","muponesi","one who saves","Agentive one who saves","LR","medium","/mu.pɔˈnesi/","mu- “person/agent” + pone- “save” + -si."],
    ["Kinyarwanda","Africa","Umukiza","umukiza","savior","Salvation or redeemer","LR","medium","/umuˈkiza/","umu- “person” + kiza “save.”"],
    ["Luganda","Africa","Omulokozi","omulokozi","one who saves","Agentive one who saves","LR","medium","/omu.loˈkozi/","omu- “person” + lokoza “save.”"],
    ["Lingala","Africa","Mobikisi","mobikisi","one who saves","Agentive one who saves","LR","medium","/mo.biˈkisi/","mo- “person” + bikisa “save.”"],
    ["Malagasy","Africa","Mpamonjy","mpamonjy","one who saves","Agentive one who saves","WT","high","/mpaˈmun͡d͡ʒi/","mp- agentive prefix + amonjy “save/help.”"],
    ["Hindi","South Asia","उद्धारकर्ता","uddhārkartā","one who redeems / saves","Salvation or redeemer","LR","medium","/ʊd̪ːʱɑːɾˈkəɾt̪ɑː/","uddhār “deliverance” + kartā “doer.”"],
    ["Bengali","South Asia","ত্রাণকর্তা","trāṇkartā","one who rescues","Agentive one who saves","LR","medium","/t̪ɾɑːɳˈkɔɾt̪ɑː/","trāṇ “rescue” + kartā “doer.”"],
    ["Marathi","South Asia","तारणहार","tāraṇhār","savior / redeemer","Salvation or redeemer","LR","medium","/t̪ɑːɾəɳˈɦɑːɾ/","tāraṇ “rescue” + hār “one who.”"],
    ["Gujarati","South Asia","ઉદ્ધારક","uddhārak","redeemer","Salvation or redeemer","LR","medium","/uddhrak/","uddhār “deliverance” + -ak nominalizer."],
    ["Punjabi","South Asia","ਮੁਕਤੀਦਾਤਾ","muktīdātā","giver of liberation","Salvation or redeemer","LR","medium","/mʊkt̪iˈd̪ɑːt̪ɑː/","mukti “liberation” + dātā “giver.”"],
    ["Nepali","South Asia","उद्धारकर्ता","uddhārkartā","one who redeems","Salvation or redeemer","LR","medium","/uddhrkart/","उद्धारकर्ता centers salvation or redemption rather than a bare rescue verb; internal segmentation is language-specific."],
    ["Sinhala","South Asia","ගැළවුම්කාරයා","gæḷavumkāraya","savior","Agentive one who saves","LR","medium","/gavumkraja/","ගැළවුම්කාරයා is analyzed as an agentive or nominalized expression meaning “one who savior”; segmentation is provisional."],
    ["Tamil","South Asia","இரட்சகர்","iraṭcakar","savior","Salvation or redeemer","LR","medium","/iɾaʈ͡ʂaɡaɾ/","iraṭc- “save” + -akar agentive ending."],
    ["Telugu","South Asia","రక్షకుడు","rakṣakuḍu","protector / savior","Agentive one who saves","LR","medium","/rakakuu/","రక్షకుడు is analyzed as an agentive or nominalized expression meaning “one who protector / savior”; segmentation is provisional."],
    ["Kannada","South Asia","ರಕ್ಷಕ","rakṣaka","protector / savior","Agentive one who saves","LR","medium","/rakaka/","ರಕ್ಷಕ is analyzed as an agentive or nominalized expression meaning “one who protector / savior”; segmentation is provisional."],
    ["Malayalam","South Asia","രക്ഷകൻ","rakṣakan","savior","Agentive one who saves","LR","medium","/rakakan/","രക്ഷകൻ is analyzed as an agentive or nominalized expression meaning “one who savior”; segmentation is provisional."],
    ["Urdu","South Asia","نجات دہندہ","nijāt-dahinda","one who delivers","Deliverer or liberator","LR","medium","/nidʒt-dahinda/","نجات دہندہ centers delivery, release, or liberation; internal segmentation is language-specific."],
    ["Sanskrit","South Asia","त्राता","trātā","one who protects / saves","Agentive one who saves","LR","medium","/trt/","त्राता is analyzed as an agentive or nominalized expression meaning “one who protects / saves”; segmentation is provisional."],
    ["Indonesian","Southeast Asia","Juruselamat","juruselamat","savior","Salvation or redeemer","WT","high","/d͡ʒuɾu.səˈlamat/","juru “specialist/person responsible for” + selamat “safe/salvation.”"],
    ["Malay","Southeast Asia","Penyelamat","penyelamat","one who saves","Agentive one who saves","WT","high","/pəɲəˈlamat/","peN- agentive prefix + selamat “safe/salvation.”"],
    ["Javanese","Southeast Asia","Juru Slamet","juru slamet","one who saves","Agentive one who saves","LR","medium","/dʒuru slamet/","Juru Slamet is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Tagalog","Southeast Asia","Tagapagligtas","tagapagligtas","one who saves","Agentive one who saves","WT","high","/tɐˌpɐɡlɪɡˈtɐs/","tagapag- “one who causes/does” + ligtas “safe/save.”"],
    ["Cebuano","Southeast Asia","Manunubos","manunubos","redeemer","Salvation or redeemer","WT","high","/mɐnuˈnʊbos/","manu- agentive pattern + tubos “redeem”; lexicalized form."],
    ["Ilocano","Southeast Asia","Mangisalakan","mangisalakan","one who saves","Agentive one who saves","WT","high","/mɐŋi.sɐˈlɐkɐn/","mangi- agentive prefix + salakan “save/rescue.”"],
    ["Hiligaynon","Southeast Asia","Manluluwas","manluluwas","one who saves","Agentive one who saves","LR","medium","/manluluwas/","Manluluwas is analyzed as an agentive or nominalized expression meaning “one who saves”; segmentation is provisional."],
    ["Vietnamese","Southeast Asia","Đấng Cứu Thế","đấng cứu thế","world savior / messiah","World-saver compound","LR","medium","/ɗɐŋ kuː˧˥ teː˧/","đấng “honored being” + cứu thế “save world.”"],
    ["Thai","Southeast Asia","พระผู้ช่วยให้รอด","phra phū chūai hai rōt","holy one who helps to save","World-saver compound","BT","medium","/phra ph tʃai hai rt/","พระผู้ช่วยให้รอด is a multi-part honorific or compound whose components express a savior, scope, or sacred status."],
    ["Lao","Southeast Asia","ພຣະຜູ້ໂຜດ","phra phū phōt","holy one who saves","World-saver compound","BT","medium","/phra ph pht/","ພຣະຜູ້ໂຜດ is a multi-part honorific or compound whose components express a savior, scope, or sacred status."],
    ["Khmer","Southeast Asia","ព្រះអង្គសង្គ្រោះ","preah ang sangkruoh","holy one who rescues","World-saver compound","BT","medium","/preah aŋ saŋkruoh/","ព្រះអង្គសង្គ្រោះ is a multi-part honorific or compound whose components express a savior, scope, or sacred status."],
    ["Burmese","Southeast Asia","ကယ်တင်ရှင်","kယ်တင်ရှင်","savior","Agentive one who saves","BT","medium","/kɛ̀ tɪ̀ɰ̃ ʃɪ̀ɰ̃/","ကယ်တင်ရှင် is analyzed as an agentive or nominalized expression meaning “one who savior”; segmentation is provisional."],
    ["Mandarin Chinese","East Asia","救世主","jiùshìzhǔ","world-saving master","World-saver compound","WT","high","/tɕjòʊ̯.ʂɻ̩́.tʂʊ̀/","救 “save” + 世 “world” + 主 “lord/master.”"],
    ["Cantonese","East Asia","救世主","gau3 sai3 zyu2","world-saving master","World-saver compound","WT","high","/gau˧˥ sai˧˥ t͡syː˧˥/","救 “save” + 世 “world” + 主 “lord/master.”"],
    ["Japanese","East Asia","救世主","kyūseishu","world-saving master","World-saver compound","WT","high","/kʲɯːseːɕɯ/","救 “save” + 世 “world” + 主 “lord/master.”"],
    ["Korean","East Asia","구세주","guseju","world-saving lord","World-saver compound","WT","high","/ku.se.d͡ʑu/","구 “save” + 세 “world” + 주 “lord.”"],
    ["Mongolian","East Asia","Аврагч","avrāгч","one who saves","Agentive one who saves","LR","medium","/aʋ.raɡt͡ʃ/","avra- “save” + -gč “agent.”"],
    ["Tibetan","East Asia","སྐྱབས་མགོན","skyabs mgon","protector / refuge-lord","Refuge or protector","LR","high","/skjabs mgon/","skyabs “refuge/protection” + mgon “lord/protector”; a role-based “refuge-lord,” not merely a generic rescue agent."],
    ["Coptic","Africa","ⲥⲱⲧⲏⲣ","sōtēr","savior / giver of salvation","Sacred loan or title","LR","high","/soˈteːr/","ⲥⲱⲧⲏⲣ sōtēr is a Greek-derived ecclesiastical noun/title, cross-referenced with Greek σωτήρ “savior.”"],
    ["Hawaiian","Oceania","Hoʻōla","ho‘ōla","one who causes life/healing","Healer or life-giver","WT/BT","high","/ho.ʔˈoː.la/","hoʻo- causative + ola “life/health”; “make alive, heal, save.”"],
    ["Māori","Oceania","Kaiwhakaora","kaiwhakaora","one who causes life / saves","Healer or life-giver","LR","medium","/ˌkaɪ̯ˈfakaɔɾa/","kai- agent/person + whakaora “make well/alive, heal, save.”"],
    ["Samoan","Oceania","Faaola","faaola","one who gives life / saves","Healer or life-giver","BT","medium","/faːˈʔola/","faʻa- causative + ola “live/be well”; “give life, save.”"],
    ["Tongan","Oceania","Fakamoʻui","fakamoʻui","one who gives life / saves","Healer or life-giver","BT","medium","/fakaˈmoʔui/","faka- causative + moʻui “live/be well”; “give life, heal.”"],
    ["Fijian","Oceania","iVakabula","ivakabula","savior / one who makes whole","Healer or life-giver","BT","medium","/i.βa.kaˈβula/","i- nominal/person marker + vakabula “restore/save.”"],
    ["Tahitian","Oceania","Faaora","faaora","one who saves","Healer or life-giver","BT","medium","/faːˈora/","faʻa- causative + ora “life/health”; “make well/save.”"],
    ["Tok Pisin","Oceania","Man bilong kisim bek","man bilong kisim bek","person who rescues","Deliverer or liberator","BT","medium","/man bilong kisim bek/","man “person” + bilong “of/for” + kisim bek “take back/rescue.”"],
    ["Bislama","Oceania","Sevia","sevia","savior (loan)","Loan or scriptural form","BT","medium","/ˈsevia/","sevia, a loan adapted from English savior/saviour."],
    ["Rarotongan","Oceania","Vakaora","vakaora","one who heals/saves","Healer or life-giver","BT","low","/vakaˈora/","vaka- + ora “make well/alive”; provisional segmentation."],
    ["Niuean","Oceania","Fakaola","fakaola","one who gives life / saves","Healer or life-giver","BT","low","/fakaˈola/","faka- causative + ola “live/be well”; “give life/save.”"],
    ["Quechua","South America","Qespichiq","qespichiq","one who rescues","Agentive one who saves","GB/BT","medium","/qispiˈt͡ʃiq/","qespi- “rescue/free” + -chiq “one who causes.”"],
    ["Ecuadorian Kichwa","South America","Kespichik","kespichik","one who rescues","Agentive one who saves","BT","medium","/kəs.piˈt͡ʃik/","kespich- “rescue/free” + -ik “agent.”"],
    ["Aymara","South America","Qhispiyiri","qhispiyiri","one who liberates","Deliverer or liberator","LR/BT","medium","/qʰis.piˈji.ɾi/","qhispiy- “liberate” + -iri “agent.”"],
    ["Guaraní","South America","Salvador","salvador","savior (Romance loan in religious register)","Loan or scriptural form","BT","low","/salβaˈðoɾ/","Salvador, a Romance loan used in a Christian register; internal morphology not assumed."],
    ["Mapudungun","South America","Montulchefe","montulchefe","savior of the people","Agentive one who saves","BT/GB","low","/mon.tulˈt͡ʃe.fe/","montul- “save, liberate, redeem” + -chefe, an agentive formation; documented as “savior of the people.”"],
    ["Nheengatu","South America","Salvador","salvador","savior (Portuguese loan)","Loan or scriptural form","BT","low","/salvador/","Salvador is treated as a loan or scripture-specific form; native-language segmentation is not assumed."],
    ["Shipibo-Konibo","South America","Jabesho","jabesho","one who saves (scriptural equivalent)","Agentive one who saves","BT","low","/dʒabeʃo/","Jabesho is analyzed as an agentive or nominalized expression meaning “one who saves (scriptural equivalent)”; segmentation is provisional."],
    ["Asháninka","South America","Pimpokiro","pimpokiro","one who saves (scriptural equivalent)","Agentive one who saves","BT","low","/pimpokiro/","Pimpokiro is analyzed as an agentive or nominalized expression meaning “one who saves (scriptural equivalent)”; segmentation is provisional."],
    ["Wayuunaiki","South America","A’yatawaa","a’yatawaa","one who helps/rescues (contextual equivalent)","Agentive one who saves","LR","low","/a'jatawaa/","A’yatawaa is analyzed as an agentive or nominalized expression meaning “one who helps/rescues (contextual equivalent)”; segmentation is provisional."],
    ["Tikuna","South America","Salvador","salvador","savior (loan in Christian text)","Loan or scriptural form","BT","low","/salvador/","Salvador is treated as a loan or scripture-specific form; native-language segmentation is not assumed."],
    ["Warao","South America","Salvador","salvador","savior (loan in Christian text)","Loan or scriptural form","BT","low","/salvador/","Salvador is treated as a loan or scripture-specific form; native-language segmentation is not assumed."],
    ["Kaqchikel","Central America","Kꞌamöl qꞌij","k’amöl q’ij","one who leads toward salvation (contextual)","Agentive one who saves","BT","low","/k'aml q'idʒ/","Kꞌamöl qꞌij is analyzed as an agentive or nominalized expression meaning “one who leads toward salvation (contextual)”; segmentation is provisional."],
    ["Nahuatl","Central America","Tēmāquixtīlli","tē-māquixtīlli","one who frees","Deliverer or liberator","BT","low","/t-mquixtlli/","Tēmāquixtīlli centers delivery, release, or liberation; internal segmentation is language-specific."]
  ];

var OUTLIERS = [
  ["Classical Syriac ܦܳܪܽܘܩܳܐ pāruqā", "/paːˈruːqaː/", "Deliverer or liberator", "Added to the primary corpus; specialized Syriac lexica gloss it as “savior, deliverer.”"],
  ["Coptic ⲥⲱⲧⲏⲣ sōtēr", "/soˈteːr/", "Sacred loan or title", "Added to the primary corpus; a Greek-derived ecclesiastical noun meaning “savior” or “giver of salvation.”"],
  ["Hebrew גֹּאֵל go’el", "/goˈʔel/", "Kinship and legal redemption", "A kinsman-redeemer who restores family rights, property, and justice; not a generic synonym for savior."],
  ["Greek λυτρωτής lytrōtēs", "/lyˈtroːteːs/", "Ransom and release", "A rare biblical noun meaning redeemer, deliverer, or liberator; it foregrounds release from bondage."],
  ["Tibetan སྐྱབས་མགོན skyabs mgon", "/skjabs mgon/", "Refuge and protector", "Reclassified in the primary corpus; literally “refuge-lord” or “protecting refuge.”"],
  ["Amharic መድኀኒት mäḍḫänit", "/mədˈħənit/", "Healer and redeemer", "An alternate form glossed as saver, rescuer, curer, healer, and redeemer; not counted as a second Amharic entry."],
  ["Arabic المسيح al-Masīḥ", "/al.maˈsiːħ/", "Messianic or anointed title", "A title-based route identifying the religious figure by consecrated office rather than by the act of saving."]
];

var CHAPTERS = {
  summary: {
    en: "Executive summary", es: "Resumen ejecutivo",
    hintEn: "The main result in three paragraphs", hintEs: "El resultado principal en tres párrafos",
    html: `<p>Across the 125-entry corpus, the religious sense of English <em>savior</em> is most often lexicalized as an agentive expression meaning “one who saves,” “one who rescues,” or “one who gives life.” A second major pattern uses a salvation or redemption noun, while Slavic and several neighboring traditions often foreground deliverance or liberation. East and Southeast Asian Christian registers show a striking additional strategy: compounds that can be glossed as “world-saving lord” or “the one who saves the world.”</p>
<p>The analysis is intentionally exploratory. “Savior” is not a culture-free semantic atom: a Bible translation, a dictionary entry, a hymn title, and a theological title may select different forms in the same language. The dataset therefore records the form, a broad IPA pronunciation guide, an individual breakdown, a literal gloss, the translation strategy, a source tier, and a confidence flag. The cluster analysis groups translation profiles; it does not infer genealogical relationships among languages.</p>
<p>The corpus contains 125 entries representing 125 named varieties, 41 broad family or isolate labels, and 11 macro-regional categories. It includes South American Indigenous languages and Oceanic/Island languages, but several of those entries are marked provisional because published religious terminology is unevenly documented and often dialect-specific. The expansion adds Classical Syriac and Coptic, while also separating refuge/protector and sacred-loan/title profiles from the earlier six-way coding.</p>`
  },
  scope: {
    en: "Scope and research questions", es: "Alcance y preguntas de investigación",
    hintEn: "Four questions, and the guardrails for reading the study", hintEs: "Cuatro preguntas y las reglas para leer el estudio",
    html: `<p>This report asks four related questions: (1) What semantic bases recur in religious translations of <em>savior</em>? (2) Do regional patterns emerge after separating semantic strategy from language genealogy? (3) Which forms reflect transparent morphology, inherited Christian vocabulary, or contact-induced borrowing? (4) What does the distribution reveal about the limits of word-for-word comparison?</p>
<h3 class="dd-sav-h3">Interpretive guardrails</h3>
<p>The English prompt supplies a target concept, not a guaranteed lexical item. The dataset includes nouns, titles, and short multiword expressions when those are the forms used in religious registers. Literal glosses are analytical paraphrases, not claims that speakers decompose every form synchronically in exactly that way. Forms with low confidence are retained to make the coverage question visible, not to present them as publication-ready translations.</p>`
  },
  corpus: {
    en: "Corpus construction and evidence", es: "Cómo se creó el corpus y qué pruebas usa",
    hintEn: "Where the forms and the evidence come from", hintEs: "De dónde salen las formas y las pruebas",
    html: `<p>The core forms were assembled from multilingual dictionary entries and translation tables, supplemented by Bible translation and translation-memory resources for languages where a general-purpose dictionary does not expose the religious sense cleanly. The primary web resources used were Wiktionary and dict.cc for widely documented languages; Glosbe, PanLex, and Bible translation corpora for broader coverage; and the Titus 2:13 translation context as a Christian-register check. The final table preserves source tiers rather than flattening all evidence into a single confidence score.</p>
<p><strong>Source tiers:</strong> WT = Wiktionary translation table; DCC = dict.cc; GB = Glosbe or linked translation memory; BT = Bible or scripture translation corpus; LR = other lexical/translation resources reviewed as a candidate. A slash indicates more than one supporting resource. The IPA column is speaker-verified where an established source supplied a pronunciation and otherwise gives a broad, orthography-informed approximation. The dataset is a research scaffold: each Indigenous or minority-language form should be rechecked with a speaker, local dictionary, or named translation edition before formal publication.</p>`
  },
  overview: {
    en: "Corpus overview", es: "Vista general del corpus",
    hintEn: "Coverage by region and counts by strategy", hintEs: "Cobertura por región y conteo por estrategia",
    custom: "overview",
    html: `<p>Europe is overrepresented because religious vocabulary is comparatively well documented in general dictionaries and translation tables. The South American and Oceanic samples are deliberately visible despite thinner documentation; their smaller counts should be read as a coverage warning, not as evidence that the underlying languages have less lexical structure.</p>`
  },
  cluster: {
    en: "Cluster analysis", es: "Análisis de grupos",
    hintEn: "How the 125 translation profiles group together", hintEs: "Cómo se agrupan los 125 perfiles de traducción",
    html: `<p>The clustering uses four categorical features: broad family label, macro-region, semantic strategy, and writing system. Each feature was one-hot encoded and compared with Hamming distance; average-linkage hierarchical clustering then produced the dendrogram. The expanded coding now distinguishes refuge/protector and sacred-loan/title profiles. The secondary expressions in Section 4.6 are not duplicated in the primary clustering. The result is a similarity map of the dataset’s translation profiles. It is not a phylogenetic tree, and it should not be used to argue that languages in the same cluster are historically related.</p>
<p>Five broad tendencies are visible. First, the Romance forms cluster through a shared salvation/redeemer profile, with several transparent Salvador-type forms. Second, the East Asian compounds separate from the agentive majority because they encode “world” or a comparable scope element. Third, the Polynesian forms form a visible healer/life-giver profile because their roots foreground life, health, revival, or restoration. Fourth, Tibetan separates from ordinary deliverer forms because refuge and protection are made explicit. Fifth, Coptic is a compact sacred-loan/title outlier, while Oceania and Southeast Asia still show descriptive rescue strategies alongside the healer cluster. This is a reminder that semantic strategy can cross genealogical boundaries and that one macro-region need not have one translation solution.</p>`
  },
  findings: {
    en: "Findings of particular interest", es: "Hallazgos de especial interés",
    hintEn: "Seven results that stand out", hintEs: "Siete resultados que destacan",
    html: `<p><strong>Agentivity is globally productive.</strong> The most reusable construction is a nominalized or agentive expression: someone who saves, rescues, heals, frees, or gives life. This pattern appears across unrelated families, so its recurrence is better understood as a translation solution than as evidence of contact.</p>
<p><strong>“Salvation” and “rescue” are not the same semantic choice.</strong> European and Middle Eastern forms frequently distinguish redemption, liberation, healing, and rescue in their lexical roots. English <em>savior</em> hides these differences under one broad label.</p>
<p><strong>Compounds can make theology explicit.</strong> East Asian forms that include “world” or “age” encode a scope that is implicit in English. The difference is not merely stylistic: it affects how a translator maps a title onto a local system of compounding and honorification.</p>
<p><strong>Polynesian languages show a healer and life-giver cluster.</strong> Hawaiian hoʻōla, Māori kaiwhakaora, Samoan faaola, Tongan fakamoʻui, Tahitian faaora, Fijian iVakabula, Rarotongan vakaora, and Niuean fakaola point toward life, health, revival, or restoration. Creoles such as Bislama and Tok Pisin show loanword or descriptive strategies alongside them.</p>
<p><strong>Some outliers encode social role rather than rescue event.</strong> Hebrew go’el frames redemption through kinship and legal restoration, while Tibetan skyabs mgon frames salvation through refuge and protection.</p>
<p><strong>Sacred loans and titles deserve a separate code.</strong> Coptic ⲥⲱⲧⲏⲣ preserves a Greek-derived ecclesiastical title, while Arabic al-Masīḥ identifies the figure through anointing or messianic office rather than a generic “saver” noun.</p>
<p><strong>South American Indigenous data require community-level verification.</strong> A low-confidence form may be a loan used in a particular Bible edition, a regional spelling, a translation-memory artifact, or one of several competing terms. The responsible conclusion is not that a language lacks a word, but that the corpus needs a better source and speaker review.</p>`
  },
  data: {
    en: "Data table", es: "Tabla de datos",
    hintEn: "Filter and inspect all 125 languages", hintEs: "Filtra y revisa las 125 lenguas",
    custom: "explore",
    html: `<p>The complete corpus is provided below so that the reader can inspect individual forms rather than relying only on aggregate figures. “Literal gloss” is deliberately brief; it is a guide to the coded semantic strategy, not a full etymology.</p>`
  },
  breakdowns: {
    en: "Pronunciation and breakdowns", es: "Pronunciación y desglose",
    hintEn: "Sound guide and word parts for each entry", hintEs: "Guía de sonidos y partes de la palabra por entrada",
    custom: "explore",
    html: `<p>This appendix gives one row per language variety. IPA is broad and is marked as approximate when it is derived from the orthography or transliteration rather than a named pronunciation source. The breakdown column identifies the semantic root, agentive or causative material, compound structure, or loan status used in the analysis. It is not a substitute for a full language-specific morphological analysis. Open any language below to see its sound guide and breakdown.</p>`
  },
  limits: {
    en: "Limitations and next steps", es: "Limitaciones y próximos pasos",
    hintEn: "What the study cannot show yet", hintEs: "Lo que el estudio aún no puede mostrar",
    html: `<p>The analysis has three important limitations. First, source coverage is highly uneven: a well-documented European form may be supported by several dictionaries, while a minority-language form may appear only in a translation memory or a single scripture edition. Second, the target concept is context-dependent: “savior” as a title for Jesus, as a general rescuer, and as a political metaphor need not use the same word. Third, cluster results depend on the feature coding. A different coding scheme—phonological form, morphological segmentation, translation date, or corpus frequency—would produce a different clustering.</p>
<p>A publishable follow-up should add ISO 639-3 or Glottocode identifiers, named editions and page/verse references for every entry, language-community review for the Indigenous and Islander forms, and a second dataset drawn from a fixed parallel passage such as Titus 2:13. The present report is best used as a map of questions and recurring translation strategies.</p>`
  },
  refs: {
    en: "References and data resources", es: "Referencias y recursos de datos",
    hintEn: "Dictionaries, corpora, and articles used", hintEs: "Diccionarios, corpus y artículos usados",
    custom: "refs"
  }
};

var PATTERNS = [
  { id: "4.1", en: "One who saves", es: "El que salva", html: `<p>The largest cluster treats the title as an event participant: “one who saves,” “one who rescues,” “one who heals,” or “one who gives life.” Examples include Arabic muḵalliṣ, Hebrew mōshíaʿ, Swahili mwokozi, Tagalog tagapagligtas, Malay penyelamat, Hawaiian Hoʻōla, Māori kaiwhakaora, and Samoan faaola. The English gloss makes these forms look equivalent, but the lexical roots can differ substantially: rescue, release, healing, wholeness, and life-giving are not interchangeable in every theological or cultural context.</p>` },
  { id: "4.2", en: "Salvation, redemption, and liberation", es: "Salvación, redención y liberación", html: `<p>A second pattern packages the title as a noun associated with salvation or redemption: Salvador, Salvatore, Salvator, Heiland, Zbawiciel, Megváltó, and related forms. Another neighboring group foregrounds deliverance or liberation, as in Slavic spasitel-type forms and Albanian shpëtimtar. These patterns often have visible historical links to ecclesiastical vocabulary, but similarity of meaning does not by itself establish borrowing or common descent.</p>` },
  { id: "4.3", en: "World-saver compounds", es: "Compuestos de «salvador del mundo»", html: `<p>Chinese 救世主, Japanese 救世主, Korean 구세주, and several Southeast Asian scripture forms illustrate a compound strategy in which “world,” “age,” “holy,” or “lord” is made explicit. These forms are especially useful analytically because they show that the religious title can be elaborated into a small proposition or honorific phrase rather than a bare agent noun.</p>` },
  { id: "4.4", en: "The healer and life-giver cluster in Polynesian languages", es: "El grupo de sanador y dador de vida en lenguas polinesias", html: `<p>The Polynesian forms should not be treated as merely generic agent nouns. Hawaiian hoʻōla is documented with meanings such as “to give life,” “to revive,” “to heal,” and “to save”; Māori kaiwhakaora is built around whakaora, “make well/alive, heal, save”; and the Samoan, Tongan, Tahitian, Rarotongan, and Niuean forms similarly foreground life, health, restoration, or causative “making well.” Fijian iVakabula also fits this life-restoration profile. The revised cluster therefore codes eight Polynesian or closely related Island forms as healer/life-giver, while retaining a separate descriptive-rescuer category for Tok Pisin. This is a semantic translation cluster, not a claim that the forms are identical or that every community uses only one title.</p>` },
  { id: "4.5", en: "Contact and translation ecology", es: "Contacto y ecología de la traducción", html: `<p>The Indigenous American sample highlights a central fact about translation: a religious register may use a newly coined agentive, a semantic calque, a traditional term whose meaning has been extended, or a colonial-language loan. Guaraní, Nheengatu, Tikuna, and Warao are represented here with loan/scriptural forms flagged low-confidence, while Mapudungun contributes the locally lexicalized agentive Montulchefe, “savior of the people.” Their inclusion is a prompt for verification and comparison, not a claim that Spanish or Portuguese loans are the only legitimate religious vocabulary in these languages.</p>` },
  { id: "4.6", en: "Outlier strategies and secondary expressions", es: "Estrategias atípicas y expresiones secundarias",
    html: `<p>The expanded comparison identifies two genuine omissions from the original language list: Classical Syriac and Coptic. It also reveals several important expressions in languages already represented. These secondary expressions are listed for semantic comparison but are not double-counted as additional language varieties in the primary figures.</p>`,
    table: "outliers",
    after: `<p>The table suggests that “savior” is better modeled as a semantic field with several translation routes: saving, delivering, healing, restoring kinship rights, providing refuge, paying or embodying release, and identifying an anointed religious figure. These routes may coexist within one language, depending on scripture, denomination, period, and genre.</p>` },
  { id: "4.7", en: "Semantics and cultural significance by strategy", es: "Semántica y significado cultural según la estrategia",
    html: `<p>The eight strategy labels are analytical tools, not claims that a language or community has only one way to understand salvation. Their cultural significance lies in what each route makes prominent when a religious title is translated: an action, a changed state, a social role, a scope of salvation, a sacred register, or a relationship of protection. The observations below are interpretive and should be tested against local usage, genre, historical period, and community scholarship rather than treated as essential descriptions of whole cultures.</p>`,
    sub: [
      { id: "4.7.1", en: "Agentive one who saves", es: "Expresión de agente: «el que salva»", html: `<p><strong>Semantic profile.</strong> Semantically, this strategy presents the religious figure as the participant who performs saving. The form may be built from a verb meaning save, rescue, free, protect, heal, or give life plus an agentive or nominalizing element. Its apparent simplicity can therefore conceal important differences: “one who rescues” evokes removal from danger, while “one who gives life” or “one who makes well” evokes restoration.</p>
<p><strong>Cultural significance.</strong> Culturally, the strategy foregrounds efficacy and relationship: the savior is understood through what the figure does for others. This can make salvation feel like an enacted social role rather than an abstract property. It does not, however, prove that a community conceptualizes religion primarily through action; translators often choose an agentive because it is a productive and grammatically natural way to name a person associated with a verb.</p>` },
      { id: "4.7.2", en: "Salvation or redeemer", es: "Salvación o redentor", html: `<p><strong>Semantic profile.</strong> This strategy foregrounds the result or condition of salvation, redemption, or restored standing. Some forms are historically connected with release, ransom, debt, or the recovery of what has been lost; others function as established ecclesiastical nouns whose internal morphology is no longer fully transparent to contemporary speakers.</p>
<p><strong>Cultural significance.</strong> Its cultural significance often appears in the institutional life of religion. A redemption noun can carry the memory of liturgy, scripture, doctrinal teaching, and inherited church vocabulary. It may also preserve legal or economic metaphors for restoration. The label should not be treated as evidence that speakers all imagine salvation in financial terms; such metaphors may be historical residues, theological extensions, or simply conventional names.</p>` },
      { id: "4.7.3", en: "Deliverer or liberator", es: "Libertador o el que rescata", html: `<p><strong>Semantic profile.</strong> Here the central semantic image is movement out of danger, captivity, oppression, or constraint. The title highlights the transition from an adverse condition to freedom, often more dynamically than a noun meaning salvation or redemption.</p>
<p><strong>Cultural significance.</strong> The strategy can resonate with narratives of collective deliverance, migration, warfare, exile, or political subordination, especially when religious texts draw on stories of liberation. That resonance is culturally significant but context-sensitive. A religious translation should not automatically be read as a political slogan, and a term for “liberator” need not encode a modern ideology of emancipation.</p>` },
      { id: "4.7.4", en: "World-saver compound", es: "Compuesto de «salvador del mundo»", html: `<p><strong>Semantic profile.</strong> These forms make the scope of saving explicit by combining elements such as world, age, holy, lord, or master with a saving expression. Semantically, the result can resemble a compact proposition: the one who saves the world, or the honored figure responsible for universal salvation.</p>
<p><strong>Cultural significance.</strong> The cultural significance is twofold. First, the compound can give the title a cosmic or collective scope that English <em>savior</em> leaves implicit. Second, honorific elements place the figure within local systems of status, reverence, and title formation. This is not merely decorative wording: it shows how translation adapts theology to the morphology and social pragmatics of the receiving language.</p>` },
      { id: "4.7.5", en: "Healer or life-giver", es: "Sanador o dador de vida", html: `<p><strong>Semantic profile.</strong> This strategy maps salvation onto health, vitality, revival, wholeness, or the causative act of making someone alive or well. The Polynesian cluster is especially important because Hawaiian hoʻōla, Māori kaiwhakaora, Samoan faaola, Tongan fakamoʻui, Tahitian faaora, Fijian iVakabula, Rarotongan vakaora, and Niuean fakaola direct attention toward life restoration rather than only escape from danger.</p>
<p><strong>Cultural significance.</strong> Culturally, the strategy makes salvation embodied and relational: the relevant contrast may be sickness versus health, lifelessness versus vitality, or brokenness versus restored community. It can therefore bridge Christian theological language and local semantic fields of healing and well-being. The pattern should not be used to reduce Polynesian or Islander religions to “healing”; it reflects particular lexical choices in particular registers and may coexist with terms for rescue, protection, holiness, or redemption.</p>` },
      { id: "4.7.6", en: "Loan or scriptural form", es: "Préstamo o forma de las Escrituras", html: `<p><strong>Semantic profile.</strong> A loan or scripture-specific form treats the religious expression as part of an established textual register rather than necessarily building a new native lexical item. The borrowed form may retain a recognizable source-language shape, or it may be phonologically and grammatically adapted to the receiving language.</p>
<p><strong>Cultural significance.</strong> Such forms are culturally significant evidence of contact, literacy, mission history, denominational affiliation, and the circulation of scripture. A loan can mark participation in a transregional religious community while still becoming a fully conventional local word. Conversely, its presence does not show that a language lacks native resources for expressing salvation. In the South American Indigenous portion of this corpus, that distinction is essential: a scriptural loan may document one translation tradition, not the entire language.</p>` },
      { id: "4.7.7", en: "Refuge or protector", es: "Refugio o protector", html: `<p><strong>Semantic profile.</strong> This strategy frames salvation as shelter, protection, or access to a protecting figure. Tibetan skyabs mgon, literally a refuge-lord or protecting refuge, differs from a simple eventive “one who saves” because the relationship of dependence and safety is built into the expression.</p>
<p><strong>Cultural significance.</strong> The cultural significance is a model of salvation organized around refuge, trust, allegiance, and ongoing protection rather than a single rescue event. That emphasis can be especially important in religious traditions where “taking refuge” is a recognized mode of religious commitment. The category remains a translation analysis, not a claim that every Tibetan religious use or every community shares one theological interpretation.</p>` },
      { id: "4.7.8", en: "Sacred loan or title", es: "Préstamo o título sagrado", html: `<p><strong>Semantic profile.</strong> This strategy names a sacred figure through an inherited ecclesiastical title or a title of religious office rather than through a generic word for a person who saves. Coptic sōtēr preserves a Greek-derived Christian noun meaning savior or giver of salvation, while Arabic al-Masīḥ identifies the figure through messianic or anointed status.</p>
<p><strong>Cultural significance.</strong> The cultural significance lies in titlehood, ritual recognition, and historical continuity. A sacred title can carry authority because it belongs to scripture, liturgy, or a transregional religious tradition, even when its source-language origin is no longer salient to all speakers. This category overlaps with borrowing, but its defining property is not simply foreign origin; it is the use of a title as a marker of sacred identity and office.</p>` }
    ],
    close: `<p>Taken together, the strategies show that translation is not only a search for an equivalent label. It is also a decision about which dimension of religious meaning to foreground: action, release, healing, protection, cosmic scope, inherited authority, or social restoration. Because multiple dimensions can be available in the same language, the most responsible comparison treats each form as a situated choice within a translation ecology rather than as a transparent window onto an entire culture.</p>` }
];

var REFS_HTML = [
  `Wiktionary. “Savior.” English Wiktionary translation table; retrieved 2 October 2026. <a href="https://en.wiktionary.org/wiki/Savior" target="_blank" rel="noopener">https://en.wiktionary.org/wiki/Savior</a>`,
  `dict.cc. “savior | translation in different languages.” Multilingual translation table; retrieved 2 October 2026. <a href="https://m.dict.cc/translation/savior" target="_blank" rel="noopener">https://m.dict.cc/translation/savior</a>`,
  `PanLex. Panlingual lexical translation database and project documentation; retrieved 2 October 2026. <a href="https://panlex.org/" target="_blank" rel="noopener">https://panlex.org/</a>`,
  `Kamholz, David, Jonathan Pool, and Susan M. Colowick. 2014. “PanLex: Building a Resource for Panlingual Lexical Translation.” LREC 2014. <a href="https://www.lrec-conf.org/proceedings/lrec2014/pdf/1029_Paper.pdf" target="_blank" rel="noopener">https://www.lrec-conf.org/proceedings/lrec2014/pdf/1029_Paper.pdf</a>`,
  `Glosbe. Multilingual dictionary and translation-memory platform, including Quechua, Guaraní, Mapudungun, and related language pages; retrieved 2 October 2026. <a href="https://glosbe.com/" target="_blank" rel="noopener">https://glosbe.com/</a>`,
  `eBible Corpus. Akerman et al. 2023. “The eBible Corpus: Data and Model Benchmarks for Bible Translation for Low-Resource Languages.” <a href="https://arxiv.org/abs/2304.09919" target="_blank" rel="noopener">https://arxiv.org/abs/2304.09919</a>`,
  `Bible Gateway. Titus 2:13 and multilingual Christian-register context; retrieved 2 October 2026. <a href="https://www.biblegateway.com/passage/?search=Titus+2%3A13&amp;version=NIV" target="_blank" rel="noopener">https://www.biblegateway.com/passage/?search=Titus+2%3A13&amp;version=NIV</a>`,
  `Wycliffe Bible Translators. Bible translation statistics; retrieved 2 October 2026. <a href="https://wycliffe.org.uk/statistics/" target="_blank" rel="noopener">https://wycliffe.org.uk/statistics/</a>`,
  `Wehe²wiki² Hawaiian Language Dictionaries. Entries for hoʻōla and ola; retrieved 2 October 2026. <a href="https://wehe.hilo.hawaii.edu/?q=ho%CA%BB%C5%8Dla" target="_blank" rel="noopener">https://wehe.hilo.hawaii.edu/?q=ho%CA%BB%C5%8Dla</a>`,
  `Te Aka Māori Dictionary. Entries for whakaora and kaiwhakaora; retrieved 2 October 2026. <a href="https://maoridictionary.co.nz/word/9702" target="_blank" rel="noopener">https://maoridictionary.co.nz/word/9702</a>`,
  `University of Hawaiʻi System. “Hawaiian Word of the Week: Hoʻōla.” 2022. <a href="https://www.hawaii.edu/news/2022/04/19/hawaiian-word-of-the-week-hoola/" target="_blank" rel="noopener">https://www.hawaii.edu/news/2022/04/19/hawaiian-word-of-the-week-hoola/</a>`,
  `Beth Mardutho Syriac Institute. Sedra Syriac lexicon entry for pāruqā, glossed “savior, deliverer”; retrieved 2 October 2026. <a href="https://sedra.bethmardutho.org/lexeme/get/2611" target="_blank" rel="noopener">https://sedra.bethmardutho.org/lexeme/get/2611</a>`,
  `KELLIA. Coptic Dictionary Online, entry for sōtēr; includes “savior, giver of salvation” and a Greek-language cross-reference; retrieved 2 October 2026. <a href="https://coptic-dictionary.org/results.py?quick_search=%E2%B2%A5%E2%B2%B1%E2%B2%A7%E2%B2%8F%E2%B2%A3" target="_blank" rel="noopener">https://coptic-dictionary.org/results.py?quick_search=%E2%B2%A5%E2%B2%B1%E2%B2%A7%E2%B2%8F%E2%B2%A3</a>`,
  `Bill Mounce. Greek Dictionary entry for λυτρωτής, “redeemer, deliverer”; retrieved 2 October 2026. <a href="https://www.billmounce.com/greek-dictionary/lytrotes" target="_blank" rel="noopener">https://www.billmounce.com/greek-dictionary/lytrotes</a>`,
  `Rangjung Yeshe Wiki. Dharma Dictionary entry for skyabs mgon, “refuge and protector, savior”; retrieved 2 October 2026. <a href="https://rywiki.tsadra.org/index.php/skyabs_mgon" target="_blank" rel="noopener">https://rywiki.tsadra.org/index.php/skyabs_mgon</a>`,
  `Wiktionary. Amharic መድኀኒት mäḍḫänit, with senses “saver, rescuer, curer, healer, redeemer”; retrieved 2 October 2026. <a href="https://en.wiktionary.org/wiki/%E1%88%98%E1%8B%B5%E1%8A%80%E1%8A%92%E1%89%B5" target="_blank" rel="noopener">https://en.wiktionary.org/wiki/%E1%88%98%E1%8B%B5%E1%8A%80%E1%8A%92%E1%89%B5</a>`,
  `Wiktionary. “Goel,” a Hebrew kinsman-redeemer term and legal-social role; retrieved 2 October 2026. <a href="https://en.wiktionary.org/wiki/goel" target="_blank" rel="noopener">https://en.wiktionary.org/wiki/goel</a>`,
  `Wikipedia. “Masih (title),” overview of Arabic al-Masīḥ as a title meaning Messiah or Christ; retrieved 2 October 2026. <a href="https://en.wikipedia.org/wiki/Masih_(title)" target="_blank" rel="noopener">https://en.wikipedia.org/wiki/Masih_(title)</a>`
];

  var ENTRIES = RAW.map(function (r) {
    var es = ES.entries && ES.entries[r[0]] || {};
    return { lang: r[0], region: r[1], form: r[2], translit: r[3], gloss: r[4], strategy: r[5], source: r[6], conf: r[7], ipa: r[8], breakdown: r[9],
      langEs: es.lang || r[0], glossEs: es.gloss || r[4], breakdownEs: es.breakdown || r[9] };
  });
  var REGIONS = [];
  var STRATEGIES = [];
  ENTRIES.forEach(function (e) {
    if (REGIONS.indexOf(e.region) < 0) REGIONS.push(e.region);
    if (STRATEGIES.indexOf(e.strategy) < 0) STRATEGIES.push(e.strategy);
  });

  /* Alphabetical by the language name the reader sees, for every filter. */
  function sortEntries(list, es) {
    return list.slice().sort(function (a, b) {
      var x = String(es ? a.langEs : a.lang), y = String(es ? b.langEs : b.lang);
      return x.localeCompare(y, es ? 'es' : undefined, { sensitivity: 'base' }) || (x < y ? -1 : x > y ? 1 : 0);
    });
  }
  var api = { entries: ENTRIES, regions: REGIONS, strategies: STRATEGIES, chapters: CHAPTERS,
    patterns: PATTERNS, outliers: OUTLIERS, refs: REFS_HTML, count: ENTRIES.length, sortEntries: sortEntries,
    chaptersEs: ES.chapters || {}, patternsEs: ES.patterns || {}, outliersEs: ES.outliers || [],
    refsEs: ES.refs || [], overview2Es: ES.overview2 || '' };

/* ---------------- Page section ---------------- */
  function init(api) {
    var panel = document.getElementById('saviorPanel');
    if (!panel) return;
    var esc = function (s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
      });
    };
    var isEs = function () { try { return localStorage.getItem('deepdive-language') === 'es'; } catch (e) { return false; } };
    var L = function (en, sp) { return isEs() ? sp : en; };
    var REGION_ES = { 'Europe': 'Europa', 'Africa': 'África', 'Middle East': 'Oriente Medio', 'Caucasus': 'Cáucaso', 'Central Asia': 'Asia central', 'South Asia': 'Asia del Sur', 'Southeast Asia': 'Sudeste asiático', 'East Asia': 'Asia oriental', 'Oceania': 'Oceanía', 'South America': 'Sudamérica', 'Central America': 'Centroamérica' };
    var STRATEGY_ES = { 'Agentive one who saves': 'Expresión de agente: el que salva', 'Salvation or redeemer': 'Salvación o redentor', 'Deliverer or liberator': 'Libertador o el que rescata', 'World-saver compound': 'Compuesto de «salvador del mundo»', 'Healer or life-giver': 'Sanador o dador de vida', 'Loan or scriptural form': 'Préstamo o forma de las Escrituras', 'Refuge or protector': 'Refugio o protector', 'Sacred loan or title': 'Préstamo o título sagrado' };
    var CONF_ES = { high: 'alta', medium: 'media', low: 'baja' };
    var cat = function (kind, v) { if (!isEs()) return v; var m = kind === 'r' ? REGION_ES : kind === 's' ? STRATEGY_ES : CONF_ES; return m[v] || v; };

    var ORDER = ['summary', 'scope', 'corpus', 'overview', 'patterns', 'cluster', 'findings', 'data', 'breakdowns', 'limits', 'refs'];
    var NUM = { summary: '', scope: '1', corpus: '2', overview: '3', patterns: '4', cluster: '5', findings: '6', data: '7', breakdowns: '8', limits: '9', refs: '10' };
    var PATTERNS_CHAPTER = { en: 'Semantic and morphological patterns', es: 'Patrones semánticos y morfológicos', hintEn: 'Seven patterns behind the names: 4.1 to 4.7', hintEs: 'Siete patrones detrás de los nombres: 4.1 a 4.7' };
    var OVERVIEW2 = '<p>The agentive strategy is the modal pattern. This is typologically unsurprising: a religious title can be built from a verbal root such as save, rescue, heal, free, or give life plus an agentive or nominalizing element. The salvation-redeemer group is also common, especially where Christian vocabulary became established through Latin, Romance, Germanic, or Slavic ecclesiastical traditions.</p>';

    var stack = [];
    var state = { view: 'hub' };

    function chap(id) { return id === 'patterns' ? PATTERNS_CHAPTER : api.chapters[id]; }
    function chapterTitle(id) {
      var c = chap(id);
      return (NUM[id] ? NUM[id] + ' ' : '') + L(c.en, c.es);
    }
    function findPattern(id) {
      for (var i = 0; i < api.patterns.length; i++) {
        var p = api.patterns[i];
        if (p.id === id) return p;
        if (p.sub) for (var j = 0; j < p.sub.length; j++) if (p.sub[j].id === id) return p.sub[j];
      }
      return null;
    }
    function go(next) {
      try { stack.push(JSON.parse(JSON.stringify(state))); } catch (e) { stack.push(state); }
      state = next;
      render(true);
    }
    function back() {
      if (!stack.length) return;
      state = stack.pop();
      render(true);
    }
    function backBtn() {
      if (!stack.length) return '';
      return '<button type="button" class="dd-sav-back" data-sav-back>← ' + esc(L('Go back', 'Volver')) + '</button>';
    }
    function nextView() {
      var key = state.view === 'chapter' ? state.id : (state.view === 'overview' || state.view === 'patterns' || state.view === 'refs') ? state.view : state.view === 'explore' ? (state.key === 'breakdowns' ? 'breakdowns' : 'data') : '';
      var i = key ? ORDER.indexOf(key) : -1;
      if (i < 0 || i >= ORDER.length - 1) return null;
      var id = ORDER[i + 1];
      if (id === 'overview') return { view: 'overview' };
      if (id === 'patterns') return { view: 'patterns' };
      if (id === 'refs') return { view: 'refs' };
      if (id === 'data' || id === 'breakdowns') return { view: 'explore', key: id, filters: { q: '', region: '', strategy: '', conf: '' } };
      return { view: 'chapter', id: id };
    }
    function nextBtn() {
      if (!stack.length || !nextView()) return '';
      return '<button type="button" class="dd-sav-back dd-sav-next" data-sav-next>' + esc(L('Next →', 'Siguiente →')) + '</button>';
    }
    function textBlock(html) { return '<div class="dd-sav-text">' + html + '</div>'; }
    function bottom() { return stack.length ? '<div class="dd-sav-bottom">' + backBtn() + nextBtn() + '</div>' : ''; }

    function hubHtml() {
      var cards = ORDER.map(function (id) {
        var c = chap(id);
        return '<button type="button" class="dd-sav-card" data-sav-ch="' + id + '">' +
          '<span class="dd-sav-num" aria-hidden="true">' + esc(NUM[id] || '✦') + '</span>' +
          '<span class="dd-sav-card-t"><strong>' + esc(L(c.en, c.es)) + '</strong>' +
          '<span>' + esc(L(c.hintEn, c.hintEs)) + '</span></span>' +
          '<span class="dd-sav-arrow" aria-hidden="true">→</span></button>';
      }).join('');
      return '<div class="dd-sav-hub-head">' +
        '<div class="dd-sav-eyebrow">' + esc(L('A COMPARATIVE EXPLORATORY STUDY', 'UN ESTUDIO COMPARATIVO EXPLORATORIO')) + '</div>' +
        '<h2 class="dd-sav-h2">' + esc(L('The Savior in different languages', 'El Salvador en distintos idiomas')) + '</h2>' +
        '<p class="dd-sav-lead">' + esc(L('A comparative exploratory study of 125 languages and language varieties', 'Un estudio comparativo exploratorio de 125 lenguas y variedades lingüísticas')) + '</p>' +
        '<p class="dd-sav-meta">' + esc(L('Prepared 2 October 2026 · 125 languages · 11 regions · 8 translation strategies', 'Preparado el 2 de octubre de 2026 · 125 lenguas · 11 regiones · 8 estrategias de traducción')) + '</p>' +
        '<p class="dd-sav-note">' + esc(L('This section presents a comparative study of 125 languages and language varieties (2 October 2026). The report text, language names, notes, and references are in your language. Counts and bars are calculated from the data table.', 'Esta sección presenta un estudio comparativo de 125 lenguas y variedades lingüísticas (2 de octubre de 2026). El texto del informe, los nombres de las lenguas, las notas y las referencias están en tu idioma. Los conteos y las barras se calculan a partir de la tabla de datos.')) + '</p>' +
        '<button type="button" class="dd-sav-cta" data-sav-explore>' + esc(L('Explore the 125 languages', 'Explora las 125 lenguas')) + ' →</button>' +
        '</div>' +
        '<div class="dd-sav-list">' + cards + '</div>';
    }

    function patternsHtml() {
      var cards = api.patterns.map(function (p) {
        var extra = p.sub ? L(p.sub.length + ' strategies', p.sub.length + ' estrategias') : '';
        return '<button type="button" class="dd-sav-card" data-sav-pattern="' + esc(p.id) + '">' +
          '<span class="dd-sav-num dd-sav-num-id" aria-hidden="true">' + esc(p.id) + '</span>' +
          '<span class="dd-sav-card-t"><strong>' + esc(L(p.en, p.es)) + '</strong>' + (extra ? '<span>' + esc(extra) + '</span>' : '') + '</span>' +
          '<span class="dd-sav-arrow" aria-hidden="true">→</span></button>';
      }).join('');
      return '<div class="dd-sav-topwrap">' + backBtn() + nextBtn() + '</div>' +
        '<h2 class="dd-sav-h2">' + esc(chapterTitle('patterns')) + '</h2>' +
        '<p class="dd-sav-sub">' + esc(L('Seven patterns. Tap one to read it.', 'Siete patrones. Toca uno para leerlo.')) + '</p>' +
        '<div class="dd-sav-list">' + cards + '</div>' + bottom();
    }

    function outlierTable() {
      var cols = [L('Language and expression', 'Lengua y expresión'), L('Broad IPA guide', 'Guía IPA aproximada'), L('Outlier strategy', 'Estrategia atípica'), L('Analytical note', 'Nota analítica')];
      var head = '<thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead>';
      var rows = isEs() && api.outliersEs.length ? api.outliersEs : api.outliers;
      var body = '<tbody>' + rows.map(function (r) {
        return '<tr>' + r.map(function (cell, i) { return '<td data-label="' + esc(cols[i]) + '" dir="auto">' + esc(cell) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody>';
      return '<div class="dd-sav-tablewrap"><table class="dd-sav-table">' + head + body + '</table></div>';
    }

    function patternHtml(id) {
      var p = findPattern(id);
      if (!p) return hubHtml();
      var pe = isEs() ? (api.patternsEs[id] || {}) : {};
      var h = '<div class="dd-sav-topwrap">' + backBtn() + '</div><h2 class="dd-sav-h2">' + esc(id + ' ' + L(p.en, p.es)) + '</h2>';
      if (p.html) h += textBlock(pe.html || p.html);
      if (p.table === 'outliers') h += outlierTable();
      if (p.after) h += textBlock(pe.after || p.after);
      if (p.sub) {
        h += '<div class="dd-sav-list">' + p.sub.map(function (s) {
          return '<button type="button" class="dd-sav-card" data-sav-pattern="' + esc(s.id) + '">' +
            '<span class="dd-sav-num dd-sav-num-id" aria-hidden="true">' + esc(s.id) + '</span>' +
            '<span class="dd-sav-card-t"><strong>' + esc(L(s.en, s.es)) + '</strong></span>' +
            '<span class="dd-sav-arrow" aria-hidden="true">→</span></button>';
        }).join('') + '</div>';
      }
      if (p.close) h += textBlock(pe.close || p.close);
      return h + bottom();
    }

    function bars(kind) {
      var list = kind === 'r' ? api.regions : api.strategies;
      var counts = list.map(function (v, i) { return { v: v, i: i, n: 0 }; });
      api.entries.forEach(function (e) {
        var key = kind === 'r' ? e.region : e.strategy;
        for (var i = 0; i < counts.length; i++) if (counts[i].v === key) { counts[i].n++; break; }
      });
      counts.sort(function (a, b) { return b.n - a.n || a.i - b.i; });
      var max = counts[0] ? counts[0].n : 1;
      return '<div class="dd-sav-bars">' + counts.map(function (c) {
        var attr = kind === 'r' ? ' data-sav-region="' : ' data-sav-strategy="';
        return '<button type="button" class="dd-sav-bar"' + attr + esc(c.v) + '">' +
          '<span class="dd-sav-bar-l">' + esc(cat(kind, c.v)) + '</span>' +
          '<span class="dd-sav-bar-track" aria-hidden="true"><span class="dd-sav-bar-fill" style="width:' + Math.max(4, Math.round(100 * c.n / max)) + '%"></span></span>' +
          '<span class="dd-sav-bar-n">' + c.n + '</span></button>';
      }).join('') + '</div>';
    }

    function overviewHtml() {
      var c = api.chapters.overview;
      return '<div class="dd-sav-topwrap">' + backBtn() + nextBtn() + '</div>' +
        '<h2 class="dd-sav-h2">' + esc(chapterTitle('overview')) + '</h2>' +
        textBlock(isEs() && api.chaptersEs.overview ? api.chaptersEs.overview : c.html) +
        '<h3 class="dd-sav-h3">' + esc(L('Languages by region', 'Lenguas por región')) + '</h3>' +
        '<p class="dd-sav-sub">' + esc(L('Tap a region to see its languages in the data table.', 'Toca una región para ver sus lenguas en la tabla de datos.')) + '</p>' +
        bars('r') +
        textBlock(isEs() && api.overview2Es ? api.overview2Es : OVERVIEW2) +
        '<h3 class="dd-sav-h3">' + esc(L('Languages by translation strategy', 'Lenguas por estrategia de traducción')) + '</h3>' +
        '<p class="dd-sav-sub">' + esc(L('Tap a strategy to see its languages in the data table.', 'Toca una estrategia para ver sus lenguas en la tabla de datos.')) + '</p>' +
        bars('s') +
        '<p class="dd-sav-note">' + esc(L('Figures 1–3 of the original report (coverage, strategy frequency, word cloud) are not included here. The counts above come from the data table.', 'Las figuras 1–3 del informe original (cobertura, frecuencia de estrategias, nube de palabras) no están incluidas aquí. Los conteos de arriba se calculan a partir de la tabla de datos.')) + '</p>' +
        bottom();
    }

    function matchEntry(e, f) {
      if (f.region && e.region !== f.region) return false;
      if (f.strategy && e.strategy !== f.strategy) return false;
      if (f.conf && e.conf !== f.conf) return false;
      var q = (f.q || '').trim().toLowerCase();
      if (!q) return true;
      var hay = [e.lang, e.form, e.translit, e.gloss, e.strategy, e.source, e.conf, e.ipa, e.breakdown, e.region, REGION_ES[e.region] || '', STRATEGY_ES[e.strategy] || '', e.langEs, e.glossEs, e.breakdownEs].join(' ').toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    function rowHtml(e) {
      var es = isEs();
      return '<button type="button" class="dd-sav-row" data-sav-entry="' + esc(e.lang) + '">' +
        '<span class="dd-sav-row-top"><strong>' + esc(es ? e.langEs : e.lang) + '</strong><span class="dd-sav-form" dir="auto">' + esc(e.form) + '</span></span>' +
        '<span class="dd-sav-row-ipa" dir="auto">' + esc(e.translit) + ' · ' + esc(e.ipa) + '</span>' +
        '<span class="dd-sav-row-gloss">' + esc(es ? e.glossEs : e.gloss) + '</span>' +
        '<span class="dd-sav-row-meta"><span>' + esc(cat('r', e.region)) + '</span><span>' + esc(cat('s', e.strategy)) + '</span><span>' + esc(L('confidence: ', 'confianza: ') + cat('c', e.conf)) + '</span></span>' +
        '<span class="dd-sav-arrow" aria-hidden="true">→</span></button>';
    }
    function fillRows() {
      var rows = document.getElementById('ddSavRows');
      var cnt = document.getElementById('ddSavCount');
      if (!rows || !state.filters) return;
      var list = sortEntries(api.entries.filter(function (e) { return matchEntry(e, state.filters); }), isEs());
      rows.innerHTML = list.length ? list.map(rowHtml).join('') : '<p class="dd-sav-empty">' + esc(L('No language matches these filters. Try another word or clear the filters.', 'Ninguna lengua coincide con estos filtros. Prueba otra palabra o borra los filtros.')) + '</p>';
      if (cnt) cnt.textContent = L('Showing ' + list.length + ' of ' + api.entries.length + ' languages', 'Mostrando ' + list.length + ' de ' + api.entries.length + ' lenguas');
    }

    function exploreHtml() {
      var key = state.key === 'breakdowns' ? 'breakdowns' : 'data';
      var c = api.chapters[key];
      var f = state.filters || { q: '', region: '', strategy: '', conf: '' };
      var regionOpts = '<option value="">' + esc(L('All regions', 'Todas las regiones')) + '</option>' + api.regions.map(function (v) { return '<option value="' + esc(v) + '"' + (f.region === v ? ' selected' : '') + '>' + esc(cat('r', v)) + '</option>'; }).join('');
      var stratOpts = '<option value="">' + esc(L('All strategies', 'Todas las estrategias')) + '</option>' + api.strategies.map(function (v) { return '<option value="' + esc(v) + '"' + (f.strategy === v ? ' selected' : '') + '>' + esc(cat('s', v)) + '</option>'; }).join('');
      var confOpts = '<option value="">' + esc(L('All confidence levels', 'Todos los niveles de confianza')) + '</option>' + ['high', 'medium', 'low'].map(function (v) { return '<option value="' + v + '"' + (f.conf === v ? ' selected' : '') + '>' + esc(L('Confidence: ', 'Confianza: ') + cat('c', v)) + '</option>'; }).join('');
      return '<div class="dd-sav-topwrap">' + backBtn() + nextBtn() + '</div>' +
        '<h2 class="dd-sav-h2">' + esc(chapterTitle(key)) + '</h2>' +
        textBlock(isEs() && api.chaptersEs[key] ? api.chaptersEs[key] : c.html) +
        '<div class="dd-sav-filters">' +
          '<input type="search" id="ddSavQ" class="dd-sav-input" value="' + esc(f.q) + '" placeholder="' + esc(L('Search language, word, or meaning', 'Busca lengua, palabra o significado')) + '" aria-label="' + esc(L('Search the languages', 'Buscar en las lenguas')) + '">' +
          '<select id="ddSavRegion" class="dd-sav-select" aria-label="' + esc(L('Region', 'Región')) + '">' + regionOpts + '</select>' +
          '<select id="ddSavStrategy" class="dd-sav-select" aria-label="' + esc(L('Translation strategy', 'Estrategia de traducción')) + '">' + stratOpts + '</select>' +
          '<select id="ddSavConf" class="dd-sav-select" aria-label="' + esc(L('Confidence', 'Confianza')) + '">' + confOpts + '</select>' +
          '<button type="button" class="dd-sav-clear" id="ddSavClear">' + esc(L('Clear filters', 'Borrar filtros')) + '</button>' +
        '</div>' +
        '<div class="dd-sav-count" id="ddSavCount" aria-live="polite"></div>' +
        '<div class="dd-sav-rows" id="ddSavRows"></div>' +
        '<p class="dd-sav-note">' + esc(L('Source codes are explained in section 2, “Corpus construction and evidence”. Low-confidence entries are marked for checking and are not publication-ready translations.', 'Los códigos de fuente se explican en la sección 2, «Cómo se creó el corpus y qué pruebas usa». Las entradas de confianza baja están marcadas para revisión y no son traducciones listas para publicar.')) + '</p>' +
        bottom();
    }

    function entryHtml(lang) {
      var e = null;
      for (var i = 0; i < api.entries.length; i++) if (api.entries[i].lang === lang) { e = api.entries[i]; break; }
      if (!e) return hubHtml();
      var es = isEs();
      var d = function (label, val) { return '<div class="dd-sav-dl-row"><dt>' + esc(label) + '</dt><dd dir="auto">' + esc(val) + '</dd></div>'; };
      return '<div class="dd-sav-topwrap">' + backBtn() + nextBtn() + '</div>' +
        '<div class="dd-sav-entry">' +
        '<div class="dd-sav-entry-lang">' + esc(es ? e.langEs : e.lang) + '</div>' +
        '<div class="dd-sav-entry-form" dir="auto">' + esc(e.form) + '</div>' +
        '<div class="dd-sav-entry-translit" dir="auto">' + esc(e.translit) + '</div>' +
        '<div class="dd-sav-entry-ipa" dir="auto">' + esc(e.ipa) + '</div>' +
        '<dl class="dd-sav-dl">' +
          d(L('Literal gloss', 'Significado literal'), es ? e.glossEs : e.gloss) +
          d(L('Translation strategy', 'Estrategia de traducción'), cat('s', e.strategy)) +
          d(L('Region', 'Región'), cat('r', e.region)) +
          d(L('Source', 'Fuente'), e.source) +
          d(L('Confidence', 'Confianza'), cat('c', e.conf)) +
        '</dl>' +
        '<div class="dd-sav-breakdown"><h3 class="dd-sav-h3">' + esc(L('Breakdown', 'Desglose')) + '</h3><p dir="auto">' + esc(es ? e.breakdownEs : e.breakdown) + '</p></div>' +
        '<p class="dd-sav-note">' + esc(L('Source codes are explained in section 2, “Corpus construction and evidence”. From the study “The Savior in different languages” (2 October 2026).', 'Los códigos de fuente se explican en la sección 2, «Cómo se creó el corpus y qué pruebas usa». Del estudio «El Salvador en distintos idiomas» (2 de octubre de 2026).')) + '</p>' +
        '</div>' + bottom();
    }

    function refsHtml() {
      return '<div class="dd-sav-topwrap">' + backBtn() + nextBtn() + '</div>' +
        '<h2 class="dd-sav-h2">' + esc(chapterTitle('refs')) + '</h2>' +
        '<p class="dd-sav-sub">' + esc(L('All links open in a new tab and need internet.', 'Todos los enlaces se abren en una pestaña nueva y necesitan internet.')) + '</p>' +
        '<ol class="dd-sav-refs">' + (isEs() && api.refsEs.length ? api.refsEs : api.refs).map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>' + bottom();
    }

    function viewHtml() {
      switch (state.view) {
        case 'chapter':
          var c = api.chapters[state.id];
          if (!c || !c.html) return hubHtml();
          return '<div class="dd-sav-topwrap">' + backBtn() + '</div><h2 class="dd-sav-h2">' + esc(chapterTitle(state.id)) + '</h2>' + textBlock(isEs() && api.chaptersEs[state.id] ? api.chaptersEs[state.id] : c.html) + bottom();
        case 'overview': return overviewHtml();
        case 'patterns': return patternsHtml();
        case 'pattern': return patternHtml(state.id);
        case 'explore': return exploreHtml();
        case 'entry': return entryHtml(state.lang);
        case 'refs': return refsHtml();
        default: return hubHtml();
      }
    }

    function bind() {
      if (state.view !== 'explore') return;
      var q = document.getElementById('ddSavQ');
      if (q) q.addEventListener('input', function () { state.filters.q = q.value; fillRows(); if (window.ddReveal) window.ddReveal(document.getElementById('ddSavRows')); });
      var rEl = document.getElementById('ddSavRegion');
      if (rEl) rEl.addEventListener('change', function () { state.filters.region = rEl.value; fillRows(); if (window.ddReveal) window.ddReveal(document.getElementById('ddSavRows'), true); });
      var sEl = document.getElementById('ddSavStrategy');
      if (sEl) sEl.addEventListener('change', function () { state.filters.strategy = sEl.value; fillRows(); if (window.ddReveal) window.ddReveal(document.getElementById('ddSavRows'), true); });
      var cEl = document.getElementById('ddSavConf');
      if (cEl) cEl.addEventListener('change', function () { state.filters.conf = cEl.value; fillRows(); if (window.ddReveal) window.ddReveal(document.getElementById('ddSavRows'), true); });
      var cl = document.getElementById('ddSavClear');
      if (cl) cl.addEventListener('click', function () { state.filters = { q: '', region: '', strategy: '', conf: '' }; render(false); if (window.ddReveal) window.ddReveal(document.getElementById('ddSavRows'), true); });
      fillRows();
    }

    function render(scroll) {
      panel.innerHTML = viewHtml();
      bind();
      if (scroll) { try { window.scrollTo(0, 0); } catch (e) {} }
    }

    panel.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-sav-back],[data-sav-next],[data-sav-ch],[data-sav-pattern],[data-sav-explore],[data-sav-region],[data-sav-strategy],[data-sav-entry]') : null;
      if (!t || !panel.contains(t)) return;
      if (t.hasAttribute('data-sav-back')) { back(); return; }
      if (t.hasAttribute('data-sav-next')) { var nv = nextView(); if (nv) go(nv); return; }
      if (t.dataset.savCh) {
        var id = t.dataset.savCh;
        if (id === 'patterns') { go({ view: 'patterns' }); return; }
        var c = api.chapters[id] || {};
        if (c.custom === 'overview') go({ view: 'overview' });
        else if (c.custom === 'explore') go({ view: 'explore', key: id, filters: { q: '', region: '', strategy: '', conf: '' } });
        else if (c.custom === 'refs') go({ view: 'refs' });
        else go({ view: 'chapter', id: id });
        return;
      }
      if (t.dataset.savPattern) { go({ view: 'pattern', id: t.dataset.savPattern }); return; }
      if (t.hasAttribute('data-sav-explore')) { go({ view: 'explore', key: 'data', filters: { q: '', region: '', strategy: '', conf: '' } }); return; }
      if (t.dataset.savRegion) { go({ view: 'explore', key: 'data', filters: { q: '', region: t.dataset.savRegion, strategy: '', conf: '' } }); return; }
      if (t.dataset.savStrategy) { go({ view: 'explore', key: 'data', filters: { q: '', region: '', strategy: t.dataset.savStrategy, conf: '' } }); return; }
      if (t.dataset.savEntry) { go({ view: 'entry', lang: t.dataset.savEntry }); return; }
    });

    var langBtn = document.getElementById('v12Language');
    if (langBtn) langBtn.addEventListener('click', function () {
      setTimeout(function () { render(false); }, 140);
    });

    render(false);
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined') init(api);
  return api;
});
