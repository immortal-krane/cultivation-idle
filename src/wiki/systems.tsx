import { REGIONS } from '../data/combat';
import { PACES } from '../data/cycles';
import { DAO_LEVEL_NAMES, DAO_ORDER, DAOS, MAX_DAO_LEVEL } from '../data/daos';
import { REGION_MAP } from '../data/map';
import { CORE_GRADES, FOUNDATION_GRADES, REALMS, realmTitle, SOUL_STRENGTHS } from '../data/realms';
import { SECLUSION_TERMS } from '../data/seclusion';
import { SECTS } from '../data/sects';
import { SKILLS } from '../data/skills';
import { describeModifier } from '../ui/format';
import { Scroll } from './parts';

/** The systems page of the wiki (src/wiki/wikiPages.ts): how the long road works, system by system. */

const ALIGNMENT = { righteous: 'Righteous', neutral: 'Neutral', demonic: 'Demonic' } as const;
const SKILL_KIND = { gathering: 'Gathering', artisan: 'Crafting', passive: 'Practice' } as const;

const sectRegion = (sectId: string) => {
  const m = REGION_MAP.find((r) => r.heldBy === sectId);
  return m ? (REGIONS.find((r) => r.id === m.id)?.name ?? '') : '';
};

export function Systems() {
  return (
    <>
      <p className="wiki-lede">How the long road works, one system at a time. Each list here is read from the game itself.</p>
      <nav aria-label="On this page" className="wiki-toc">
        <ul>
          <li><a href="#realms">The realms</a></li>
          <li><a href="#cultivation">Cultivation</a></li>
          <li><a href="#grades">Breakthrough grades</a></li>
          <li><a href="#seclusion">Closed-door seclusion</a></li>
          <li><a href="#dao">The Dao</a></li>
          <li><a href="#professions">Professions</a></li>
          <li><a href="#sects">Sects</a></li>
        </ul>
      </nav>

      <h2 id="realms">The realms</h2>
      <p>
        Cultivation climbs a ladder of {REALMS.length} realms: nine in the mortal world, then the immortal ranks above them.
        Each realm is divided into levels or stages and ends in a breakthrough. A realm also sets how long you live; reaching
        the next one buys more years.
      </p>
      <Scroll label="The realms">
        <table>
          <caption>Every realm, in order</caption>
          <thead>
            <tr>
              <th scope="col">Realm</th>
              <th scope="col">Divided into</th>
              <th scope="col">Lifespan</th>
              <th scope="col">What it is</th>
            </tr>
          </thead>
          <tbody>
            {REALMS.map((r) => (
              <tr key={r.id}>
                <th scope="row">{realmTitle(r.index)}</th>
                <td>
                  {r.stageNames.length} {r.stageNames[0].startsWith('Level') ? 'levels' : 'stages'}
                </td>
                <td>{r.lifespan.toLocaleString('en')} years</td>
                <td>{r.flavor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h2 id="cultivation">Cultivation</h2>
      <p>
        Meditating circulates qi around a route through your meridians, and every lap adds qi to the level you are on. A full
        level must be stabilised before you move on, and the last level of a realm ends in a breakthrough attempt. Your pace
        sets how hard you drive it:
      </p>
      <ul>
        {Object.values(PACES).map((p) => (
          <li key={p.id}>
            <strong>{p.name}</strong>: {p.description}
          </li>
        ))}
      </ul>
      <p>
        Your spirit root, your manual and how well they match decide most of your speed. Opening acupoints on the Meridians
        page, a better abode, and the time of day and season add to it.
      </p>

      <h2 id="grades">Breakthrough grades</h2>
      <p>
        Three breakthroughs are graded: the one into {REALMS[2].name}, the one into {REALMS[3].name} and the one into{' '}
        {REALMS[4].name}. The grade you get is yours for the rest of that life, and it is decided the moment you break
        through, by how well you prepared. Purity, no flaws in your base and a good breakthrough chance all raise it, and so
        does luck. Each grade also carries into the next: a strong Foundation helps the Core, and a strong Core helps the
        Soul.
      </p>

      <h3>Foundation</h3>
      <p>
        Decided by your breakthrough chance, your qi purity, your luck and any flaws in your base. A cracked foundation slows
        everything after it.
      </p>
      <Scroll label="Foundation grades">
        <table>
          <caption>Foundation grades, worst first</caption>
          <thead>
            <tr>
              <th scope="col">Grade</th>
              <th scope="col">For the rest of this life</th>
            </tr>
          </thead>
          <tbody>
            {FOUNDATION_GRADES.map((g) => (
              <tr key={g.id}>
                <th scope="row">{g.name}</th>
                <td>{g.cultivationPct === 0 ? 'No bonus or penalty' : describeModifier('cultivationPct', g.cultivationPct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h3>Golden Core</h3>
      <p>
        Your foundation condenses into a core. Decided by your qi purity, your Foundation grade, your luck, your
        breakthrough chance and any flaws. The core sets how fast you cultivate and how much qi you can hold.
      </p>
      <Scroll label="Golden Core grades">
        <table>
          <caption>Golden Core grades, best first</caption>
          <thead>
            <tr>
              <th scope="col">Grade</th>
              <th scope="col">For the rest of this life</th>
            </tr>
          </thead>
          <tbody>
            {CORE_GRADES.map((g) => (
              <tr key={g.id}>
                <th scope="row">{g.name}</th>
                <td>{g.modifiers.length ? g.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ') : 'No bonus or penalty'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h3>Nascent Soul</h3>
      <p>
        The soul that opens its eyes in your dantian. Decided by your Golden Core grade, your Dao Heart, your qi purity, your
        luck and any flaws. A strong soul guards you in body and mind.
      </p>
      <Scroll label="Nascent Soul grades">
        <table>
          <caption>Nascent Soul grades, best first</caption>
          <thead>
            <tr>
              <th scope="col">Grade</th>
              <th scope="col">For the rest of this life</th>
            </tr>
          </thead>
          <tbody>
            {SOUL_STRENGTHS.map((g) => (
              <tr key={g.id}>
                <th scope="row">{g.name}</th>
                <td>{g.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>
      <p>
        You can see your grades on the Character page. Circulating at a gentle pace and guiding qi into resonance raise
        purity. Forcing your way to the next level before your base is stable leaves a flaw in it, and every flaw lowers
        the grade.
      </p>

      <h2 id="seclusion">Closed-door seclusion</h2>
      <p>
        Seal the door for a fixed term and cultivate faster, at the cost of doing nothing else while the world moves on.
        Before you seal it, choose what the term is for: <strong>seeking insight</strong> pays the term’s insight into your
        Dao when it ends, and <strong>cultivating qi</strong> runs faster still but pays no insight. Breaking the seal early
        keeps only a share of what you were owed and costs Dao Heart.
      </p>
      <Scroll label="Seclusion terms">
        <table>
          <caption>The terms</caption>
          <thead>
            <tr>
              <th scope="col">Term</th>
              <th scope="col">Length</th>
              <th scope="col">Seeking insight</th>
              <th scope="col">Cultivating qi</th>
            </tr>
          </thead>
          <tbody>
            {SECLUSION_TERMS.map((t) => (
              <tr key={t.id}>
                <th scope="row">{t.name}</th>
                <td>{t.days.toLocaleString('en')} days</td>
                <td>Cultivation ×{t.cultivationMult}, and insight when it ends</td>
                <td>Cultivation ×{t.qiMult}, no insight</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h2 id="dao">The Dao</h2>
      <p>
        A Dao is a principle you come to understand rather than a skill you practise. Each has {MAX_DAO_LEVEL} levels, from{' '}
        {DAO_LEVEL_NAMES[1]} to {DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}, and every level is a permanent bonus. Insight comes from
        contemplating it, from seclusion, and from doing the things it is about.
      </p>
      <Scroll label="The Daos">
        <table>
          <caption>The Daos</caption>
          <thead>
            <tr>
              <th scope="col">Dao</th>
              <th scope="col">What it is</th>
              <th scope="col">Also grows from</th>
            </tr>
          </thead>
          <tbody>
            {DAO_ORDER.map((id) => (
              <tr key={id}>
                <th scope="row">{DAOS[id].name}</th>
                <td>{DAOS[id].description}</td>
                <td>{DAOS[id].passiveSource}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h2 id="professions">Professions</h2>
      <p>
        Professions are levelled by doing them, and each opens on its own page as soon as you could do something useful in
        it. Gathering feeds crafting, and crafting feeds everything else.
      </p>
      <Scroll label="Professions">
        <table>
          <caption>The professions</caption>
          <thead>
            <tr>
              <th scope="col">Profession</th>
              <th scope="col">Kind</th>
              <th scope="col">What it is</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(SKILLS).map((s) => (
              <tr key={s.id}>
                <th scope="row">{s.name}</th>
                <td>{SKILL_KIND[s.kind]}</td>
                <td>{s.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>

      <h2 id="sects">Sects</h2>
      <p>
        Joining a sect gives you missions, a treasury to spend contribution in, and a bonus that grows with your rank. Each
        sect has an alignment, and your karma decides which will have you. Leaving one costs you.
      </p>
      <Scroll label="Sects">
        <table>
          <caption>The great sects</caption>
          <thead>
            <tr>
              <th scope="col">Sect</th>
              <th scope="col">Alignment</th>
              <th scope="col">Known for</th>
              <th scope="col">Holds</th>
            </tr>
          </thead>
          <tbody>
            {SECTS.map((s) => (
              <tr key={s.id}>
                <th scope="row">{s.name}</th>
                <td>{ALIGNMENT[s.alignment]}</td>
                <td>
                  {s.specialty}. “{s.motto}”
                </td>
                <td>{sectRegion(s.id) || '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>
    </>
  );
}
