"""One-off content authoring for Phase 5 (analyst track, women's football, history dates). Run from repo root:
    python scripts/migrate/add_phase5_content.py
Idempotent: re-running replaces records by id. Only well-documented, stable facts are included; every record carries
source and as_of, and unknowns are left empty."""
import json
import pathlib

C = pathlib.Path('content')


def load(n):
    return json.loads((C / f'{n}.json').read_text(encoding='utf-8'))


def save(n, rows):
    (C / f'{n}.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


def upsert(rows, new, key='id'):
    idx = {r[key]: i for i, r in enumerate(rows)}
    for n in new:
        if n[key] in idx:
            rows[idx[n[key]]] = {**rows[idx[n[key]]], **n}
        else:
            rows.append(n)
    return rows


EDSRC = 'Pitchside editorial team, written from widely published definitions and public rules documents'


def Q(q, opts, a, ex):
    return {"question": q, "options": opts, "answer": a, "explanation": ex}


# ---------------- glossary ----------------
gl = load('glossary')


def T(id, term, cat, short, long=None, example=None, related=None):
    return {"id": id, "term": term, "category": cat, "short_definition": short, "long_explanation": long, "example": example,
            "related_terms": related or [], "source": EDSRC, "as_of": "2026-12"}


upsert(gl, [
    T('ppda', 'PPDA', 'analysis', "Passes allowed Per Defensive Action: how many passes a team lets the opponent make before it tackles, intercepts or fouls, in the opponent's build-up zone. Lower means a more intense press.",
      "It is usually counted in the part of the pitch furthest from the pressing team's own goal. It measures how quickly a team tries to win the ball, not whether the press works, and it is distorted by teams who sit deep on purpose.", None, ['press', 'high-press']),
    T('npxg', 'Non-penalty xG (npxG)', 'analysis', 'Expected goals with penalties removed.',
      'A penalty is worth a very high xG on its own, so including it can flatter a striker. npxG shows open-play and set-piece threat only.', None, ['xg']),
    T('pass-network', 'Passing network', 'analysis', "A diagram of a team's average passing positions with lines showing how often players pass to each other.",
      "It reveals a team's shape in possession and which players the play runs through. It says nothing about passes that were not completed, or about what happened after substitutions.", None, ['positional-play']),
    T('shot-map', 'Shot map', 'analysis', 'A pitch diagram showing where each shot was taken from, usually sized by its xG.', None, None, ['xg']),
    T('amortisation', 'Amortisation', 'finance', "Accounting for a transfer fee by spreading it evenly over the length of the player's contract.",
      'A club that pays 60 million for a player on a five-year deal books 12 million a year in its accounts, even though the cash may be paid in instalments. This is why long contracts make signings look cheaper on paper.', None, ['transfer-window']),
    T('psr', 'Profit and sustainability rules (PSR)', 'finance', 'Premier League rules that limit how much a club can lose over a rolling three-year period.',
      'UEFA has its own rules that cap what clubs spend on their squads relative to what they earn. The exact limits change, so check the current regulations before quoting a number.', None, ['transfer-window']),
    T('percentile-rank', 'Percentile rank', 'analysis', 'Where a player sits compared with peers: the 90th percentile means better than 90% of comparable players on that measure.',
      'Scouts compare players in the same position and, ideally, similar leagues. A great percentile in a weaker league may not carry over.', None, None),
    T('socios', 'Member-owned club', 'finance', 'A club owned by its members rather than by a company or an individual.',
      'Real Madrid and Barcelona are the best-known examples. In Germany the "50+1" rule means members normally keep a controlling share of the club\'s voting rights, with some exceptions.', None, None),
])
save('glossary', gl)

# ---------------- lessons ----------------
ls = load('lessons')


def L(id, track, title, summary, body, quiz, rel):
    return {"id": id, "title": title, "summary": summary, "body_markdown": body, "quiz": quiz, "related_glossary_ids": rel,
            "track": track, "source": EDSRC, "as_of": "2026-12"}


new_lessons = [
    L('womens-football', 'fan', "Women's football: history and how it is organised",
      "A long history, a ban, and a fast-growing modern game.",
      """Women have played organised football for over a century. In England, a match between Dick, Kerr Ladies and St Helens Ladies on Boxing Day 1920 at Goodison Park drew a crowd widely reported at around 53,000.

## The ban
In December 1921 the English Football Association told its member clubs to refuse their grounds to women's matches. The ban stayed until 1971, and it held the English women's game back for fifty years. Other countries followed different paths, which is part of why the United States and Scandinavia built strong women's teams early.

## The modern game
- The first FIFA Women's World Cup was played in 1991 in China. The United States won it.
- England's top division, the Women's Super League, launched in 2011 and its top tier has been fully professional since the 2018-19 season.
- The United States has the National Women's Soccer League (NWSL), and Spain has Liga F. Spanish club Barcelona have been a dominant force in Europe in recent years.
- The UEFA Women's Champions League is the continental club competition. It replaced the UEFA Women's Cup in 2009-10.
- Spain won the 2023 Women's World Cup, and England won Euro 2022 at Wembley.

## What is the same, what is different
The Laws of the Game are the same: the same pitch, goals and offside rule. What differs is mostly the structure around the game: budgets, how many matches are televised, and how many clubs are fully professional. Pitchside covers women's competitions in the learning path, clubs and history. Live fixtures are not available from our free data source yet.""",
      [Q("In what year was the first FIFA Women's World Cup played?", ["1971", "1991", "2011"], 1, "The first FIFA Women's World Cup was in China in 1991, won by the United States."),
       Q("What did the English FA do in December 1921?", ["Created a women's league", "Banned women's matches from member clubs' grounds", "Merged with the men's league"], 1, "The ban lasted until 1971.")],
      []),
    L('xg-explained', 'analyst', 'Expected goals: what xG can and cannot tell you',
      "How shot quality is measured, and the traps in reading it.",
      """Expected goals (xG) gives every shot a number between 0 and 1: the chance that a typical shot like it becomes a goal. A header from six yards might be 0.35. A shot from 35 yards might be 0.02. A penalty is usually around 0.76 to 0.79.

## How it is built
A model looks at many thousands of past shots and learns which features predict goals: distance, angle, body part, whether it came from a set piece, and, in richer models, the position of the goalkeeper and defenders. Different data providers use different models, so **the same shot can have slightly different xG in different sources**. Never compare one provider's numbers with another's.

## Using it well
- **Add up a match.** If one team had 2.4 xG and the other 0.6, the first created much better chances, whatever the score was.
- **Use npxG for attackers.** Penalties inflate xG; non-penalty xG shows open-play threat.
- **Compare xG with goals.** A striker who scores far more than his xG may be an excellent finisher, or may be lucky. Over one season it is mostly noise; over several seasons it becomes informative.
- **Use xG against, too.** A goalkeeper who concedes fewer goals than the xG on target they faced is performing above average.

## Traps
1. **Small samples.** One match tells you little. Ten matches tell you more.
2. **Quality is not quantity.** Twenty shots of 0.03 xG each is still under one goal.
3. **It ignores game state.** A team that leads 2-0 will often have lower xG simply because it stops attacking.
4. **It is not a prediction.** xG describes chances created, not who will win next week.

You can see all of this in our classic-match pages, where every shot is plotted and sized by its xG.""",
      [Q("Which result tells you more about chance quality?", ["A 1-0 scoreline", "2.4 xG against 0.6 xG", "Possession percentages"], 1, "xG sums the quality of each shot, so it says who created the better chances."),
       Q("Why use npxG for a striker?", ["Penalties are excluded, so it shows open-play threat", "It counts only headers", "It includes the goalkeeper's saves"], 0, "A penalty carries a very high xG, which can flatter a striker."),
       Q("Two providers give the same shot different xG. What does that mean?", ["One of them is broken", "They use different models, so don't mix their numbers", "xG is random"], 1, "Models differ; stay within one source.")],
      ['xg', 'xa', 'npxg', 'shot-map']),
    L('measuring-the-press', 'analyst', 'Measuring the press',
      "PPDA, recoveries and why a number alone can mislead.",
      """Earlier lessons showed what a press looks like. Analysts try to put a number on it.

## PPDA
**Passes allowed Per Defensive Action (PPDA)** counts how many passes the opposition makes in its build-up zone for each tackle, interception, challenge or foul by the pressing team. Lower means they interrupt play sooner. A team with a PPDA near 8 is pressing hard; one near 14 is happy to let the opponent have the ball.

## Other measures
- **High turnovers**: possessions won in the attacking part of the pitch, especially those that lead to a shot within a few seconds. This is the *result* of a press.
- **Pressures**: how many times a player closes down an opponent in possession (available from event data providers).
- **Time to recover the ball** after losing it: central to gegenpressing.

## Why one number misleads
1. **Style is not quality.** Some excellent teams defend deep on purpose, so their PPDA is high and that is fine.
2. **Game state matters.** Teams that lead press less; teams that trail press more.
3. **Opposition matters.** Pressing a goalkeeper who kicks long is pointless; pressing a team that insists on short passing is easy.
4. **Pressing and winning the ball are different.** A team can press all game and win few turnovers if the opponent beats the press.

Treat PPDA as the start of a question (how and where does this team win the ball?) and then watch the matches.""",
      [Q("A lower PPDA means...", ["A less aggressive press", "A more intense press", "More possession"], 1, "Fewer passes are allowed per defensive action, so the team interrupts play sooner."),
       Q("Why can a good team have a high PPDA?", ["It is lazy", "It chooses to defend deep and counter-attack", "PPDA is only for goalkeepers"], 1, "Style is not quality: a low block produces a high PPDA by design.")],
      ['ppda', 'press', 'high-press']),
    L('reading-build-up', 'analyst', 'Reading build-up play with data',
      "Progressive passes, passing networks and what they show.",
      """Build-up is how a team moves the ball from its own goal towards the opponent's. Data can show the *shape* of that movement.

## Passing networks
A **passing network** plots each starter at his average passing position and draws lines between players who pass to each other often; thicker lines mean more passes. It shows who the play runs through and how wide or narrow the team plays. Open any of our classic matches to see two side by side. A few reading rules:
- The networks are drawn from the first minutes of the match, before substitutions, so every player on the pitch is the same.
- Full-backs who sit very high and central on the diagram are probably playing as midfielders in possession (an **inverted full-back**).
- A network with one fat line between two centre-backs but few lines forward suggests the team struggles to progress.

## Progression
**Progressive passes and carries** move the ball a set distance towards the opponent's goal (providers define the distance differently). They help identify the players who actually advance the play, rather than just recycle it.

## What the numbers can't say
Possession can be sterile. A team can make hundreds of passes in front of the opposition block and create nothing. That's why we pair passing networks with shot maps: the network shows how the ball moved, the shot map shows what it produced.""",
      [Q("What does a thicker line in a passing network mean?", ["A longer pass", "More passes between those two players", "A goal was assisted"], 1, "Thickness scales with the number of passes between the pair."),
       Q("Why are networks drawn only until the first substitution?", ["Substitutes can't pass", "So all players shown were on the pitch the whole time", "To save space"], 1, "Averages would otherwise mix different players in the same role.")],
      ['pass-network', 'ball-progression', 'inverted-full-back', 'positional-play']),
    L('roles-and-scouting', 'analyst', 'Roles and scouting',
      "Why a position is not a role, and how clubs compare players fairly.",
      """Two midfielders can both be listed as "CM" and do completely different jobs. A **role** describes what a player does in a team's system: a deep-lying playmaker, a box-to-box runner, a pressing forward.

## From role to shortlist
Scouting usually starts with the job, not the name:
1. **Define the role** the team needs ("a left-footed centre-back who is comfortable receiving under pressure").
2. **Pick the measures** that describe that job (progressive passes, aerial duels won, pressures).
3. **Compare with peers** using **percentile ranks**: how does the player compare with others in the same position?
4. **Adjust for context.** Strong numbers in a weaker league or a dominant team do not automatically transfer.
5. **Watch the player.** Data narrows the list, video and live scouting decide.

## Pitfalls
- **Sample size.** A few hundred minutes can mislead.
- **System effects.** A winger who looks like a creative genius in a team that sees a lot of the ball may have fewer chances in a more balanced side.
- **Age curves and injuries**, which numbers hide.
- **Fit.** A star in one system may be a poor fit in another.

The same method works in reverse: it is how you can judge whether your own club's signings were good ones.""",
      [Q("What is a percentile rank?", ["A player's league position", "How a player compares with peers on a measure", "The price paid"], 1, "The 90th percentile means better than 90% of comparable players."),
       Q("What should scouting start with?", ["The most famous names", "The role the team needs", "The cheapest players"], 1, "Define the job first, then find people who do it.")],
      ['percentile-rank', 'deep-lying-playmaker', 'box-to-box']),
    L('club-finance', 'analyst', 'Club finance: where the money comes from and goes',
      "Revenue, wages, transfer accounting and the rules that limit spending.",
      """## Where clubs earn
- **Broadcasting**: money from television and streaming rights, often the largest share, and heavily dependent on the league.
- **Commercial**: sponsorship, shirt deals, merchandise.
- **Matchday**: tickets and hospitality. Big for stadium-rich clubs, small for others.
- **Player trading and prize money** (for example Champions League participation).

## Where it goes
The biggest cost is usually **wages**. Analysts watch the **wage-to-revenue ratio**; a high ratio leaves little room for error.

## How transfer fees appear in accounts
Under **amortisation**, a fee is spread over the length of the player's contract. A club signing someone for 50 million on a five-year deal books about 10 million per year, while the cash may leave in instalments. This is why contract length matters in modern finance rules.

## The rules
Leagues and UEFA limit how much clubs can lose or spend. The Premier League's **profit and sustainability rules** limit losses over a rolling three-year period; UEFA has rules that cap squad costs relative to revenue. The limits and definitions change over time, so check the current regulations before quoting numbers.

## Ownership
Models differ: investor-owned clubs, listed clubs, and **member-owned** clubs such as Real Madrid and Barcelona. Germany's "50+1" rule normally gives members control of voting rights, with exceptions.""",
      [Q("A 50 million fee on a five-year contract appears in accounts as about...", ["50 million in year one", "10 million a year", "Nothing"], 1, "Amortisation spreads the fee evenly across the contract."),
       Q("What is typically a club's largest cost?", ["Stadium food", "Player wages", "Travel"], 1, "Wages dominate most clubs' costs.")],
      ['amortisation', 'psr', 'socios', 'transfer-window']),
    L('competition-formats', 'analyst', 'Competition formats and why they matter',
      "Leagues, groups and knockouts: what each format rewards.",
      """The format of a competition decides what kind of team wins it.

## Round-robin leagues
Every team plays everyone, home and away. Over 38 matches luck evens out, so the **best team usually wins**. This is why a league title is considered the truest test.

## Knockouts
One bad day ends your tournament. Knockouts reward resilience and tactical flexibility, and they produce upsets. Ties level after 90 minutes may go to extra time and a penalty shootout. Since 2021, UEFA competitions no longer use the away-goals rule.

## Groups into knockouts
The World Cup mixes both: small groups, then knockouts. From 2026 the World Cup has 48 teams in 12 groups of four; the top two in each group and the eight best third-placed teams reach a round of 32.

## The Champions League league phase
From 2024-25 the Champions League replaced its group stage with a single league phase of 36 teams. Each club plays eight different opponents, then the table decides who goes straight to the knockouts and who goes through a play-off round.

## What to ask of any format
- How many matches does a team play, and against whom? (Strength of schedule differs.)
- How much does a single match decide?
- Does the format punish losing early, or allow recovery?""",
      [Q("Which format most often crowns the best team?", ["Single knockout", "A full home-and-away league", "A penalty shootout"], 1, "Over many matches, luck evens out."),
       Q("How many teams are in the World Cup from 2026?", ["32", "36", "48"], 2, "The 2026 World Cup has 48 teams.")],
      ['aggregate', 'relegation']),
]
ids = {l['id'] for l in new_lessons}
ls = [l for l in ls if l['id'] not in ids]
out = []
for t in ['newcomer', 'fan', 'student', 'analyst']:
    out += [l for l in ls if l['track'] == t] + [l for l in new_lessons if l['track'] == t]
save('lessons', out)

# ---------------- countries / competitions / players / history ----------------
co = load('countries')
upsert(co, [{"id": "australia", "name": "Australia", "flag_emoji": "\U0001F1E6\U0001F1FA", "confederation": "AFC", "source": EDSRC, "as_of": "2026-12"}])
save('countries', co)

comps = load('competitions')


def W(id, name, cat, country, tier, founded, fmt, hist):
    return {"id": id, "name": name, "category": cat, "external_ids": {}, "country_id": country, "tier": tier, "founded_year": founded,
            "format_summary": fmt, "history_summary": hist, "women": True, "source": EDSRC, "as_of": "2025-26"}


upsert(comps, [
    W('womens-world-cup', "FIFA Women's World Cup", 'international', None, None, 1991, "National teams qualify through continental competitions and meet every four years in a group stage followed by knockout rounds.", "First held in 1991 in China and won by the United States. Spain won the 2023 edition."),
    W('womens-euros', "UEFA Women's Championship", 'international', None, None, None, "European national teams: qualification, then a finals tournament of groups into knockouts.", "England won the 2022 edition at Wembley, beating Germany after extra time."),
    W('uwcl', "UEFA Women's Champions League", 'continental_club', None, None, 2001, "Europe's club competition for women. It began as the UEFA Women's Cup in 2001-02 and was renamed the Champions League in 2009-10.", None),
    W('wsl', "Women's Super League", 'domestic_league', 'england', 1, 2011, "England's top women's division. A single league table; clubs play each other home and away.", "Launched in 2011; the top tier has been fully professional since the 2018-19 season."),
    W('nwsl', "National Women's Soccer League", 'domestic_league', 'usa', 1, 2013, "The top women's league in the United States. It has no promotion or relegation, and the season ends with playoffs.", None),
    W('liga-f', "Liga F", 'domestic_league', 'spain', 1, None, "Spain's top women's division, branded Liga F from 2022-23.", None),
])
save('competitions', comps)

pl = load('players')


def P(id, name, full, nat, pos, retired, style, bio, born):
    return {"id": id, "name": name, "full_name": full, "nationality_id": nat, "position": pos, "current_club_id": None, "is_retired": retired,
            "playing_style": style, "bio": bio, "birth_date": born, "career": [], "women": True, "source": EDSRC, "as_of": "2025-26"}


upsert(pl, [
    P('alexia-putellas', 'Alexia Putellas', 'Alexia Putellas Segura', 'spain', 'CM', False, 'Creative midfielder who scores as well as creates, comfortable on either side of the ball.', "Won the Ballon d'Or Féminin in 2021 and 2022. A long-time Barcelona player and Spain international.", '1994-02-04'),
    P('aitana-bonmati', 'Aitana Bonmatí', 'Aitana Bonmatí Conca', 'spain', 'CM', False, 'Midfielder who dictates tempo and finds space between the lines.', "Won the Ballon d'Or Féminin in 2023 and 2024. A Barcelona player and a member of Spain's 2023 World Cup-winning squad.", '1998-01-18'),
    P('ada-hegerberg', 'Ada Hegerberg', 'Ada Martine Stolsmo Hegerberg', 'norway', 'ST', False, 'Penalty-box striker with a quick finish and strong movement.', "The first winner of the Ballon d'Or Féminin, in 2018. Norwegian international.", '1995-07-10'),
    P('sam-kerr', 'Sam Kerr', 'Samantha May Kerr', 'australia', 'ST', False, 'Powerful, athletic striker who is dangerous in the air and in behind.', "Australia's record international goalscorer and a prolific scorer in the NWSL and the Women's Super League.", '1993-09-10'),
    P('marta', 'Marta', 'Marta Vieira da Silva', 'brazil', 'SS', False, 'Left-footed dribbler and creator who plays between the lines.', "Named FIFA World Player of the Year six times, and a leading scorer in Women's World Cup history.", '1986-02-19'),
    P('lucy-bronze', 'Lucy Bronze', 'Lucy Bronze', 'england', 'FB', False, 'Attacking right-back who overlaps and arrives late in the box.', 'A long-serving England international and Euro 2022 winner.', '1991-10-28'),
    P('megan-rapinoe', 'Megan Rapinoe', 'Megan Anna Rapinoe', 'usa', 'W', True, 'Left-sided winger and set-piece taker.', "Won the Women's World Cup with the United States in 2015 and 2019, and retired in 2024.", '1985-07-05'),
])
save('players', pl)

hi = load('history')
dates = {'fa-founded': (10, 26), 'sheffield-fc': (10, 24), 'fa-cup-first': (3, 16), 'first-international': (11, 30), 'football-league': (9, 8),
         'fifa-founded': (5, 21), 'world-cup-1930': (7, 13), 'maracanazo': (7, 16), 'miracle-of-bern': (7, 4), 'munich-1958': (2, 6),
         'celtic-1967': (5, 25), 'united-1968': (5, 29), 'pl-founded': (8, 15), 'bosman-1995': (12, 15), 'istanbul-2005': (5, 25),
         'germany-2014': (7, 8), 'wc-2022': (12, 18), 'spain-euro-2024': (7, 14), 'psg-2025': (5, 31), 'city-treble-2023': (6, 10),
         'isl-2014': (10, 12), 'wc-1974': (7, 7), 'brazil-1970': (6, 21), 'brazil-1958': (6, 29), 'maradona-1986': (6, 29)}
for e in hi:
    if e['id'] in dates:
        e['month'], e['day'] = dates[e['id']]
HSRC = "Widely documented historical record; cross-check against FIFA/UEFA/federation archives"


def H(id, y, era, title, summary, comps=None, md=None):
    d = {"id": id, "year": y, "era": era, "category": "womens-football", "title": title, "summary": summary,
         "related_club_ids": [], "related_competition_ids": comps or [], "source": HSRC, "as_of": "2026-12"}
    if md:
        d["month"], d["day"] = md
    return d


upsert(hi, [
    H('dick-kerr-1920', 1920, 'early-international', "Dick, Kerr Ladies draw a huge crowd", "A women's match at Goodison Park on Boxing Day 1920 drew a crowd widely reported at around 53,000, showing how popular the women's game had become.", None, (12, 26)),
    H('fa-ban-1921', 1921, 'early-international', "The FA bans women's football from its clubs' grounds", "In December 1921 the English FA told its member clubs to refuse their grounds to women's matches. The ban lasted until 1971.", None, (12, 5)),
    H('wwc-1991', 1991, 'total-football', "The first FIFA Women's World Cup", "Played in China in 1991, with the United States beating Norway in the final.", ['womens-world-cup'], (11, 30)),
    H('wsl-2011', 2011, 'global', "The Women's Super League launches", "England's top women's league began in 2011; its top tier has been fully professional since 2018-19.", ['wsl']),
    H('ballon-dor-feminin-2018', 2018, 'global', "The first Ballon d'Or Féminin", "Norway's Ada Hegerberg won the first women's Ballon d'Or in December 2018.", None, (12, 3)),
    H('euro-2022-women', 2022, 'global', "England win Women's Euro 2022", "England beat Germany 2-1 after extra time in front of a record crowd at Wembley to win their first major women's title.", ['womens-euros'], (7, 31)),
    H('wwc-2023', 2023, 'global', "Spain win the Women's World Cup", "Spain beat England 1-0 in the 2023 final in Sydney to win their first Women's World Cup.", ['womens-world-cup'], (8, 20)),
])
save('history', hi)
print('ok: lessons', len(out), 'glossary', len(gl), 'players', len(pl), 'history', len(hi))
