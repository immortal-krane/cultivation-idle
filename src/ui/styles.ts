// The game's stylesheets, in the order they are laid down, all in the one file the page opens with
// (Root.tsx brings this in before anything else; main.tsx adds the last four). The pages themselves
// are fetched later (ui/lazyPart.tsx), and a stylesheet that came with one would land after index.css
// and win over rules it has always lost to. A new stylesheet for a page belongs in this list
// (styles.test.ts). The walk keeps its own, as it always has.
import './layout.css';
import './fx/fx.css';
import './story.css';
import './pages/world.css';
import '../wiki/content.css';
import './pages/creation.css';
import './pages/ring.css';
import './pages/overview.css';
import './pages/cultivation.css';
import './statSum.css';
import './roadSwitch.css';
import './pages/seat.css';
import './cultivatorFigure.css';
import './saves/saves.css';
import './pages/profession.css';
import './tribulation.css';
import './auth/auth.css';
