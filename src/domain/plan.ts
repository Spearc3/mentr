import { professionOf } from './professions'
import { PACK, WEATHER, climateOf } from './climate'
import type { CEFR, Candidate, Lang, Path, Profile } from './types'
import { CEFR_ORDER } from './types'

/**
 * The roadmap. Every step a person takes from Sri Lanka to their first weeks in
 * Germany, per route, timed backwards from the month they want to start.
 *
 * Timing is in weeks relative to the start month: `due` is how many weeks before the
 * start a step should be finished (negative means after arrival), `span` is how long
 * it usually takes. Durations are planning estimates, not promises; the sources say
 * where a figure comes from. Research date: 21 December 2026.
 */
export const PLAN_CHECKED = '2026-12-21'

type L = Record<Lang, string>
export type PlanStage = 'profile' | 'apply' | 'visa' | 'prepare' | 'arrive'
export type Owner = 'you' | 'employer' | 'university' | 'embassy' | 'family'

export interface Source { name: string; url: string }

export interface StepDef {
  id: string
  stage: PlanStage
  owner: Owner
  due: number
  span: number
  title: L
  body: L
  src?: Source
}

const SRC = {
  embassy: { name: 'German Embassy in Sri Lanka', url: 'https://colombo.diplo.de/lk-en/service/national-visa-1437950' },
  portal: { name: 'German Embassy in Sri Lanka: online portal', url: 'https://colombo.diplo.de/lk-en/service/2684748-2684748' },
  goethe: { name: 'German Embassy in Sri Lanka: FAQ', url: 'https://colombo.diplo.de/lk-en/service/1589168-1589168' },
  visa: { name: 'Make it in Germany: how to apply', url: 'https://www.make-it-in-germany.com/en/visa-recognition/apply-for-visa' },
  study: { name: 'Make it in Germany: studying', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/studying' },
  training: { name: 'Make it in Germany: vocational training', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/training' },
  blue: { name: 'Make it in Germany: EU Blue Card', url: 'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/eu-blue-card' },
  fast: { name: 'Make it in Germany: fast-track procedure', url: 'https://www.make-it-in-germany.com/en/visa-recognition/fast-track-procedure-skilled-workers' },
  recog: { name: 'Make it in Germany: recognition', url: 'https://www.make-it-in-germany.com/en/visa-recognition/recognition' },
  jobs: { name: 'Make it in Germany: job listings', url: 'https://www.make-it-in-germany.com/en/working-in-germany/job-listings' },
  anabin: { name: 'anabin (KMK)', url: 'https://anabin.kmk.org/db/schulabschluesse-mit-hochschulzugang' },
  uniassist: { name: 'uni-assist', url: 'https://www.uni-assist.de/en/how-to-apply/plan-your-application/standard-procedure/' },
  mfa: { name: 'Ministry of Foreign Affairs, Consular Affairs', url: 'https://www.mfa.gov.lk/en/consular-affairs-division-2' },
  slbfe: { name: 'SLBFE registration', url: 'https://www.slbfe.lk/new-renew-registration/' },
  meldung: { name: '§ 17 Federal Registration Act', url: 'https://www.gesetze-im-internet.de/bmg/__17.html' },
  arrive: { name: 'Make it in Germany: getting started', url: 'https://www.make-it-in-germany.com/en/arriving-living/getting-started' },
  seasonal: { name: '§ 15d BeschV', url: 'https://www.gesetze-im-internet.de/beschv_2013/__15d.html' },
  spouse: { name: 'German Embassy in Sri Lanka: family reunion to a spouse', url: 'https://colombo.diplo.de/lk-en/service/2703026-2703026' },
  child: { name: 'German Embassy in Sri Lanka: family reunion of a child', url: 'https://colombo.diplo.de/lk-en/service/2703028-2703028' },
  parent: { name: 'German Embassy in Sri Lanka: family reunion of a parent', url: 'https://colombo.diplo.de/lk-en/service/2703030-2703030' },
  bamfEu: { name: 'BAMF: reunification with EU nationals', url: 'https://www.bamf.de/EN/Themen/MigrationAufenthalt/ZuwandererDrittstaaten/Familie/NachzugZuEUBuergern/nachzug-zu-eu-buergern-node.html' },
  schengen: { name: 'German Embassy in Sri Lanka: Schengen visa', url: 'https://colombo.diplo.de/lk-en/service/schengen-visa-1437956' },
  tourist: { name: 'German Embassy in Sri Lanka: visitor and tourist checklist', url: 'https://colombo.diplo.de/lk-en/service/2703038-2703038' },
  climate: { name: 'Deutscher Wetterdienst, 1991–2020', url: 'https://opendata.dwd.de/climate_environment/CDC/regional_averages_DE/monthly/' },
} satisfies Record<string, Source>

const s = (id: string, stage: PlanStage, owner: Owner, due: number, span: number, title: L, body: L, src?: Source): StepDef =>
  ({ id, stage, owner, due, span, title, body, src })

/**
 * Weeks to reach a language level from where the candidate is now: about 12 weeks
 * of intensive course per CEFR level, and at least 4 to book and sit the exam.
 */
export function langWeeks(have: CEFR | null, need: CEFR): number {
  const gap = CEFR_ORDER.indexOf(need) - CEFR_ORDER.indexOf(have ?? 'none')
  return Math.max(4, gap * 12)
}

/* ---------- Steps shared by several routes ---------- */

const papers = (due: number) => s('papers', 'profile', 'you', due, 4,
  { en: 'Certify and translate your papers', si: 'ලේඛන සහතික කර පරිවර්තනය කරන්න', ta: 'ஆவணங்களைச் சான்றளித்து மொழிபெயர்க்கவும்' },
  {
    en: 'Get certified copies and sworn translations. Sri Lankan documents are attested online through the Ministry of Foreign Affairs (e-DAS).',
    si: 'සහතික කළ පිටපත් සහ දිවුරුම් පරිවර්තන ලබාගන්න. ශ්‍රී ලාංකික ලේඛන විදේශ කටයුතු අමාත්‍යාංශයේ e-DAS හරහා මාර්ගගතව සහතික කෙරේ.',
    ta: 'சான்றளிக்கப்பட்ட நகல்களையும் சத்திய மொழிபெயர்ப்புகளையும் பெறுங்கள். இலங்கை ஆவணங்கள் வெளிவிவகார அமைச்சின் e-DAS மூலம் இணையத்தில் சான்றளிக்கப்படுகின்றன.',
  }, SRC.mfa)

const interview = (due: number) => s('interview', 'apply', 'you', due, 4,
  { en: 'Interviews', si: 'සම්මුඛ පරීක්ෂණ', ta: 'நேர்காணல்கள்' },
  {
    en: 'Usually by video. Be ready to explain your language level and why you chose this work.',
    si: 'සාමාන්‍යයෙන් වීඩියෝ හරහා. ඔබේ භාෂා මට්ටම සහ මෙම රැකියාව තෝරාගත් හේතුව පැහැදිලි කිරීමට සූදානම් වන්න.',
    ta: 'பொதுவாகக் காணொளி வழியாக. உங்கள் மொழி நிலையையும் இந்தப் பணியைத் தேர்ந்த காரணத்தையும் விளக்கத் தயாராக இருங்கள்.',
  })

const insure = (due: number) => s('insure', 'visa', 'you', due, 1,
  { en: 'Arrange health insurance', si: 'සෞඛ්‍ය රක්ෂණය සකසන්න', ta: 'சுகாதாரக் காப்பீட்டை ஏற்பாடு செய்யுங்கள்' },
  {
    en: 'You need cover from the day you arrive. Proof is checked when you collect your visa at the latest.',
    si: 'පැමිණෙන දින සිටම ආවරණය අවශ්‍යයි. වීසා ලබාගන්නා විට එහි සාක්ෂි පරීක්ෂා කෙරේ.',
    ta: 'வந்த நாள் முதல் காப்பீடு தேவை. விசாவைப் பெறும்போது அதற்கான சான்று சரிபார்க்கப்படும்.',
  }, SRC.visa)

const portal = (due: number) => s('portal', 'visa', 'you', due, 1,
  { en: 'Submit your visa application online', si: 'වීසා අයදුම්පත මාර්ගගතව යොමු කරන්න', ta: 'விசா விண்ணப்பத்தை இணையத்தில் சமர்ப்பிக்கவும்' },
  {
    en: 'Wherever you live in Sri Lanka, students, trainees and skilled workers apply through the Consular Services Portal. The embassy pre-checks your documents, then sends a link to book your appointment.',
    si: 'ශ්‍රී ලංකාවේ ඔබ කොහේ ජීවත් වුවත් සිසුන්, පුහුණුලාභීන් සහ නිපුණ සේවකයින් කොන්සියුලර් සේවා ද්වාරය හරහා අයදුම් කරයි. තානාපති කාර්යාලය ලේඛන පෙර-පරීක්ෂා කර හමුව වෙන්කිරීමට සබැඳියක් එවයි.',
    ta: 'இலங்கையில் எங்கு வசித்தாலும் மாணவர்கள், பயிற்சியாளர்கள், திறமையான பணியாளர்கள் தூதரக சேவை இணையவாயில் வழியாக விண்ணப்பிக்கின்றனர். தூதரகம் ஆவணங்களை முன்சரிபார்த்து, சந்திப்பை முன்பதிவு செய்ய இணைப்பை அனுப்பும்.',
  }, SRC.portal)

const appointment = (due: number) => s('appointment', 'visa', 'you', due, 1,
  { en: 'Attend your embassy appointment', si: 'තානාපති කාර්යාල හමුවට සහභාගී වන්න', ta: 'தூதரகச் சந்திப்பில் கலந்துகொள்ளுங்கள்' },
  {
    en: 'The appointment is at the embassy in Colombo, so plan the trip if you live elsewhere. Bring every original. Fingerprints are taken and the €75 fee is paid there. Phones and bags are not allowed inside.',
    si: 'හමුව කොළඹ තානාපති කාර්යාලයේ පැවැත්වේ, එබැවින් ඔබ වෙනත් ප්‍රදේශයක සිටී නම් ගමන සැලසුම් කරන්න. සියලු මුල් ලේඛන රැගෙන එන්න. ඇඟිලි සලකුණු ලබාගෙන යුරෝ 75 ගාස්තුව එහිදී ගෙවිය යුතුය. දුරකථන සහ බෑග් ඇතුළට ගෙන යා නොහැක.',
    ta: 'சந்திப்பு கொழும்பிலுள்ள தூதரகத்தில் நடைபெறும், எனவே வேறு இடத்தில் வசித்தால் பயணத்தைத் திட்டமிடுங்கள். அனைத்து மூல ஆவணங்களையும் கொண்டு வாருங்கள். கைரேகை எடுக்கப்பட்டு €75 கட்டணம் அங்கே செலுத்தப்படும். தொலைபேசிகளும் பைகளும் உள்ளே அனுமதிக்கப்படாது.',
  }, SRC.embassy)

const decision = (due: number, span = 12) => s('decision', 'visa', 'embassy', due, span,
  { en: 'Visa decision', si: 'වීසා තීරණය', ta: 'விசா முடிவு' },
  {
    en: 'The embassy usually decides long-stay visas in about three months. No agent can speed this up or guarantee a visa.',
    si: 'තානාපති කාර්යාලය දිගු කාලීන වීසා සාමාන්‍යයෙන් මාස තුනකින් පමණ තීරණය කරයි. කිසිදු නියෝජිතයෙකුට මෙය ඉක්මන් කිරීමට හෝ වීසාවක් සහතික කිරීමට නොහැක.',
    ta: 'தூதரகம் நீண்டகால விசாக்களைப் பொதுவாக சுமார் மூன்று மாதங்களில் முடிவு செய்கிறது. எந்த முகவராலும் இதை விரைவுபடுத்தவோ விசாவை உறுதிசெய்யவோ முடியாது.',
  }, SRC.embassy)

const slbfe = (path: Path) => s('slbfe', 'prepare', 'you', 2, 1,
  { en: 'Register with SLBFE', si: 'SLBFE හි ලියාපදිංචි වන්න', ta: 'SLBFE-இல் பதிவு செய்யுங்கள்' },
  path === 'ausbildung'
    ? {
      en: 'Everyone leaving Sri Lanka for foreign employment must register with the Bureau of Foreign Employment first (Rs 22,027 for a first registration). Ask SLBFE whether your training contract counts.',
      si: 'විදේශ රැකියා සඳහා ශ්‍රී ලංකාවෙන් පිටවන සියලු දෙනා පළමුව විදේශ සේවා නියුක්ති කාර්යාංශයේ ලියාපදිංචි විය යුතුය (පළමු ලියාපදිංචිය රු. 22,027). ඔබේ පුහුණු ගිවිසුම ඊට අයත් දැයි SLBFE වෙතින් විමසන්න.',
      ta: 'வெளிநாட்டு வேலைக்காக இலங்கையை விட்டுச் செல்லும் அனைவரும் முதலில் வெளிநாட்டு வேலைவாய்ப்புப் பணியகத்தில் பதிவு செய்ய வேண்டும் (முதல் பதிவு ரூ. 22,027). உங்கள் பயிற்சி ஒப்பந்தம் இதில் அடங்குமா என SLBFE-யிடம் கேளுங்கள்.',
    }
    : {
      en: 'Everyone leaving Sri Lanka for foreign employment must register with the Bureau of Foreign Employment before departure. A first registration costs Rs 22,027 and includes SLBFE insurance cover.',
      si: 'විදේශ රැකියා සඳහා ශ්‍රී ලංකාවෙන් පිටවන සියලු දෙනා පිටවීමට පෙර විදේශ සේවා නියුක්ති කාර්යාංශයේ ලියාපදිංචි විය යුතුය. පළමු ලියාපදිංචිය රු. 22,027ක් වන අතර SLBFE රක්ෂණ ආවරණය ඇතුළත්ය.',
      ta: 'வெளிநாட்டு வேலைக்காக இலங்கையை விட்டுச் செல்லும் அனைவரும் புறப்படும் முன் வெளிநாட்டு வேலைவாய்ப்புப் பணியகத்தில் பதிவு செய்ய வேண்டும். முதல் பதிவுக்கு ரூ. 22,027; SLBFE காப்பீடும் அடங்கும்.',
    }, SRC.slbfe)

const home = s('home', 'prepare', 'you', 3, 6,
  { en: 'Find your first address', si: 'ඔබේ පළමු ලිපිනය සොයාගන්න', ta: 'உங்கள் முதல் முகவரியைக் கண்டறியுங்கள்' },
  {
    en: 'A room in a shared flat or residence is enough to start. You need an address to register after you arrive.',
    si: 'ආරම්භයට හවුල් නිවසක හෝ නේවාසිකාගාරයක කාමරයක් ප්‍රමාණවත්. පැමිණි පසු ලියාපදිංචි වීමට ලිපිනයක් අවශ්‍යයි.',
    ta: 'தொடக்கத்திற்குப் பகிர்வு வீட்டில் அல்லது விடுதியில் ஒரு அறை போதும். வந்த பின் பதிவு செய்ய முகவரி தேவை.',
  }, SRC.arrive)

// Starts only once the visa decision is in: see `decision`, due three weeks before the start.
const flight = s('flight', 'prepare', 'you', 1, 2,
  { en: 'Book your flight', si: 'ගුවන් ටිකට්පත වෙන්කරවා ගන්න', ta: 'விமானச் சீட்டை முன்பதிவு செய்யுங்கள்' },
  {
    en: 'Book once the visa is in your passport, not before.',
    si: 'වීසාව ගමන් බලපත්‍රයේ ඇතුළත් වූ පසුව පමණක් වෙන්කරවා ගන්න.',
    ta: 'விசா கடவுச்சீட்டில் வந்த பின்னரே முன்பதிவு செய்யுங்கள்.',
  })

const originals = s('originals', 'prepare', 'you', 1, 1,
  { en: 'Pack originals and copies', si: 'මුල් ලේඛන සහ පිටපත් අසුරන්න', ta: 'மூல ஆவணங்களையும் நகல்களையும் எடுத்துச் செல்லுங்கள்' },
  {
    en: 'Birth certificate, school and degree certificates, and a digital copy of everything.',
    si: 'උප්පැන්න සහතිකය, පාසල් සහ උපාධි සහතික, සහ සියල්ලේ ඩිජිටල් පිටපතක්.',
    ta: 'பிறப்புச் சான்றிதழ், பள்ளி மற்றும் பட்டச் சான்றிதழ்கள், அனைத்தின் டிஜிட்டல் நகல்.',
  }, SRC.visa)

const register = s('register', 'arrive', 'you', -2, 2,
  { en: 'Register your address', si: 'ඔබේ ලිපිනය ලියාපදිංචි කරන්න', ta: 'உங்கள் முகவரியைப் பதிவு செய்யுங்கள்' },
  {
    en: 'At the residents\u2019 registration office (Bürgeramt), within two weeks of moving in.',
    si: 'පදිංචියට පැමිණ සති දෙකක් ඇතුළත, පදිංචිකරුවන් ලියාපදිංචි කිරීමේ කාර්යාලයේ (Bürgeramt).',
    ta: 'குடியேறிய இரண்டு வாரங்களுக்குள், குடியிருப்பாளர் பதிவு அலுவலகத்தில் (Bürgeramt).',
  }, SRC.meldung)

const bank = s('bank', 'arrive', 'you', -3, 1,
  { en: 'Open a bank account', si: 'බැංකු ගිණුමක් විවෘත කරන්න', ta: 'வங்கிக் கணக்கைத் திறக்கவும்' },
  {
    en: 'For rent, pay and, for students, the monthly payout from the blocked account.',
    si: 'කුලිය, වැටුප සහ සිසුන්ට අවහිර ගිණුමෙන් මාසික ගෙවීම සඳහා.',
    ta: 'வாடகை, சம்பளம், மாணவர்களுக்கு முடக்கப்பட்ட கணக்கிலிருந்து மாதாந்திரத் தொகைக்காக.',
  }, SRC.arrive)

const permit = s('permit', 'arrive', 'you', -10, 4,
  { en: 'Apply for your residence permit', si: 'පදිංචි බලපත්‍රය සඳහා අයදුම් කරන්න', ta: 'வதிவிட அனுமதிக்கு விண்ணப்பியுங்கள்' },
  {
    en: 'Contact the foreigners authority (Ausländerbehörde) soon after arriving and apply well before your visa ends.',
    si: 'පැමිණි වහාම විදේශිකයන් පිළිබඳ අධිකාරිය (Ausländerbehörde) අමතා වීසාව අවසන් වීමට පෙර අයදුම් කරන්න.',
    ta: 'வந்தவுடன் வெளிநாட்டவர் அலுவலகத்தை (Ausländerbehörde) தொடர்புகொண்டு, விசா முடிவதற்கு முன்பே விண்ணப்பியுங்கள்.',
  }, SRC.visa)

const euCard = s('permit', 'arrive', 'you', -10, 4,
  { en: 'Get your residence card', si: 'ඔබේ පදිංචි කාඩ්පත ලබාගන්න', ta: 'உங்கள் வதிவிட அட்டையைப் பெறுங்கள்' },
  {
    en: 'As family of an EU citizen you get a residence card, not an ordinary permit. Give the foreigners authority (Ausländerbehörde) your details soon after arriving; the card is issued within six months.',
    si: 'EU පුරවැසියෙකුගේ පවුලේ සාමාජිකයෙකු ලෙස ඔබට ලැබෙන්නේ සාමාන්‍ය බලපත්‍රයක් නොව පදිංචි කාඩ්පතකි. පැමිණි විගස විදේශිකයන් පිළිබඳ අධිකාරියට (Ausländerbehörde) ඔබේ තොරතුරු දෙන්න; කාඩ්පත මාස හයක් ඇතුළත නිකුත් කෙරේ.',
    ta: 'EU குடிமகனின் குடும்பத்தினராக உங்களுக்குச் சாதாரண அனுமதி அல்ல, வதிவிட அட்டை கிடைக்கும். வந்தவுடன் வெளிநாட்டவர் அலுவலகத்துக்கு (Ausländerbehörde) உங்கள் விவரங்களைக் கொடுங்கள்; ஆறு மாதங்களுக்குள் அட்டை வழங்கப்படும்.',
  }, SRC.bamfEu)

const startWork = (id: string, title: L) => s(id, 'arrive', 'you', -1, 1, title, {
  en: 'Choose a public health insurer before your first day; your employer registers you with it.',
  si: 'පළමු දිනට පෙර රාජ්‍ය සෞඛ්‍ය රක්ෂණ ආයතනයක් තෝරන්න; සේවායෝජකයා ඔබව එහි ලියාපදිංචි කරයි.',
  ta: 'முதல் நாளுக்கு முன் ஒரு பொதுச் சுகாதாரக் காப்பீட்டாளரைத் தேர்ந்தெடுங்கள்; முதலாளி உங்களைப் பதிவு செய்வார்.',
}, SRC.arrive)

/* ---------- Route-specific steps ---------- */

const ACCESS: Record<'ol' | 'local' | 'british' | 'other', L> = {
  ol: {
    en: 'O/Levels alone do not open a German university. Finish your A/Levels first, or choose Ausbildung, which accepts O/Levels and pays a monthly allowance.',
    si: 'සා/පෙළ පමණක් ජර්මානු විශ්වවිද්‍යාලයකට ප්‍රවේශය ලබා නොදේ. පළමුව උ/පෙළ සම්පූර්ණ කරන්න, නැතහොත් සා/පෙළ පිළිගන්නා සහ මාසික දීමනාවක් ගෙවන Ausbildung තෝරන්න.',
    ta: 'சா/த மட்டும் ஜெர்மன் பல்கலைக்கழக அனுமதி தராது. முதலில் உ/த முடியுங்கள், அல்லது சா/த-வை ஏற்று மாதக் கொடுப்பனவு தரும் Ausbildung-ஐத் தேர்ந்தெடுங்கள்.',
  },
  local: {
    en: 'Sri Lankan O/L plus A/L (from 2002, with the Common General Test) gives direct access to subjects related to your A/L stream. You need 6 O/L subjects, 5 with credit passes including two languages and one maths or science subject, and 3 A/L subjects.',
    si: 'ශ්‍රී ලාංකික සා/පෙළ සහ උ/පෙළ (2002 සිට, පොදු සාමාන්‍ය පරීක්ෂණය සමඟ) ඔබේ උ/පෙළ විෂය ධාරාවට අදාළ විෂයයන්ට සෘජු ප්‍රවේශය ලබාදෙයි. සා/පෙළ විෂයයන් 6ක් (භාෂා දෙකක් සහ ගණිත හෝ විද්‍යා විෂයයක් ඇතුළුව 5ක් ණය සාමාර්ථ) සහ උ/පෙළ විෂයයන් 3ක් අවශ්‍යයි.',
    ta: 'இலங்கை சா/த மற்றும் உ/த (2002 முதல், பொதுத் தேர்வுடன்) உங்கள் உ/த பிரிவுக்குத் தொடர்புடைய பாடங்களுக்கு நேரடி அனுமதி தருகிறது. 6 சா/த பாடங்கள் (இரண்டு மொழிகள், ஒரு கணிதம் அல்லது அறிவியல் உட்பட 5 திறமைச் சித்திகள்), 3 உ/த பாடங்கள் தேவை.',
  },
  british: {
    en: 'Pearson Edexcel and Cambridge International A Levels give direct access to related subjects. You need 3 academic A Levels at grade C or better, two of them from the core list: a language, maths, a science, history, geography, economics or similar.',
    si: 'Pearson Edexcel සහ Cambridge International A Levels අදාළ විෂයයන්ට සෘජු ප්‍රවේශය ලබාදෙයි. C හෝ ඊට වැඩි ශ්‍රේණි සහිත අධ්‍යයන A Level 3ක් අවශ්‍ය අතර ඉන් දෙකක් ප්‍රධාන ලැයිස්තුවෙන් විය යුතුය: භාෂාවක්, ගණිතය, විද්‍යාවක්, ඉතිහාසය, භූගෝල විද්‍යාව, ආර්ථික විද්‍යාව හෝ ඒ හා සමාන.',
    ta: 'Pearson Edexcel மற்றும் Cambridge International A Levels தொடர்புடைய பாடங்களுக்கு நேரடி அனுமதி தருகின்றன. C அல்லது அதற்கு மேற்பட்ட தரத்தில் 3 கல்வி A Levels தேவை; அவற்றில் இரண்டு முக்கியப் பட்டியலில் இருந்து: ஒரு மொழி, கணிதம், அறிவியல், வரலாறு, புவியியல், பொருளியல் அல்லது அதுபோன்றவை.',
  },
  other: {
    en: 'Look up your certificate in anabin. It shows whether it gives direct access or whether you first need a foundation year (Studienkolleg).',
    si: 'anabin හි ඔබේ සහතිකය සොයන්න. එය සෘජු ප්‍රවේශය ලබා දෙනවාද, නැතහොත් පළමුව පදනම් වසරක් (Studienkolleg) අවශ්‍යද යන්න පෙන්වයි.',
    ta: 'anabin-இல் உங்கள் சான்றிதழைத் தேடுங்கள். அது நேரடி அனுமதி தருகிறதா, அல்லது முதலில் அடித்தள ஆண்டு (Studienkolleg) தேவையா என்பதைக் காட்டும்.',
  },
}

function studySteps(p: Profile): StepDef[] {
  const access = p.edu === 'ol' ? 'ol' : p.school === 'local' ? 'local' : p.school === 'edexcel' || p.school === 'cambridge' ? 'british' : 'other'
  return [
    s('lang', 'profile', 'you', 36, langWeeks(p.english, 'B2'),
      { en: 'Get your language certificate', si: 'ඔබේ භාෂා සහතිකය ලබාගන්න', ta: 'உங்கள் மொழிச் சான்றிதழைப் பெறுங்கள்' },
      {
        en: 'English-taught programmes usually ask for IELTS or TOEFL at about B2. For German-taught ones, the embassy accepts German certificates from the Goethe-Institut Colombo only, so plan a trip there for the exam.',
        si: 'ඉංග්‍රීසියෙන් උගන්වන පාඨමාලා සාමාන්‍යයෙන් B2 පමණ IELTS හෝ TOEFL ඉල්ලයි. ජර්මන් භාෂාවෙන් උගන්වන ඒවා සඳහා තානාපති කාර්යාලය පිළිගන්නේ ගොතේ ආයතනය කොළඹ ජර්මන් සහතික පමණි.',
        ta: 'ஆங்கிலத்தில் கற்பிக்கும் படிப்புகள் பொதுவாக சுமார் B2 நிலையில் IELTS அல்லது TOEFL கேட்கின்றன. ஜெர்மன் மொழிப் படிப்புகளுக்கு, கொழும்பு கோதே நிறுவனத்தின் ஜெர்மன் சான்றிதழ்களை மட்டுமே தூதரகம் ஏற்கிறது.',
      }, SRC.goethe),
    s('access', 'profile', 'you', 34, 1,
      { en: 'Check your university access', si: 'විශ්වවිද්‍යාල ප්‍රවේශය පරීක්ෂා කරන්න', ta: 'பல்கலைக்கழக அனுமதித் தகுதியைச் சரிபாருங்கள்' },
      ACCESS[access], SRC.anabin),
    s('shortlist', 'profile', 'you', 32, 4,
      { en: 'Shortlist your programmes', si: 'ඔබේ පාඨමාලා තෝරාගන්න', ta: 'உங்கள் படிப்புகளைத் தேர்ந்தெடுங்கள்' },
      {
        en: 'Pick three to five programmes and note each deadline. Many universities close earlier for applicants from outside the EU.',
        si: 'පාඨමාලා තුනක් හෝ පහක් තෝරා එක් එක් අවසන් දිනය සටහන් කරන්න. බොහෝ විශ්වවිද්‍යාල යුරෝපා සංගමයෙන් පිටත අයදුම්කරුවන් සඳහා කලින් වසා දමයි.',
        ta: 'மூன்று முதல் ஐந்து படிப்புகளைத் தேர்ந்து ஒவ்வொன்றின் இறுதித் தேதியையும் குறித்துக்கொள்ளுங்கள். பல பல்கலைக்கழகங்கள் ஐரோப்பிய ஒன்றியத்திற்கு வெளியே உள்ளவர்களுக்கு முன்னதாகவே மூடுகின்றன.',
      }, SRC.study),
    papers(30),
    s('uniassist', 'apply', 'you', 26, 2,
      { en: 'Apply through uni-assist or the university', si: 'uni-assist හෝ විශ්වවිද්‍යාලය හරහා අයදුම් කරන්න', ta: 'uni-assist அல்லது பல்கலைக்கழகம் வழியாக விண்ணப்பியுங்கள்' },
      {
        en: 'uni-assist takes 4 to 6 weeks to check an application, so send it at least 8 weeks before the deadline.',
        si: 'uni-assist අයදුම්පතක් පරීක්ෂා කිරීමට සති 4-6ක් ගනී. එබැවින් අවසන් දිනයට අවම වශයෙන් සති 8කට පෙර යවන්න.',
        ta: 'uni-assist ஒரு விண்ணப்பத்தைச் சரிபார்க்க 4 முதல் 6 வாரங்கள் எடுக்கும்; எனவே இறுதித் தேதிக்குக் குறைந்தது 8 வாரங்களுக்கு முன் அனுப்புங்கள்.',
      }, SRC.uniassist),
    s('admission', 'apply', 'university', 20, 6,
      { en: 'Receive your admission letter', si: 'ප්‍රවේශ ලිපිය ලබාගන්න', ta: 'சேர்க்கைக் கடிதத்தைப் பெறுங்கள்' },
      {
        en: 'You need it for the visa. Ask for it as a PDF the moment it is issued.',
        si: 'වීසාව සඳහා එය අවශ්‍යයි. නිකුත් කළ වහාම PDF ලෙස ඉල්ලා සිටින්න.',
        ta: 'விசாவுக்கு இது தேவை. வழங்கப்பட்டவுடன் PDF ஆகக் கேளுங்கள்.',
      }),
    s('blocked', 'visa', 'you', 19, 2,
      { en: 'Open a blocked account', si: 'අවහිර ගිණුමක් විවෘත කරන්න', ta: 'முடக்கப்பட்ட கணக்கைத் திறக்கவும்' },
      {
        en: 'Show at least €11,904 for the year (2026). The money stays yours and is paid out monthly after you arrive.',
        si: 'වසර සඳහා අවම වශයෙන් යුරෝ 11,904ක් පෙන්වන්න (2026). මුදල ඔබේමය; පැමිණි පසු මාසිකව ගෙවනු ලැබේ.',
        ta: 'ஆண்டுக்குக் குறைந்தது €11,904 காட்டுங்கள் (2026). பணம் உங்களுடையதே; வந்த பின் மாதந்தோறும் வழங்கப்படும்.',
      }, SRC.study),
    insure(18), portal(17), appointment(15), decision(3),
    home, flight, originals,
    register, bank,
    s('enrol', 'arrive', 'you', -3, 1,
      { en: 'Enrol at your university', si: 'විශ්වවිද්‍යාලයට ලියාපදිංචි වන්න', ta: 'பல்கலைக்கழகத்தில் பதிவு செய்யுங்கள்' },
      {
        en: 'Enrolment needs proof of German health insurance, so switch from travel cover first.',
        si: 'ලියාපදිංචියට ජර්මන් සෞඛ්‍ය රක්ෂණ සාක්ෂි අවශ්‍යයි; එබැවින් පළමුව සංචාරක ආවරණයෙන් මාරු වන්න.',
        ta: 'பதிவுக்கு ஜெர்மன் சுகாதாரக் காப்பீட்டுச் சான்று தேவை; எனவே முதலில் பயணக் காப்பீட்டிலிருந்து மாறுங்கள்.',
      }, SRC.study),
    permit,
  ]
}

const ausbildungSteps = (p: Profile): StepDef[] => [
  s('german', 'profile', 'you', 42, langWeeks(p.german, 'B1'),
    atLeast(p.german, 'B1')
      ? { en: 'Get your German certificate', si: 'ඔබේ ජර්මන් සහතිකය ලබාගන්න', ta: 'உங்கள் ஜெர்மன் சான்றிதழைப் பெறுங்கள்' }
      : { en: 'Reach German B1', si: 'ජර්මන් B1 මට්ටමට ළඟා වන්න', ta: 'ஜெர்மன் B1 நிலையை அடையுங்கள்' },
    {
      en: 'B1 is the usual minimum for the training visa. Learn wherever you live; the embassy accepts certificates from the Goethe-Institut Colombo only, so take the exam there.',
      si: 'පුහුණු වීසාව සඳහා සාමාන්‍ය අවමය B1 වේ. තානාපති කාර්යාලය පිළිගන්නේ ගොතේ ආයතනය කොළඹ ජර්මන් සහතික පමණි.',
      ta: 'பயிற்சி விசாவுக்கு வழக்கமான குறைந்தபட்சம் B1. கொழும்பு கோதே நிறுவனத்தின் ஜெர்மன் சான்றிதழ்களை மட்டுமே தூதரகம் ஏற்கிறது.',
    }, SRC.training),
  s('cv', 'profile', 'you', 32, 3,
    { en: 'Write a German CV and cover letter', si: 'ජර්මන් CV සහ ආවරණ ලිපිය ලියන්න', ta: 'ஜெர்மன் CV மற்றும் கடிதம் எழுதுங்கள்' },
    {
      en: 'A one-page CV in German format and a short letter on why you chose this trade.',
      si: 'ජර්මන් ආකෘතියේ පිටු එකක CV එකක් සහ මෙම වෘත්තිය තෝරාගත් හේතුව ගැන කෙටි ලිපියක්.',
      ta: 'ஜெர்மன் வடிவில் ஒரு பக்க CV, இந்தத் தொழிலைத் தேர்ந்த காரணம் பற்றிய சிறு கடிதம்.',
    }),
  papers(30),
  s('places', 'apply', 'you', 28, 10,
    { en: 'Apply for training places', si: 'පුහුණු ස්ථාන සඳහා අයදුම් කරන්න', ta: 'பயிற்சி இடங்களுக்கு விண்ணப்பியுங்கள்' },
    {
      en: 'Apply to several companies at once. Your matches in Mentr are a good place to start.',
      si: 'එකවර ආයතන කිහිපයකට අයදුම් කරන්න. Mentr හි ඔබේ ගැළපීම් ආරම්භයට හොඳ තැනකි.',
      ta: 'ஒரே நேரத்தில் பல நிறுவனங்களுக்கு விண்ணப்பியுங்கள். Mentr-இல் உள்ள உங்கள் பொருத்தங்கள் தொடங்க நல்ல இடம்.',
    }, SRC.jobs),
  interview(20),
  s('contract', 'apply', 'employer', 18, 2,
    { en: 'Sign your training contract', si: 'පුහුණු ගිවිසුම අත්සන් කරන්න', ta: 'பயிற்சி ஒப்பந்தத்தில் கையெழுத்திடுங்கள்' },
    {
      en: 'The contract states your monthly allowance. €1,048 gross or €822 net or more counts as enough to live on (2026). The Federal Employment Agency checks the terms; you need not do anything.',
      si: 'ගිවිසුමේ ඔබේ මාසික දීමනාව සඳහන් වේ. දළ යුරෝ 1,048ක් හෝ ශුද්ධ යුරෝ 822ක් හෝ ඊට වැඩි නම් ජීවත් වීමට ප්‍රමාණවත් ලෙස සැලකේ (2026). කොන්දේසි ෆෙඩරල් රැකියා ඒජන්සිය පරීක්ෂා කරයි; ඔබ කිසිවක් කළ යුතු නැත.',
      ta: 'ஒப்பந்தத்தில் உங்கள் மாதாந்திரக் கொடுப்பனவு குறிப்பிடப்படும். மொத்தம் €1,048 அல்லது நிகரம் €822 அல்லது அதற்கு மேல் வாழ்வதற்குப் போதுமானதாகக் கருதப்படும் (2026). நிபந்தனைகளை கூட்டாட்சி வேலைவாய்ப்பு முகமை சரிபார்க்கும்; நீங்கள் எதுவும் செய்ய வேண்டியதில்லை.',
    }, SRC.training),
  s('gap', 'visa', 'you', 17, 2,
    { en: 'Close any funding gap', si: 'මුදල් හිඟය පියවන්න', ta: 'நிதிப் பற்றாக்குறையை நிரப்புங்கள்' },
    {
      en: 'If the allowance is lower, cover the difference with a blocked account or a declaration of commitment.',
      si: 'දීමනාව අඩු නම්, වෙනස අවහිර ගිණුමකින් හෝ බැඳීම් ප්‍රකාශයකින් පියවන්න.',
      ta: 'கொடுப்பனவு குறைவாக இருந்தால், வித்தியாசத்தை முடக்கப்பட்ட கணக்கு அல்லது உறுதிமொழி அறிவிப்பு மூலம் ஈடுசெய்யுங்கள்.',
    }, SRC.training),
  insure(16), portal(16), appointment(14), decision(3),
  slbfe('ausbildung'), home, flight, originals,
  register, bank,
  startWork('start', { en: 'Start your training', si: 'පුහුණුව ආරම්භ කරන්න', ta: 'பயிற்சியைத் தொடங்குங்கள்' }),
  permit,
]

/** Recognition depends on the profession: regulated jobs need a licence to practise. */
function recognitionFor(p: Profile): StepDef {
  const pro = professionOf(p.profession)
  if (pro && pro.field === 'transport') {
    return s('recognition', 'profile', 'you', 38, 16,
      { en: 'Get an EU licence and driver qualification', si: 'EU බලපත්‍රයක් සහ රියදුරු සුදුසුකම ලබාගන්න', ta: 'EU உரிமமும் ஓட்டுநர் தகுதியும் பெறுங்கள்' },
      {
        en: `As a ${pro.title.en.toLowerCase()} you need an EU driving licence for your vehicle class and the professional driver qualification. Your employer usually arranges both after you arrive.`,
        si: `${pro.title.si} ලෙස ඔබේ වාහන පන්තිය සඳහා EU රියදුරු බලපත්‍රයක් සහ වෘත්තීය රියදුරු සුදුසුකම අවශ්‍යයි. සාමාන්‍යයෙන් ඔබ පැමිණි පසු සේවායෝජකයා දෙකම සංවිධානය කරයි.`,
        ta: `${pro.title.ta} ஆக உங்கள் வாகன வகைக்கான EU ஓட்டுநர் உரிமமும் தொழில்முறை ஓட்டுநர் தகுதியும் தேவை. பொதுவாக நீங்கள் வந்த பிறகு முதலாளி இரண்டையும் ஏற்பாடு செய்வார்.`,
      }, SRC.recog)
  }
  if (pro?.regulated) {
    return s('recognition', 'profile', 'you', 42, 24,
      { en: 'Get your licence to practise', si: 'වෘත්තියේ යෙදීමට බලපත්‍රය ලබාගන්න', ta: 'தொழில் செய்வதற்கான உரிமம் பெறுங்கள்' },
      {
        en: `${pro.title.en} is a regulated profession in Germany. Apply to the responsible state authority for recognition before you can work. Allow several months, and expect German at B1 or B2.`,
        si: `${pro.title.si} ජර්මනියේ නියාමිත වෘත්තියකි. වැඩ කිරීමට පෙර අදාළ ප්‍රාන්ත අධිකාරියෙන් පිළිගැනීම ඉල්ලන්න. මාස කිහිපයක් ගතවන අතර ජර්මන් B1 හෝ B2 අපේක්ෂා කරන්න.`,
        ta: `${pro.title.ta} ஜெர்மனியில் ஒழுங்குபடுத்தப்பட்ட தொழில். வேலை செய்வதற்கு முன் பொறுப்பான மாநில அதிகாரியிடம் அங்கீகாரம் கோருங்கள். பல மாதங்கள் ஆகலாம்; ஜெர்மன் B1 அல்லது B2 எதிர்பார்க்கப்படும்.`,
      }, SRC.recog)
  }
  return s('recognition', 'profile', 'you', 38, 12,
    { en: 'Get your qualification recognised', si: 'ඔබේ සුදුසුකම පිළිගැනීමට ලක් කරන්න', ta: 'உங்கள் தகுதிக்கு அங்கீகாரம் பெறுங்கள்' },
    {
      en: 'For a degree, check anabin or ask ZAB for a Statement of Comparability. Vocational qualifications need a formal recognition procedure.',
      si: 'උපාධියක් නම් anabin පරීක්ෂා කරන්න, නැතහොත් ZAB වෙතින් සංසන්දනාත්මක ප්‍රකාශයක් ඉල්ලන්න. වෘත්තීය සුදුසුකම් සඳහා විධිමත් පිළිගැනීමේ ක්‍රියාපටිපාටියක් අවශ්‍යයි.',
      ta: 'பட்டத்திற்கு anabin-ஐச் சரிபாருங்கள் அல்லது ZAB-இடம் ஒப்பீட்டு அறிக்கை கேளுங்கள். தொழில்சார் தகுதிகளுக்கு முறையான அங்கீகார நடைமுறை தேவை.',
    }, SRC.recog)
}

const jobSteps = (p: Profile): StepDef[] => [
  recognitionFor(p),
  s('lang', 'profile', 'you', 32, langWeeks(p.german, 'B1'),
    { en: 'Get a language certificate', si: 'භාෂා සහතිකයක් ලබාගන්න', ta: 'மொழிச் சான்றிதழைப் பெறுங்கள்' },
    {
      en: 'Not always required by law, but most employers expect some German. For a German certificate the visa accepts, take the exam at the Goethe-Institut Colombo.',
      si: 'නීතියෙන් සැමවිටම අවශ්‍ය නොවුණත් බොහෝ සේවායෝජකයින් යම් ජර්මන් දැනුමක් බලාපොරොත්තු වේ. ජර්මන් සඳහා ගොතේ ආයතනය කොළඹ භාවිතා කරන්න.',
      ta: 'சட்டப்படி எப்போதும் தேவையில்லை, ஆனால் பெரும்பாலான முதலாளிகள் ஓரளவு ஜெர்மன் எதிர்பார்க்கின்றனர். ஜெர்மனுக்கு கொழும்பு கோதே நிறுவனத்தைப் பயன்படுத்துங்கள்.',
    }, SRC.goethe),
  papers(30),
  s('jobs', 'apply', 'you', 28, 10,
    { en: 'Apply for jobs', si: 'රැකියා සඳහා අයදුම් කරන්න', ta: 'வேலைகளுக்கு விண்ணப்பியுங்கள்' },
    {
      en: 'Start with your matches in Mentr, then widen the search on Make it in Germany.',
      si: 'Mentr හි ඔබේ ගැළපීම් වලින් ආරම්භ කර, Make it in Germany හි සෙවීම පුළුල් කරන්න.',
      ta: 'Mentr-இல் உள்ள பொருத்தங்களில் தொடங்கி, Make it in Germany-இல் தேடலை விரிவுபடுத்துங்கள்.',
    }, SRC.jobs),
  interview(20),
  s('contract', 'apply', 'employer', 17, 2,
    { en: 'Sign your employment contract', si: 'රැකියා ගිවිසුම අත්සන් කරන්න', ta: 'வேலை ஒப்பந்தத்தில் கையெழுத்திடுங்கள்' },
    {
      en: 'For an EU Blue Card the salary must be at least €50,700 a year, or €45,934.20 in shortage jobs and for recent graduates (2026).',
      si: 'EU නිල් කාඩ්පතක් සඳහා වාර්ෂික වැටුප අවම වශයෙන් යුරෝ 50,700ක් විය යුතුය; හිඟ රැකියා සහ නව උපාධිධාරීන් සඳහා යුරෝ 45,934.20 (2026).',
      ta: 'EU நீல அட்டைக்கு ஆண்டுச் சம்பளம் குறைந்தது €50,700; பற்றாக்குறைப் பணிகளுக்கும் புதிய பட்டதாரிகளுக்கும் €45,934.20 (2026).',
    }, SRC.blue),
  s('fasttrack', 'visa', 'employer', 16, 3,
    { en: 'Ask about the fast-track procedure', si: 'වේගවත් ක්‍රියාපටිපාටිය ගැන විමසන්න', ta: 'விரைவு நடைமுறை பற்றிக் கேளுங்கள்' },
    {
      en: 'Your employer can apply at their local foreigners authority for €411. Recognition is then decided within about two months, and your embassy appointment follows within three weeks.',
      si: 'ඔබේ සේවායෝජකයාට යුරෝ 411ක් ගෙවා ප්‍රාදේශීය විදේශිකයන් පිළිබඳ අධිකාරියට අයදුම් කළ හැක. පසුව පිළිගැනීම මාස දෙකක් පමණ ඇතුළත තීරණය වන අතර තානාපති හමුව සති තුනක් ඇතුළත ලැබේ.',
      ta: 'உங்கள் முதலாளி €411 செலுத்தி உள்ளூர் வெளிநாட்டவர் அலுவலகத்தில் விண்ணப்பிக்கலாம். அங்கீகாரம் சுமார் இரண்டு மாதங்களில் முடிவாகும்; தூதரகச் சந்திப்பு மூன்று வாரங்களுக்குள் கிடைக்கும்.',
    }, SRC.fast),
  portal(15), appointment(13), decision(3),
  slbfe('job'), home, flight, originals,
  register, bank,
  startWork('start', { en: 'Your first working day', si: 'ඔබේ පළමු වැඩ දිනය', ta: 'உங்கள் முதல் வேலை நாள்' }),
  permit,
]

const seasonalSteps = (): StepDef[] => [
  s('eligible', 'apply', 'employer', 20, 2,
    { en: 'Confirm the employer can hire seasonally', si: 'සේවායෝජකයාට සෘතුමය සේවකයින් බඳවා ගත හැකිදැයි තහවුරු කරන්න', ta: 'முதலாளி பருவகாலப் பணியாளர்களை நியமிக்க முடியுமா என உறுதிசெய்யுங்கள்' },
    {
      en: 'Short-term work under § 15d is open only to employers bound by a collective agreement, within a yearly quota. Stays are limited to 8 months in any 12.',
      si: '§ 15d යටතේ කෙටි කාලීන රැකියා විවෘත වන්නේ සාමූහික ගිවිසුමකට බැඳී සිටින සේවායෝජකයින්ට පමණි, වාර්ෂික කෝටාවක් තුළ. රැඳී සිටීම මාස 12කින් මාස 8කට සීමා වේ.',
      ta: '§ 15d-இன் கீழ் குறுகியகால வேலை கூட்டு ஒப்பந்தத்திற்குக் கட்டுப்பட்ட முதலாளிகளுக்கு மட்டுமே, ஆண்டு ஒதுக்கீட்டுக்குள். தங்குதல் 12 மாதங்களில் 8 மாதங்களுக்கு மட்டுமே.',
    }, SRC.seasonal),
  s('contract', 'apply', 'employer', 17, 2,
    { en: 'Sign your seasonal contract', si: 'සෘතුමය ගිවිසුම අත්සන් කරන්න', ta: 'பருவகால ஒப்பந்தத்தில் கையெழுத்திடுங்கள்' },
    {
      en: 'Under § 15d the employer pays your travel. Check that this is written in the contract.',
      si: '§ 15d යටතේ ගමන් වියදම් සේවායෝජකයා ගෙවයි. එය ගිවිසුමේ සඳහන්දැයි පරීක්ෂා කරන්න.',
      ta: '§ 15d-இன் கீழ் பயணச் செலவை முதலாளி செலுத்துவார். இது ஒப்பந்தத்தில் எழுதப்பட்டுள்ளதா எனச் சரிபாருங்கள்.',
    }, SRC.seasonal),
  s('booking', 'visa', 'you', 15, 1,
    { en: 'Book and attend your visa appointment', si: 'වීසා හමුව වෙන්කර සහභාගී වන්න', ta: 'விசா சந்திப்பை முன்பதிவு செய்து கலந்துகொள்ளுங்கள்' },
    {
      en: 'Employment visas outside the online portal are booked on the embassy website. Bring every original and the €75 fee.',
      si: 'මාර්ගගත ද්වාරයෙන් පිටත රැකියා වීසා තානාපති වෙබ් අඩවියෙන් වෙන්කරනු ලැබේ. සියලු මුල් ලේඛන සහ යුරෝ 75 ගාස්තුව රැගෙන එන්න.',
      ta: 'இணையவாயிலுக்கு வெளியே உள்ள வேலை விசாக்கள் தூதரக இணையதளத்தில் முன்பதிவு செய்யப்படுகின்றன. அனைத்து மூல ஆவணங்களையும் €75 கட்டணத்தையும் கொண்டு வாருங்கள்.',
    }, SRC.embassy),
  decision(3),
  slbfe('seasonal'), flight, originals,
  register,
  startWork('start', { en: 'Start work', si: 'වැඩ ආරම්භ කරන්න', ta: 'வேலையைத் தொடங்குங்கள்' }),
]

/* ---------- Family reunion ----------
   German Embassy in Sri Lanka checklists (spouse, child, parent): A1 from the
   Goethe-Institut for spouses unless joining an EU citizen, civil documents certified
   by the Ministry of Foreign Relations with translations, fee €75 (none for family of
   German or EU citizens), and about six months because Sri Lankan documents are verified. */
/** Only spouses must show German A1, and not when joining an EU citizen who is not German. */
export const needsA1 = (p: Profile): boolean =>
  p.joinWho !== 'child' && p.joinWho !== 'parent' && p.sponsor !== 'eu'

const familySteps = (p: Profile): StepDef[] => {
  const spouse = p.joinWho !== 'child' && p.joinWho !== 'parent'
  // Family of EU citizens fall under the Freedom of Movement Act: free visa, residence card instead of a permit.
  const eu = p.sponsor === 'eu'
  const fee: L = eu || p.sponsor === 'german'
    ? { en: 'The visa is free of charge.', si: 'වීසාව නොමිලේ.', ta: 'விசாவுக்குக் கட்டணம் இல்லை.' }
    : spouse
      ? { en: 'The fee is €75 and is not refunded after a refusal.', si: 'ගාස්තුව යුරෝ 75; ප්‍රතික්ෂේප වුවහොත් ආපසු නොදේ.', ta: 'கட்டணம் €75; மறுப்பு ஏற்பட்டால் திருப்பித் தரப்படாது.' }
      : { en: 'The fee is on the embassy checklist and is not refunded after a refusal.', si: 'ගාස්තුව තානාපති පිරික්සුම් ලැයිස්තුවේ ඇති අතර ප්‍රතික්ෂේප වුවහොත් ආපසු නොදේ.', ta: 'கட்டணம் தூதரகச் சரிபார்ப்புப் பட்டியலில் உள்ளது; மறுப்பு ஏற்பட்டால் திருப்பித் தரப்படாது.' }
  const src = p.joinWho === 'child' ? SRC.child : p.joinWho === 'parent' ? SRC.parent : SRC.spouse
  return [
    ...(needsA1(p) ? [s('german', 'profile', 'you', 42, langWeeks(p.german, 'A1'),
      { en: 'Pass German A1 at the Goethe-Institut', si: 'ගොතේ ආයතනයේ ජර්මන් A1 සමත් වන්න', ta: 'கோதே நிறுவனத்தில் ஜெர்மன் A1 தேர்ச்சி பெறுங்கள்' },
      {
        en: 'Spouses need an A1 certificate from the Goethe-Institut with the application. It is not needed when joining an EU citizen who is not German.',
        si: 'කලත්‍රයින්ට අයදුම්පත සමඟ ගොතේ ආයතනයේ A1 සහතිකයක් අවශ්‍යයි. ජර්මන් නොවන EU පුරවැසියෙකු සමඟ එක්වන විට එය අවශ්‍ය නොවේ.',
        ta: 'துணைவர்களுக்கு விண்ணப்பத்துடன் கோதே நிறுவனத்தின் A1 சான்றிதழ் தேவை. ஜெர்மானியர் அல்லாத EU குடிமகனுடன் சேரும்போது இது தேவையில்லை.',
      }, src)] : []),
    s('civil', 'profile', 'you', 38, 6,
      { en: 'Prepare your civil documents', si: 'ඔබේ සිවිල් ලේඛන සූදානම් කරන්න', ta: 'உங்கள் சிவில் ஆவணங்களைத் தயார் செய்யுங்கள்' },
      {
        en: 'Original Sinhala or Tamil marriage and birth certificates, a scanned copy certified by the Ministry of Foreign Relations, and translations. Bring originals with two sorted copies.',
        si: 'මුල් සිංහල හෝ දෙමළ විවාහ සහ උප්පැන්න සහතික, විදේශ සබඳතා අමාත්‍යාංශය සහතික කළ ස්කෑන් පිටපතක් සහ පරිවර්තන. මුල් පිටපත් පිළිවෙළට සැකසූ පිටපත් දෙකක් සමඟ රැගෙන එන්න.',
        ta: 'மூல சிங்கள அல்லது தமிழ் திருமண மற்றும் பிறப்புச் சான்றிதழ்கள், வெளிநாட்டு உறவுகள் அமைச்சு சான்றளித்த ஸ்கேன் நகல், மொழிபெயர்ப்புகள். மூலங்களை வரிசைப்படுத்திய இரண்டு நகல்களுடன் கொண்டு வாருங்கள்.',
      }, src),
    s('sponsor', 'profile', 'family', 36, 3,
      { en: 'Your family in Germany sends their papers', si: 'ජර්මනියේ ඔබේ පවුලේ අය ඔවුන්ගේ ලේඛන එවයි', ta: 'ஜெர்மனியிலுள்ள உங்கள் குடும்பம் அவர்களின் ஆவணங்களை அனுப்பும்' },
      eu ? {
        en: 'An invitation letter, a copy of their passport, their registration certificate (Meldebescheinigung), their work contract or university admission, salary slips for the last three months, and the tenancy agreement.',
        si: 'ආරාධනා ලිපියක්, ඔවුන්ගේ විදේශ ගමන් බලපත්‍රයේ පිටපතක්, ලියාපදිංචි සහතිකය (Meldebescheinigung), රැකියා ගිවිසුම හෝ විශ්වවිද්‍යාල ප්‍රවේශ ලිපිය, පසුගිය මාස තුනේ වැටුප් පත්‍රිකා සහ නිවාස කුලී ගිවිසුම.',
        ta: 'அழைப்புக் கடிதம், அவர்களின் கடவுச்சீட்டு நகல், பதிவுச் சான்றிதழ் (Meldebescheinigung), வேலை ஒப்பந்தம் அல்லது பல்கலைக்கழக அனுமதிக் கடிதம், கடந்த மூன்று மாதச் சம்பளச் சீட்டுகள், வாடகை ஒப்பந்தம்.',
      } : {
        en: 'An invitation letter, copies of their passport and residence permit, and their registration certificate (Meldebescheinigung), not older than six months.',
        si: 'ආරාධනා ලිපියක්, ඔවුන්ගේ විදේශ ගමන් බලපත්‍රයේ සහ පදිංචි බලපත්‍රයේ පිටපත්, සහ මාස හයකට වඩා පැරණි නොවන ලියාපදිංචි සහතිකය (Meldebescheinigung).',
        ta: 'அழைப்புக் கடிதம், அவர்களின் கடவுச்சீட்டு மற்றும் வதிவிட அனுமதியின் நகல்கள், ஆறு மாதங்களுக்கு மேற்படாத பதிவுச் சான்றிதழ் (Meldebescheinigung).',
      }, src),
    s('booking', 'visa', 'you', 32, 1,
      { en: 'Apply online, then attend your appointment', si: 'මාර්ගගතව අයදුම් කර, පසුව හමුවට සහභාගී වන්න', ta: 'இணையத்தில் விண்ணப்பித்து, பின்னர் சந்திப்பில் கலந்துகொள்ளுங்கள்' },
      {
        en: `Family reunion starts in the online Consular Services Portal. The embassy pre-checks it, then you book your appointment in Colombo and bring every original with two sorted copies. ${fee.en}`,
        si: `පවුල් නැවත එක්වීම මාර්ගගත කොන්සියුලර් සේවා ද්වාරයෙන් ආරම්භ වේ. තානාපති කාර්යාලය එය පෙර-පරීක්ෂා කළ පසු, ඔබ කොළඹ හමුව වෙන් කර සියලු මුල් පිටපත් පිළිවෙළට සැකසූ පිටපත් දෙකක් සමඟ රැගෙන එයි. ${fee.si}`,
        ta: `குடும்ப மீள்இணைவு இணையவழி தூதரக சேவை இணையவாயிலில் தொடங்குகிறது. தூதரகம் முன்சரிபார்த்த பின், கொழும்பில் சந்திப்பை முன்பதிவு செய்து, அனைத்து மூலங்களையும் வரிசைப்படுத்திய இரண்டு நகல்களுடன் கொண்டு வாருங்கள். ${fee.ta}`,
      }, SRC.portal),
    s('decision', 'visa', 'embassy', 3, 26,
      { en: 'Document check and visa decision', si: 'ලේඛන පරීක්ෂාව සහ වීසා තීරණය', ta: 'ஆவணச் சரிபார்ப்பும் விசா முடிவும்' },
      {
        en: 'Family reunion usually takes about six months, sometimes longer, because Sri Lankan documents are formally verified. The embassy answers no status questions meanwhile.',
        si: 'ශ්‍රී ලාංකික ලේඛන විධිමත්ව සත්‍යාපනය කරන බැවින් පවුල් නැවත එක්වීම සාමාන්‍යයෙන් මාස හයක් පමණ, සමහරවිට ඊට වැඩි කාලයක් ගතවේ. ඒ අතරතුර තත්ත්ව විමසීම්වලට පිළිතුරු නොදෙයි.',
        ta: 'இலங்கை ஆவணங்கள் முறையாகச் சரிபார்க்கப்படுவதால் குடும்ப மீள்இணைவு பொதுவாக சுமார் ஆறு மாதங்கள், சில நேரம் அதிகம் ஆகும். இடையில் நிலை விசாரணைகளுக்குப் பதில் இல்லை.',
      }, src),
    insure(2), flight, originals,
    register, eu ? euCard : permit,
  ]
}

/* ---------- Visit Germany (Schengen, up to 90 days) ----------
   German Embassy in Sri Lanka: apply at VFS in Colombo up to 6 months ahead, decision
   in 15 calendar days (up to 45), fee €90 (€45 aged 6 to 11, free under 6), travel
   insurance of at least €30,000, and no paid tickets before the decision. */
const MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const visitSteps = (p: Profile): StepDef[] => {
  const docs: L = p.work === 'self'
    ? { en: 'Business registration and your company bank statements for the last three months, plus your own bank statements.', si: 'ව්‍යාපාර ලියාපදිංචිය සහ පසුගිය මාස තුනේ සමාගම් බැංකු ප්‍රකාශ, ඔබේම බැංකු ප්‍රකාශ ද සමඟ.', ta: 'வணிகப் பதிவும் கடந்த மூன்று மாத நிறுவன வங்கி அறிக்கைகளும், உங்கள் சொந்த வங்கி அறிக்கைகளும்.' }
    : p.work === 'student'
      ? { en: 'A letter from your school or university confirming your leave, plus bank statements showing how the trip is paid.', si: 'ඔබේ නිවාඩුව තහවුරු කරන පාසලේ හෝ විශ්වවිද්‍යාලයේ ලිපියක් සහ ගමන ගෙවන ආකාරය පෙන්වන බැංකු ප්‍රකාශ.', ta: 'உங்கள் விடுப்பை உறுதிப்படுத்தும் பள்ளி அல்லது பல்கலைக்கழகக் கடிதமும், பயணச் செலவைக் காட்டும் வங்கி அறிக்கைகளும்.' }
      : p.work === 'employed'
        ? { en: 'A letter from your employer confirming your start date and approved leave, salary slips for the last three months, EPF proof and your bank statements.', si: 'ඔබේ ආරම්භක දිනය සහ අනුමත නිවාඩුව තහවුරු කරන සේවායෝජක ලිපියක්, පසුගිය මාස තුනේ වැටුප් පත්‍රිකා, EPF සාක්ෂි සහ ඔබේ බැංකු ප්‍රකාශ.', ta: 'உங்கள் தொடக்கத் தேதியும் அனுமதிக்கப்பட்ட விடுப்பும் உறுதிப்படுத்தும் முதலாளி கடிதம், கடந்த மூன்று மாதச் சம்பளச் சீட்டுகள், EPF சான்று, வங்கி அறிக்கைகள்.' }
        : { en: 'Bank statements showing how the trip is paid, and anything that shows your ties to Sri Lanka.', si: 'ගමන ගෙවන ආකාරය පෙන්වන බැංකු ප්‍රකාශ සහ ශ්‍රී ලංකාව සමඟ ඔබේ බැඳීම් පෙන්වන ඕනෑම දෙයක්.', ta: 'பயணச் செலவைக் காட்டும் வங்கி அறிக்கைகளும், இலங்கையுடனான உங்கள் தொடர்பைக் காட்டும் எதுவும்.' }
  const c = climateOf(p.availableFrom)
  const m = p.availableFrom ? Number(p.availableFrom.slice(5, 7)) - 1 : -1
  // To the day, since any length of stay can be chosen. The first day counts as day one.
  const stayWeeks = ((p.tripDays ?? 14) - 1) / 7
  return [
    s('docs', 'profile', 'you', 7, 2,
      { en: 'Gather your visa documents', si: 'ඔබේ වීසා ලේඛන එකතු කරන්න', ta: 'உங்கள் விசா ஆவணங்களைச் சேகரியுங்கள்' }, docs, SRC.tourist),
    ...(p.payer === 'host' ? [s('host', 'profile', 'family', 7, 3,
      { en: 'Your host gets a formal obligation letter', si: 'ඔබේ ධාරකයා විධිමත් බැඳීම් ලිපියක් ලබාගනී', ta: 'உங்களை அழைப்பவர் முறையான பொறுப்புக் கடிதம் பெறுவார்' },
      {
        en: 'If your host in Germany pays for the stay, they get a Verpflichtungserklärung from their local foreigners authority and send you the original with a copy of their passport or residence permit.',
        si: 'ජර්මනියේ ඔබේ ධාරකයා නවාතැන් වියදම් ගෙවන්නේ නම්, ඔවුන් ප්‍රාදේශීය විදේශිකයන් පිළිබඳ අධිකාරියෙන් Verpflichtungserklärung ලබාගෙන, එහි මුල් පිටපත ඔවුන්ගේ විදේශ ගමන් බලපත්‍රයේ හෝ පදිංචි බලපත්‍රයේ පිටපතක් සමඟ ඔබට එවයි.',
        ta: 'ஜெர்மனியில் உங்களை அழைப்பவர் தங்கும் செலவை ஏற்றால், அவர் உள்ளூர் வெளிநாட்டவர் அலுவலகத்தில் Verpflichtungserklärung பெற்று, அதன் மூலத்தை அவரது கடவுச்சீட்டு அல்லது வதிவிட அனுமதி நகலுடன் அனுப்புவார்.',
      }, SRC.tourist)] : []),
    s('insure', 'visa', 'you', 6, 1,
      { en: 'Buy travel health insurance', si: 'සංචාරක සෞඛ්‍ය රක්ෂණය මිලදී ගන්න', ta: 'பயணச் சுகாதாரக் காப்பீடு வாங்குங்கள்' },
      {
        en: 'Valid in all Schengen states for the whole stay, with at least €30,000 cover including medical repatriation. Credit card insurance is not accepted.',
        si: 'සම්පූර්ණ රැඳී සිටීම සඳහා සියලු ෂෙන්ගන් රටවල වලංගු, වෛද්‍ය ආපසු යැවීම ඇතුළුව අවම වශයෙන් යුරෝ 30,000 ආවරණයක්. ක්‍රෙඩිට් කාඩ් රක්ෂණය පිළිගනු නොලැබේ.',
        ta: 'முழுத் தங்குதலுக்கும் அனைத்து ஷெங்கன் நாடுகளிலும் செல்லுபடியாகும், மருத்துவத் திருப்பி அனுப்புதல் உட்பட குறைந்தது €30,000 காப்பு. கடன் அட்டைக் காப்பீடு ஏற்கப்படாது.',
      }, SRC.tourist),
    s('itinerary', 'visa', 'you', 6, 1,
      { en: 'Reserve flights and a place to stay', si: 'ගුවන් ගමන් සහ නවාතැන් වෙන් කරන්න', ta: 'விமானங்களையும் தங்குமிடத்தையும் முன்பதிவு செய்யுங்கள்' },
      {
        en: 'The embassy needs your flight dates and, without a host, a hotel booking. Do not buy tickets yet: a refusal is not refunded. Choose bookings you can cancel.',
        si: 'තානාපති කාර්යාලයට ඔබේ ගුවන් ගමන් දින සහ, ධාරකයෙකු නැතිනම්, හෝටල් වෙන්කිරීමක් අවශ්‍යයි. තවම ටිකට් මිලදී නොගන්න: ප්‍රතික්ෂේප වුවහොත් ආපසු නොලැබේ. අවලංගු කළ හැකි වෙන්කිරීම් තෝරන්න.',
        ta: 'தூதரகத்துக்கு உங்கள் விமானத் தேதிகளும், அழைப்பவர் இல்லையெனில் ஹோட்டல் முன்பதிவும் தேவை. இப்போதே டிக்கெட் வாங்காதீர்கள்: மறுப்பு ஏற்பட்டால் பணம் திரும்பாது. ரத்து செய்யக்கூடிய முன்பதிவுகளைத் தேர்ந்தெடுங்கள்.',
      }, SRC.tourist),
    s('booking', 'visa', 'you', 5, 1,
      { en: 'Apply at the VFS centre in Colombo', si: 'කොළඹ VFS මධ්‍යස්ථානයේ අයදුම් කරන්න', ta: 'கொழும்பு VFS மையத்தில் விண்ணப்பியுங்கள்' },
      {
        en: 'Book on the VFS website, up to six months before the trip. Fingerprints and a photo are taken in person. The visa fee is €90, €45 for children aged 6 to 11, and free under 6. You never need an agent.',
        si: 'ගමනට මාස හයකට පෙර දක්වා VFS වෙබ් අඩවියෙන් වෙන් කරන්න. ඇඟිලි සලකුණු සහ ඡායාරූපය පුද්ගලිකව ලබාගනී. වීසා ගාස්තුව යුරෝ 90, වයස 6 සිට 11 දක්වා දරුවන්ට යුරෝ 45, අවුරුදු 6ට අඩු අයට නොමිලේ. නියෝජිතයෙකු කිසිසේත් අවශ්‍ය නැත.',
        ta: 'பயணத்துக்கு ஆறு மாதங்கள் முன்பு வரை VFS இணையதளத்தில் முன்பதிவு செய்யுங்கள். கைரேகையும் புகைப்படமும் நேரில் எடுக்கப்படும். விசா கட்டணம் €90; 6 முதல் 11 வயது குழந்தைகளுக்கு €45; 6 வயதுக்குக் கீழ் இலவசம். முகவர் தேவையே இல்லை.',
      }, SRC.schengen),
    s('decision', 'visa', 'embassy', 2, 3,
      { en: 'Visa decision', si: 'වීසා තීරණය', ta: 'விசா முடிவு' },
      {
        en: 'Usually 15 calendar days, up to 45 when a case needs a closer look. Please do not ask about the status meanwhile.',
        si: 'සාමාන්‍යයෙන් දින දර්ශන දින 15ක්, වැඩි පරීක්ෂාවක් අවශ්‍ය නම් දින 45ක් දක්වා. ඒ අතරතුර තත්ත්වය ගැන නොවිමසන්න.',
        ta: 'பொதுவாக 15 நாட்காட்டி நாட்கள், கூடுதல் பரிசீலனை தேவைப்பட்டால் 45 நாட்கள் வரை. இடையில் நிலை பற்றிக் கேட்க வேண்டாம்.',
      }, SRC.schengen),
    s('flight', 'prepare', 'you', 1, 1,
      { en: 'Buy your flights', si: 'ඔබේ ගුවන් ටිකට් මිලදී ගන්න', ta: 'உங்கள் விமான டிக்கெட்டுகளை வாங்குங்கள்' },
      {
        en: 'Once the visa is in your passport. Check the dates match the visa.',
        si: 'වීසාව ඔබේ විදේශ ගමන් බලපත්‍රයේ ඇතුළත් වූ පසු. දින වීසාවට ගැළපේදැයි පරීක්ෂා කරන්න.',
        ta: 'விசா உங்கள் கடவுச்சீட்டில் வந்த பிறகு. தேதிகள் விசாவுடன் பொருந்துகிறதா எனச் சரிபாருங்கள்.',
      }, SRC.tourist),
    s('pack', 'prepare', 'you', 1, 1,
      m >= 0
        ? { en: `Pack for ${MONTH_EN[m]}`, si: `${m + 1} වන මාසය සඳහා ඇසුරුම් කරන්න`, ta: `${m + 1}-ஆம் மாதத்துக்குப் பொதிகளைத் தயாரியுங்கள்` }
        : { en: 'Pack for the weather', si: 'කාලගුණයට ඇසුරුම් කරන්න', ta: 'வானிலைக்கேற்பப் பொதிகளைத் தயாரியுங்கள்' },
      c
        ? {
          en: `${WEATHER[c.kind].en}: about ${c.temp} °C and ${c.sun} hours of sun a day. ${PACK[c.kind].en}`,
          si: `${WEATHER[c.kind].si}: ${c.temp} °C පමණ, දිනකට හිරු එළිය පැය ${c.sun}. ${PACK[c.kind].si}`,
          ta: `${WEATHER[c.kind].ta}: சுமார் ${c.temp} °C, நாளொன்றுக்கு ${c.sun} மணி நேர வெயில். ${PACK[c.kind].ta}`,
        }
        : { en: 'Check the month you travel in Mentr for typical weather.', si: 'සාමාන්‍ය කාලගුණය සඳහා Mentr හි ඔබ ගමන් කරන මාසය බලන්න.', ta: 'வழக்கமான வானிலைக்கு Mentr-இல் உங்கள் பயண மாதத்தைப் பாருங்கள்.' },
      SRC.climate),
    s('return', 'arrive', 'you', -stayWeeks, Math.min(1, stayWeeks),
      { en: 'Leave before your visa ends', si: 'වීසාව අවසන් වීමට පෙර පිටත් වන්න', ta: 'விசா முடிவதற்கு முன் புறப்படுங்கள்' },
      {
        en: 'A Schengen visa allows up to 90 days in any 180. Keep to the dates on your visa: overstaying makes the next visa much harder.',
        si: 'ෂෙන්ගන් වීසාවක් ඕනෑම දින 180ක් තුළ දින 90ක් දක්වා ඉඩ දෙයි. ඔබේ වීසාවේ දින පිළිපදින්න: වැඩිපුර රැඳීම ඊළඟ වීසාව බෙහෙවින් දුෂ්කර කරයි.',
        ta: 'ஷெங்கன் விசா எந்த 180 நாட்களிலும் 90 நாட்கள் வரை அனுமதிக்கும். விசாவிலுள்ள தேதிகளைக் கடைப்பிடியுங்கள்: அதிகம் தங்குவது அடுத்த விசாவை மிகக் கடினமாக்கும்.',
      }, SRC.schengen),
  ]
}

export function planSteps(p: Profile): StepDef[] {
  switch (p.path) {
    case 'study': return studySteps(p)
    case 'ausbildung': return ausbildungSteps(p)
    case 'job': return jobSteps(p)
    case 'seasonal': return seasonalSteps()
    case 'family': return familySteps(p)
    case 'visit': return visitSteps(p)
    default: return []
  }
}

/* ---------- What the profile already covers ---------- */

const atLeast = (have: CEFR | null, min: CEFR) => CEFR_ORDER.indexOf(have ?? 'none') >= CEFR_ORDER.indexOf(min)
const held = (c: Candidate, id: keyof Candidate['docs']) => {
  const s = c.docs[id]?.status
  return s === 'uploaded' || s === 'verified'
}

/** Steps already shown to be done by the profile and the documents added. */
export function coveredSteps(c: Candidate): Set<string> {
  const p = c.profile
  const out = new Set<string>()
  if (held(c, 'langCert')) {
    if (p.path === 'ausbildung' && atLeast(p.german, 'B1')) out.add('german')
    if (p.path === 'study' && (atLeast(p.english, 'B2') || atLeast(p.german, 'B2'))) out.add('lang')
    if (p.path === 'job') out.add('lang')
  }
  if (p.path === 'ausbildung' && held(c, 'cv') && held(c, 'motivation')) out.add('cv')
  return out
}

/** Done means ticked, or covered by the profile, unless the candidate unticked it. */
export const isDone = (c: Candidate, id: string, covered = coveredSteps(c)) => c.tasks[id] ?? covered.has(id)

/* ---------- Scheduling ---------- */

const DAY = 86_400_000
const WEEK = 7 * DAY

export type StepState = 'done' | 'overdue' | 'now' | 'next' | 'later'

export interface Scheduled {
  id: string
  stage: PlanStage | 'custom'
  owner: Owner
  title: L | string
  body?: L
  src?: Source
  start: Date
  due: Date
  state: StepState
  custom?: boolean
}

export interface Plan {
  target: Date
  items: Scheduled[]
  /** Weeks the open steps need before the start, against the weeks left. */
  needWeeks: number
  haveWeeks: number
  /** The soonest intake that leaves enough time for every open step, as YYYY-MM. */
  earliest: string
  /** The next intakes the candidate can realistically make, soonest first. */
  options: string[]
  /** Whether the candidate picked a later intake themselves. */
  chosen: boolean
  done: number
  total: number
}

export const ymd = (d: Date) => d.toISOString().slice(0, 10)
const ym = (d: Date) => d.toISOString().slice(0, 7)
/** The exact day a visitor chose, or null when only a month is known. */
export const tripDay = (p: Profile): string | null =>
  p.path === 'visit' && p.availableFrom && p.travelDate?.startsWith(p.availableFrom) ? p.travelDate : null

/** The day a start month begins on: the chosen travel day, otherwise the 1st. */
export const startDay = (p: Profile, month: string): string => tripDay(p) ?? `${month}-01`

const startOfDay = (d: Date) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))

/**
 * Months each route can start in. Study: summer semester (April) and winter semester
 * (October). Ausbildung: most training years start on 1 August or 1 September. Seasonal
 * work: the farming season, roughly March to October. Skilled jobs: any month.
 */
export const INTAKE: Record<Path, number[]> = {
  study: [4, 10],
  ausbildung: [8, 9],
  job: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  seasonal: [3, 4, 5, 6, 7, 8, 9, 10],
  family: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  visit: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
}

/** The name of an intake, as a string key, or null for routes that start any month. */
export function intakeKey(path: Path | null, month: string): string | null {
  const m = Number(month.slice(5, 7))
  if (path === 'study') return m === 4 ? 'intake.summer' : 'intake.winter'
  if (path === 'ausbildung') return 'intake.training'
  if (path === 'seasonal') return 'intake.season'
  if (path === 'visit') return 'intake.trip'
  return null
}

/** Weeks every open step still needs before the start, given what is already done. */
export function weeksNeeded(c: Candidate): number {
  const covered = coveredSteps(c)
  const open = planSteps(c.profile).filter(x => !isDone(c, x.id, covered) && x.due >= 0)
  return Math.max(0, ...open.map(x => x.due + x.span))
}

/** The first day that leaves enough time for every open step, YYYY-MM-DD. */
export const soonestStart = (c: Candidate, today = new Date()): string =>
  ymd(new Date(startOfDay(today).getTime() + weeksNeeded(c) * WEEK))

/**
 * Start months the candidate can realistically make, soonest first: the next intakes
 * that leave enough time for every open step.
 */
export function startOptions(c: Candidate, today = new Date(), n = 4): string[] {
  const soonest = new Date(`${soonestStart(c, today)}T00:00:00Z`)
  const months = INTAKE[c.profile.path ?? 'job']
  const out: string[] = []
  let y = soonest.getUTCFullYear(), m = soonest.getUTCMonth() + 1 + (soonest.getUTCDate() > 1 ? 1 : 0)
  while (out.length < n) {
    if (m > 12) { m -= 12; y++ }
    if (months.includes(m)) out.push(`${y}-${String(m).padStart(2, '0')}`)
    m++
  }
  return out
}

/** The intake just before the soonest realistic one, if it is still ahead: the one they just miss. */
export function missedIntake(c: Candidate, today = new Date()): string | null {
  const soonest = startOptions(c, today, 1)[0]
  const months = INTAKE[c.profile.path ?? 'job']
  if (months.length === 12) return null
  let y = Number(soonest.slice(0, 4)), m = Number(soonest.slice(5, 7))
  const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  for (let k = 0; k < 24; k++) {
    m--; if (m < 1) { m = 12; y-- }
    const key = `${y}-${String(m).padStart(2, '0')}`
    if (key <= now) return null
    if (months.includes(m)) return key
  }
  return null
}

/** What stops this route however early it starts. Time alone does not fix these. */
export function blockers(p: Profile): ('edu' | 'funds')[] {
  if (p.path !== 'study') return []
  return [...(p.edu === 'ol' ? ['edu' as const] : []), ...(p.funds === 'none' ? ['funds' as const] : [])]
}

/** The plan's anchor: the intake the candidate chose, otherwise the soonest realistic one. */
export function targetMonth(c: Candidate, today = new Date()): string {
  return c.profile.availableFrom ?? startOptions(c, today, 1)[0]
}

/** The profile with its start month filled in, for matching against openings. */
export const withStart = (c: Candidate, today = new Date()): Profile =>
  ({ ...c.profile, availableFrom: targetMonth(c, today) })

function stateOf(done: boolean, start: Date, due: Date, now: Date): StepState {
  if (done) return 'done'
  if (due < now) return 'overdue'
  if (start <= now) return 'now'
  if (start.getTime() - now.getTime() <= 4 * WEEK) return 'next'
  return 'later'
}

export function buildPlan(c: Candidate, today = new Date()): Plan {
  const now = startOfDay(today)
  const options = startOptions(c, today)
  const target = new Date(`${startDay(c.profile, c.profile.availableFrom ?? options[0])}T00:00:00Z`)
  const steps = planSteps(c.profile)
  const covered = coveredSteps(c)
  // Preparation is yours to start any time, so spare weeks go to starting it now, not
  // to waiting. Steps tied to the intake (applying, visa, travel) keep their dates.
  const spare = Math.max(0, Math.floor((target.getTime() - now.getTime()) / WEEK) - weeksNeeded(c))
  const items: Scheduled[] = steps.map(x => {
    const early = x.stage === 'profile' && !isDone(c, x.id, covered) ? spare : 0
    const due = new Date(target.getTime() - Math.round((x.due + early) * 7) * DAY)
    const start = new Date(due.getTime() - Math.round(x.span * 7) * DAY)
    return {
      id: x.id, stage: x.stage, owner: x.owner, title: x.title, body: x.body, src: x.src,
      start, due, state: stateOf(isDone(c, x.id, covered), start, due, now),
    }
  })
  for (const cs of c.custom ?? []) {
    const due = new Date(`${cs.due}T00:00:00Z`)
    items.push({ id: cs.id, stage: 'custom', owner: 'you', title: cs.title, start: due, due, state: stateOf(!!c.tasks[cs.id], due, due, now), custom: true })
  }
  items.sort((a, b) => a.due.getTime() - b.due.getTime() || a.start.getTime() - b.start.getTime())

  const needWeeks = weeksNeeded(c)
  const haveWeeks = Math.floor((target.getTime() - now.getTime()) / WEEK)
  const planned = items.filter(x => !x.custom)
  return {
    target, items, needWeeks, haveWeeks, earliest: options[0], options, chosen: !!c.profile.availableFrom,
    done: planned.filter(x => x.state === 'done').length, total: planned.length,
  }
}

/** Steps of one journey stage, in plan order. */
export const stepsIn = (p: Profile, stage: PlanStage) => planSteps(p).filter(x => x.stage === stage)
