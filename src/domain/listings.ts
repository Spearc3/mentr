import type { Listing } from './types'

/**
 * SAMPLE DATA. Every organisation here is invented. Nothing is a real vacancy or
 * programme. In production this table lives on the server behind row-level
 * security (supabase/schema.sql) and is never shipped to the candidate client.
 */
export const LISTINGS: Listing[] = [
  {
    id: 'l-mech', path: 'ausbildung', org: 'Neckartal Antriebstechnik (sample)', city: 'Heilbronn',
    title: { en: 'Mechatronics technician', si: 'මෙකට්‍රොනික්ස් කාර්මික', ta: 'மெக்கட்ரானிக்ஸ் தொழில்நுட்பர்' },
    facts: { en: '3.5-year training · paid monthly', si: 'වසර 3.5 පුහුණුව · මාසික දීමනාව', ta: '3.5 ஆண்டு பயிற்சி · மாதாந்திர ஊதியம்' },
    contract: 'training', fields: ['engineering', 'trades'], seats: 2,
    reqs: [
      { kind: 'german', min: 'B1', must: true },
      { kind: 'education', min: 'ol', must: true },
      { kind: 'start', by: '2028-09', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-elec', path: 'ausbildung', org: 'Stadtwerke Lindenau (sample)', city: 'Kassel',
    title: { en: 'Electronics technician, energy', si: 'විද්‍යුත් කාර්මික, බලශක්ති', ta: 'மின்னணு தொழில்நுட்பர், ஆற்றல்' },
    facts: { en: '3.5-year training · paid monthly', si: 'වසර 3.5 පුහුණුව · මාසික දීමනාව', ta: '3.5 ஆண்டு பயிற்சி · மாதாந்திர ஊதியம்' },
    contract: 'training', fields: ['engineering', 'trades'], seats: 1,
    reqs: [
      { kind: 'german', min: 'B2', must: true },
      { kind: 'education', min: 'al', fields: ['engineering', 'trades'], must: true },
      { kind: 'start', by: '2028-08', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-hotel', path: 'ausbildung', org: 'Hotel Am Seeufer (sample)', city: 'Konstanz',
    title: { en: 'Hotel specialist', si: 'හෝටල් විශේෂඥ', ta: 'ஹோட்டல் நிபுணர்' },
    facts: { en: '3-year training · paid monthly', si: 'වසර 3 පුහුණුව · මාසික දීමනාව', ta: '3 ஆண்டு பயிற்சி · மாதாந்திர ஊதியம்' },
    contract: 'training', fields: ['hospitality', 'business'], seats: 3,
    reqs: [
      { kind: 'german', min: 'B1', must: true },
      { kind: 'education', min: 'ol', must: true },
      { kind: 'english', min: 'B1', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-beng', path: 'study', org: 'Hochschule Rheintal (sample)', city: 'Mannheim',
    title: { en: 'BEng Mechatronics', si: 'BEng මෙකට්‍රොනික්ස්', ta: 'BEng மெக்கட்ரானிக்ஸ்' },
    facts: { en: 'Taught in German · 7 semesters', si: 'ජර්මන් මාධ්‍ය · අධ්‍යයන වාර 7', ta: 'ஜெர்மன் மொழியில் · 7 பருவங்கள்' },
    contract: 'degree', fields: ['engineering'], seats: 6,
    reqs: [
      { kind: 'education', min: 'al', fields: ['engineering'], must: true },
      { kind: 'german', min: 'B2', must: true },
      { kind: 'funds', must: true },
      { kind: 'start', by: '2027-10', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-msc', path: 'study', org: 'Technische Hochschule Altmark (sample)', city: 'Magdeburg',
    title: { en: 'MSc Data Engineering', si: 'MSc දත්ත ඉංජිනේරු', ta: 'MSc தரவுப் பொறியியல்' },
    facts: { en: 'Taught in English · 4 semesters', si: 'ඉංග්‍රීසි මාධ්‍ය · අධ්‍යයන වාර 4', ta: 'ஆங்கிலத்தில் · 4 பருவங்கள்' },
    contract: 'degree', fields: ['it', 'engineering'], seats: 4,
    reqs: [
      { kind: 'education', min: 'bachelor', fields: ['it', 'engineering'], must: true },
      { kind: 'english', min: 'B2', must: true },
      { kind: 'funds', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-it', path: 'job', org: 'Lindgrün Software (sample)', city: 'Leipzig',
    title: { en: 'Backend developer', si: 'බැක්එන්ඩ් සංවර්ධක', ta: 'பின்தள உருவாக்குநர்' },
    facts: { en: 'Unlimited contract · full time', si: 'ස්ථිර ගිවිසුම · පූර්ණ කාලීන', ta: 'நிரந்தர ஒப்பந்தம் · முழு நேரம்' },
    contract: 'unlimited', fields: ['it'], seats: 1,
    reqs: [
      { kind: 'education', min: 'bachelor', fields: ['it', 'engineering'], must: true },
      { kind: 'experience', years: 3, must: true },
      { kind: 'english', min: 'B2', must: true },
      { kind: 'german', min: 'A2', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-kfz', path: 'job', org: 'Autohaus Brandt (sample)', city: 'Bielefeld',
    title: { en: 'Vehicle technician', si: 'වාහන කාර්මික', ta: 'வாகனத் தொழில்நுட்பர்' },
    facts: { en: 'Limited 24 months · can extend', si: 'මාස 24 කාලීන · දීර්ඝ කළ හැක', ta: '24 மாத ஒப்பந்தம் · நீட்டிக்கலாம்' },
    contract: 'limited', fields: ['trades', 'engineering'], seats: 2,
    reqs: [
      { kind: 'education', min: 'diploma', fields: ['trades', 'engineering'], must: true },
      { kind: 'experience', years: 2, must: true },
      { kind: 'german', min: 'B1', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-harvest', path: 'seasonal', org: 'Obsthof Bodensee (sample)', city: 'Ravensburg',
    title: { en: 'Harvest worker', si: 'අස්වනු සේවක', ta: 'அறுவடைத் தொழிலாளர்' },
    facts: { en: 'Up to 8 months · collective pay · travel paid', si: 'මාස 8 දක්වා · සාමූහික වැටුප · ගමන් වියදම් ගෙවේ', ta: '8 மாதம் வரை · கூட்டு ஒப்பந்த ஊதியம் · பயணச் செலவு உண்டு' },
    contract: 'limited', fields: ['agri', 'other'], seats: 5,
    reqs: [
      { kind: 'start', by: '2027-06', must: true },
      { kind: 'german', min: 'A1', must: false },
      { kind: 'documents', must: true },
    ],
  },
  {
    id: 'l-resort', path: 'seasonal', org: 'Berghotel Allgäu (sample)', city: 'Oberstdorf',
    title: { en: 'Hotel service, summer season', si: 'හෝටල් සේවා, ගිම්හාන සමය', ta: 'ஹோட்டல் சேவை, கோடை பருவம்' },
    facts: { en: 'Up to 8 months · collective pay · travel paid', si: 'මාස 8 දක්වා · සාමූහික වැටුප · ගමන් වියදම් ගෙවේ', ta: '8 மாதம் வரை · கூட்டு ஒப்பந்த ஊதியம் · பயணச் செலவு உண்டு' },
    contract: 'limited', fields: ['hospitality', 'other'], seats: 3,
    reqs: [
      { kind: 'start', by: '2027-06', must: true },
      { kind: 'german', min: 'A2', must: true },
      { kind: 'english', min: 'B1', must: false },
      { kind: 'documents', must: true },
    ],
  },
  {
    id: 'l-care', path: 'ausbildung', org: 'Klinikum Weserblick (sample)', city: 'Bremen',
    title: { en: 'Nursing specialist', si: 'හෙද විශේෂඥ', ta: 'செவிலியர் நிபுணர்' },
    facts: { en: '3-year training · paid monthly', si: 'වසර 3 පුහුණුව · මාසික දීමනාව', ta: '3 ஆண்டு பயிற்சி · மாதாந்திர ஊதியம்' },
    contract: 'training', fields: ['health'], seats: 6,
    reqs: [
      { kind: 'german', min: 'B2', must: true },
      { kind: 'education', min: 'al', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-itsys', path: 'ausbildung', org: 'Nordlicht Systemhaus (sample)', city: 'Kiel',
    title: { en: 'IT specialist, systems', si: 'තොරතුරු තාක්ෂණ විශේෂඥ, පද්ධති', ta: 'தகவல் தொழில்நுட்ப நிபுணர், அமைப்புகள்' },
    facts: { en: '3-year training · paid monthly', si: 'වසර 3 පුහුණුව · මාසික දීමනාව', ta: '3 ஆண்டு பயிற்சி · மாதாந்திர ஊதியம்' },
    contract: 'training', fields: ['it'], seats: 2,
    reqs: [
      { kind: 'german', min: 'B1', must: true },
      { kind: 'education', min: 'ol', must: true },
      { kind: 'english', min: 'B1', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-bsn', path: 'study', org: 'Hochschule Lahnberg (sample)', city: 'Marburg',
    title: { en: 'BSc Nursing Science', si: 'BSc හෙද විද්‍යාව', ta: 'BSc செவிலியர் அறிவியல்' },
    facts: { en: 'Taught in German · 8 semesters', si: 'ජර්මන් මාධ්‍ය · අධ්‍යයන වාර 8', ta: 'ஜெர்மன் மொழியில் · 8 பருவங்கள்' },
    contract: 'degree', fields: ['health'], seats: 8,
    reqs: [
      { kind: 'education', min: 'al', must: true },
      { kind: 'german', min: 'B2', must: true },
      { kind: 'funds', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-bba', path: 'study', org: 'International Business School Havel (sample)', city: 'Potsdam',
    title: { en: 'BA International Business', si: 'BA ජාත්‍යන්තර ව්‍යාපාර', ta: 'BA சர்வதேச வணிகம்' },
    facts: { en: 'Taught in English · 6 semesters', si: 'ඉංග්‍රීසි මාධ්‍ය · අධ්‍යයන වාර 6', ta: 'ஆங்கிலத்தில் · 6 பருவங்கள்' },
    contract: 'degree', fields: ['business', 'hospitality'], seats: 10,
    reqs: [
      { kind: 'education', min: 'al', must: true },
      { kind: 'english', min: 'B2', must: true },
      { kind: 'funds', must: true },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-nurse', path: 'job', org: 'Pflegezentrum Isarau (sample)', city: 'Landshut',
    title: { en: 'Registered nurse', si: 'ලියාපදිංචි හෙද නිලධාරී', ta: 'பதிவுசெய்த செவிலியர்' },
    facts: { en: 'Unlimited contract · full time', si: 'ස්ථිර ගිවිසුම · පූර්ණ කාලීන', ta: 'நிரந்தர ஒப்பந்தம் · முழு நேரம்' },
    contract: 'unlimited', fields: ['health'], seats: 4,
    reqs: [
      { kind: 'education', min: 'diploma', fields: ['health'], must: true },
      { kind: 'german', min: 'B2', must: true },
      { kind: 'experience', years: 1, must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-plc', path: 'job', org: 'Automation Werratal (sample)', city: 'Kassel',
    title: { en: 'Automation engineer', si: 'ස්වයංක්‍රීයකරණ ඉංජිනේරු', ta: 'தானியக்கப் பொறியாளர்' },
    facts: { en: 'Unlimited contract · full time', si: 'ස්ථිර ගිවිසුම · පූර්ණ කාලීන', ta: 'நிரந்தர ஒப்பந்தம் · முழு நேரம்' },
    contract: 'unlimited', fields: ['engineering'], seats: 2,
    reqs: [
      { kind: 'education', min: 'bachelor', fields: ['engineering'], must: true },
      { kind: 'experience', years: 2, must: true },
      { kind: 'english', min: 'B2', must: false },
      { kind: 'german', min: 'B1', must: false },
      { kind: 'documents', must: false },
    ],
  },
  {
    id: 'l-cook', path: 'job', org: 'Gasthof Moselblick (sample)', city: 'Trier',
    title: { en: 'Cook', si: 'අරක්කැමි', ta: 'சமையல்காரர்' },
    facts: { en: 'Unlimited contract · full time', si: 'ස්ථිර ගිවිසුම · පූර්ණ කාලීන', ta: 'நிரந்தர ஒப்பந்தம் · முழு நேரம்' },
    contract: 'unlimited', fields: ['hospitality'], seats: 2,
    reqs: [
      { kind: 'education', min: 'diploma', fields: ['hospitality'], must: true },
      { kind: 'experience', years: 2, must: true },
      { kind: 'german', min: 'A2', must: false },
      { kind: 'documents', must: false },
    ],
  },
]
