import type { Candidate } from './types'
import { detailsOf, dmy, nationalPurpose } from './details'

/**
 * Fills the official national visa application form (German Embassy in Sri Lanka,
 * national-visa-application-data.pdf) from the applicant's details. Field names are
 * the form's own. Declarations (questions 14 to 16), stays in Germany, accommodation,
 * health insurance, place, date and signature stay empty for the applicant.
 */
export const NATIONAL_FIELDS = {
  surname: 'Name Familienname Surname',
  formerSurnames: 'Früherer Familiennamen Former surnames',
  givenNames: 'Vornamen First names',
  dob: 'Geburtsdatum TagMonatJahr Date of birth daymonthyear',
  birthPlace: 'Geburtsort Place of birth',
  birthCountry: 'Geburtsland Country of birth',
  nationality: 'Derzeitige Staatsangehörigkeiten Current nationality please state all nationalities',
  passportNo: 'Nummer des Reisedokuments Number of travel document',
  passportIssued: 'Ausstellungsdatum Date of issue',
  passportExpires: 'Gültig bis Valid until',
  passportIssuer: 'Ausgestellt durch Issued by',
  street: 'Straße Hausnummer Street number',
  city: 'Postleitzahl Ort Postcode place',
  email: 'EMailAdresse Email address',
  phone: 'Mobilfunknummer Mobile phone number',
  spouseSurname: 'Name Familienname Surname_2',
  spouseGiven: 'Vornamen First names_2',
  spouseDob: 'Geburtsdatum TagMonatJahr Date of birth daymonthyear_2',
  spouseNationality: 'Derzeitige Staatsangehörigkeiten Current nationality please state all nationalities_2',
  spouseResidence: 'Wohnort Place of residence',
  father: 'Vater FatherRow1',
  mother: 'Mutter MotherRow1',
  intendedJob: 'Ggf beabsichtigte Erwerbstätigkeit If applicable intended employment',
  ref: '10 Referenzen in der Bundesrepublik Deutschland z B Arbeitgeber Studienanstalt Verwandte References in the Federal Republic of Germany e g employer educational establishment relatives',
  refStreet: 'Straße Hausnummer Street number_2',
  refCity: 'Postleitzahl Ort Postcode place_3',
  refPhone: 'TelefonMobilfunknummer Phonemobile phone number',
  refEmail: 'EMailAdresse Email address_2',
  profession: '11 Erlernter und sofern abweichend ausgeübter Beruf Trade or profession for which you trained and if different your current trade or profession',
  stayFrom: 'von from_6',
  stayTo: 'bis  to_6',
} as const

export const NATIONAL_BOXES = {
  single: 'ledig single', married: 'verheiratet seit married since', divorced: 'geschieden seit divorced since', widowed: 'verwitwet seit widowed since',
  marriedSince: 'undefined', divorcedSince: 'undefined_3', widowedSince: 'undefined_4',
  male: 'männlich male', female: 'weiblich female', passport: 'Reisepass Passport',
  // Question 9, purpose of stay: the form leaves most of these boxes unnamed.
  employment: '9 Zweck des Aufenthalts in der Bundesrepublik Deutschland Purpose of stay in the Federal Republic of Germany',
  study: 'undefined_6', family: 'undefined_9',
} as const

/** The values to write, field by field. Exported for tests. */
export function nationalValues(c: Candidate, intendedJob = '') {
  const d = detailsOf(c)
  const p = c.profile
  const text: Record<string, string> = {
    [NATIONAL_FIELDS.surname]: d.surname,
    [NATIONAL_FIELDS.formerSurnames]: d.formerSurnames,
    [NATIONAL_FIELDS.givenNames]: d.givenNames,
    [NATIONAL_FIELDS.dob]: dmy(d.dob),
    [NATIONAL_FIELDS.birthPlace]: d.birthPlace,
    [NATIONAL_FIELDS.birthCountry]: d.birthCountry,
    [NATIONAL_FIELDS.nationality]: d.nationality,
    [NATIONAL_FIELDS.passportNo]: d.passportNo,
    [NATIONAL_FIELDS.passportIssued]: dmy(d.passportIssued),
    [NATIONAL_FIELDS.passportExpires]: dmy(d.passportExpires),
    [NATIONAL_FIELDS.passportIssuer]: d.passportIssuer,
    [NATIONAL_FIELDS.street]: d.street,
    [NATIONAL_FIELDS.city]: d.city,
    [NATIONAL_FIELDS.email]: d.email,
    [NATIONAL_FIELDS.phone]: d.phone,
    [NATIONAL_FIELDS.spouseSurname]: d.spouseSurname,
    [NATIONAL_FIELDS.spouseGiven]: d.spouseGiven,
    [NATIONAL_FIELDS.spouseDob]: dmy(d.spouseDob),
    [NATIONAL_FIELDS.spouseNationality]: d.spouseNationality,
    [NATIONAL_FIELDS.spouseResidence]: d.spouseResidence,
    [NATIONAL_FIELDS.father]: d.fatherName,
    [NATIONAL_FIELDS.mother]: d.motherName,
    [NATIONAL_FIELDS.intendedJob]: intendedJob,
    [NATIONAL_FIELDS.ref]: d.refName,
    [NATIONAL_FIELDS.refStreet]: d.refStreet,
    [NATIONAL_FIELDS.refCity]: d.refCity,
    [NATIONAL_FIELDS.refPhone]: d.refPhone,
    [NATIONAL_FIELDS.refEmail]: d.refEmail,
    [NATIONAL_FIELDS.profession]: d.occupation,
  }
  if (d.marital === 'married') text[NATIONAL_BOXES.marriedSince] = dmy(d.maritalSince)
  if (d.marital === 'divorced') text[NATIONAL_BOXES.divorcedSince] = dmy(d.maritalSince)
  if (d.marital === 'widowed') text[NATIONAL_BOXES.widowedSince] = dmy(d.maritalSince)
  if (p.availableFrom) text[NATIONAL_FIELDS.stayFrom] = dmy(`${p.availableFrom}-01`)

  const purpose = nationalPurpose(p)
  const boxes = [
    d.marital && NATIONAL_BOXES[d.marital],
    d.sex === 'm' ? NATIONAL_BOXES.male : d.sex === 'f' ? NATIONAL_BOXES.female : '',
    NATIONAL_BOXES.passport,
    purpose !== 'other' ? NATIONAL_BOXES[purpose] : '',
  ].filter(Boolean) as string[]
  return { text, boxes }
}

/** The filled form as PDF bytes. pdf-lib loads only when someone downloads a form. */
export async function fillNational(c: Candidate, blank: ArrayBuffer | Uint8Array, intendedJob = ''): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.load(blank)
  const form = doc.getForm()
  const { text, boxes } = nationalValues(c, intendedJob)
  for (const [name, value] of Object.entries(text)) {
    if (!value) continue
    try {
      const field = form.getTextField(name)
      field.setText(value)
      // Narrow boxes (the dates after civil status) keep the form's own auto-size.
      if ((field.acroField.getWidgets()[0]?.getRectangle().width ?? 0) > 80) field.setFontSize(10)
    } catch { /* a field the form no longer has, or a character its font cannot show */ }
  }
  for (const name of boxes) {
    try { form.getCheckBox(name).check() } catch { /* ditto */ }
  }
  return doc.save()
}

/** Hands bytes to the browser as a download. */
export function download(bytes: Uint8Array | ArrayBuffer, name: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
