import type { Lang } from './types'
import { PLAN_CHECKED } from './plan'

type L = Record<Lang, string>

/**
 * Trusted-source library. Facts are our own wording of public rules, each with its
 * source and check date. Sources are LINKED, not copied: anabin's imprint forbids
 * putting its content into databases without written consent.
 */
export const CHECKED = '2026-10-31'

export interface Fact { id: string; title: L; body: L; source: string; url: string; checked?: string }

export const FACTS: Fact[] = [
  {
    id: 'blocked',
    title: { en: 'Proof of money for students', si: 'සිසුන් සඳහා මුදල් සාක්ෂි', ta: 'மாணவர்களுக்கான நிதிச் சான்று' },
    body: {
      en: 'Student visa applicants usually show €11,904 a year, which is €992 a month, often in a blocked account. Your own money stays yours and you draw it monthly.',
      si: 'ශිෂ්‍ය වීසා අයදුම්කරුවන් සාමාන්‍යයෙන් වසරකට යුරෝ 11,904ක්, එනම් මසකට යුරෝ 992ක් පෙන්විය යුතුය. බොහෝ විට එය අවහිර කළ ගිණුමක තැන්පත් කෙරේ. එම මුදල ඔබේමය; මාසිකව ලබාගත හැක.',
      ta: 'மாணவர் விசா விண்ணப்பதாரர்கள் பொதுவாக ஆண்டுக்கு €11,904, அதாவது மாதம் €992 காட்ட வேண்டும். பெரும்பாலும் இது முடக்கப்பட்ட கணக்கில் இருக்கும். அந்தப் பணம் உங்களுடையதே; மாதந்தோறும் எடுத்துக்கொள்ளலாம்.',
    },
    source: 'Make it in Germany', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/studying',
  },
  {
    id: 'ausbildung',
    title: { en: 'Vocational training visa', si: 'වෘත්තීය පුහුණු වීසා', ta: 'தொழிற்பயிற்சி விசா' },
    body: {
      en: 'You need a training place and at least B1 German. For 2026, a training allowance of €1,048 gross or €822 net a month counts as enough to live on. Below that, you show €1,091 a month another way.',
      si: 'ඔබට පුහුණු ස්ථානයක් සහ අවම වශයෙන් B1 ජර්මන් දැනුම අවශ්‍යයි. 2026 සඳහා, මසකට දළ යුරෝ 1,048ක් හෝ ශුද්ධ යුරෝ 822ක පුහුණු දීමනාවක් ජීවන වියදමට ප්‍රමාණවත් ලෙස සැලකේ. ඊට අඩු නම් මසකට යුරෝ 1,091ක් වෙනත් ආකාරයකින් පෙන්විය යුතුය.',
      ta: 'உங்களுக்கு ஒரு பயிற்சி இடமும் குறைந்தது B1 ஜெர்மனும் தேவை. 2026-க்கு, மாதம் €1,048 மொத்தம் அல்லது €822 நிகர பயிற்சி ஊதியம் வாழ்க்கைச் செலவுக்குப் போதுமானதாகக் கருதப்படும். அதைவிடக் குறைவாக இருந்தால், மாதம் €1,091 வேறு வழியில் காட்ட வேண்டும்.',
    },
    source: 'Make it in Germany', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/training',
  },
  {
    id: 'shortterm',
    title: { en: 'Short-term and seasonal work', si: 'කෙටිකාලීන හා සෘතුමය රැකියා', ta: 'குறுகிய கால மற்றும் பருவகால வேலை' },
    body: {
      en: 'Germany allows up to 8 months of work in any 12, under a yearly quota. The employer must follow a collective pay agreement and pay your necessary travel costs. Each site can bring up to 10 people this way in 12 months.',
      si: 'වාර්ෂික කෝටාවක් යටතේ, ඕනෑම මාස 12ක් තුළ මාස 8ක් දක්වා වැඩ කිරීමට ජර්මනිය ඉඩ දෙයි. සේවායෝජකයා සාමූහික වැටුප් ගිවිසුමක් අනුගමනය කර ඔබේ අවශ්‍ය ගමන් වියදම් ගෙවිය යුතුය. එක් ස්ථානයකට මාස 12කදී මේ ආකාරයෙන් 10 දෙනෙකු දක්වා ගෙන්විය හැක.',
      ta: 'ஆண்டு ஒதுக்கீட்டின் கீழ், எந்த 12 மாதங்களிலும் 8 மாதங்கள் வரை வேலை செய்ய ஜெர்மனி அனுமதிக்கிறது. முதலாளி கூட்டு ஊதிய ஒப்பந்தத்தைப் பின்பற்றி, தேவையான பயணச் செலவுகளை ஏற்க வேண்டும். ஒரு பணியிடம் 12 மாதங்களில் இவ்வாறு 10 பேர் வரை அழைக்கலாம்.',
    },
    source: '§ 15d BeschV', url: 'https://www.gesetze-im-internet.de/beschv_2013/__15d.html',
  },
  {
    id: 'fees',
    title: { en: 'Who may charge you', si: 'ඔබෙන් ගාස්තු අයකළ හැක්කේ කාටද', ta: 'உங்களிடம் யார் கட்டணம் வசூலிக்கலாம்' },
    body: {
      en: 'In Germany, a placement service for a training place may take payment only from the employer. Never pay anyone to "buy" a training place.',
      si: 'ජර්මනියේ, පුහුණු ස්ථානයක් සොයා දීමේ සේවාවකට ගෙවීම් ලබාගත හැක්කේ සේවායෝජකයාගෙන් පමණි. පුහුණු ස්ථානයක් "මිලදී ගැනීමට" කිසිවෙකුට මුදල් නොගෙවන්න.',
      ta: 'ஜெர்மனியில், பயிற்சி இடத்தைப் பெற்றுத்தரும் சேவை முதலாளியிடமிருந்து மட்டுமே பணம் பெறலாம். பயிற்சி இடத்தை "வாங்க" யாருக்கும் பணம் கொடுக்காதீர்கள்.',
    },
    source: '§ 296a SGB III', url: 'https://www.gesetze-im-internet.de/sgb_3/__296a.html',
  },
  {
    id: 'anabin',
    title: { en: 'Do my A Levels open a German university?', si: 'මගේ උසස් පෙළ ජර්මන් විශ්වවිද්‍යාලයකට දොර විවෘත කරයිද?', ta: 'என் உயர்தரம் ஜெர்மன் பல்கலைக்கழகத்தைத் திறக்குமா?' },
    body: {
      en: 'Usually yes, for subjects related to what you studied. Sri Lankan O/L plus A/L (from 2002, with the Common General Test) and Pearson Edexcel or Cambridge International A Levels all give direct, subject-related access, if minimum subject rules are met. Your plan shows the rules for your exam.',
      si: 'සාමාන්‍යයෙන් ඔව්, ඔබ හැදෑරූ දෙයට අදාළ විෂයයන් සඳහා. ශ්‍රී ලාංකික සා/පෙළ සහ උ/පෙළ (2002 සිට, පොදු සාමාන්‍ය පරීක්ෂණය සමඟ) සහ Pearson Edexcel හෝ Cambridge International A Levels අවම විෂය නීති සපුරා ඇත්නම් අදාළ විෂයයන්ට සෘජු ප්‍රවේශය ලබාදෙයි. ඔබේ විභාගයට අදාළ නීති ඔබේ සැලැස්මේ දැක්වේ.',
      ta: 'பொதுவாக ஆம், நீங்கள் படித்தவற்றுக்குத் தொடர்புடைய பாடங்களுக்கு. இலங்கை சா/த மற்றும் உ/த (2002 முதல், பொதுத் தேர்வுடன்), Pearson Edexcel அல்லது Cambridge International A Levels ஆகியவை குறைந்தபட்ச பாட விதிகள் பூர்த்தியானால் நேரடி அனுமதி தருகின்றன. உங்கள் தேர்வுக்கான விதிகள் உங்கள் திட்டத்தில் காட்டப்படும்.',
    },
    source: 'anabin (KMK)', url: 'https://anabin.kmk.org/db/schulabschluesse-mit-hochschulzugang', checked: PLAN_CHECKED,
  },
  {
    id: 'embassy',
    title: { en: 'How long does the visa take?', si: 'වීසාවට කොපමණ කාලයක් ගතවේද?', ta: 'விசாவுக்கு எவ்வளவு காலம் ஆகும்?' },
    body: {
      en: 'The German Embassy in Sri Lanka, in Colombo, handles visas for the whole country and usually decides long-stay visas in about three months. Students, trainees and skilled workers first upload documents to the online portal, then attend in person. The fee is €75. The embassy states that no visa agent can speed things up or guarantee a visa.',
      si: 'මුළු රටටම වීසා හසුරුවන කොළඹ පිහිටි ශ්‍රී ලංකාවේ ජර්මානු තානාපති කාර්යාලය දිගු කාලීන වීසා සාමාන්‍යයෙන් මාස තුනකින් පමණ තීරණය කරයි. සිසුන්, පුහුණුලාභීන් සහ නිපුණ සේවකයින් පළමුව මාර්ගගත ද්වාරයට ලේඛන උඩුගත කර පසුව පෞද්ගලිකව පැමිණේ. ගාස්තුව යුරෝ 75කි. කිසිදු වීසා නියෝජිතයෙකුට ක්‍රියාවලිය ඉක්මන් කිරීමට හෝ වීසාවක් සහතික කිරීමට නොහැකි බව තානාපති කාර්යාලය පවසයි.',
      ta: 'நாடு முழுவதற்குமான விசாக்களைக் கையாளும், கொழும்பில் உள்ள இலங்கைக்கான ஜெர்மன் தூதரகம் நீண்டகால விசாக்களைப் பொதுவாக சுமார் மூன்று மாதங்களில் முடிவு செய்கிறது. மாணவர்கள், பயிற்சியாளர்கள், திறமையான பணியாளர்கள் முதலில் இணையவாயிலில் ஆவணங்களைப் பதிவேற்றி, பின்னர் நேரில் செல்கின்றனர். கட்டணம் €75. எந்த விசா முகவராலும் செயல்முறையை விரைவுபடுத்தவோ விசாவை உறுதிசெய்யவோ முடியாது என்று தூதரகம் கூறுகிறது.',
    },
    source: 'German Embassy in Sri Lanka', url: 'https://colombo.diplo.de/lk-en/service/national-visa-1437950', checked: PLAN_CHECKED,
  },
  {
    id: 'goethe',
    title: { en: 'Which German certificate counts?', si: 'පිළිගන්නේ කුමන ජර්මන් සහතිකයද?', ta: 'எந்த ஜெர்மன் சான்றிதழ் ஏற்கப்படும்?' },
    body: {
      en: 'For a visa, the embassy accepts German certificates from the Goethe-Institut Colombo only. Learn wherever you live in Sri Lanka, online or at a local school, but plan a trip to Colombo for the exam.',
      si: 'වීසාවක් සඳහා තානාපති කාර්යාලය පිළිගන්නේ ගොතේ ආයතනය කොළඹ ජර්මන් සහතික පමණි. ශ්‍රී ලංකාවේ ඔබ ජීවත් වන ඕනෑම තැනක, මාර්ගගතව හෝ ප්‍රාදේශීය පාසලක ඉගෙන ගන්න, නමුත් විභාගය සඳහා කොළඹ ගමනක් සැලසුම් කරන්න.',
      ta: 'விசாவுக்கு, கொழும்பு கோதே நிறுவனத்தின் ஜெர்மன் சான்றிதழ்களை மட்டுமே தூதரகம் ஏற்கிறது. இலங்கையில் நீங்கள் வசிக்கும் எந்த இடத்திலும், இணையத்தில் அல்லது உள்ளூர் பள்ளியில் கற்கலாம், ஆனால் தேர்வுக்காக கொழும்புப் பயணத்தைத் திட்டமிடுங்கள்.',
    },
    source: 'German Embassy in Sri Lanka: FAQ', url: 'https://colombo.diplo.de/lk-en/service/1589168-1589168', checked: PLAN_CHECKED,
  },
  {
    id: 'bluecard',
    title: { en: 'Salary for an EU Blue Card', si: 'EU නිල් කාඩ්පත සඳහා වැටුප', ta: 'EU நீல அட்டைக்கான சம்பளம்' },
    body: {
      en: 'With a recognised degree, a job paying at least €50,700 a year qualifies (2026). In shortage jobs, and if you graduated less than three years ago, €45,934.20 is enough. IT specialists can qualify without a degree after three years of IT work in the last seven.',
      si: 'පිළිගත් උපාධියක් සමඟ වසරකට අවම යුරෝ 50,700ක් ගෙවන රැකියාවක් සුදුසුකම් ලබයි (2026). හිඟ රැකියා සඳහා සහ වසර තුනකට අඩු කාලයකට පෙර උපාධිය ලැබුවේ නම් යුරෝ 45,934.20 ප්‍රමාණවත්. පසුගිය වසර හතෙන් තුනක් IT ක්ෂේත්‍රයේ සේවය කළ IT විශේෂඥයින්ට උපාධියක් නොමැතිව සුදුසුකම් ලැබිය හැක.',
      ta: 'அங்கீகரிக்கப்பட்ட பட்டத்துடன், ஆண்டுக்குக் குறைந்தது €50,700 சம்பளம் தரும் வேலை தகுதி பெறும் (2026). பற்றாக்குறைப் பணிகளுக்கும், மூன்று ஆண்டுகளுக்குள் பட்டம் பெற்றிருந்தாலும் €45,934.20 போதும். கடந்த ஏழு ஆண்டுகளில் மூன்று ஆண்டுகள் IT பணி செய்த IT நிபுணர்கள் பட்டம் இல்லாமலும் தகுதி பெறலாம்.',
    },
    source: 'Make it in Germany: EU Blue Card', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/eu-blue-card', checked: PLAN_CHECKED,
  },
  {
    id: 'slbfe',
    title: { en: 'Registering with SLBFE before you leave', si: 'පිටත්වීමට පෙර SLBFE හි ලියාපදිංචිය', ta: 'புறப்படும் முன் SLBFE பதிவு' },
    body: {
      en: 'Sri Lankans leaving for work abroad must register with the Bureau of Foreign Employment before departure. A first registration is Rs 22,027 and includes SLBFE insurance for the contract period. You can start online, but SLBFE must verify it.',
      si: 'විදේශ රැකියා සඳහා පිටත්වන ශ්‍රී ලාංකිකයින් පිටත්වීමට පෙර විදේශ සේවා නියුක්ති කාර්යාංශයේ ලියාපදිංචි විය යුතුය. පළමු ලියාපදිංචිය රු. 22,027ක් වන අතර ගිවිසුම් කාලය සඳහා SLBFE රක්ෂණය ඇතුළත්ය. මාර්ගගතව ආරම්භ කළ හැකි නමුත් SLBFE විසින් එය තහවුරු කළ යුතුය.',
      ta: 'வெளிநாட்டு வேலைக்குச் செல்லும் இலங்கையர்கள் புறப்படும் முன் வெளிநாட்டு வேலைவாய்ப்புப் பணியகத்தில் பதிவு செய்ய வேண்டும். முதல் பதிவு ரூ. 22,027; ஒப்பந்தக் காலத்திற்கான SLBFE காப்பீடும் அடங்கும். இணையத்தில் தொடங்கலாம், ஆனால் SLBFE சரிபார்க்க வேண்டும்.',
    },
    source: 'SLBFE', url: 'https://www.slbfe.lk/new-renew-registration/', checked: PLAN_CHECKED,
  },
  {
    id: 'family',
    title: { en: 'Joining family in Germany', si: 'ජර්මනියේ පවුල සමඟ එක්වීම', ta: 'ஜெர்மனியில் குடும்பத்துடன் சேருதல்' },
    body: {
      en: 'Spouses need German A1 from the Goethe-Institut, except when joining an EU citizen who is not German. Marriage and birth certificates need a copy certified by the Ministry of Foreign Relations and a translation. The fee is €75, nothing for family of German or EU citizens. Expect about six months, because Sri Lankan documents are verified.',
      si: 'ජර්මන් නොවන EU පුරවැසියෙකු සමඟ එක්වීම හැර, කලත්‍රයින්ට ගොතේ ආයතනයෙන් ජර්මන් A1 අවශ්‍යයි. විවාහ සහ උප්පැන්න සහතිකවලට විදේශ සබඳතා අමාත්‍යාංශය සහතික කළ පිටපතක් සහ පරිවර්තනයක් අවශ්‍යයි. ගාස්තුව යුරෝ 75; ජර්මන් හෝ EU පුරවැසියන්ගේ පවුලට නොමිලේ. ශ්‍රී ලාංකික ලේඛන සත්‍යාපනය කරන බැවින් මාස හයක් පමණ ගතවේ.',
      ta: 'ஜெர்மானியர் அல்லாத EU குடிமகனுடன் சேருவது தவிர, துணைவர்களுக்கு கோதே நிறுவனத்தின் ஜெர்மன் A1 தேவை. திருமண மற்றும் பிறப்புச் சான்றிதழ்களுக்கு வெளிநாட்டு உறவுகள் அமைச்சு சான்றளித்த நகலும் மொழிபெயர்ப்பும் தேவை. கட்டணம் €75; ஜெர்மன் அல்லது EU குடிமக்களின் குடும்பத்துக்கு இல்லை. இலங்கை ஆவணங்கள் சரிபார்க்கப்படுவதால் சுமார் ஆறு மாதங்கள் ஆகும்.',
    },
    source: 'German Embassy in Sri Lanka', url: 'https://colombo.diplo.de/lk-en/service/2703026-2703026', checked: '2026-12-21',
  },
  {
    id: 'schengen',
    title: { en: 'Visiting Germany', si: 'ජර්මනියට සංචාරය', ta: 'ஜெர்மனிக்கு வருகை' },
    body: {
      en: 'A Schengen visa allows up to 90 days in any 180. Apply at the VFS centre in Colombo up to six months ahead; a decision usually takes 15 days, up to 45. The fee is €90, €45 for children aged 6 to 11, free under 6. Travel insurance must cover at least €30,000. Do not buy tickets before the visa is granted. You never need an agent.',
      si: 'ෂෙන්ගන් වීසාවක් ඕනෑම දින 180ක් තුළ දින 90ක් දක්වා ඉඩ දෙයි. මාස හයකට පෙර දක්වා කොළඹ VFS මධ්‍යස්ථානයේ අයදුම් කරන්න; තීරණයට සාමාන්‍යයෙන් දින 15ක්, දින 45ක් දක්වා ගතවේ. ගාස්තුව යුරෝ 90; වයස 6 සිට 11 දක්වා යුරෝ 45; 6ට අඩු අයට නොමිලේ. සංචාරක රක්ෂණය අවම වශයෙන් යුරෝ 30,000ක් ආවරණය කළ යුතුය. වීසාව ලැබීමට පෙර ටිකට් මිලදී නොගන්න. නියෝජිතයෙකු කිසිසේත් අවශ්‍ය නැත.',
      ta: 'ஷெங்கன் விசா எந்த 180 நாட்களிலும் 90 நாட்கள் வரை அனுமதிக்கும். ஆறு மாதங்கள் முன்பு வரை கொழும்பு VFS மையத்தில் விண்ணப்பியுங்கள்; முடிவுக்கு பொதுவாக 15 நாட்கள், 45 வரை ஆகும். கட்டணம் €90; 6 முதல் 11 வயதுக்கு €45; 6 வயதுக்குக் கீழ் இலவசம். பயணக் காப்பீடு குறைந்தது €30,000 காப்பளிக்க வேண்டும். விசா கிடைக்கும் முன் டிக்கெட் வாங்காதீர்கள். முகவர் தேவையே இல்லை.',
    },
    source: 'German Embassy in Sri Lanka', url: 'https://colombo.diplo.de/lk-en/service/schengen-visa-1437956', checked: '2026-12-21',
  },
]
