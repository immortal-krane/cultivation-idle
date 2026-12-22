import { useEffect, useState } from 'react';
import { markUpdatesRead, updateUnread, UPDATES } from './updatesSeen';

/**
 * The version, and what each update changed (the roadmap's version and update log), written from
 * the devlogs (npm run updates). The newest is open and marked when this device has not read it.
 */
export function UpdatesSection() {
  const [unread] = useState(updateUnread);
  useEffect(() => {
    markUpdatesRead();
  }, []);
  const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <section className="panel col">
      <div className="spread wrap">
        <h2 className="h3">Version and updates</h2>
        <span className="faint text-xs">
          Version {__APP_VERSION__} · built {day(__BUILD_DATE__)}
        </span>
      </div>
      {UPDATES.slice(0, 12).map((u, i) => (
        <details key={`${u.date}-${u.title}`}>
          <summary style={{ cursor: 'pointer' }}>
            <strong>{u.title}</strong> <span className="faint text-xs">· {day(u.date)}</span>
            {i === 0 && unread && <span className="tag gold"> New</span>}
            {i === 0 && !unread && <span className="faint text-xs"> · the latest</span>}
          </summary>
          <div className="col stack-1 update-body">
            {u.intro && <span className="muted text-sm">{u.intro}</span>}
            {u.sections.map((sec) => (
              <div key={sec.heading} className="col" style={{ gap: 2 }}>
                <span className="text-sm gold">{sec.heading}</span>
                <ul className="update-items">
                  {sec.items.map((it, k) => (
                    <li key={k} className="text-sm">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {u.next && <span className="faint text-xs">Next up: {u.next}</span>}
          </div>
        </details>
      ))}
    </section>
  );
}
