// Numbers exactly as the website's JavaScript reads and writes them.
//
// A save is JSON written by JavaScript. Every number in it is an IEEE double, and the website signs the
// save with a checksum over the numbers' JSON text (save.ts, cloudSum). So the Steam client must turn
// the same text into the same double, and the same double into the same text, bit for bit, on every
// runtime it ships on. .NET's own double.Parse and ToString("R") are correctly rounded on .NET Core
// but have not always been on the Mono runtime Unity uses, so neither is trusted here: both directions
// are done exactly with BigInteger arithmetic. Slower, and only used on save boundaries.
//
// Rules this keeps (shared/vectors/numbers.json holds both editions to them):
// - Parse: decimal text to the nearest double, ties to even (ECMAScript StringToNumber).
// - Format: the shortest digits that read back as the same double, laid out as Number.prototype.toString
//   does (exponent from 1e21 up and below 1e-6, "-0" written as "0", as JSON.stringify writes it).
// - No arithmetic on progression values happens here at all: the Steam client never adds to a balance.
using System;
using System.Globalization;
using System.Numerics;
using System.Text;

namespace AscendantDao.Crossplay
{
    public static class JsNumber
    {
        static readonly BigInteger Ten = new BigInteger(10);

        /// <summary>Parse a JSON number token to the double JavaScript would make of it.</summary>
        public static double Parse(string text)
        {
            int i = 0;
            bool neg = false;
            if (i < text.Length && (text[i] == '-' || text[i] == '+')) { neg = text[i] == '-'; i++; }
            var digits = new StringBuilder();
            int exp10 = 0;
            bool seenPoint = false;
            for (; i < text.Length; i++)
            {
                char c = text[i];
                if (c >= '0' && c <= '9') { digits.Append(c); if (seenPoint) exp10--; }
                else if (c == '.' && !seenPoint) seenPoint = true;
                else break;
            }
            if (i < text.Length && (text[i] == 'e' || text[i] == 'E'))
            {
                i++;
                int sign = 1;
                if (i < text.Length && (text[i] == '-' || text[i] == '+')) { sign = text[i] == '-' ? -1 : 1; i++; }
                long e = 0;
                for (; i < text.Length && text[i] >= '0' && text[i] <= '9'; i++) e = Math.Min(100000, e * 10 + (text[i] - '0'));
                exp10 += (int)(sign * e);
            }
            if (i != text.Length || digits.Length == 0) throw new FormatException("Not a number: " + text);
            var d = BigInteger.Parse(digits.ToString(), CultureInfo.InvariantCulture);
            double v = FromDecimal(d, exp10);
            return neg ? -v : v;
        }

        /// <summary>The nearest double to d × 10^e10 (d ≥ 0), ties to even.</summary>
        public static double FromDecimal(BigInteger d, int e10)
        {
            if (d.IsZero) return 0.0;
            if (e10 > 400) return double.PositiveInfinity;
            if (e10 < -400 - 20 - (int)Math.Ceiling(BigInteger.Log10(d))) return 0.0;
            if (e10 >= 0) return RoundToDouble(d * BigInteger.Pow(Ten, e10), 0);
            var den = BigInteger.Pow(Ten, -e10);
            // Enough quotient bits for 53 of mantissa, a rounding bit, and a sticky bit from the rest.
            int shift = Math.Max(0, (int)(BitLength(den) - BitLength(d)) + 66);
            var q = BigInteger.DivRem(d << shift, den, out var r);
            var n = (q << 1) | (r.IsZero ? BigInteger.Zero : BigInteger.One);
            return RoundToDouble(n, -shift - 1);
        }

        /// <summary>The nearest double to n × 2^e (n &gt; 0), ties to even, subnormals and infinity included.</summary>
        static double RoundToDouble(BigInteger n, int e)
        {
            long len = BitLength(n);
            long lead = len - 1 + e;
            if (lead > 1023) return double.PositiveInfinity;
            long keep = lead >= -1022 ? 53 : 53 - (-1022 - lead);
            if (keep <= 0)
            {
                // Below half the smallest subnormal rounds to zero; between half and it, to it.
                if (keep < 0) return 0.0;
                // keep == 0: the value is in [2^-1075, 2^-1074): half or more of the smallest subnormal.
                bool aboveHalf = n != BigInteger.One << (int)(len - 1);
                return aboveHalf ? double.Epsilon : 0.0;
            }
            long drop = len - keep;
            BigInteger m;
            if (drop <= 0) m = n << (int)(-drop);
            else
            {
                m = n >> (int)drop;
                var rem = n - (m << (int)drop);
                var half = BigInteger.One << (int)(drop - 1);
                int cmp = rem.CompareTo(half);
                if (cmp > 0 || (cmp == 0 && !m.IsEven)) m += 1;
                // Rounding up into the next binade. A subnormal that rounds up to 2^52 needs nothing:
                // its bits read as the smallest normal number, which is what it became.
                if (keep == 53 && BitLength(m) > 53)
                {
                    m >>= 1;
                    drop++;
                    if (keep == 53 && lead + 1 > 1023) return double.PositiveInfinity;
                }
            }
            long binExp = e + drop; // value = m × 2^binExp
            long bits;
            if (keep == 53)
            {
                long biased = binExp + 52 + 1023;
                if (biased >= 2047) return double.PositiveInfinity;
                bits = (biased << 52) | ((long)(ulong)(m - (BigInteger.One << 52)));
            }
            else bits = (long)(ulong)m; // subnormal: binExp is -1074
            return BitConverter.Int64BitsToDouble(bits);
        }

        static long BitLength(BigInteger n)
        {
            if (n.Sign <= 0) return 0;
            var bytes = n.ToByteArray();
            int top = bytes.Length - 1;
            while (top > 0 && bytes[top] == 0) top--;
            int b = bytes[top];
            int bits = 0;
            while (b > 0) { bits++; b >>= 1; }
            return top * 8L + bits;
        }

        /// <summary>The double as JSON.stringify writes it.</summary>
        public static string Format(double v)
        {
            if (double.IsNaN(v) || double.IsInfinity(v)) return "null";
            if (v == 0) return "0";
            bool neg = v < 0;
            if (neg) v = -v;
            // v = num / den exactly.
            long raw = BitConverter.DoubleToInt64Bits(v);
            long expBits = (raw >> 52) & 0x7FF;
            long frac = raw & 0xFFFFFFFFFFFFFL;
            BigInteger mant = expBits == 0 ? new BigInteger(frac) : new BigInteger(frac | (1L << 52));
            int e2 = expBits == 0 ? -1074 : (int)expBits - 1075;
            BigInteger num = e2 >= 0 ? mant << e2 : mant;
            BigInteger den = e2 >= 0 ? BigInteger.One : BigInteger.One << -e2;
            // n: 10^(n-1) <= v < 10^n.
            int n = (int)Math.Floor(Math.Log10(v)) + 1;
            while (Compare(num, den, n - 1) < 0) n--;
            while (Compare(num, den, n) >= 0) n++;
            string digits = null;
            for (int p = 1; p <= 17; p++)
            {
                // q = round(v × 10^(p-n)), ties to even.
                BigInteger a = num, b = den;
                if (p - n >= 0) a *= BigInteger.Pow(Ten, p - n); else b *= BigInteger.Pow(Ten, n - p);
                var q = BigInteger.DivRem(a, b, out var r);
                int c = (r * 2).CompareTo(b);
                if (c > 0 || (c == 0 && !q.IsEven)) q += 1;
                int nn = n;
                if (q == BigInteger.Pow(Ten, p)) { q = BigInteger.Pow(Ten, p - 1); nn = n + 1; }
                if (FromDecimal(q, nn - p) == v)
                {
                    digits = q.ToString(CultureInfo.InvariantCulture).TrimEnd('0');
                    n = nn;
                    break;
                }
            }
            if (digits == null) throw new InvalidOperationException("No round trip for " + v.ToString("R", CultureInfo.InvariantCulture));
            return (neg ? "-" : "") + Layout(digits, n);
        }

        /// <summary>Compare num/den with 10^k.</summary>
        static int Compare(BigInteger num, BigInteger den, int k)
        {
            return k >= 0 ? num.CompareTo(den * BigInteger.Pow(Ten, k)) : (num * BigInteger.Pow(Ten, -k)).CompareTo(den);
        }

        /// <summary>Number::toString's layout of digits s with the point after n digits.</summary>
        static string Layout(string s, int n)
        {
            int k = s.Length;
            if (k <= n && n <= 21) return s + new string('0', n - k);
            if (0 < n && n <= 21) return s.Substring(0, n) + "." + s.Substring(n);
            if (-6 < n && n <= 0) return "0." + new string('0', -n) + s;
            int e = n - 1;
            string es = (e >= 0 ? "+" : "-") + Math.Abs(e).ToString(CultureInfo.InvariantCulture);
            return k == 1 ? s + "e" + es : s.Substring(0, 1) + "." + s.Substring(1) + "e" + es;
        }
    }
}
