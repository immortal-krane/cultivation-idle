// A save on the disk that a power cut, a full disk or a crash in the middle of a write cannot take away.
//
// Written beside the old one first, pushed to the disk, then swapped in one step; the one before it stays
// as <name>.bak. Reading: a file that is cut short or not a save is put aside as <name>.damaged and the one
// before it is opened. A file that is there but cannot be opened (another program holds it) is not damage:
// nothing is touched and the caller is told.
using System;
using System.IO;
using System.Text;
using System.Threading;

namespace AscendantDao.Crossplay
{
    public enum SaveRead { None, Good, Recovered, Damaged }

    public static class SaveFile
    {
        static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);

        public static bool Exists(string path) { return File.Exists(path) || File.Exists(path + ".bak"); }

        public static void Write(string path, string text)
        {
            var tmp = path + ".tmp";
            var bytes = Utf8.GetBytes(text);
            using (var f = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None)) { f.Write(bytes, 0, bytes.Length); f.Flush(true); }
            Patiently(() => { if (File.Exists(path)) File.Replace(tmp, path, path + ".bak", true); else File.Move(tmp, path); });
        }

        /// <summary>The newest copy `good` accepts. Throws IOException when the file is there and cannot be opened.</summary>
        public static JsonValue Read(string path, Func<JsonValue, bool> good, out SaveRead how)
        {
            how = SaveRead.None;
            if (!Exists(path)) return null;
            var v = One(path, good);
            if (v != null) { how = SaveRead.Good; return v; }
            v = One(path + ".bak", good);
            how = v != null ? SaveRead.Recovered : SaveRead.Damaged;
            if (v == null) return null;
            // Put the damaged one aside, so the next write does not push it over the good copy.
            Patiently(() =>
            {
                if (File.Exists(path)) { File.Copy(path, path + ".damaged", true); File.Copy(path + ".bak", path, true); }
                else File.Copy(path + ".bak", path);
            });
            return v;
        }

        static JsonValue One(string path, Func<JsonValue, bool> good)
        {
            if (!File.Exists(path)) return null;
            string text = null;
            Patiently(() => text = File.ReadAllText(path, Utf8));
            try { var v = JsonValue.Parse(text); return v != null && good(v) ? v : null; }
            catch (Exception) { return null; }
        }

        /// <summary>A virus scanner or a backup program can hold a file for a moment.</summary>
        static void Patiently(Action act)
        {
            for (int i = 0; ; i++)
            {
                try { act(); return; }
                catch (Exception e) when (i < 5 && (e is IOException || e is UnauthorizedAccessException)) { Thread.Sleep(40 << i); }
            }
        }
    }
}
