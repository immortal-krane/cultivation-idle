import { SUPPORTER_CHECKOUT } from '../../platform/supporter';
import { useState } from 'react';
import {
  DATA_WE_STORE,
  LEGAL_SECTIONS,
  NO_TRACKING_NOTE,
  OPERATOR,
  OPERATOR_INCOMPLETE,
  SUBPROCESSORS,
  isPlaceholder,
  type LegalSection,
} from '../../data/legal';
import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';

function Operator({ value }: { value: string }) {
  return isPlaceholder(value) ? <span className="warning-text">{value}</span> : <>{value}</>;
}

function Contact() {
  return isPlaceholder(OPERATOR.email) ? (
    <span className="warning-text">{OPERATOR.email}</span>
  ) : (
    <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
  );
}

export function LegalPage() {
  const [section, setSection] = useState<LegalSection>('privacy');
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="policies" size={32} />}
        title="Policies"
        subtitle={`How this game handles your data, what you agree to by playing, and how to reach a human. Last updated ${OPERATOR.lastUpdated}.`}
      />
      {OPERATOR_INCOMPLETE && (
        <section className="panel col mb-4">
          <strong className="warning-text">These policies are not finished.</strong>
          <span className="muted text-sm">
            Anything marked TODO still needs the operator’s real details. Fill them in at <code>src/data/legal.ts</code> before
            telling players that these policies apply.
          </span>
        </section>
      )}
      <div className="tabs" role="tablist" aria-label="Policy sections">
        {LEGAL_SECTIONS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={section === t.id}
            className={section === t.id ? 'active' : ''}
            onClick={() => setSection(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <LegalBody section={section} />
    </div>
  );
}

export function LegalBody({ section }: { section: LegalSection }) {
  if (section === 'privacy') return <Privacy />;
  if (section === 'storage') return <Storage />;
  if (section === 'terms') return <Terms />;
  if (section === 'payments') return <Payments />;
  return <Accessibility />;
}

function Privacy() {
  return (
    <section className="panel col">
      <h2 className="h3">Privacy</h2>
      <p className="muted">
        This game is run by <Operator value={OPERATOR.name} />. If you have a question about your data, write to <Contact />.
        {OPERATOR.address ? ` Postal address: ${OPERATOR.address}.` : ''}
        {OPERATOR.companyNumber ? ` Company number: ${OPERATOR.companyNumber}.` : ''}
      </p>

      <h3 className="h4">What is stored, and why</h3>
      <div className="legal-table" role="table" aria-label="Data stored by the game">
        <div role="row" className="legal-row legal-head">
          <span role="columnheader">What</span>
          <span role="columnheader">Where</span>
          <span role="columnheader">Why</span>
          <span role="columnheader">Kept for</span>
        </div>
        {DATA_WE_STORE.map((row) => (
          <div role="row" className="legal-row" key={row.what}>
            <span role="cell">{row.what}</span>
            <span role="cell" className="muted">{row.where}</span>
            <span role="cell" className="muted">
              {row.why} <span className="faint">{row.basis}</span>
            </span>
            <span role="cell" className="muted">{row.keptFor}</span>
          </div>
        ))}
      </div>
      <p className="muted text-sm">
        The game asks for nothing else: no real name, no address, no date of birth, no payment details. The only name it knows
        is the cultivator name you invent.
      </p>

      <h3 className="h4">Who else can see it</h3>
      <ul className="mod-list">
        {SUBPROCESSORS.map((p) => (
          <li key={p.name}>
            <strong>{p.name}</strong>: {p.role}.{' '}
            <a href={p.link} target="_blank" rel="noreferrer noopener">
              Their privacy policy
            </a>
          </li>
        ))}
      </ul>
      <p className="muted">{NO_TRACKING_NOTE}</p>

      <h3 className="h4">Your rights</h3>
      <ul className="mod-list">
        <li>See a copy of your data. Settings, Saves tab, exports your full save in one click.</li>
        <li>Correct anything wrong. Most of it you can change in game.</li>
        <li>
          Delete it. Settings, Account tab, deletes your cloud save immediately. To erase the account and its email as well, write
          to <Contact />.
        </li>
        <li>Object to processing, or ask us to restrict it.</li>
        <li>
          Complain if you think your data has been handled badly. In Canada that is the Office of the Privacy Commissioner
          of Canada, at <a href="https://www.priv.gc.ca/" target="_blank" rel="noreferrer noopener">priv.gc.ca</a>. Elsewhere
          it is your own national authority.
        </li>
      </ul>
      <p className="muted text-sm">
        Requests are answered within 30 days, at no charge, which is the limit PIPEDA sets. Players in the UK and the EU have
        the same rights under the GDPR, and they are honoured the same way.
      </p>

      <h3 className="h4">Which law applies</h3>
      <p className="muted">
        The operator is in Canada, so this policy follows PIPEDA, Canada’s federal privacy law. Because anyone can open the
        game, requests from players under the GDPR in the UK and the EU are treated the same way. Supabase and Cloudflare may
        store data outside Canada, including in the United States and the EU, where local authorities can in principle compel
        access. If that matters to you, play without an account: nothing then leaves your own browser.
      </p>

      <h3 className="h4">Email</h3>
      <p className="muted">
        The only emails sent are the ones you ask for: confirming an account and resetting a password. There is no newsletter
        and no marketing, so there is nothing to unsubscribe from, in line with Canada’s anti-spam law.
      </p>

      <h3 className="h4">Security</h3>
      <p className="muted">
        Passwords are hashed by Supabase and cannot be read by anyone, the operator included. Saves sit behind row level
        security, so an account can only read and write its own row. The site is served over HTTPS.
      </p>

      <h3 className="h4">Children</h3>
      <p className="muted">
        The game is not aimed at children under 13 and does not knowingly collect their data. If you are below the age at
        which you can agree to this yourself, ask a parent or guardian first.
      </p>

      <h3 className="h4">Changes</h3>
      <p className="muted">If this policy changes, the date at the top changes with it.</p>
    </section>
  );
}

function Storage() {
  return (
    <section className="panel col">
      <h2 className="h3">Cookies and browser storage</h2>
      <p className="muted">
        This game sets no cookies. It does use your browser’s local storage, and only for things the game cannot work without:
      </p>
      <ul className="mod-list">
        <li>Your sign-in token, so you stay signed in.</li>
        <li>Your save, so your cultivator survives a refresh and works offline.</li>
        <li>Your sound, music and motion settings.</li>
        <li>Small conveniences: how you sort your storage ring, and the spirit root you were dealt before your cultivator is born.</li>
        <li>If you agreed to share anonymous play statistics, the date the last one was sent, so it goes once a day.</li>
      </ul>
      <p className="muted">
        All of that is either strictly necessary for a service you asked for, or something you chose, so no consent banner is
        required and you will not see one. The anonymous play statistics are asked for once in the game, and stay off until you
        say yes.
      </p>
      <p className="muted text-sm">
        You can clear everything from your browser settings, or with Hard reset in Settings, Saves tab. Clearing storage while
        signed out deletes a local-only save for good.
      </p>
    </section>
  );
}

function Terms() {
  return (
    <section className="panel col">
      <h2 className="h3">Terms of use</h2>
      <p className="muted">
        By playing <strong>{OPERATOR.service}</strong> you agree to these terms, which are governed by the law of{' '}
        <Operator value={OPERATOR.jurisdiction} />.
      </p>

      <h3 className="h4">The deal</h3>
      <ul className="mod-list">
        <li>The game is free to play. The one thing for sale is the optional Supporter Pack, and there is no advertising.</li>
        <li>You need an account only for cloud saves. You can play without one.</li>
        <li>One person, one account. Do not share or sell an account.</li>
      </ul>

      <h3 className="h4">Fair play</h3>
      <ul className="mod-list">
        <li>Do not attack the service, its host or its database, and do not try to read another player’s data.</li>
        <li>Do not point automated or abusive traffic at the servers.</li>
        <li>Editing your own save is your business, but a broken game is then yours to keep.</li>
        <li>An account used to attack the service or harm other players can be closed.</li>
      </ul>

      <h3 className="h4">No promises about availability</h3>
      <p className="muted">
        This is a hobby project, provided as it is. It may go offline, lose data, change or end at any time. If a save matters
        to you, export a backup. So far as the law allows, the operator is not liable for lost saves, lost time or other
        damage.
      </p>

      <h3 className="h4">Ownership</h3>
      <p className="muted">
        The game’s code, text and artwork belong to <Operator value={OPERATOR.name} />. Your cultivator is yours to enjoy, but
        it lives inside the game and grants no ownership of anything else.
      </p>

      <h3 className="h4">Ending it</h3>
      <p className="muted">
        Stop whenever you like, delete your save in game, and ask for the account itself to be erased by writing to <Contact />.
      </p>
    </section>
  );
}

function Payments() {
  if (SUPPORTER_CHECKOUT) return <SupporterPayments />;
  return (
    <section className="panel col">
      <h2 className="h3">Payments and refunds</h2>
      <p className="muted">
        There is nothing to pay for. The game sells no items, no currency, no subscriptions and no advantages, so there is
        nothing to refund. Spirit stones are earned in game, have no money value, cannot be bought and cannot be cashed out.
      </p>
      <p className="muted">
        If paid features are ever added, a refund policy will appear here before anything is sold, including how to cancel and
        how long a refund takes.
      </p>
    </section>
  );
}

/** The policy once the Supporter Pack is on sale (platform/supporter.ts, SUPPORTER_CHECKOUT). */
function SupporterPayments() {
  return (
    <section className="panel col">
      <h2 className="h3">Payments and refunds</h2>
      <p className="muted">
        The one thing for sale is the Supporter Pack: a single payment, not a subscription. It sells no power and no currency. Spirit
        stones are earned in game, have no money value, cannot be bought and cannot be cashed out.
      </p>
      <p className="muted">
        Stripe sells it as the merchant of record. They take the payment, add any sales tax or VAT where you live, and send the
        receipt. The game never sees your card or billing details.
      </p>
      <p className="muted">
        Refunds: ask within 14 days of buying by writing to <Contact /> with the email on your receipt, and you get the whole payment
        back. A refund closes the pack again; nothing in your saves is lost.
      </p>
    </section>
  );
}

function Accessibility() {
  return (
    <section className="panel col">
      <h2 className="h3">Accessibility</h2>
      <p className="muted">The target is WCAG 2.1 AA. What is in place today:</p>
      <ul className="mod-list">
        <li>Text and interface colours are held to AA contrast by an automated check.</li>
        <li>Everything works from the keyboard, with a visible focus ring and a skip link to the content.</li>
        <li>Dialogs trap focus, close with Escape, and hand focus back where it came from.</li>
        <li>Form controls have real labels, and progress bars report their value.</li>
        <li>Animation follows your system’s reduced motion setting, and can be turned off in Settings, Sound and motion tab.</li>
        <li>Icons that carry meaning have text alternatives. Decorative ones are hidden from screen readers.</li>
      </ul>
      <p className="muted">
        Known gaps: the game is dense and number heavy, and some panels are hard going on a small screen. If something blocks
        you, write to <Contact /> and it will be treated as a bug, not a nice to have.
      </p>
    </section>
  );
}
