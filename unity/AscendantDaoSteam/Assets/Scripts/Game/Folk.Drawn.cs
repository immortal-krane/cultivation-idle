// For the tour's pictures of pages (PlacesTour.Asks.cs) and for nothing else: a page that the engine has told already is drawn as a player has it. Nobody's game calls this.
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public sealed partial class Folk
    {
        /// <summary>False when another page is open, or when it is a board game's, which has a table of its own.</summary>
        internal bool Drawn(JsonValue p, string came, string who)
        {
            if (busy || page != null || keeper.Hud.MenuOpen || p["board"] != null) return false;
            Open(p, new Thing { kind = "spot", id = who, at = walker.transform.position }, came ?? "", ""); return true;
        }

        internal void Undrawn() { page = null; keeper.Hud.CloseAll(); }
    }
}
