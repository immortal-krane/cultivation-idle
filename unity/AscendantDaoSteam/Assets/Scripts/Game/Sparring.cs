// Local Foothills practice. Health belongs to this bout only. No account,
// loot or progression code runs when a practice round ends.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(80)]
    public sealed class Sparring : MonoBehaviour
    {
        public enum Phase { Waiting, Fighting, Victory, Defeat, Left }
        public Phase State { get; private set; }
        public int Health { get; private set; }
        public int RivalHealth { get; private set; }
        public int Misses { get; private set; }
        public int Evaded { get; private set; }
        public Walker Rival { get; private set; }
        public float Gap => Vector3.Distance(player.transform.position, Rival.transform.position);
        public bool Finished => State != Phase.Waiting && State != Phase.Fighting;
        Walker player;
        float nextAttack;
        bool playerSwing, rivalSwing;
        const string Cut = "SwordCut1";
        const int Full = 100;
        /// <summary>How many blows end it for the rival, and how many for the player. 0: as in the practice yard, three and four.</summary>
        internal int toWin, toLose;
        /// <summary>No words of its own on the screen: whoever began it says what is to be said (FriendlyBout.cs).</summary>
        internal bool quiet;
        static int Blow(int blows, int plain) { return blows > 0 ? Mathf.CeilToInt(Full / (float)blows) : plain; }
        internal Material qi;
        LineRenderer flash;
        float fadeAt;

        public void Begin(Walker hero, Walker opponent)
        {
            player = hero;
            if (flash) flash.enabled = false;
            player.controls.World.Enable();
            Rival = opponent;
            playerSwing = rivalSwing = false;
            Health = RivalHealth = Full;
            Misses = Evaded = 0;
            State = Phase.Waiting;
            Rival.Sheath(false);
            Rival.figure.BeginLoop("Idle", 0);
            Rival.steerTo = null;
        }

        void Update()
        {
            if (!player || !Rival || Finished) return;
            if (State == Phase.Waiting)
            {
                if (!player.Drawn || player.figure.Busy) return;
                State = Phase.Fighting;
                nextAttack = Time.time + .85f;
            }
            if (Gap > 16) { Finish(Phase.Left); return; }
            var delta = player.transform.position - Rival.transform.position;
            delta.y = 0;
            bool busy = Rival.figure.Busy;
            float spacing = player.riding ? 2.05f : 1.55f;
            Rival.steerTo = null;
            if (!busy && delta.sqrMagnitude > .001f)
            {
                Rival.transform.rotation = Quaternion.RotateTowards(Rival.transform.rotation,
                    Quaternion.LookRotation(delta), 420 * Time.deltaTime);
                if (delta.magnitude > spacing + .08f) Rival.steerTo = player.transform.position;
                else if (Time.time >= nextAttack)
                {
                    Rival.figure.Once(Cut, .1f, .8f);
                    nextAttack = Time.time + 1.65f;
                }
            }
        }

        // Resolve the contact frame once per swing, after animation and both
        // controllers have advanced. Moving away during windup avoids the hit.
        static bool Contact(Figure figure, ref bool spent)
        {
            if (figure.TargetClip != Cut) { spent = false; return false; }
            // The hand is behind the body during the windup. The forward
            // sweep crosses the opponent in the last third of SwordCut1.
            if (spent || figure.Through(Cut) < .68f) return false;
            spent = true;
            return true;
        }

        static bool InReach(Walker a, Walker b)
        {
            var delta = b.transform.position - a.transform.position;
            if (Mathf.Abs(delta.y) > 1 || delta.sqrMagnitude > 2.8f * 2.8f) return false;
            delta.y = 0;
            if (Vector3.Dot(a.transform.forward, delta.normalized) < .45f) return false;
            var point = a.transform.position + Vector3.up * 1.1f;
            if (Physics.Linecast(point, b.transform.position + Vector3.up * 1.1f, out var hit,
                FollowCamera.Solid, QueryTriggerInteraction.Ignore))
                return hit.transform.IsChildOf(b.transform);
            return true;
        }

        void LateUpdate()
        {
            if (flash && flash.enabled)
            {
                float remaining = Mathf.Clamp01((fadeAt - Time.time) / .17f);
                flash.widthMultiplier = .095f * remaining;
                flash.enabled = remaining > 0;
            }
            if (State != Phase.Fighting) return;
            if (Contact(player.figure, ref playerSwing))
            {
                if (player.Drawn && InReach(player, Rival))
                {
                    Impact(player, Rival);
                    RivalHealth = Mathf.Max(0, RivalHealth - Blow(toWin, 34));
                    if (RivalHealth == 0) { Finish(Phase.Victory); return; }
                    Rival.figure.Once("Flinch", .06f);
                }
                else Misses++;
            }
            if (Contact(Rival.figure, ref rivalSwing))
            {
                if (!InReach(Rival, player)) { Evaded++; return; }
                Impact(Rival, player);
                Health = Mathf.Max(0, Health - Blow(toLose, 25));
                if (Health == 0) { Finish(Phase.Defeat); return; }
                player.figure.Once("Flinch", .06f);
            }
        }

        void Impact(Walker attacker, Walker target)
        {
            if (!qi) return;
            if (!flash)
            {
                flash = gameObject.AddComponent<LineRenderer>();
                flash.sharedMaterial = qi;
                flash.positionCount = 13;
                flash.widthCurve = new AnimationCurve(new Keyframe(0, 0), new Keyframe(.65f, 1), new Keyframe(1, 0));
                flash.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            }
            // Carry the visible qi to the torso even across the mount's neck.
            var start = attacker.sword.position;
            var end = target.transform.position + Vector3.up * (target.riding ? 1.72f : 1.14f);
            var bow = Vector3.up * .36f - attacker.transform.right * .16f;
            for (int i = 0; i < flash.positionCount; i++)
            {
                float t = i / (flash.positionCount - 1f);
                flash.SetPosition(i, Vector3.Lerp(start, end, t) + bow * (4 * t * (1 - t)));
            }
            flash.enabled = true;
            flash.widthMultiplier = .095f;
            fadeAt = Time.time + .17f;
        }

        void Finish(Phase result)
        {
            State = result;
            player.controls.World.Disable();
            Rival.steerTo = null;
            if (result == Phase.Victory) Rival.figure.Once("Kneel", .22f);
            if (result == Phase.Defeat)
            {
                if (player.riding)
                {
                    var away = Vector3.ProjectOnPlane(player.cam.forward, Vector3.up).normalized;
                    player.riding.Leave(player.transform.position + away * 2.4f - player.transform.forward * 1.3f);
                }
                player.figure.Once("Kneel", .22f);
                player.frozen = true;
            }
        }

        void OnGUI()
        {
            if (quiet || !player || !Rival || Route.Flag("-combat-check")) return;
            var style = new GUIStyle(GUI.skin.box) { fontSize = 18, alignment = TextAnchor.MiddleCenter };
            GUI.Box(new Rect((Screen.width - 460) / 2f, 16, 460, 44),
                $"Practice     You {Health} / 100      Rival {RivalHealth} / 100", style);
            string hint = Finished ? State + "     ·     Enter or Start to restart" :
                State == Phase.Waiting ? "E to mount    ·    Draw with Q to begin" : "Strike    ·    Left click or right trigger";
            GUI.Box(new Rect((Screen.width - 460) / 2f, Screen.height - 62, 460, 42), hint, style);
        }
    }
}
