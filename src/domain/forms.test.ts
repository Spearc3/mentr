/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { NATIONAL_BOXES, NATIONAL_FIELDS, fillNational, nationalValues } from './fill'
import { answersFor, detailsDone, dmy, formsFor } from './details'
import type { Candidate, Profile } from './types'

const profile = (extra: Partial<Profile> = {}): Profile => ({
  name: 'Nimal', path: 'job', field: 'engineering', edu: 'bachelor', school: null, german: 'B1', english: 'B2',
  expYears: 4, availableFrom: '2027-09', funds: null, ...extra,
})
const cand = (p: Profile, details: Candidate['details'] = {}): Candidate => ({
  id: 'me', profile: p, docs: {}, status: 'approved', releases: [], decisions: {}, tasks: {}, custom: [], messages: [], details,
})
const D = {
  surname: 'Perera', givenNames: 'Nimal Kumara', sex: 'm' as const, dob: '1995-03-14', birthPlace: 'Kandy',
  marital: 'married' as const, maritalSince: '2021-06-02', passportNo: 'N1234567', passportIssued: '2023-01-10',
  passportExpires: '2033-01-09', street: '12 Temple Road', city: '20000 Kandy', email: 'nimal@example.com', phone: '+94 77 000 0000',
  occupation: 'Mechatronics engineer', refName: 'Beispiel GmbH', refCity: '80331 München',
}
const blank = () => readFileSync('public/forms/national-visa.pdf')

describe('national visa form', () => {
  it('names only fields and boxes the official PDF really has', async () => {
    const form = (await PDFDocument.load(blank())).getForm()
    for (const name of Object.values(NATIONAL_FIELDS)) expect(() => form.getTextField(name), name).not.toThrow()
    for (const name of Object.values(NATIONAL_BOXES)) {
      const isText = name.startsWith('undefined') && ['undefined', 'undefined_3', 'undefined_4'].includes(name)
      expect(() => (isText ? form.getTextField(name) : form.getCheckBox(name)), name).not.toThrow()
    }
  })
  it('fills the form and leaves declarations empty', async () => {
    const out = await fillNational(cand(profile(), D), blank(), 'Automation engineer')
    const form = (await PDFDocument.load(out)).getForm()
    expect(form.getTextField(NATIONAL_FIELDS.surname).getText()).toBe('Perera')
    expect(form.getTextField(NATIONAL_FIELDS.dob).getText()).toBe('14.03.1995')
    expect(form.getTextField(NATIONAL_FIELDS.passportNo).getText()).toBe('N1234567')
    expect(form.getTextField(NATIONAL_FIELDS.birthCountry).getText()).toBe('Sri Lanka')
    expect(form.getTextField(NATIONAL_FIELDS.intendedJob).getText()).toBe('Automation engineer')
    expect(form.getTextField(NATIONAL_BOXES.marriedSince).getText()).toBe('02.06.2021')
    expect(form.getCheckBox(NATIONAL_BOXES.married).isChecked()).toBe(true)
    expect(form.getCheckBox(NATIONAL_BOXES.male).isChecked()).toBe(true)
    expect(form.getCheckBox(NATIONAL_BOXES.employment).isChecked()).toBe(true)
    // Declarations and the place and date stay for the applicant.
    expect(form.getTextField('Ort und Datum Place and date').getText() ?? '').toBe('')
    expect(form.getCheckBox('ja yes_5').isChecked()).toBe(false)
    expect(form.getCheckBox('nein no_5').isChecked()).toBe(false)
  })
  it('ticks family reunion for the family route', () => {
    expect(nationalValues(cand(profile({ path: 'family' }), D)).boxes).toContain(NATIONAL_BOXES.family)
  })
})

describe('forms by route', () => {
  it('sends portal routes to the portal and visits to the Schengen form', () => {
    expect(formsFor('study').map(f => f.id)).toEqual(['portal'])
    expect(formsFor('family').map(f => f.id)).toEqual(['portal'])
    expect(formsFor('seasonal').map(f => f.id)).toEqual(['national'])
    expect(formsFor('visit').map(f => f.id)).toEqual(['schengen'])
  })
  it('numbers Schengen answers like the harmonised form', () => {
    const c = cand(profile({ path: 'visit', availableFrom: '2027-07', tripDays: 14, payer: 'self' }), D)
    const ans = answersFor('schengen', c)
    expect(ans.find(x => x.no === '1')!.value).toBe('Perera')
    expect(ans.find(x => x.no === '13')!.value).toBe('N1234567')
    expect(ans.find(x => x.no === '25')!.value).toBe('Germany')
    expect(ans.find(x => x.no === '32')!.value).toBe('Myself')
    expect(ans.some(x => x.value === '01.07.2027 – 14.07.2027')).toBe(true)
  })
  it('puts the chosen travel day on the Schengen form', () => {
    const c = cand(profile({ path: 'visit', availableFrom: '2027-07', travelDate: '2027-07-19', tripDays: 14 }), D)
    expect(answersFor('schengen', c).some(x => x.value === '19.07.2027 – 01.08.2027')).toBe(true)
  })
  it('counts details and formats dates', () => {
    expect(dmy('2027-07-01')).toBe('01.07.2027')
    const { done, total } = detailsDone(cand(profile(), D))
    expect(done).toBeGreaterThan(10)
    expect(done).toBeLessThan(total)
  })
})
