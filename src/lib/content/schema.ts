import { z } from 'zod'

/** Every record must say where it came from and when. "2025-26", "2024-25", "2026-12", "2026-12-05" or "2025". */
export const AsOf = z.string().regex(/^\d{4}(-\d{2}|-\d{4}|-\d{2}-\d{2})?$/, 'as_of must look like 2025-26, 2026-12 or 2026-12-05')
/** Optional-in-source text field: missing means unknown, never guessed. */
const ns = z.string().nullish().transform((v) => v ?? null)
const nn = z.number().nullish().transform((v) => v ?? null)
const Base = { source: z.string().min(3), as_of: AsOf }

export const Country = z.object({ id: z.string(), name: z.string(), flag_emoji: z.string(), confederation: z.string(), ...Base })
export const Stadium = z.object({
  id: z.string(), name: z.string(), city: z.string(), country_id: z.string(),
  capacity: nn, opened_year: nn, ...Base,
})
export const Competition = z.object({
  id: z.string(), name: z.string(), category: z.string(), external_ids: z.record(z.string(), z.string()).default({}),
  country_id: z.string().nullable(), tier: z.number().nullish(), founded_year: nn,
  format_summary: ns, history_summary: ns, women: z.boolean().default(false), ...Base,
})
export const Manager = z.object({
  id: z.string(), name: z.string(), nationality_id: ns, tactical_style: ns, bio: ns, ...Base,
})
export const Club = z.object({
  id: z.string(), name: z.string(), short_name: z.string(), nickname: ns, country_id: z.string(),
  city: z.string(), founded_year: z.number(), stadium_id: ns,
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/), secondary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  current_competition_id: ns, current_manager_id: ns,
  typical_formation: ns, playing_style_summary: ns,
  history_summary: ns, culture_summary: ns, identity_tags: z.array(z.string()), ...Base,
})
// Light record imported from Wikidata for clubs we have not written up. Anything unknown stays null.
export const ClubListing = z.object({
  id: z.string(), name: z.string(), country_id: z.string(), city: ns, founded_year: nn, league: ns, stadium: ns,
  wikidata: z.string().regex(/^Q\d+$/), ...Base,
})
export const CareerStint = z.object({ club_name: z.string(), club_id: ns, start_year: z.number(), end_year: nn })
export const Player = z.object({
  id: z.string(), name: z.string(), full_name: ns, nationality_id: z.string(), position: z.string(),
  current_club_id: ns, is_retired: z.boolean().default(false), playing_style: ns, bio: ns,
  birth_date: ns, death_date: ns, career: z.array(CareerStint), women: z.boolean().default(false), ...Base,
})
export const Honour = z.object({
  club_id: z.string(), competition_name: z.string(), count: z.number(), scope: z.string(), years: z.array(z.number()).optional(), ...Base,
})
export const Rivalry = z.object({ club_a_id: z.string(), club_b_id: z.string(), name: z.string(), summary: z.string(), ...Base })
export const ClubTimelineEvent = z.object({ club_id: z.string(), year: z.number(), title: z.string(), description: z.string(), ...Base })

export const QuizQuestion = z.object({ question: z.string(), options: z.array(z.string()).min(2), answer: z.number().int(), explanation: z.string() })
export const TRACKS = ['newcomer', 'fan', 'student', 'analyst'] as const
export type Track = (typeof TRACKS)[number]
export const Lesson = z.object({
  id: z.string(), title: z.string(), summary: z.string(), body_markdown: z.string(), quiz: z.array(QuizQuestion),
  related_glossary_ids: z.array(z.string()), track: z.enum(TRACKS), legacy_level: z.number().optional(),
  interactive_component: z.string().optional(), ...Base,
})
export const GlossaryTerm = z.object({
  id: z.string(), term: z.string(), category: z.string(), short_definition: z.string(),
  long_explanation: ns, example: ns, related_terms: z.array(z.string()), ...Base,
})
export const HistoryEvent = z.object({
  id: z.string(), year: z.number(), era: z.string(), category: z.string(), title: z.string(), summary: z.string(),
  related_club_ids: z.array(z.string()), related_competition_ids: z.array(z.string()),
  month: z.number().int().min(1).max(12).optional(), day: z.number().int().min(1).max(31).optional(), ...Base,
})
export const HistoryEra = z.object({ id: z.string(), label: z.string(), years: z.string(), blurb: z.string() })

export type Club = z.infer<typeof Club>
export type ClubListing = z.infer<typeof ClubListing>
export type Player = z.infer<typeof Player>
export type Competition = z.infer<typeof Competition>
export type Lesson = z.infer<typeof Lesson>
export type QuizQuestion = z.infer<typeof QuizQuestion>
export type GlossaryTerm = z.infer<typeof GlossaryTerm>
export type HistoryEvent = z.infer<typeof HistoryEvent>
export type Manager = z.infer<typeof Manager>
export type Stadium = z.infer<typeof Stadium>
export type Country = z.infer<typeof Country>
export type Rivalry = z.infer<typeof Rivalry>
export type Honour = z.infer<typeof Honour>
