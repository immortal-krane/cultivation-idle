import { useState } from 'react';
import { ITEMS } from '../../data/items';
import { MASTERS, MAX_DISCIPLES, TAKE_DISCIPLE_REALM } from '../../data/lineage';
import { GRADUATE_MIN_REALM } from '../../data/ownSect';
import { REALMS, realmTitle } from '../../data/realms';
import { ROOT_GRADES } from '../../data/roots';
import {
  canTakeDisciples,
  currentMaster,
  daysUntilGuidance,
  guidanceReady,
  masterBlocker,
  teachBlocker,
} from '../../engine/systems/lineage';
import { graduateBlocker } from '../../engine/systems/ownSect';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { useGame } from '../useGame';

export function LineagePage() {
  const game = useGame();
  const s = game.state;
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="lineage" size={32} />}
        title="Master and Disciple"
        subtitle="A master gives you a shortcut you did not earn and a debt you did. Disciples cost you time and hand back understanding."
      />

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      <div className="section-title">Your master</div>
      {currentMaster(s) ? <HasMaster onMessage={setMessage} /> : <FindMaster />}

      <div className="section-title">Your disciples</div>
      <Disciples onMessage={setMessage} />
    </div>
  );
}

function FindMaster() {
  const game = useGame();
  const s = game.state;
  return (
    <div className="grid">
      {MASTERS.map((m) => {
        const blocked = masterBlocker(s, m.id);
        return (
          <section key={m.id} className={`card${blocked ? ' locked' : ''}`}>
            <div className="spread">
              <strong>{m.name}</strong>
              <span className="muted text-sm">{m.title}</span>
            </div>
            <span className="muted text-sm">{m.description}</span>
            <ModifierList modifiers={m.modifiers} />
            {m.gift && (
              <span className="gold text-sm">
                Gives you {ITEMS[m.gift]?.name ?? 'a scroll'} on the first day.
              </span>
            )}
            <span className="faint text-xs">
              Favour: {m.favour.name}. {m.favour.description}
            </span>
            {blocked ? (
              <span className="muted text-sm">{blocked}</span>
            ) : (
              <ConfirmButton
                className="primary"
                question={`Bow to ${m.name}? You may have only one master, and leaving later is remembered.`}
                confirm="Bow"
                onConfirm={() => game.takeMaster(m.id)}
              >
                Ask to be taken in
              </ConfirmButton>
            )}
          </section>
        );
      })}
    </div>
  );
}

function HasMaster({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const m = currentMaster(s)!;
  const ready = guidanceReady(s);

  return (
    <div className="two-col">
      <section className="panel col">
        <div className="spread">
          <h3>{m.name}</h3>
          <span className="muted text-sm">{m.title}</span>
        </div>
        <span className="muted text-sm">{m.description}</span>
        <ModifierList modifiers={m.modifiers} />
        <div className="kv detail-3">
          <span>Guidance received</span>
          <span>{s.lineage.guidanceCount}</span>
        </div>
        <ConfirmButton
          className="danger small"
          question={`Leave ${m.name}? They will not take you back, your karma suffers, and so does your Dao Heart.`}
          confirm="Leave"
          onConfirm={() => game.leaveMaster()}
        >
          Leave your master
        </ConfirmButton>
      </section>

      <section className="panel col">
        <h3>Guidance</h3>
        {ready ? (
          <>
            <span className="muted text-sm">They have time for you.</span>
            <button className="primary" onClick={() => onMessage(game.askGuidance() ?? '')}>
              Ask for guidance
            </button>
          </>
        ) : (
          <span className="muted">
            Not yet. <strong>{daysUntilGuidance(s)}</strong> days before they will sit with you again.
          </span>
        )}

        <div className="section-title">The favour</div>
        <span className="muted text-sm">
          <strong>{m.favour.name}.</strong> {m.favour.description}
        </span>
        {s.lineage.favourUsed ? (
          <span className="faint text-sm">
            {s.lineage.favourArmed ? 'Called in, and waiting to be spent.' : 'Already spent.'}
          </span>
        ) : (
          <ConfirmButton
            question={`Call in ${m.name}'s favour? You may do this once, ever.`}
            confirm="Call it in"
            onConfirm={() => onMessage(game.callMasterFavour() ?? '')}
          >
            Call in the favour
          </ConfirmButton>
        )}
      </section>
    </div>
  );
}

function Disciples({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;

  if (!canTakeDisciples(s)) {
    return (
      <section className="panel col">
        <p className="muted">
          Nobody kneels to a cultivator who is still climbing. Reach {realmTitle(TAKE_DISCIPLE_REALM)} and
          they will start finding their way to your door.
        </p>
      </section>
    );
  }

  return (
    <div className="two-col">
      <div className="col stack-4">
        {s.lineage.disciples.length === 0 && (
          <section className="panel col">
            <span className="muted">You have taken nobody on. Up to {MAX_DISCIPLES}.</span>
          </section>
        )}
        {s.lineage.disciples.map((d) => {
          const blocked = teachBlocker(s, d.uid);
          return (
            <section key={d.uid} className="card">
              <div className="spread">
                <strong>{d.name}</strong>
                <span className="muted text-sm">{REALMS[d.realm]?.name ?? '—'}</span>
              </div>
              <div className="kv detail-2">
                <span>Talent</span>
                <span>{ROOT_GRADES[d.grade].name}</span>
                <span>Lessons given</span>
                <span>{d.taughtCount}</span>
              </div>
              <Bar
                kind="violet"
                value={d.progress}
                max={1}
                label={`Toward ${REALMS[d.realm + 1]?.name ?? 'the next step'}`}
                ariaLabel={`${d.name} progress`}
              />
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <button className="primary" onClick={() => onMessage(game.teachDisciple(d.uid) ?? '')}>
                  Teach {d.name}
                </button>
              )}
              <GraduateButton uid={d.uid} name={d.name} />
              <ConfirmButton
                className="small danger"
                question={`Send ${d.name} away? They will not come back.`}
                confirm="Send them away"
                onConfirm={() => game.dismissDisciple(d.uid)}
              >
                Send away
              </ConfirmButton>
            </section>
          );
        })}
      </div>

      <section className="panel col">
        <h3>At your door</h3>
        <span className="muted text-sm">
          They come and go. Leave them standing and others will take their place.
        </span>
        {s.lineage.candidates.length === 0 && <span className="muted">Nobody today.</span>}
        {s.lineage.candidates.map((c) => (
          <div key={c.uid} className="card">
            <div className="spread">
              <strong>{c.name}</strong>
              <span className="muted text-sm">{ROOT_GRADES[c.grade].name}</span>
            </div>
            <button
              className="small primary"
              disabled={s.lineage.disciples.length >= MAX_DISCIPLES}
              onClick={() => game.takeDisciple(c.uid)}
            >
              Take {c.name} on
            </button>
          </div>
        ))}
        {s.lineage.disciples.length >= MAX_DISCIPLES && (
          <span className="muted text-sm">You have as many as you can teach properly.</span>
        )}
      </section>
    </div>
  );
}

/**
 * Sending a disciple to the sect you founded (systems/ownSect.ts). Shown once it means something:
 * after they have broken through under you, or once you have a sect for them to join.
 */
function GraduateButton({ uid, name }: { uid: number; name: string }) {
  const game = useGame();
  const s = game.state;
  const d = s.lineage.disciples.find((x) => x.uid === uid);
  if (!d || (!s.ownSect.founded && d.realm < GRADUATE_MIN_REALM)) return null;
  const blocked = graduateBlocker(s, uid);
  if (blocked) return <span className="muted text-sm">{blocked}</span>;
  return (
    <ConfirmButton
      className="small"
      question={`Send ${name} to ${s.ownSect.name}? They join it as one of its disciples, loyal and as far along as you taught them, and their place at your side opens for someone new.`}
      confirm="Send them to the sect"
      onConfirm={() => game.graduateDisciple(uid)}
    >
      Send to {s.ownSect.name}
    </ConfirmButton>
  );
}
