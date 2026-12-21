/**
 * Germany's weather by month: national averages for 1991 to 2020, computed from the
 * Deutscher Wetterdienst open data (regional_averages_DE, monthly mean air temperature,
 * precipitation and sunshine duration, column "Deutschland"). The kind of weather is our
 * plain reading of those three numbers; "snow possible" marks months averaging near 0 °C.
 */
type L = { en: string; si: string; ta: string }

export type Weather = 'snow' | 'gloomy' | 'changeable' | 'bright' | 'showers' | 'sunny' | 'storms' | 'mild' | 'autumn'

export interface MonthClimate {
  /** Mean air temperature, °C. */
  temp: number
  /** Precipitation, mm in the month. */
  rain: number
  /** Sunshine, hours a day. */
  sun: number
  kind: Weather
}

/** Index 0 is January. */
export const CLIMATE: MonthClimate[] = [
  { temp: 0.9, rain: 65, sun: 1.7, kind: 'snow' },
  { temp: 1.5, rain: 53, sun: 2.7, kind: 'snow' },
  { temp: 4.6, rain: 57, sun: 4.1, kind: 'changeable' },
  { temp: 9.0, rain: 45, sun: 6.1, kind: 'bright' },
  { temp: 13.1, rain: 70, sun: 6.9, kind: 'showers' },
  { temp: 16.4, rain: 76, sun: 7.2, kind: 'sunny' },
  { temp: 18.3, rain: 87, sun: 7.3, kind: 'storms' },
  { temp: 18.0, rain: 78, sun: 6.8, kind: 'sunny' },
  { temp: 13.8, rain: 65, sun: 5.2, kind: 'mild' },
  { temp: 9.4, rain: 63, sun: 3.5, kind: 'autumn' },
  { temp: 4.8, rain: 63, sun: 1.8, kind: 'gloomy' },
  { temp: 1.8, rain: 71, sun: 1.4, kind: 'snow' },
]

/** What to expect, in a few words. */
export const WEATHER: Record<Weather, L> = {
  snow: { en: 'Cold and grey, snow possible', si: 'සීතල සහ අඳුරු, හිම වැටිය හැක', ta: 'குளிர், மந்தமான வானம், பனி பெய்யலாம்' },
  gloomy: { en: 'Grey and gloomy', si: 'අඳුරු සහ මලානික', ta: 'மேகமூட்டம், இருண்ட நாட்கள்' },
  changeable: { en: 'Changeable, sun and cold showers', si: 'වෙනස් වන, හිරු සහ සීතල වැසි', ta: 'மாறக்கூடியது, வெயிலும் குளிர் மழையும்' },
  bright: { en: 'Mild and brighter, often dry', si: 'මෘදු සහ දීප්තිමත්, බොහෝ විට වියළි', ta: 'மிதமான, பிரகாசமான, பெரும்பாலும் வறண்ட' },
  showers: { en: 'Warm, sun and showers', si: 'උණුසුම්, හිරු සහ වැසි', ta: 'வெதுவெதுப்பு, வெயிலும் மழைத்தூறலும்' },
  sunny: { en: 'Sunny and warm', si: 'හිරු එළිය සහ උණුසුම්', ta: 'வெயில், வெதுவெதுப்பு' },
  storms: { en: 'Sunny and warm, thundery showers', si: 'හිරු එළිය සහ උණුසුම්, ගිගුරුම් සහිත වැසි', ta: 'வெயில், வெதுவெதுப்பு, இடிமழை' },
  mild: { en: 'Mild and often sunny', si: 'මෘදු සහ බොහෝ විට හිරු එළිය', ta: 'மிதமான, பெரும்பாலும் வெயில்' },
  autumn: { en: 'Cool and colourful, more grey days', si: 'සිසිල් සහ වර්ණවත්, අඳුරු දින වැඩියි', ta: 'குளிர்ச்சி, வண்ண இலைகள், மந்தமான நாட்கள் அதிகம்' },
}

/** What to pack for it. */
export const PACK: Record<Weather, L> = {
  snow: { en: 'A warm winter coat, gloves, a hat and closed, non-slip shoes.', si: 'උණුසුම් ශීත කබායක්, අත්වැසුම්, තොප්පියක් සහ වසා ඇති, නොලිස්සන සපත්තු.', ta: 'சூடான குளிர்காலக் கோட், கையுறைகள், தொப்பி, மூடிய வழுக்காத காலணிகள்.' },
  gloomy: { en: 'A warm coat, layers and a rain jacket.', si: 'උණුසුම් කබායක්, ස්ථර ඇඳුම් සහ වැසි කබායක්.', ta: 'சூடான கோட், அடுக்கு உடைகள், மழைக்கோட்.' },
  changeable: { en: 'A warm jacket, layers and a rain jacket.', si: 'උණුසුම් ජැකට්ටුවක්, ස්ථර ඇඳුම් සහ වැසි කබායක්.', ta: 'சூடான ஜாக்கெட், அடுக்கு உடைகள், மழைக்கோட்.' },
  bright: { en: 'Layers and a light jacket. Evenings are cool.', si: 'ස්ථර ඇඳුම් සහ සැහැල්ලු ජැකට්ටුවක්. සවස් සිසිල්ය.', ta: 'அடுக்கு உடைகள், இலகுவான ஜாக்கெட். மாலைகள் குளிர்ச்சி.' },
  showers: { en: 'Light layers, a light jacket and an umbrella.', si: 'සැහැල්ලු ස්ථර ඇඳුම්, සැහැල්ලු ජැකට්ටුවක් සහ කුඩයක්.', ta: 'இலகுவான அடுக்கு உடைகள், இலகுவான ஜாக்கெட், குடை.' },
  sunny: { en: 'Light clothes, sunglasses and a light jacket for evenings.', si: 'සැහැල්ලු ඇඳුම්, අව් කණ්ණාඩි සහ සවස් සඳහා සැහැල්ලු ජැකට්ටුවක්.', ta: 'இலகுவான உடைகள், குளிர்கண்ணாடி, மாலைக்கு இலகுவான ஜாக்கெட்.' },
  storms: { en: 'Light clothes, sunglasses and an umbrella for sudden storms.', si: 'සැහැල්ලු ඇඳුම්, අව් කණ්ණාඩි සහ හදිසි කුණාටු සඳහා කුඩයක්.', ta: 'இலகுவான உடைகள், குளிர்கண்ணாடி, திடீர் இடிமழைக்குக் குடை.' },
  mild: { en: 'Layers and a light jacket.', si: 'ස්ථර ඇඳුම් සහ සැහැල්ලු ජැකට්ටුවක්.', ta: 'அடுக்கு உடைகள், இலகுவான ஜாக்கெட்.' },
  autumn: { en: 'A warm jacket, layers and a rain jacket.', si: 'උණුසුම් ජැකට්ටුවක්, ස්ථර ඇඳුම් සහ වැසි කබායක්.', ta: 'சூடான ஜாக்கெட், அடுக்கு உடைகள், மழைக்கோட்.' },
}

/** An icon for each kind of weather. */
export const WEATHER_ICON: Record<Weather, string> = {
  snow: 'wx-snow', gloomy: 'wx-cloud', changeable: 'wx-mixed', bright: 'wx-partly', showers: 'wx-rain',
  sunny: 'sun', storms: 'wx-storm', mild: 'wx-partly', autumn: 'wx-leaf',
}

export const CLIMATE_SOURCE = 'Deutscher Wetterdienst, 1991–2020'
/** Month as YYYY-MM to its climate. */
export const climateOf = (ym: string | null | undefined) => (ym ? CLIMATE[Number(ym.slice(5, 7)) - 1] ?? null : null)
