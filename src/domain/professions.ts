import type { EduLevel, Field } from './types'

type L = { en: string; si: string; ta: string }
/** Product and certificate names read the same in every language. */
const same = (x: string): L => ({ en: x, si: x, ta: x })
const L0 = same

export interface Option { id: string; label: L }
export interface Qualification extends Option { edu: EduLevel }

export interface Profession {
  id: string
  field: Field
  title: L
  /**
   * Regulated in Germany: working needs a licence to practise from the state
   * (Berufserlaubnis or Approbation), not only a comparable qualification.
   */
  regulated: boolean
  /** On the official in-demand list. */
  demand: boolean
  quals: Qualification[]
  certs: Option[]
  skills: Option[]
}

/* ---------- Qualification ladders, as Sri Lankan applicants hold them ---------- */

const q = (id: string, edu: EduLevel, en: string, si: string, ta: string): Qualification => ({ id, edu, label: { en, si, ta } })

const DEGREE: Qualification[] = [
  q('master', 'master', "Master's degree", 'ශාස්ත්‍රපති උපාධිය', 'முதுகலைப் பட்டம்'),
  q('bachelor', 'bachelor', "Bachelor's degree", 'උපාධිය', 'இளங்கலைப் பட்டம்'),
  q('hnd', 'diploma', 'HND or National Diploma (NDT, NDES)', 'HND හෝ ජාතික ඩිප්ලෝමාව (NDT, NDES)', 'HND அல்லது தேசிய டிப்ளோமா (NDT, NDES)'),
  q('nvq56', 'diploma', 'NVQ Level 5 or 6', 'NVQ 5 හෝ 6 මට්ටම', 'NVQ நிலை 5 அல்லது 6'),
  q('none', 'al', 'No formal qualification', 'විධිමත් සුදුසුකමක් නැත', 'முறையான தகுதி இல்லை'),
]
const TRADE: Qualification[] = [
  q('nvq56', 'diploma', 'NVQ Level 5 or 6 (National Diploma)', 'NVQ 5 හෝ 6 (ජාතික ඩිප්ලෝමාව)', 'NVQ நிலை 5 அல்லது 6 (தேசிய டிப்ளோமா)'),
  q('nvq4', 'diploma', 'NVQ Level 4 (craft certificate)', 'NVQ 4 මට්ටම (ශිල්පීය සහතිකය)', 'NVQ நிலை 4 (கைவினைச் சான்றிதழ்)'),
  q('nvq3', 'ol', 'NVQ Level 3', 'NVQ 3 මට්ටම', 'NVQ நிலை 3'),
  q('none', 'ol', 'Learned on the job, no certificate', 'රැකියාවේදී ඉගෙනගත්, සහතිකයක් නැත', 'வேலையில் கற்றது, சான்றிதழ் இல்லை'),
]
const HOSPITALITY: Qualification[] = [
  q('degree', 'bachelor', 'Degree in Hospitality', 'ආගන්තුක සත්කාර උපාධිය', 'விருந்தோம்பல் பட்டம்'),
  q('slithm', 'diploma', 'SLITHM or hotel school diploma', 'SLITHM හෝ හෝටල් පාසල් ඩිප්ලෝමාව', 'SLITHM அல்லது ஹோட்டல் பள்ளி டிப்ளோமா'),
  q('nvq34', 'ol', 'NVQ Level 3 or 4', 'NVQ 3 හෝ 4 මට්ටම', 'NVQ நிலை 3 அல்லது 4'),
  q('none', 'ol', 'Experience only', 'අත්දැකීම් පමණි', 'அனுபவம் மட்டும்'),
]

/* ---------- Certificates and licences by field ---------- */

const c = (id: string, label: L): Option => ({ id, label })
const CERTS: Record<string, Option[]> = {
  engineering: [
    c('iesl', same('IESL membership or Chartered Engineer')),
    c('ecsl', same('ECSL registration')),
    c('cad', same('AutoCAD, Revit or SolidWorks certificate')),
    c('pmp', same('PMP or project management certificate')),
  ],
  it: [
    c('cloud', same('AWS, Azure or Google Cloud')),
    c('cisco', same('Cisco CCNA or CCNP')),
    c('security', same('CompTIA Security+, CEH or CISSP')),
    c('scrum', same('Scrum or agile certificate')),
  ],
  business: [
    c('acct', same('CA Sri Lanka, CIMA or ACCA')),
    c('cipm', same('CIPM (HR)')),
    c('cim', same('CIM (marketing)')),
    c('sap', same('SAP certificate')),
  ],
  hospitality: [
    c('hygiene', { en: 'Food hygiene certificate', si: 'ආහාර සනීපාරක්ෂක සහතිකය', ta: 'உணவுச் சுகாதாரச் சான்றிதழ்' }),
    c('firstaid', { en: 'First aid', si: 'ප්‍රථමාධාර', ta: 'முதலுதவி' }),
    c('barista', same('Barista or bartending certificate')),
  ],
  trades: [
    c('nvqcert', { en: 'NVQ certificate (TVEC)', si: 'NVQ සහතිකය (TVEC)', ta: 'NVQ சான்றிதழ் (TVEC)' }),
    c('safety', { en: 'Workplace safety certificate', si: 'සේවා ස්ථාන ආරක්ෂණ සහතිකය', ta: 'பணியிடப் பாதுகாப்புச் சான்றிதழ்' }),
    c('gulf', { en: 'Work experience abroad (e.g. Gulf)', si: 'විදෙස් රැකියා අත්දැකීම් (උදා. මැද පෙරදිග)', ta: 'வெளிநாட்டுப் பணி அனுபவம் (எ.கா. வளைகுடா)' }),
  ],
  agri: [
    c('pesticide', { en: 'Plant protection certificate', si: 'ශාක ආරක්ෂණ සහතිකය', ta: 'தாவரப் பாதுகாப்புச் சான்றிதழ்' }),
    c('machinery', { en: 'Tractor or farm machinery licence', si: 'ට්‍රැක්ටර් හෝ ගොවි යන්ත්‍ර බලපත්‍රය', ta: 'டிராக்டர் அல்லது பண்ணை இயந்திர உரிமம்' }),
  ],
  science: [
    c('phd', L0('PhD or research publications')),
    c('lab', L0('Lab safety or GLP certificate')),
  ],
  transport: [],
  education: [
    c('teaching', { en: 'Teaching certificate (NIE or PGDE)', si: 'ගුරු සහතිකය (NIE හෝ PGDE)', ta: 'ஆசிரியர் சான்றிதழ் (NIE அல்லது PGDE)' }),
    c('ece', L0('Early childhood education diploma')),
  ],
  other: [
    c('teaching', { en: 'Teaching certificate (NIE or PGDE)', si: 'ගුරු සහතිකය (NIE හෝ PGDE)', ta: 'ஆசிரியர் சான்றிதழ் (NIE அல்லது PGDE)' }),
    c('firstaid', { en: 'First aid', si: 'ප්‍රථමාධාර', ta: 'முதலுதவி' }),
  ],
}

/* ---------- Skills by field ---------- */

const SKILLS: Record<string, Option[]> = {
  engineering: ['CAD design', 'PLC and automation', 'Site supervision', 'Structural design', 'Project planning', 'MATLAB or simulation'].map((x, i) => c(`e${i}`, same(x))),
  it: ['Java', 'Python', 'JavaScript and React', '.NET', 'Cloud and DevOps', 'Data and SQL', 'Mobile apps', 'Testing and QA'].map((x, i) => c(`i${i}`, same(x))),
  business: ['Excel and reporting', 'Accounting', 'SAP or ERP', 'Sales', 'Logistics planning', 'Recruiting'].map((x, i) => c(`b${i}`, same(x))),
  trades: ['Welding (MIG, TIG)', 'Electrical installation', 'Pipe fitting and HVAC', 'CNC machining', 'Vehicle diagnostics', 'Carpentry', 'Reading technical drawings'].map((x, i) => c(`t${i}`, same(x))),
  agri: ['Harvesting', 'Greenhouse work', 'Animal care', 'Irrigation', 'Driving farm machinery'].map((x, i) => c(`a${i}`, same(x))),
  science: ['Lab work', 'Data analysis', 'Research writing', 'Python or R', 'Microscopy'].map((x, i) => c(`r${i}`, same(x))),
  transport: ['Long distance', 'City and delivery', 'Loading and securing', 'Night shifts'].map((x, i) => c(`v${i}`, same(x))),
  education: ['Early childhood', 'Primary school', 'Special needs', 'Youth work', 'Counselling'].map((x, i) => c(`ed${i}`, same(x))),
  other: ['Teaching', 'Childcare', 'Customer service', 'Administration'].map((x, i) => c(`o${i}`, same(x))),
}

/* ---------- Professions ----------
   In demand = named on Make it in Germany's "professions in demand" pages (checked
   2026-12-21): doctors, nursing, medical and therapy jobs, medical technology,
   engineers (automation, construction planning, automotive and e-mobility, renewable
   energy, AI), IT (software, application support, security, data), scientists,
   craftspeople (construction, plumbing and heating, energy electricians, automotive
   mechatronics), transport (professional, train and bus drivers), hotels and
   gastronomy, and education (educators, social workers, teachers). */

export const DEMAND_CHECKED = '2026-12-21'

const pro = (id: string, field: Field, title: L, opts: Partial<Omit<Profession, 'id' | 'field' | 'title'>> = {}): Profession => ({
  id, field, title, regulated: false, demand: true,
  quals: field === 'trades' || field === 'transport' ? TRADE : field === 'hospitality' ? HOSPITALITY : DEGREE,
  certs: CERTS[field] ?? [], skills: SKILLS[field] ?? [],
  ...opts,
})
const L3 = (en: string, si: string, ta: string): L => ({ en, si, ta })

const HEALTH_SKILLS = ['Elderly care', 'Intensive care', 'Operating theatre', 'Emergency care', 'Paediatrics', 'Dementia care', 'Wound care'].map((x, i) => c(`h${i}`, same(x)))
const HEALTH_DEGREE: Qualification[] = [
  q('bsc', 'bachelor', 'BSc in this field', 'මෙම ක්ෂේත්‍රයේ BSc', 'இந்தத் துறையில் BSc'),
  q('diploma', 'diploma', 'Diploma (2–3 years)', 'ඩිප්ලෝමාව (අවුරුදු 2–3)', 'டிப்ளோமா (2–3 ஆண்டுகள்)'),
  q('cert', 'ol', 'Certificate course or NVQ', 'සහතික පාඨමාලාව හෝ NVQ', 'சான்றிதழ் பாடநெறி அல்லது NVQ'),
]
const HEALTH_CERTS: Option[] = [
  c('slmc', same('SLMC registration')),
  c('moh', { en: 'Ministry of Health hospital experience', si: 'සෞඛ්‍ය අමාත්‍යාංශ රෝහල් අත්දැකීම්', ta: 'சுகாதார அமைச்சு மருத்துவமனை அனுபவம்' }),
  c('bls', same('BLS or first aid certificate')),
]
const health = (id: string, title: L, skills = HEALTH_SKILLS.slice(0, 4)) =>
  pro(id, 'health', title, { regulated: true, quals: HEALTH_DEGREE, certs: HEALTH_CERTS, skills })

export const PROFESSIONS: Profession[] = [
  // Health: every one is regulated in Germany and needs a licence to practise
  pro('nurse', 'health', L3('Registered nurse', 'ලියාපදිංචි හෙද', 'பதிவுசெய்யப்பட்ட தாதி'), {
    regulated: true,
    quals: [
      q('bsc', 'bachelor', 'BSc Nursing', 'හෙද විද්‍යාවේදී උපාධිය', 'தாதியியல் இளங்கலை'),
      q('diploma', 'diploma', 'Diploma in Nursing (3 years)', 'හෙද ඩිප්ලෝමාව (අවුරුදු 3)', 'தாதியியல் டிப்ளோமா (3 ஆண்டுகள்)'),
      q('assistant', 'ol', 'Nursing assistant (NVQ 3–4)', 'හෙද සහායක (NVQ 3–4)', 'தாதி உதவியாளர் (NVQ 3–4)'),
    ],
    certs: [
      c('slnc', same('Sri Lanka Nursing Council registration')),
      HEALTH_CERTS[1], c('bls', same('BLS or ACLS certificate')),
    ],
    skills: HEALTH_SKILLS,
  }),
  pro('carer', 'health', L3('Elderly care worker', 'වැඩිහිටි රැකබලාගැනීමේ සේවක', 'முதியோர் பராமரிப்புப் பணியாளர்'), {
    regulated: true,
    quals: [
      q('nvq4', 'diploma', 'Caregiver NVQ Level 4', 'රැකබලාගැනීමේ NVQ 4', 'பராமரிப்பு NVQ நிலை 4'),
      q('nvq3', 'ol', 'Caregiver NVQ Level 3', 'රැකබලාගැනීමේ NVQ 3', 'பராமரிப்பு NVQ நிலை 3'),
      q('none', 'ol', 'Experience only', 'අත්දැකීම් පමණි', 'அனுபவம் மட்டும்'),
    ],
    certs: [HEALTH_CERTS[2], c('gulf', { en: 'Care work abroad (e.g. Israel, Gulf)', si: 'විදෙස් රැකබලාගැනීමේ අත්දැකීම් (උදා. ඊශ්‍රායලය, මැද පෙරදිග)', ta: 'வெளிநாட்டுப் பராமரிப்பு அனுபவம் (எ.கா. இஸ்ரேல், வளைகுடா)' })],
    skills: HEALTH_SKILLS.filter(x => ['h0', 'h5', 'h6'].includes(x.id)),
  }),
  pro('doctor', 'health', L3('Doctor', 'වෛද්‍ය', 'மருத்துவர்'), {
    regulated: true,
    quals: [
      q('md', 'master', 'MBBS with MD or MS', 'MBBS සමඟ MD හෝ MS', 'MBBS உடன் MD அல்லது MS'),
      q('mbbs', 'bachelor', 'MBBS', 'MBBS', 'MBBS'),
    ],
    certs: [c('slmc', same('SLMC full registration')), c('intern', L3('Internship completed', 'නේවාසික සේවය අවසන්', 'உள்ளகப் பயிற்சி முடிந்தது'))],
    skills: ['Internal medicine', 'Surgery', 'Anaesthesia', 'Psychiatry', 'Paediatrics', 'General practice'].map((x, i) => c(`d${i}`, same(x))),
  }),
  health('physio', L3('Physiotherapist', 'භෞත චිකිත්සක', 'உடற்பயிற்சி சிகிச்சையாளர்')),
  health('ot', L3('Occupational therapist', 'වෘත්තීය චිකිත්සක', 'தொழில்சார் சிகிச்சையாளர்')),
  health('pharmacist', L3('Pharmacist', 'ඖෂධවේදී', 'மருந்தாளர்'), []),
  health('radiographer', L3('Radiographer', 'විකිරණ තාක්ෂණවේදී', 'கதிர்வீச்சு தொழில்நுட்பவியலாளர்'), []),
  health('mlt', L3('Medical lab technologist', 'වෛද්‍ය රසායනාගාර තාක්ෂණවේදී', 'மருத்துவ ஆய்வக தொழில்நுட்பவியலாளர்'), []),
  health('theatre', L3('Surgical or anaesthesia technician', 'ශල්‍ය හෝ නිර්වින්දන තාක්ෂණවේදී', 'அறுவை அல்லது மயக்க மருந்து தொழில்நுட்பவியலாளர்'), HEALTH_SKILLS.slice(1, 4)),
  health('paramedic', L3('Paramedic', 'පැරාමෙඩික්', 'துணை மருத்துவர்'), HEALTH_SKILLS.slice(3, 4)),
  pro('medassist', 'health', L3('Medical or dental assistant', 'වෛද්‍ය හෝ දන්ත සහායක', 'மருத்துவ அல்லது பல் உதவியாளர்'), { quals: HEALTH_DEGREE, certs: HEALTH_CERTS.slice(1), skills: [] }),
  pro('medtech', 'health', L3('Dental technician or optician', 'දන්ත තාක්ෂණවේදී හෝ ප්‍රකාශ විද්‍යාඥ', 'பல் தொழில்நுட்பவியலாளர் அல்லது கண்ணாடியியலாளர்'), { quals: TRADE, certs: [], skills: [] }),
  // Engineering
  pro('automation', 'engineering', L3('Automation or mechatronics engineer', 'ස්වයංක්‍රීයකරණ හෝ මෙකට්‍රොනික්ස් ඉංජිනේරු', 'தன்னியக்கம் அல்லது மெக்கட்ரானிக்ஸ் பொறியாளர்')),
  pro('civil', 'engineering', L3('Civil engineer or site manager', 'සිවිල් ඉංජිනේරු හෝ ස්ථාන කළමනාකරු', 'சிவில் பொறியாளர் அல்லது தள மேலாளர்')),
  pro('elec', 'engineering', L3('Electrical engineer', 'විදුලි ඉංජිනේරු', 'மின் பொறியாளர்')),
  pro('mech', 'engineering', L3('Mechanical engineer', 'යාන්ත්‍රික ඉංජිනේරු', 'இயந்திரப் பொறியாளர்')),
  pro('auto', 'engineering', L3('Automotive or e-mobility engineer', 'මෝටර් රථ හෝ විදුලි සංචලතා ඉංජිනේරු', 'வாகன அல்லது மின் போக்குவரத்துப் பொறியாளர்')),
  pro('energy', 'engineering', L3('Renewable energy or environmental engineer', 'පුනර්ජනනීය බලශක්ති හෝ පාරිසරික ඉංජිනේරු', 'புதுப்பிக்கத்தக்க ஆற்றல் அல்லது சுற்றுச்சூழல் பொறியாளர்')),
  pro('architect', 'engineering', L3('Architect', 'ගෘහ නිර්මාණ ශිල්පී', 'கட்டிடக் கலைஞர்'), { regulated: true }),
  // IT
  pro('dev', 'it', L3('Software developer', 'මෘදුකාංග සංවර්ධක', 'மென்பொருள் உருவாக்குநர்')),
  pro('data', 'it', L3('Data scientist or AI specialist', 'දත්ත විද්‍යාඥ හෝ AI විශේෂඥ', 'தரவு அறிவியலாளர் அல்லது AI நிபுணர்')),
  pro('secops', 'it', L3('IT security specialist', 'තොරතුරු තාක්ෂණ ආරක්ෂණ විශේෂඥ', 'தகவல் தொழில்நுட்பப் பாதுகாப்பு நிபுணர்')),
  pro('support', 'it', L3('Application support or systems admin', 'යෙදුම් සහාය හෝ පද්ධති පරිපාලක', 'பயன்பாட்டு ஆதரவு அல்லது அமைப்பு நிர்வாகி')),
  pro('qa', 'it', L3('QA or test engineer', 'QA හෝ පරීක්ෂණ ඉංජිනේරු', 'QA அல்லது சோதனைப் பொறியாளர்')),
  // Science
  pro('chem', 'science', L3('Chemist or biochemist', 'රසායනඥ හෝ ජෛව රසායනඥ', 'வேதியியலாளர் அல்லது உயிர்வேதியியலாளர்')),
  pro('bio', 'science', L3('Biologist or life scientist', 'ජීව විද්‍යාඥ', 'உயிரியலாளர்')),
  pro('phys', 'science', L3('Physicist or mathematician', 'භෞතික විද්‍යාඥ හෝ ගණිතඥ', 'இயற்பியலாளர் அல்லது கணிதவியலாளர்')),
  // Skilled crafts
  pro('electrician', 'trades', L3('Electrician (energy and building)', 'විදුලි කාර්මික (බලශක්ති හා ගොඩනැගිලි)', 'மின் தொழில்நுட்பவியலாளர் (ஆற்றல், கட்டிடம்)')),
  pro('plumber', 'trades', L3('Plumbing, heating and air conditioning', 'ජලනල, තාපන හා වායු සමීකරණ', 'குழாய், வெப்பமூட்டல், குளிரூட்டல்')),
  pro('mechanic', 'trades', L3('Automotive mechatronics technician', 'මෝටර් රථ මෙකට්‍රොනික්ස් කාර්මික', 'வாகன மெக்கட்ரானிக்ஸ் தொழில்நுட்பவியலாளர்')),
  pro('builder', 'trades', L3('Mason, concrete or steel worker', 'මේසන්, කොන්ක්‍රීට් හෝ වානේ සේවක', 'கொத்தனார், கான்கிரீட் அல்லது எஃகுத் தொழிலாளி')),
  pro('interior', 'trades', L3('Drywall, floor or tile layer', 'ඩ්‍රයිවෝල්, බිම් හෝ ටයිල් ඇතිරීම', 'உலர்சுவர், தரை அல்லது ஓடு பதிப்பவர்')),
  pro('welder', 'trades', L3('Welder or metal worker', 'වෑල්ඩර් හෝ ලෝහ කාර්මික', 'வெல்டர் அல்லது உலோகத் தொழிலாளி')),
  pro('roofer', 'trades', L3('Roofer or tinsmith', 'වහල හෝ ටින් කාර්මික', 'கூரை அல்லது தகரத் தொழிலாளி')),
  pro('carpenter', 'trades', L3('Carpenter', 'වඩු කාර්මික', 'தச்சர்')),
  // Transport
  pro('truck', 'transport', L3('Truck driver', 'ලොරි රියදුරු', 'லாரி ஓட்டுநர்'), {
    regulated: true,
    certs: [
      c('heavy', L3('Heavy vehicle licence', 'බර වාහන බලපත්‍රය', 'கனரக வாகன உரிமம்')),
      c('gulf', L3('Driving abroad (e.g. Gulf)', 'විදෙස් රිය පැදවීම (උදා. මැද පෙරදිග)', 'வெளிநாட்டில் ஓட்டுதல் (எ.கா. வளைகுடா)')),
    ],
  }),
  pro('bus', 'transport', L3('Bus driver', 'බස් රියදුරු', 'பேருந்து ஓட்டுநர்'), {
    regulated: true,
    certs: [c('bus', L3('Passenger vehicle licence', 'මගී වාහන බලපත්‍රය', 'பயணிகள் வாகன உரிமம்'))],
  }),
  pro('train', 'transport', L3('Train driver', 'දුම්රිය රියදුරු', 'ரயில் ஓட்டுநர்'), { regulated: true, certs: [] }),
  // Hotels and gastronomy
  pro('chef', 'hospitality', L3('Cook or chef', 'සූපවේදී', 'சமையல்காரர்'), {
    skills: ['Continental cuisine', 'Asian cuisine', 'Pastry and bakery', 'Kitchen management', 'Banquets'].map((x, i) => c(`k${i}`, same(x))),
  }),
  pro('hotel', 'hospitality', L3('Hotel specialist', 'හෝටල් විශේෂඥ', 'ஹோட்டல் நிபுணர்'), {
    skills: ['Opera or hotel systems', 'Guest relations', 'Reservations', 'Housekeeping'].map((x, i) => c(`f${i}`, same(x))),
  }),
  pro('restaurant', 'hospitality', L3('Restaurant or catering specialist', 'අවන්හල් හෝ ආහාර සැපයුම් විශේෂඥ', 'உணவக அல்லது கேட்டரிங் நிபுணர்'), {
    skills: ['Fine dining service', 'Bar and drinks', 'Banquets and events', 'System catering'].map((x, i) => c(`s${i}`, same(x))),
  }),
  // Education and social work: state-regulated
  pro('educator', 'education', L3('Educator (childcare)', 'අධ්‍යාපනඥ (ළමා රැකවරණය)', 'கல்வியாளர் (குழந்தைப் பராமரிப்பு)'), { regulated: true }),
  pro('social', 'education', L3('Social worker', 'සමාජ සේවක', 'சமூகப் பணியாளர்'), { regulated: true }),
  pro('teacher', 'education', L3('Teacher', 'ගුරු', 'ஆசிரியர்'), { regulated: true }),
  // Not on the in-demand list, but common
  pro('accountant', 'business', L3('Accountant', 'ගණකාධිකාරී', 'கணக்காளர்'), { demand: false }),
  pro('logistics', 'business', L3('Logistics or supply chain', 'ලොජිස්ටික්ස් හෝ සැපයුම් දාමය', 'தளவாடம் அல்லது விநியோகச் சங்கிலி'), { demand: false }),
  pro('marketing', 'business', L3('Marketing or sales', 'අලෙවිකරණ හෝ විකුණුම්', 'சந்தைப்படுத்தல் அல்லது விற்பனை'), { demand: false }),
  pro('farm', 'agri', L3('Farm or plantation worker', 'ගොවිපළ හෝ වතු සේවක', 'பண்ணை அல்லது தோட்டத் தொழிலாளி'), { quals: TRADE, demand: false }),
  pro('else', 'other', L3('Something else', 'වෙනත් දෙයක්', 'வேறு ஏதாவது'), { demand: false }),
]

export const professionsIn = (f: Field | null) => PROFESSIONS.filter(p => p.field === f)
export const professionOf = (id: string | null | undefined) => PROFESSIONS.find(p => p.id === id) ?? null
