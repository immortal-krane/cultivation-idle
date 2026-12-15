// Which drawing level a PC starts on, before the player has picked one: High for a graphics card of its
// own with 6 GB or more, Lighter for everything else (graphics built into the processor, small or old
// cards, anything unknown). Measured 2026-12-15 on a Radeon 780M at 1600 x 900: High 55 frames a second,
// under the 60 floor; Lighter 121.
using System.Text.RegularExpressions;

namespace AscendantDao.Crossplay
{
    public static class FirstDrawing
    {
        // Memory alone cannot tell: built-in graphics report the PC's shared memory (the 780M says 16 GB).
        const int EnoughMB = 5800; // a 6 GB card reports a little under 6144
        static readonly Regex Own = new Regex(@"\b(NVIDIA|GeForce|Quadro|Radeon RX|Radeon Pro|Radeon VII|Arc (Pro )?[AB]\d{2,3})\b", RegexOptions.IgnoreCase);
        // Early Ryzen processors call their built-in graphics "Radeon RX Vega 10"; the cards are Vega 56 and 64.
        static readonly Regex BuiltIn = new Regex(@"\bVega (3|6|7|8|9|10|11)\b", RegexOptions.IgnoreCase);

        public static bool Lighter(string card, int memoryMB)
        {
            string name = Regex.Replace(card ?? "", @"\((TM|R)\)", "", RegexOptions.IgnoreCase);
            return !Own.IsMatch(name) || BuiltIn.IsMatch(name) || memoryMB < EnoughMB;
        }
    }
}
