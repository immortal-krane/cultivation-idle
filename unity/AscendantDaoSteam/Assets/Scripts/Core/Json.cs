// A JSON tree that behaves like JavaScript's JSON.parse and JSON.stringify, for the save.
//
// Why not JsonUtility or Newtonsoft: the Steam client must hand the website back the save it was
// given with every value it does not understand untouched, and sign it with the website's checksum,
// which is taken over JSON.stringify's exact text. That needs three JavaScript behaviours a .NET
// serializer does not have:
// - property order: integer-like keys ("0", "41") first in ascending order, then the rest in the
//   order they were added (ECMAScript OrdinaryOwnPropertyKeys);
// - numbers as JavaScript doubles (JsNumber);
// - strings escaped as JSON.stringify escapes them, lone surrogates included.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace AscendantDao.Crossplay
{
    public enum JsonKind { Null, Bool, Number, String, Array, Object }

    public sealed class JsonValue
    {
        public JsonKind Kind { get; private set; }
        public bool Bool { get; private set; }
        public double Number { get; private set; }
        public string String { get; private set; }
        public List<JsonValue> Items { get; private set; }
        // Insertion order is kept here; JavaScript's order is applied when keys are listed.
        readonly List<string> keys;
        readonly Dictionary<string, JsonValue> map;

        JsonValue(JsonKind kind)
        {
            Kind = kind;
            if (kind == JsonKind.Array) Items = new List<JsonValue>();
            if (kind == JsonKind.Object) { keys = new List<string>(); map = new Dictionary<string, JsonValue>(StringComparer.Ordinal); }
        }

        public static readonly JsonValue Null = new JsonValue(JsonKind.Null);
        public static JsonValue Of(bool b) { return new JsonValue(JsonKind.Bool) { Bool = b }; }
        public static JsonValue Of(double n) { return new JsonValue(JsonKind.Number) { Number = n }; }
        public static JsonValue Of(string s) { return s == null ? Null : new JsonValue(JsonKind.String) { String = s }; }
        public static JsonValue NewArray() { return new JsonValue(JsonKind.Array); }
        public static JsonValue NewObject() { return new JsonValue(JsonKind.Object); }

        public bool IsObject { get { return Kind == JsonKind.Object; } }
        public bool IsArray { get { return Kind == JsonKind.Array; } }

        /// <summary>A property, or null when there is none (or this is not an object).</summary>
        public JsonValue this[string key]
        {
            get { JsonValue v; return map != null && map.TryGetValue(key, out v) ? v : null; }
            set
            {
                if (map == null) throw new InvalidOperationException("Not an object.");
                if (!map.ContainsKey(key)) keys.Add(key);
                map[key] = value ?? Null;
            }
        }

        public bool Has(string key) { return map != null && map.ContainsKey(key); }

        public void Remove(string key)
        {
            if (map == null || !map.Remove(key)) return;
            keys.Remove(key);
        }

        /// <summary>Keys in JavaScript's own order.</summary>
        public IEnumerable<string> Keys
        {
            get
            {
                if (map == null) yield break;
                var index = new List<KeyValuePair<uint, string>>();
                foreach (var k in keys) { uint n; if (IsArrayIndex(k, out n)) index.Add(new KeyValuePair<uint, string>(n, k)); }
                index.Sort((a, b) => a.Key.CompareTo(b.Key));
                foreach (var p in index) yield return p.Value;
                foreach (var k in keys) { uint n; if (!IsArrayIndex(k, out n)) yield return k; }
            }
        }

        static bool IsArrayIndex(string k, out uint n)
        {
            n = 0;
            if (k.Length == 0 || k.Length > 10) return false;
            if (k.Length > 1 && k[0] == '0') return false;
            foreach (char c in k) if (c < '0' || c > '9') return false;
            ulong v = ulong.Parse(k, CultureInfo.InvariantCulture);
            if (v >= 4294967295UL) return false;
            n = (uint)v;
            return true;
        }

        public string AsString() { return Kind == JsonKind.String ? String : null; }
        public double? AsNumber() { return Kind == JsonKind.Number && !double.IsNaN(Number) && !double.IsInfinity(Number) ? (double?)Number : null; }

        public JsonValue DeepCopy()
        {
            switch (Kind)
            {
                case JsonKind.Array:
                    var a = NewArray();
                    foreach (var i in Items) a.Items.Add(i.DeepCopy());
                    return a;
                case JsonKind.Object:
                    var o = NewObject();
                    foreach (var k in Keys) o[k] = this[k].DeepCopy();
                    return o;
                default:
                    return this;
            }
        }

        // ---------------------------------------------------------------- writing

        /// <summary>JSON.stringify(value).</summary>
        public string Stringify() { var sb = new StringBuilder(); Write(sb, false); return sb.ToString(); }

        /// <summary>JSON.stringify with every object's keys sorted (save.ts, sortedJson).</summary>
        public string StringifySorted() { var sb = new StringBuilder(); Write(sb, true); return sb.ToString(); }

        void Write(StringBuilder sb, bool sorted)
        {
            switch (Kind)
            {
                case JsonKind.Null: sb.Append("null"); break;
                case JsonKind.Bool: sb.Append(Bool ? "true" : "false"); break;
                case JsonKind.Number: sb.Append(JsNumber.Format(Number)); break;
                case JsonKind.String: Quote(sb, String); break;
                case JsonKind.Array:
                    sb.Append('[');
                    for (int i = 0; i < Items.Count; i++) { if (i > 0) sb.Append(','); Items[i].Write(sb, sorted); }
                    sb.Append(']');
                    break;
                case JsonKind.Object:
                    sb.Append('{');
                    var ks = new List<string>(Keys);
                    // The sorted copy is built by inserting keys in sorted order into a new object, so an
                    // integer-like key still goes first: sorting cannot beat JavaScript's own key order.
                    if (sorted) { ks.Sort(string.CompareOrdinal); ks = new List<string>(Reordered(ks)); }
                    bool first = true;
                    foreach (var k in ks)
                    {
                        if (!first) sb.Append(',');
                        first = false;
                        Quote(sb, k);
                        sb.Append(':');
                        map[k].Write(sb, sorted);
                    }
                    sb.Append('}');
                    break;
            }
        }

        static IEnumerable<string> Reordered(List<string> inserted)
        {
            var o = NewObject();
            foreach (var k in inserted) o[k] = Null;
            return o.Keys;
        }

        static void Quote(StringBuilder sb, string s)
        {
            sb.Append('"');
            for (int i = 0; i < s.Length; i++)
            {
                char c = s[i];
                switch (c)
                {
                    case '"': sb.Append("\\\""); continue;
                    case '\\': sb.Append("\\\\"); continue;
                    case '\b': sb.Append("\\b"); continue;
                    case '\f': sb.Append("\\f"); continue;
                    case '\n': sb.Append("\\n"); continue;
                    case '\r': sb.Append("\\r"); continue;
                    case '\t': sb.Append("\\t"); continue;
                }
                if (c < 0x20) { sb.Append("\\u").Append(((int)c).ToString("x4", CultureInfo.InvariantCulture)); continue; }
                if (char.IsHighSurrogate(c))
                {
                    if (i + 1 < s.Length && char.IsLowSurrogate(s[i + 1])) { sb.Append(c).Append(s[i + 1]); i++; continue; }
                    sb.Append("\\u").Append(((int)c).ToString("x4", CultureInfo.InvariantCulture));
                    continue;
                }
                if (char.IsLowSurrogate(c)) { sb.Append("\\u").Append(((int)c).ToString("x4", CultureInfo.InvariantCulture)); continue; }
                sb.Append(c);
            }
            sb.Append('"');
        }

        // ---------------------------------------------------------------- reading

        /// <summary>JSON.parse(text).</summary>
        public static JsonValue Parse(string text)
        {
            int i = 0;
            var v = ReadValue(text, ref i);
            SkipWs(text, ref i);
            if (i != text.Length) throw new FormatException("Unexpected text after JSON at " + i);
            return v;
        }

        static void SkipWs(string s, ref int i) { while (i < s.Length && (s[i] == ' ' || s[i] == '\t' || s[i] == '\n' || s[i] == '\r')) i++; }

        static JsonValue ReadValue(string s, ref int i)
        {
            SkipWs(s, ref i);
            if (i >= s.Length) throw new FormatException("Unexpected end of JSON");
            char c = s[i];
            if (c == '{')
            {
                i++;
                var o = NewObject();
                SkipWs(s, ref i);
                if (s[i] == '}') { i++; return o; }
                while (true)
                {
                    SkipWs(s, ref i);
                    string k = ReadString(s, ref i);
                    SkipWs(s, ref i);
                    if (s[i++] != ':') throw new FormatException("Expected : at " + i);
                    o[k] = ReadValue(s, ref i);
                    SkipWs(s, ref i);
                    if (s[i] == ',') { i++; continue; }
                    if (s[i] == '}') { i++; return o; }
                    throw new FormatException("Expected , or } at " + i);
                }
            }
            if (c == '[')
            {
                i++;
                var a = NewArray();
                SkipWs(s, ref i);
                if (s[i] == ']') { i++; return a; }
                while (true)
                {
                    a.Items.Add(ReadValue(s, ref i));
                    SkipWs(s, ref i);
                    if (s[i] == ',') { i++; continue; }
                    if (s[i] == ']') { i++; return a; }
                    throw new FormatException("Expected , or ] at " + i);
                }
            }
            if (c == '"') return Of(ReadString(s, ref i));
            if (s.Length - i >= 4 && string.CompareOrdinal(s, i, "true", 0, 4) == 0) { i += 4; return Of(true); }
            if (s.Length - i >= 5 && string.CompareOrdinal(s, i, "false", 0, 5) == 0) { i += 5; return Of(false); }
            if (s.Length - i >= 4 && string.CompareOrdinal(s, i, "null", 0, 4) == 0) { i += 4; return Null; }
            int start = i;
            while (i < s.Length && "+-0123456789.eE".IndexOf(s[i]) >= 0) i++;
            if (i == start) throw new FormatException("Unexpected character at " + i);
            return Of(JsNumber.Parse(s.Substring(start, i - start)));
        }

        static string ReadString(string s, ref int i)
        {
            if (s[i] != '"') throw new FormatException("Expected a string at " + i);
            i++;
            var sb = new StringBuilder();
            while (true)
            {
                char c = s[i++];
                if (c == '"') return sb.ToString();
                if (c != '\\') { sb.Append(c); continue; }
                char e = s[i++];
                switch (e)
                {
                    case '"': sb.Append('"'); break;
                    case '\\': sb.Append('\\'); break;
                    case '/': sb.Append('/'); break;
                    case 'b': sb.Append('\b'); break;
                    case 'f': sb.Append('\f'); break;
                    case 'n': sb.Append('\n'); break;
                    case 'r': sb.Append('\r'); break;
                    case 't': sb.Append('\t'); break;
                    case 'u': sb.Append((char)int.Parse(s.Substring(i, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture)); i += 4; break;
                    default: throw new FormatException("Bad escape at " + i);
                }
            }
        }
    }
}
