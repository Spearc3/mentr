import type { Candidate, Lang, Path, Profile } from './types'
import { startDay } from './plan'

type L = Record<Lang, string>

/**
 * Personal details for application forms. They stay on this device, like the rest of
 * the profile. Legal declarations (convictions, illness, past refusals) and the
 * signature are never collected or filled in: the applicant answers those personally.
 */
export interface Details {
  surname: string
  givenNames: string
  formerSurnames: string
  sex: 'm' | 'f' | ''
  dob: string
  birthPlace: string
  birthCountry: string
  nationality: string
  nic: string
  marital: 'single' | 'married' | 'divorced' | 'widowed' | ''
  maritalSince: string
  passportNo: string
  passportIssued: string
  passportExpires: string
  passportIssuer: string
  street: string
  city: string
  email: string
  phone: string
  occupation: string
  employer: string
  refName: string
  refStreet: string
  refCity: string
  refPhone: string
  refEmail: string
  spouseSurname: string
  spouseGiven: string
  spouseDob: string
  spouseNationality: string
  spouseResidence: string
  fatherName: string
  motherName: string
}

export type DetailId = keyof Details
type Kind = 'text' | 'date' | 'email' | 'tel' | 'choice'
export interface DetailField { id: DetailId; label: L; kind: Kind; opts?: { v: string; label: L }[]; hint?: L }
export interface DetailGroup { id: string; title: L; fields: DetailField[]; when?: (p: Profile) => boolean }

const f = (id: DetailId, en: string, si: string, ta: string, kind: Kind = 'text', extra: Partial<DetailField> = {}): DetailField =>
  ({ id, label: { en, si, ta }, kind, ...extra })
const o = (v: string, en: string, si: string, ta: string) => ({ v, label: { en, si, ta } })

/** Sensible defaults for a Sri Lankan applicant; everything stays editable. */
export const DEFAULTS: Partial<Details> = {
  birthCountry: 'Sri Lanka', nationality: 'Sri Lankan', passportIssuer: 'Sri Lanka',
}

export const GROUPS: DetailGroup[] = [
  {
    id: 'you', title: { en: 'You', si: 'ඔබ', ta: 'நீங்கள்' },
    fields: [
      f('surname', 'Surname, as in your passport', 'වාසගම, විදේශ ගමන් බලපත්‍රයේ පරිදි', 'குடும்பப் பெயர், கடவுச்சீட்டில் உள்ளபடி'),
      f('givenNames', 'First names, in full', 'මුල් නම්, සම්පූර්ණයෙන්', 'முதற் பெயர்கள், முழுமையாக', 'text', { hint: { en: 'No initials.', si: 'මුලකුරු නොවේ.', ta: 'முதலெழுத்துகள் வேண்டாம்.' } }),
      f('formerSurnames', 'Former surnames, if any', 'පෙර වාසගම්, ඇත්නම්', 'முந்தைய குடும்பப் பெயர்கள், இருந்தால்'),
      f('sex', 'Sex', 'ස්ත්‍රී/පුරුෂ භාවය', 'பாலினம்', 'choice', { opts: [o('m', 'Male', 'පුරුෂ', 'ஆண்'), o('f', 'Female', 'ස්ත්‍රී', 'பெண்')] }),
      f('dob', 'Date of birth', 'උපන් දිනය', 'பிறந்த தேதி', 'date'),
      f('birthPlace', 'Place of birth', 'උපන් ස්ථානය', 'பிறந்த இடம்'),
      f('birthCountry', 'Country of birth', 'උපන් රට', 'பிறந்த நாடு'),
      f('nationality', 'Nationality', 'ජාතිකත්වය', 'தேசியம்'),
      f('nic', 'National identity card number', 'ජාතික හැඳුනුම්පත් අංකය', 'தேசிய அடையாள அட்டை எண்'),
      f('marital', 'Civil status', 'විවාහක තත්ත්වය', 'திருமண நிலை', 'choice', {
        opts: [o('single', 'Single', 'අවිවාහක', 'திருமணமாகாதவர்'), o('married', 'Married', 'විවාහක', 'திருமணமானவர்'), o('divorced', 'Divorced', 'දික්කසාද', 'விவாகரத்தானவர்'), o('widowed', 'Widowed', 'වැන්දඹු', 'கணவன்/மனைவியை இழந்தவர்')],
      }),
      f('maritalSince', 'Since (date)', 'සිට (දිනය)', 'முதல் (தேதி)', 'date'),
    ],
  },
  {
    id: 'passport', title: { en: 'Passport', si: 'විදේශ ගමන් බලපත්‍රය', ta: 'கடவுச்சீட்டு' },
    fields: [
      f('passportNo', 'Passport number', 'විදේශ ගමන් බලපත්‍ර අංකය', 'கடவுச்சீட்டு எண்'),
      f('passportIssued', 'Date of issue', 'නිකුත් කළ දිනය', 'வழங்கிய தேதி', 'date'),
      f('passportExpires', 'Valid until', 'වලංගු කාලය', 'செல்லுபடி வரை', 'date'),
      f('passportIssuer', 'Issued by (country)', 'නිකුත් කළේ (රට)', 'வழங்கியது (நாடு)'),
    ],
  },
  {
    id: 'contact', title: { en: 'Address and contact', si: 'ලිපිනය සහ සම්බන්ධතා', ta: 'முகவரியும் தொடர்பும்' },
    fields: [
      f('street', 'Street and number', 'වීදිය සහ අංකය', 'தெருவும் எண்ணும்'),
      f('city', 'Postcode and town', 'තැපැල් කේතය සහ නගරය', 'அஞ்சல் குறியீடும் நகரமும்'),
      f('email', 'Email', 'විද්‍යුත් තැපෑල', 'மின்னஞ்சல்', 'email'),
      f('phone', 'Mobile phone', 'ජංගම දුරකථනය', 'கைபேசி', 'tel'),
    ],
  },
  {
    id: 'work', title: { en: 'Work or studies', si: 'රැකියාව හෝ අධ්‍යාපනය', ta: 'வேலை அல்லது படிப்பு' },
    fields: [
      f('occupation', 'Profession or current occupation', 'වෘත්තිය හෝ වත්මන් රැකියාව', 'தொழில் அல்லது தற்போதைய பணி'),
      f('employer', 'Employer or school, with address', 'සේවායෝජකයා හෝ පාසල, ලිපිනය සමඟ', 'முதலாளி அல்லது பள்ளி, முகவரியுடன்'),
    ],
  },
  {
    id: 'germany', title: { en: 'Contact in Germany', si: 'ජර්මනියේ සම්බන්ධතාව', ta: 'ஜெர்மனியில் தொடர்பு' },
    fields: [
      f('refName', 'Employer, university, host or relative', 'සේවායෝජකයා, විශ්වවිද්‍යාලය, ධාරකයා හෝ ඥාතියා', 'முதலாளி, பல்கலைக்கழகம், அழைப்பாளர் அல்லது உறவினர்'),
      f('refStreet', 'Street and number', 'වීදිය සහ අංකය', 'தெருவும் எண்ணும்'),
      f('refCity', 'Postcode and town', 'තැපැල් කේතය සහ නගරය', 'அஞ்சல் குறியீடும் நகரமும்'),
      f('refPhone', 'Phone', 'දුරකථනය', 'தொலைபேசி', 'tel'),
      f('refEmail', 'Email', 'විද්‍යුත් තැපෑල', 'மின்னஞ்சல்', 'email'),
    ],
  },
  {
    id: 'spouse', title: { en: 'Spouse', si: 'කලත්‍රයා', ta: 'துணைவர்' },
    when: p => p.path === 'family' && p.joinWho !== 'child' && p.joinWho !== 'parent',
    fields: [
      f('spouseSurname', 'Surname', 'වාසගම', 'குடும்பப் பெயர்'),
      f('spouseGiven', 'First names', 'මුල් නම්', 'முதற் பெயர்கள்'),
      f('spouseDob', 'Date of birth', 'උපන් දිනය', 'பிறந்த தேதி', 'date'),
      f('spouseNationality', 'Nationality', 'ජාතිකත්වය', 'தேசியம்'),
      f('spouseResidence', 'Place of residence', 'පදිංචි ස්ථානය', 'வசிக்கும் இடம்'),
    ],
  },
  {
    id: 'parents', title: { en: 'Parents', si: 'දෙමාපියන්', ta: 'பெற்றோர்' },
    when: p => p.path !== 'visit',
    fields: [
      f('fatherName', 'Father: surname and first names', 'පියා: වාසගම සහ මුල් නම්', 'தந்தை: குடும்பப் பெயரும் முதற் பெயர்களும்'),
      f('motherName', 'Mother: surname and first names', 'මව: වාසගම සහ මුල් නම්', 'தாய்: குடும்பப் பெயரும் முதற் பெயர்களும்'),
    ],
  },
]

export const groupsFor = (p: Profile) => GROUPS.filter(g => !g.when || g.when(p))

export function detailsOf(c: Candidate): Details {
  const blank = Object.fromEntries(GROUPS.flatMap(g => g.fields.map(x => [x.id, '']))) as unknown as Details
  return { ...blank, ...DEFAULTS, ...(c.details ?? {}) }
}

/** How many of the fields this route asks for are filled in. */
export function detailsDone(c: Candidate): { done: number; total: number } {
  const d = detailsOf(c)
  const fields = groupsFor(c.profile).flatMap(g => g.fields).filter(x => x.id !== 'formerSurnames' && x.id !== 'maritalSince')
  return { done: fields.filter(x => String(d[x.id]).trim()).length, total: fields.length }
}

/** Forms show dates as day.month.year. */
export const dmy = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso)

/* ---------- Which forms each route uses (German Embassy in Sri Lanka) ---------- */

export type FormId = 'portal' | 'national' | 'schengen'
export interface FormDef { id: FormId; title: L; how: L; file?: string; fillable?: boolean }

const PORTAL: FormDef = {
  id: 'portal',
  title: { en: 'Consular Services Portal', si: 'කොන්සියුලර් සේවා ද්වාරය', ta: 'தூதரக சேவை இணையவாயில்' },
  how: {
    en: 'Your route applies online. Copy each answer into the portal in this order.',
    si: 'ඔබේ මාර්ගය මාර්ගගතව අයදුම් කරයි. සෑම පිළිතුරක්ම මෙම පිළිවෙළට ද්වාරයට පිටපත් කරන්න.',
    ta: 'உங்கள் வழி இணையத்தில் விண்ணப்பிக்கிறது. ஒவ்வொரு பதிலையும் இந்த வரிசையில் இணையவாயிலில் நகலெடுத்து இடுங்கள்.',
  },
}
const NATIONAL: FormDef = {
  id: 'national', file: 'forms/national-visa.pdf', fillable: true,
  title: { en: 'National visa application form', si: 'ජාතික වීසා අයදුම් පත්‍රය', ta: 'தேசிய விசா விண்ணப்பப் படிவம்' },
  how: {
    en: 'The official form, filled in from your details. Check it, answer the questions left open, then sign and bring it to your appointment. It includes the § 54 declaration.',
    si: 'ඔබේ විස්තර වලින් පුරවන ලද නිල පත්‍රය. එය පරීක්ෂා කර, හිස්ව තැබූ ප්‍රශ්නවලට පිළිතුරු දී, අත්සන් කර හමුවට රැගෙන එන්න. § 54 ප්‍රකාශය ද එහි ඇතුළත්ය.',
    ta: 'உங்கள் விவரங்களால் நிரப்பப்பட்ட அதிகாரப்பூர்வ படிவம். சரிபார்த்து, விடப்பட்ட கேள்விகளுக்குப் பதிலளித்து, கையொப்பமிட்டு சந்திப்புக்குக் கொண்டு வாருங்கள். § 54 அறிவிப்பும் இதில் உள்ளது.',
  },
}
const SCHENGEN: FormDef = {
  id: 'schengen', file: 'forms/schengen-visa.pdf',
  title: { en: 'Schengen visa application form', si: 'ෂෙන්ගන් වීසා අයදුම් පත්‍රය', ta: 'ஷெங்கன் விசா விண்ணப்பப் படிவம்' },
  how: {
    en: 'The official form has no fillable boxes. Your answers are below, numbered like the form, ready to copy or write in.',
    si: 'නිල පත්‍රයේ පිරවිය හැකි කොටු නැත. ඔබේ පිළිතුරු පහත, පත්‍රයේ මෙන් අංකනය කර, පිටපත් කිරීමට හෝ ලිවීමට සූදානම්ව ඇත.',
    ta: 'அதிகாரப்பூர்வ படிவத்தில் நிரப்பக்கூடிய பெட்டிகள் இல்லை. உங்கள் பதில்கள் கீழே, படிவத்தைப் போல எண்ணிடப்பட்டு, நகலெடுக்க அல்லது எழுதத் தயாராக உள்ளன.',
  },
}

/**
 * Study, training, Blue Card and family reunion register through the portal; other
 * employment (fast-track, seasonal) books on the website and brings the national form.
 */
export function formsFor(path: Path | null): FormDef[] {
  switch (path) {
    case 'study': case 'ausbildung': case 'family': return [PORTAL]
    case 'job': return [PORTAL, NATIONAL]
    case 'seasonal': return [NATIONAL]
    case 'visit': return [SCHENGEN]
    default: return []
  }
}

/* ---------- Ready answers ---------- */

export interface Answer { no?: string; label: L; value: string }
const a = (no: string | undefined, en: string, si: string, ta: string, value: string): Answer => ({ no, label: { en, si, ta }, value })

const MARITAL: Record<string, string> = { single: 'Single', married: 'Married', divorced: 'Divorced', widowed: 'Widowed' }
const PURPOSE: Record<string, string> = { tourism: 'Tourism', family: 'Visiting family or friends', business: 'Business' }

/** The applicant's answers in the order of the form, numbered where the form numbers them. */
export function answersFor(form: FormId, c: Candidate): Answer[] {
  const d = detailsOf(c)
  const p = c.profile
  const sex = d.sex === 'm' ? 'Male' : d.sex === 'f' ? 'Female' : ''
  if (form === 'schengen') {
    const host = p.payer === 'host'
    return [
      a('1', 'Surname', 'වාසගම', 'குடும்பப் பெயர்', d.surname),
      a('2', 'Surname at birth', 'උපතේදී වාසගම', 'பிறப்பின்போது குடும்பப் பெயர்', d.formerSurnames || d.surname),
      a('3', 'First names', 'මුල් නම්', 'முதற் பெயர்கள்', d.givenNames),
      a('4', 'Date of birth', 'උපන් දිනය', 'பிறந்த தேதி', dmy(d.dob)),
      a('5', 'Place of birth', 'උපන් ස්ථානය', 'பிறந்த இடம்', d.birthPlace),
      a('6', 'Country of birth', 'උපන් රට', 'பிறந்த நாடு', d.birthCountry),
      a('7', 'Current nationality', 'වත්මන් ජාතිකත්වය', 'தற்போதைய தேசியம்', d.nationality),
      a('8', 'Sex', 'ස්ත්‍රී/පුරුෂ භාවය', 'பாலினம்', sex),
      a('9', 'Civil status', 'විවාහක තත්ත්වය', 'திருமண நிலை', MARITAL[d.marital] ?? ''),
      a('11', 'National identity number', 'ජාතික හැඳුනුම්පත් අංකය', 'தேசிய அடையாள எண்', d.nic),
      a('12', 'Type of travel document', 'ගමන් ලේඛන වර්ගය', 'பயண ஆவண வகை', 'Ordinary passport'),
      a('13', 'Number of travel document', 'ගමන් ලේඛන අංකය', 'பயண ஆவண எண்', d.passportNo),
      a('14', 'Date of issue', 'නිකුත් කළ දිනය', 'வழங்கிய தேதி', dmy(d.passportIssued)),
      a('15', 'Valid until', 'වලංගු කාලය', 'செல்லுபடி வரை', dmy(d.passportExpires)),
      a('16', 'Issued by (country)', 'නිකුත් කළේ (රට)', 'வழங்கியது (நாடு)', d.passportIssuer),
      a('19', 'Home address, email and phone', 'නිවසේ ලිපිනය, විද්‍යුත් තැපෑල සහ දුරකථනය', 'வீட்டு முகவரி, மின்னஞ்சல், தொலைபேசி', [d.street, d.city, d.email, d.phone].filter(Boolean).join(', ')),
      a('21', 'Current occupation', 'වත්මන් රැකියාව', 'தற்போதைய பணி', d.occupation),
      a('22', 'Employer or school, with address', 'සේවායෝජකයා හෝ පාසල, ලිපිනය සමඟ', 'முதலாளி அல்லது பள்ளி, முகவரியுடன்', d.employer),
      a('23', 'Purpose of the journey', 'ගමනේ අරමුණ', 'பயண நோக்கம்', PURPOSE[p.purpose ?? ''] ?? ''),
      a('25', 'Member State of main destination', 'ප්‍රධාන ගමනාන්ත සාමාජික රට', 'முதன்மை இலக்கு உறுப்பு நாடு', 'Germany'),
      a('27', 'Number of entries requested', 'ඉල්ලන ඇතුළුවීම් ගණන', 'கோரும் நுழைவுகளின் எண்ணிக்கை', 'Single entry'),
      a('27', 'Intended arrival and departure', 'අපේක්ෂිත පැමිණීම සහ පිටත්වීම', 'எதிர்பார்க்கும் வருகையும் புறப்பாடும்', tripDates(p)),
      a('30', host ? 'Inviting person, address, email and phone' : 'Hotel or place of stay', host ? 'ආරාධනා කරන්නා, ලිපිනය, විද්‍යුත් තැපෑල සහ දුරකථනය' : 'හෝටලය හෝ නවාතැන', host ? 'அழைப்பவர், முகவரி, மின்னஞ்சல், தொலைபேசி' : 'ஹோட்டல் அல்லது தங்குமிடம்', [d.refName, d.refStreet, d.refCity, d.refEmail, d.refPhone].filter(Boolean).join(', ')),
      a('32', 'Cost of travel and stay covered by', 'ගමන් සහ නවාතැන් වියදම් දරන්නේ', 'பயண, தங்கும் செலவை ஏற்பவர்', host ? 'Sponsor (host), with a formal obligation (Verpflichtungserklärung)' : 'Myself'),
    ]
  }
  // Portal and national form share the same core answers.
  return [
    a(undefined, 'Surname', 'වාසගම', 'குடும்பப் பெயர்', d.surname),
    a(undefined, 'Former surnames', 'පෙර වාසගම්', 'முந்தைய குடும்பப் பெயர்கள்', d.formerSurnames),
    a(undefined, 'First names', 'මුල් නම්', 'முதற் பெயர்கள்', d.givenNames),
    a(undefined, 'Date of birth', 'උපන් දිනය', 'பிறந்த தேதி', dmy(d.dob)),
    a(undefined, 'Place and country of birth', 'උපන් ස්ථානය සහ රට', 'பிறந்த இடமும் நாடும்', [d.birthPlace, d.birthCountry].filter(Boolean).join(', ')),
    a(undefined, 'Nationality', 'ජාතිකත්වය', 'தேசியம்', d.nationality),
    a(undefined, 'Sex', 'ස්ත්‍රී/පුරුෂ භාවය', 'பாலினம்', sex),
    a(undefined, 'Civil status', 'විවාහක තත්ත්වය', 'திருமண நிலை', [MARITAL[d.marital], d.maritalSince && `since ${dmy(d.maritalSince)}`].filter(Boolean).join(' ')),
    a(undefined, 'Passport number', 'විදේශ ගමන් බලපත්‍ර අංකය', 'கடவுச்சீட்டு எண்', d.passportNo),
    a(undefined, 'Passport issued, valid until', 'නිකුත් කළ දිනය, වලංගු කාලය', 'வழங்கிய தேதி, செல்லுபடி வரை', [dmy(d.passportIssued), dmy(d.passportExpires)].filter(Boolean).join(' – ')),
    a(undefined, 'Home address', 'නිවසේ ලිපිනය', 'வீட்டு முகவரி', [d.street, d.city].filter(Boolean).join(', ')),
    a(undefined, 'Email', 'විද්‍යුත් තැපෑල', 'மின்னஞ்சல்', d.email),
    a(undefined, 'Mobile phone', 'ජංගම දුරකථනය', 'கைபேசி', d.phone),
    a(undefined, 'Profession', 'වෘත්තිය', 'தொழில்', d.occupation),
    a(undefined, 'Reference in Germany', 'ජර්මනියේ යොමුව', 'ஜெர்மனியில் தொடர்பு', [d.refName, d.refStreet, d.refCity, d.refPhone, d.refEmail].filter(Boolean).join(', ')),
    ...(p.path === 'family' ? [a(undefined, 'Spouse', 'කලත්‍රයා', 'துணைவர்', [d.spouseSurname, d.spouseGiven, dmy(d.spouseDob), d.spouseNationality].filter(Boolean).join(', '))] : []),
  ]
}

function tripDates(p: Profile): string {
  if (!p.availableFrom) return ''
  const start = new Date(`${startDay(p, p.availableFrom)}T00:00:00Z`)
  const end = new Date(start.getTime() + Math.max(0, (p.tripDays ?? 14) - 1) * 86_400_000)
  const iso = (x: Date) => dmy(x.toISOString().slice(0, 10))
  return `${iso(start)} – ${iso(end)}`
}

/** Purpose of stay on the national form, by route. */
export function nationalPurpose(p: Profile): 'employment' | 'study' | 'family' | 'other' {
  if (p.path === 'job' || p.path === 'seasonal') return 'employment'
  if (p.path === 'study') return 'study'
  if (p.path === 'family') return 'family'
  return 'other'
}
