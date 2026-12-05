import { z } from 'zod'
import * as S from './schema'
import countries from '../../../content/countries.json'
import stadiums from '../../../content/stadiums.json'
import competitions from '../../../content/competitions.json'
import managers from '../../../content/managers.json'
import clubs from '../../../content/clubs.json'
import clubDirectory from '../../../content/club_directory.json'
import players from '../../../content/players.json'
import honours from '../../../content/honours.json'
import rivalries from '../../../content/rivalries.json'
import clubTimeline from '../../../content/club_timeline.json'
import lessons from '../../../content/lessons.json'
import glossary from '../../../content/glossary.json'
import history from '../../../content/history.json'
import historyEras from '../../../content/history_eras.json'

export interface Dataset {
  countries: S.Country[]; stadiums: S.Stadium[]; competitions: S.Competition[]; managers: S.Manager[]
  clubs: S.Club[]; clubDirectory: S.ClubListing[]; players: S.Player[]; honours: S.Honour[]; rivalries: S.Rivalry[]; clubTimeline: z.infer<typeof S.ClubTimelineEvent>[]
  lessons: S.Lesson[]; glossary: S.GlossaryTerm[]; history: S.HistoryEvent[]; historyEras: z.infer<typeof S.HistoryEra>[]
}

export function loadDataset(): Dataset {
  return {
    countries: z.array(S.Country).parse(countries),
    stadiums: z.array(S.Stadium).parse(stadiums),
    competitions: z.array(S.Competition).parse(competitions),
    managers: z.array(S.Manager).parse(managers),
    clubs: z.array(S.Club).parse(clubs),
    clubDirectory: z.array(S.ClubListing).parse(clubDirectory),
    players: z.array(S.Player).parse(players),
    honours: z.array(S.Honour).parse(honours),
    rivalries: z.array(S.Rivalry).parse(rivalries),
    clubTimeline: z.array(S.ClubTimelineEvent).parse(clubTimeline),
    lessons: z.array(S.Lesson).parse(lessons),
    glossary: z.array(S.GlossaryTerm).parse(glossary),
    history: z.array(S.HistoryEvent).parse(history),
    historyEras: z.array(S.HistoryEra).parse(historyEras),
  }
}
