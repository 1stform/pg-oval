// Days open and visits: Table 3 of the President’s report for 2025–26, dated November 10, 2026.
// The report lists 39 days for 2024–25. News stories from the time said 42.
// Nobody counted in 2014–15, the year of the Canada Winter Games. The counter broke in 2025–26.
export const seasons: [season: string, days: number | null, visits: number | null][] = [
  ['2009–10', 70, 6300],
  ['2010–11', 97, 7471],
  ['2011–12', 74, 8290],
  ['2012–13', 66, 8320],
  ['2013–14', 66, 5688],
  ['2014–15', null, null],
  ['2015–16', 55, 8338],
  ['2016–17', 73, 10168],
  ['2017–18', 99, 15802],
  ['2018–19', 73, 12525],
  ['2019–20', 82, 14525],
  ['2020–21', 54, 14855],
  ['2021–22', 51, 10980],
  ['2022–23', 46, 7323],
  ['2023–24', 27, 3818],
  ['2024–25', 39, 7912],
  ['2025–26', 32, null],
]
// 2019–20: MyPGNow, November 30, 2019. 2025–26: President’s report. 2026–27: hours posted on pgoval.ca.
export const pastHours: { season: string; when: string; from: number; to: number; text: string }[] = [
  { season: '2019–20', when: 'Every day', from: 10, to: 20.5, text: '10 am to 8:30 pm' },
  { season: '2025–26', when: 'Every day', from: 10, to: 20.5, text: 'About 10 am to 8:30 pm' },
  { season: '2026–27', when: 'Weekdays', from: 11, to: 20.5, text: '11 am to 8:30 pm' },
  { season: '2026–27', when: 'Weekends', from: 10, to: 20.5, text: '10 am to 8:30 pm' },
]
