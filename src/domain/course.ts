import type { CEFR, Lang } from './types'

/**
 * The German course: short interactive lessons for the first level a mover needs.
 * Each lesson is words and sentences; the exercises are made from them, so new
 * lessons only need content. Meanings are given in all three app languages.
 */

type L = Record<Lang, string>
export interface Word { de: string; m: L }
export interface Sentence { de: string; m: L }
export interface Lesson { id: string; level: CEFR; title: L; words: Word[]; sentences: Sentence[] }

const w = (de: string, en: string, si: string, ta: string): Word => ({ de, m: { en, si, ta } })

export const LESSONS: Lesson[] = [
  {
    id: 'a1-hello', level: 'A1',
    title: { en: 'Hello and goodbye', si: 'ආයුබෝවන් සහ සමුගැනීම', ta: 'வணக்கமும் விடைபெறுதலும்' },
    words: [
      w('Hallo', 'Hello', 'හෙලෝ', 'ஹலோ'),
      w('Guten Morgen', 'Good morning', 'සුබ උදෑසනක්', 'காலை வணக்கம்'),
      w('Guten Tag', 'Good day', 'සුබ දවසක්', 'நல்ல நாள்'),
      w('Tschüss', 'Bye', 'ගිහින් එන්නම්', 'போய் வருகிறேன்'),
      w('Danke', 'Thank you', 'ස්තූතියි', 'நன்றி'),
      w('Bitte', 'Please', 'කරුණාකර', 'தயவுசெய்து'),
      w('Ja', 'Yes', 'ඔව්', 'ஆம்'),
      w('Nein', 'No', 'නැහැ', 'இல்லை'),
    ],
    sentences: [
      w('Wie geht es Ihnen?', 'How are you?', 'ඔබට කොහොමද?', 'நீங்கள் எப்படி இருக்கிறீர்கள்?'),
      w('Mir geht es gut, danke.', 'I am fine, thank you.', 'මට හොඳයි, ස්තූතියි.', 'நான் நன்றாக இருக்கிறேன், நன்றி.'),
    ],
  },
  {
    id: 'a1-me', level: 'A1',
    title: { en: 'About me', si: 'මා ගැන', ta: 'என்னைப் பற்றி' },
    words: [
      w('ich', 'I', 'මම', 'நான்'),
      w('Sie', 'you (polite)', 'ඔබ (ගෞරවාන්විත)', 'நீங்கள் (மரியாதை)'),
      w('heißen', 'to be called', 'නම වීම', 'பெயர் கொண்டிருத்தல்'),
      w('kommen aus', 'to come from', 'සිට පැමිණීම', 'இருந்து வருதல்'),
      w('wohnen', 'to live', 'පදිංචි වීම', 'வசித்தல்'),
      w('lernen', 'to learn', 'ඉගෙන ගැනීම', 'கற்றல்'),
      w('Deutschland', 'Germany', 'ජර්මනිය', 'ஜெர்மனி'),
      w('Deutsch', 'German (language)', 'ජර්මන් භාෂාව', 'ஜெர்மன் மொழி'),
    ],
    sentences: [
      w('Ich komme aus Sri Lanka.', 'I come from Sri Lanka.', 'මම ශ්‍රී ලංකාවෙන්.', 'நான் இலங்கையிலிருந்து வருகிறேன்.'),
      w('Ich lerne Deutsch.', 'I am learning German.', 'මම ජර්මන් ඉගෙන ගනිමි.', 'நான் ஜெர்மன் கற்கிறேன்.'),
      w('Wie heißen Sie?', 'What is your name?', 'ඔබේ නම කුමක්ද?', 'உங்கள் பெயர் என்ன?'),
    ],
  },
  {
    id: 'a1-time', level: 'A1',
    title: { en: 'Numbers and time', si: 'අංක සහ වේලාව', ta: 'எண்களும் நேரமும்' },
    words: [
      w('eins', 'one', 'එක', 'ஒன்று'),
      w('zwei', 'two', 'දෙක', 'இரண்டு'),
      w('drei', 'three', 'තුන', 'மூன்று'),
      w('zehn', 'ten', 'දහය', 'பத்து'),
      w('heute', 'today', 'අද', 'இன்று'),
      w('morgen', 'tomorrow', 'හෙට', 'நாளை'),
      w('die Woche', 'the week', 'සතිය', 'வாரம்'),
      w('die Uhr', 'the clock / o’clock', 'ඔරලෝසුව / පැය', 'கடிகாரம் / மணி'),
    ],
    sentences: [
      w('Der Termin ist morgen.', 'The appointment is tomorrow.', 'හමුව හෙටයි.', 'சந்திப்பு நாளை.'),
      w('Es ist zehn Uhr.', 'It is ten o’clock.', 'වේලාව දහයයි.', 'மணி பத்து.'),
    ],
  },
  {
    id: 'a1-papers', level: 'A1',
    title: { en: 'Papers and appointments', si: 'ලේඛන සහ හමුවීම්', ta: 'ஆவணங்களும் சந்திப்புகளும்' },
    words: [
      w('der Pass', 'the passport', 'ගමන් බලපත්‍රය', 'கடவுச்சீட்டு'),
      w('das Visum', 'the visa', 'වීසාව', 'விசா'),
      w('der Termin', 'the appointment', 'හමුව', 'சந்திப்பு'),
      w('die Botschaft', 'the embassy', 'තානාපති කාර්යාලය', 'தூதரகம்'),
      w('das Formular', 'the form', 'පෝරමය', 'படிவம்'),
      w('die Adresse', 'the address', 'ලිපිනය', 'முகவரி'),
      w('der Lebenslauf', 'the CV', 'ජීව දත්ත පත්‍රිකාව', 'சுயவிவரக் குறிப்பு'),
      w('unterschreiben', 'to sign', 'අත්සන් කිරීම', 'கையெழுத்திடுதல்'),
    ],
    sentences: [
      w('Hier ist mein Pass.', 'Here is my passport.', 'මෙන්න මගේ ගමන් බලපත්‍රය.', 'இதோ என் கடவுச்சீட்டு.'),
      w('Ich habe einen Termin.', 'I have an appointment.', 'මට හමුවක් තිබේ.', 'எனக்கு ஒரு சந்திப்பு உள்ளது.'),
    ],
  },
  {
    id: 'a1-work', level: 'A1',
    title: { en: 'Work and training', si: 'රැකියාව සහ පුහුණුව', ta: 'வேலையும் பயிற்சியும்' },
    words: [
      w('die Arbeit', 'the work', 'රැකියාව', 'வேலை'),
      w('die Ausbildung', 'vocational training', 'වෘත්තීය පුහුණුව', 'தொழிற்பயிற்சி'),
      w('der Chef', 'the boss', 'ප්‍රධානියා', 'முதலாளி'),
      w('der Kollege', 'the colleague', 'සගයා', 'சக ஊழியர்'),
      w('pünktlich', 'on time', 'නියමිත වේලාවට', 'சரியான நேரத்தில்'),
      w('die Pause', 'the break', 'විවේකය', 'இடைவேளை'),
      w('anfangen', 'to start', 'ආරම්භ කිරීම', 'தொடங்குதல்'),
      w('fragen', 'to ask', 'ඇසීම', 'கேட்டல்'),
    ],
    sentences: [
      w('Ich fange um acht Uhr an.', 'I start at eight o’clock.', 'මම අට වෙද්දී පටන් ගනිමි.', 'நான் எட்டு மணிக்குத் தொடங்குகிறேன்.'),
      w('Können Sie das bitte wiederholen?', 'Could you repeat that, please?', 'කරුණාකර එය නැවත කිව හැකිද?', 'தயவுசெய்து அதை மீண்டும் சொல்ல முடியுமா?'),
    ],
  },
  {
    id: 'a1-daily', level: 'A1',
    title: { en: 'Daily life', si: 'එදිනෙදා ජීවිතය', ta: 'அன்றாட வாழ்க்கை' },
    words: [
      w('die Wohnung', 'the flat', 'නිවාසය', 'வீடு'),
      w('der Bahnhof', 'the station', 'දුම්රිය ස්ථානය', 'ரயில் நிலையம்'),
      w('der Supermarkt', 'the supermarket', 'සුපිරි වෙළඳසැල', 'பல்பொருள் அங்காடி'),
      w('das Wasser', 'the water', 'වතුර', 'தண்ணீர்'),
      w('essen', 'to eat', 'කෑම', 'சாப்பிடுதல்'),
      w('kaufen', 'to buy', 'මිලදී ගැනීම', 'வாங்குதல்'),
      w('Entschuldigung', 'Excuse me', 'සමාවන්න', 'மன்னிக்கவும்'),
      w('wo', 'where', 'කොහේද', 'எங்கே'),
    ],
    sentences: [
      w('Wo ist der Bahnhof?', 'Where is the station?', 'දුම්රිය ස්ථානය කොහේද?', 'ரயில் நிலையம் எங்கே?'),
      w('Ich suche eine Wohnung.', 'I am looking for a flat.', 'මම නිවාසයක් සොයමි.', 'நான் ஒரு வீடு தேடுகிறேன்.'),
    ],
  },
]

/* ---------- Exercises, made from a lesson's content ---------- */

export type Exercise =
  | { kind: 'card'; word: Word }
  | { kind: 'meaning'; word: Word; options: Word[] }
  | { kind: 'listen'; word: Word; options: Word[] }
  | { kind: 'build'; sentence: Sentence; tiles: string[] }

const shuffle = <T,>(xs: T[], rnd: () => number): T[] => {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** The tiles of a sentence: its words, without the final punctuation mark. */
export const tilesOf = (de: string) => de.replace(/[.?!]$/, '').split(' ')

/**
 * One lesson's run: every word on a card first, then each word asked once (by
 * meaning or by ear, alternating), then each sentence built from tiles.
 */
export function exercises(lesson: Lesson, rnd: () => number = Math.random): Exercise[] {
  const cards: Exercise[] = lesson.words.map(word => ({ kind: 'card', word }))
  const asks: Exercise[] = shuffle(lesson.words, rnd).map((word, i) => {
    const others = shuffle(lesson.words.filter(x => x !== word), rnd).slice(0, 3)
    const options = shuffle([word, ...others], rnd)
    return i % 2 === 0 ? { kind: 'meaning', word, options } : { kind: 'listen', word, options }
  })
  const builds: Exercise[] = lesson.sentences.map(sentence => {
    const right = tilesOf(sentence.de)
    let tiles = shuffle(right, rnd)
    for (let k = 0; k < 5 && tiles.join(' ') === right.join(' '); k++) tiles = shuffle(right, rnd)
    return { kind: 'build', sentence, tiles }
  })
  return [...cards, ...asks, ...builds]
}

/** Whether a built sentence is right: same words in the same order, case and all. */
export const isBuilt = (sentence: Sentence, picked: string[]) => picked.join(' ') === tilesOf(sentence.de).join(' ')

/** Exercises that are scored (cards are only shown). */
export const scored = (xs: Exercise[]) => xs.filter(x => x.kind !== 'card').length

/** The next lesson to take: the first not done yet, else the first. */
export const nextLesson = (done: Record<string, number> = {}) => LESSONS.find(l => !(l.id in done)) ?? LESSONS[0]
