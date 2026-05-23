import { useMemo, useState } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import worldAtlas from 'world-atlas/countries-110m.json'
import './App.css'

const MAP_WIDTH = 960
const MAP_HEIGHT = 500
const MAP_ASPECT = MAP_WIDTH / MAP_HEIGHT
const BEST_STREAK_KEY = 'map-master-best-streak'
const VIEW_LEVELS = [
  { id: 'close', label: 'Zoom', padding: 9, minWidth: 360 },
  { id: 'world', label: 'World', padding: 1, minWidth: MAP_WIDTH },
]
const MODE_OPTIONS = [
  { id: 'world', label: 'World' },
  { id: 'Africa', label: 'Africa' },
  { id: 'Asia', label: 'Asia' },
  { id: 'Europe', label: 'Europe' },
  { id: 'North America', label: 'North America' },
  { id: 'South America', label: 'South America' },
  { id: 'Oceania', label: 'Oceania' },
]

const COUNTRY_ALIASES = {
  'Bosnia and Herz.': ['Bosnia and Herzegovina'],
  'Central African Rep.': ['Central African Republic'],
  'Côte d\'Ivoire': ['Cote dIvoire', 'Cote d Ivoire', 'Ivory Coast'],
  'Dem. Rep. Congo': [
    'Democratic Republic of the Congo',
    'DR Congo',
    'DRC',
    'Congo Kinshasa',
  ],
  'Dominican Rep.': ['Dominican Republic'],
  'Eq. Guinea': ['Equatorial Guinea'],
  'Falkland Is.': ['Falkland Islands'],
  'Fr. S. Antarctic Lands': ['French Southern and Antarctic Lands'],
  Macedonia: ['North Macedonia'],
  'N. Cyprus': ['Northern Cyprus'],
  'S. Sudan': ['South Sudan'],
  'Solomon Is.': ['Solomon Islands'],
  'United States of America': ['United States', 'USA', 'US', 'America'],
  'W. Sahara': ['Western Sahara'],
  eSwatini: ['Eswatini', 'Swaziland'],
}

const EXCLUDED_COUNTRIES = new Set(['Antarctica', 'Fr. S. Antarctic Lands'])
const CONTINENT_BY_COUNTRY = {
  Afghanistan: 'Asia',
  Albania: 'Europe',
  Algeria: 'Africa',
  Angola: 'Africa',
  Argentina: 'South America',
  Armenia: 'Asia',
  Australia: 'Oceania',
  Austria: 'Europe',
  Azerbaijan: 'Asia',
  Bahamas: 'North America',
  Bangladesh: 'Asia',
  Belarus: 'Europe',
  Belgium: 'Europe',
  Belize: 'North America',
  Benin: 'Africa',
  Bhutan: 'Asia',
  Bolivia: 'South America',
  'Bosnia and Herz.': 'Europe',
  Botswana: 'Africa',
  Brazil: 'South America',
  Brunei: 'Asia',
  Bulgaria: 'Europe',
  'Burkina Faso': 'Africa',
  Burundi: 'Africa',
  Cambodia: 'Asia',
  Cameroon: 'Africa',
  Canada: 'North America',
  'Central African Rep.': 'Africa',
  Chad: 'Africa',
  Chile: 'South America',
  China: 'Asia',
  Colombia: 'South America',
  Congo: 'Africa',
  'Costa Rica': 'North America',
  Croatia: 'Europe',
  Cuba: 'North America',
  Cyprus: 'Europe',
  Czechia: 'Europe',
  "Côte d'Ivoire": 'Africa',
  'Dem. Rep. Congo': 'Africa',
  Denmark: 'Europe',
  Djibouti: 'Africa',
  'Dominican Rep.': 'North America',
  Ecuador: 'South America',
  Egypt: 'Africa',
  'El Salvador': 'North America',
  'Eq. Guinea': 'Africa',
  Eritrea: 'Africa',
  Estonia: 'Europe',
  Ethiopia: 'Africa',
  'Falkland Is.': 'South America',
  Fiji: 'Oceania',
  Finland: 'Europe',
  France: 'Europe',
  Gabon: 'Africa',
  Gambia: 'Africa',
  Georgia: 'Asia',
  Germany: 'Europe',
  Ghana: 'Africa',
  Greece: 'Europe',
  Greenland: 'North America',
  Guatemala: 'North America',
  Guinea: 'Africa',
  'Guinea-Bissau': 'Africa',
  Guyana: 'South America',
  Haiti: 'North America',
  Honduras: 'North America',
  Hungary: 'Europe',
  Iceland: 'Europe',
  India: 'Asia',
  Indonesia: 'Asia',
  Iran: 'Asia',
  Iraq: 'Asia',
  Ireland: 'Europe',
  Israel: 'Asia',
  Italy: 'Europe',
  Jamaica: 'North America',
  Japan: 'Asia',
  Jordan: 'Asia',
  Kazakhstan: 'Asia',
  Kenya: 'Africa',
  Kosovo: 'Europe',
  Kuwait: 'Asia',
  Kyrgyzstan: 'Asia',
  Laos: 'Asia',
  Latvia: 'Europe',
  Lebanon: 'Asia',
  Lesotho: 'Africa',
  Liberia: 'Africa',
  Libya: 'Africa',
  Lithuania: 'Europe',
  Luxembourg: 'Europe',
  Macedonia: 'Europe',
  Madagascar: 'Africa',
  Malawi: 'Africa',
  Malaysia: 'Asia',
  Mali: 'Africa',
  Mauritania: 'Africa',
  Mexico: 'North America',
  Moldova: 'Europe',
  Mongolia: 'Asia',
  Montenegro: 'Europe',
  Morocco: 'Africa',
  Mozambique: 'Africa',
  Myanmar: 'Asia',
  'N. Cyprus': 'Europe',
  Namibia: 'Africa',
  Nepal: 'Asia',
  Netherlands: 'Europe',
  'New Caledonia': 'Oceania',
  'New Zealand': 'Oceania',
  Nicaragua: 'North America',
  Niger: 'Africa',
  Nigeria: 'Africa',
  'North Korea': 'Asia',
  Norway: 'Europe',
  Oman: 'Asia',
  Pakistan: 'Asia',
  Palestine: 'Asia',
  Panama: 'North America',
  'Papua New Guinea': 'Oceania',
  Paraguay: 'South America',
  Peru: 'South America',
  Philippines: 'Asia',
  Poland: 'Europe',
  Portugal: 'Europe',
  'Puerto Rico': 'North America',
  Qatar: 'Asia',
  Romania: 'Europe',
  Russia: 'Europe',
  Rwanda: 'Africa',
  'S. Sudan': 'Africa',
  'Saudi Arabia': 'Asia',
  Senegal: 'Africa',
  Serbia: 'Europe',
  'Sierra Leone': 'Africa',
  Slovakia: 'Europe',
  Slovenia: 'Europe',
  'Solomon Is.': 'Oceania',
  Somalia: 'Africa',
  Somaliland: 'Africa',
  'South Africa': 'Africa',
  'South Korea': 'Asia',
  Spain: 'Europe',
  'Sri Lanka': 'Asia',
  Sudan: 'Africa',
  Suriname: 'South America',
  Sweden: 'Europe',
  Switzerland: 'Europe',
  Syria: 'Asia',
  Taiwan: 'Asia',
  Tajikistan: 'Asia',
  Tanzania: 'Africa',
  Thailand: 'Asia',
  'Timor-Leste': 'Asia',
  Togo: 'Africa',
  'Trinidad and Tobago': 'North America',
  Tunisia: 'Africa',
  Turkey: 'Asia',
  Turkmenistan: 'Asia',
  Uganda: 'Africa',
  Ukraine: 'Europe',
  'United Arab Emirates': 'Asia',
  'United Kingdom': 'Europe',
  'United States of America': 'North America',
  Uruguay: 'South America',
  Uzbekistan: 'Asia',
  Vanuatu: 'Oceania',
  Venezuela: 'South America',
  Vietnam: 'Asia',
  'W. Sahara': 'Africa',
  Yemen: 'Asia',
  Zambia: 'Africa',
  Zimbabwe: 'Africa',
  eSwatini: 'Africa',
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function normalizeAnswer(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '')
}

function getCountryNames(country) {
  return [country.name, ...(COUNTRY_ALIASES[country.name] ?? [])]
}

function getCountriesForMode(countries, modeId) {
  if (modeId === 'world') {
    return countries
  }

  return countries.filter((country) => country.continent === modeId)
}

function pickCountryIndex(countries, previousIndex) {
  if (countries.length < 2) {
    return 0
  }

  let nextIndex = Math.floor(Math.random() * countries.length)
  while (nextIndex === previousIndex) {
    nextIndex = Math.floor(Math.random() * countries.length)
  }

  return nextIndex
}

function getFocusedViewBox(mapPath, country, viewLevel) {
  if (viewLevel.id === 'world') {
    return `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
  }

  const [[x0, y0], [x1, y1]] = mapPath.bounds(country)
  if (![x0, y0, x1, y1].every(Number.isFinite)) {
    return `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`
  }

  const countryWidth = Math.max(x1 - x0, 1)
  const countryHeight = Math.max(y1 - y0, 1)
  const centerX = (x0 + x1) / 2
  const centerY = (y0 + y1) / 2

  let viewWidth = clamp(
    Math.max(
      countryWidth * viewLevel.padding,
      countryHeight * MAP_ASPECT * viewLevel.padding,
      viewLevel.minWidth,
    ),
    viewLevel.minWidth,
    MAP_WIDTH,
  )
  let viewHeight = viewWidth / MAP_ASPECT

  if (viewHeight > MAP_HEIGHT) {
    viewHeight = MAP_HEIGHT
    viewWidth = MAP_HEIGHT * MAP_ASPECT
  }

  const viewX = clamp(centerX - viewWidth / 2, 0, MAP_WIDTH - viewWidth)
  const viewY = clamp(centerY - viewHeight / 2, 0, MAP_HEIGHT - viewHeight)

  return `${viewX.toFixed(1)} ${viewY.toFixed(1)} ${viewWidth.toFixed(
    1,
  )} ${viewHeight.toFixed(1)}`
}

function App() {
  const countries = useMemo(() => {
    const countryFeatures = feature(
      worldAtlas,
      worldAtlas.objects.countries,
    ).features

    return countryFeatures
      .map((country) => ({
        ...country,
        continent: CONTINENT_BY_COUNTRY[country.properties.name],
        name: country.properties.name,
      }))
      .filter(
        (country) =>
          !EXCLUDED_COUNTRIES.has(country.name) && Boolean(country.continent),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [])

  const mapPath = useMemo(() => {
    const projection = geoNaturalEarth1()
    projection.fitSize([MAP_WIDTH, MAP_HEIGHT], {
      type: 'FeatureCollection',
      features: countries,
    })

    return geoPath(projection)
  }, [countries])

  const [targetIndex, setTargetIndex] = useState(() =>
    pickCountryIndex(countries, -1),
  )
  const [guess, setGuess] = useState('')
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(() =>
    Number(window.localStorage.getItem(BEST_STREAK_KEY) ?? 0),
  )
  const [status, setStatus] = useState({
    tone: 'ready',
    message: 'Find the highlighted country.',
  })
  const [isLocked, setIsLocked] = useState(false)
  const [viewLevelId, setViewLevelId] = useState('close')
  const [modeId, setModeId] = useState('world')

  const activeCountries = useMemo(
    () => getCountriesForMode(countries, modeId),
    [countries, modeId],
  )
  const activeMode =
    MODE_OPTIONS.find((mode) => mode.id === modeId) ?? MODE_OPTIONS[0]
  const targetCountry = activeCountries[targetIndex] ?? activeCountries[0]
  const viewLevel =
    VIEW_LEVELS.find((level) => level.id === viewLevelId) ?? VIEW_LEVELS[0]
  const focusViewBox = useMemo(
    () => getFocusedViewBox(mapPath, targetCountry, viewLevel),
    [mapPath, targetCountry, viewLevel],
  )

  function moveToNextCountry(nextStatus) {
    setTargetIndex((currentIndex) =>
      pickCountryIndex(activeCountries, currentIndex),
    )
    setGuess('')
    setIsLocked(false)
    setViewLevelId('close')
    setStatus(
      nextStatus ?? {
        tone: 'ready',
        message: 'New country highlighted.',
      },
    )
  }

  function handleModeChange(nextModeId) {
    const nextCountries = getCountriesForMode(countries, nextModeId)
    setModeId(nextModeId)
    setTargetIndex(pickCountryIndex(nextCountries, -1))
    setGuess('')
    setStreak(0)
    setIsLocked(false)
    setViewLevelId('close')
    setStatus({
      tone: 'ready',
      message:
        nextModeId === 'world'
          ? 'World mode selected.'
          : `${nextModeId} mode selected.`,
    })
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (isLocked) {
      moveToNextCountry()
      return
    }

    const normalizedGuess = normalizeAnswer(guess)
    if (!normalizedGuess) {
      setStatus({
        tone: 'warn',
        message: 'Type a country name first.',
      })
      return
    }

    const acceptedAnswers = getCountryNames(targetCountry).map(normalizeAnswer)
    const isCorrect = acceptedAnswers.includes(normalizedGuess)

    if (isCorrect) {
      const newStreak = streak + 1
      const newBest = Math.max(bestStreak, newStreak)

      setStreak(newStreak)
      setBestStreak(newBest)
      window.localStorage.setItem(BEST_STREAK_KEY, String(newBest))
      moveToNextCountry({
        tone: 'success',
        message: `Correct. Streak is now ${newStreak}. New country highlighted.`,
      })
      return
    }

    setStreak(0)
    setIsLocked(true)
    setStatus({
      tone: 'error',
      message: `Not this time. That was ${targetCountry.name}.`,
    })
  }

  function handleSkip() {
    setStreak(0)
    setIsLocked(true)
    setStatus({
      tone: 'error',
      message: `Streak reset. That was ${targetCountry.name}.`,
    })
  }

  return (
    <main className="app-shell">
      <section className="top-bar" aria-label="Map Master score">
        <div>
          <p className="eyebrow">Map Master</p>
          <h1>Build the longest country streak.</h1>
        </div>
        <div className="scoreboard">
          <div className="score">
            <span>Current</span>
            <strong>{streak}</strong>
          </div>
          <div className="score">
            <span>Best</span>
            <strong>{bestStreak}</strong>
          </div>
        </div>
      </section>

      <section className="quiz-layout">
        <div className="map-panel" aria-label="Unlabeled world map">
          <div className="map-controls" aria-label="Map context">
            {VIEW_LEVELS.map((level) => (
              <button
                key={level.id}
                className={level.id === viewLevelId ? 'active' : ''}
                type="button"
                aria-pressed={level.id === viewLevelId}
                onClick={() => setViewLevelId(level.id)}
              >
                {level.label}
              </button>
            ))}
          </div>
          <svg
            className="world-map"
            viewBox={focusViewBox}
            role="img"
            aria-label="World map with one country highlighted"
          >
            <rect className="ocean" width={MAP_WIDTH} height={MAP_HEIGHT} />
            <g>
              {countries.map((country) => {
                const isTarget = country.name === targetCountry.name
                return (
                  <path
                    key={country.id}
                    className={isTarget ? 'country target' : 'country'}
                    d={mapPath(country)}
                    vectorEffect="non-scaling-stroke"
                    aria-label={isTarget ? 'Highlighted country' : undefined}
                  />
                )
              })}
            </g>
          </svg>
        </div>

        <aside className="answer-panel">
          <div>
            <div className="mode-picker">
              <p className="round-label">Practice mode</p>
              <div className="mode-options" aria-label="Practice mode">
                {MODE_OPTIONS.map((mode) => (
                  <button
                    key={mode.id}
                    className={mode.id === modeId ? 'active' : ''}
                    type="button"
                    aria-pressed={mode.id === modeId}
                    onClick={() => handleModeChange(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="round-label">Highlighted country</p>
            <p className={`status ${status.tone}`} aria-live="polite">
              {status.message}
            </p>
            <p className="pool-count">
              {activeMode.label}: {activeCountries.length} countries
            </p>
          </div>

          <form className="guess-form" onSubmit={handleSubmit}>
            <label htmlFor="country-guess">Your guess</label>
            <input
              id="country-guess"
              name="country"
              type="text"
              value={guess}
              autoComplete="off"
              disabled={isLocked}
              placeholder="Country name"
              onChange={(event) => setGuess(event.target.value)}
            />
            <button type="submit">
              {isLocked ? 'Next country' : 'Submit guess'}
            </button>
          </form>

          <button className="secondary-button" type="button" onClick={handleSkip}>
            Reveal and reset
          </button>
        </aside>
      </section>
    </main>
  )
}

export default App
