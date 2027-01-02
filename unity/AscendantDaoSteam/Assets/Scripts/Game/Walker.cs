// The cultivator in the street: walking, running, the sword, the camera behind them, and the beast at
// their side.
using UnityEngine;

namespace AscendantDao.Game
{
    [RequireComponent(typeof(CharacterController))]
    // Wakes before Route, which stands the cultivator somewhere in its own Awake.
    [DefaultExecutionOrder(-100)]
    public sealed class Walker : MonoBehaviour
    {
        public Figure figure;
        public Transform sword;      // the jian
        public Transform scabbard;   // stays at the hip
        public float walkSpeed = 2.4f, runSpeed = 6.2f;
        /// <summary>The speeds the walk and the run in the player's model were made for. The dodge changes runSpeed; these stay.</summary>
        const float WalkMade = 2.4f, RunMade = 6.2f;
        /// <summary>On a mount: a trot, and the gallop with the run key (the masterplan's 11.16 m/s).</summary>
        public float trotSpeed = 4.5f, rideSpeed = 11.16f;
        /// <summary>The mount being ridden, or null on foot (Mount.Ride and Mount.Leave set it).</summary>
        [HideInInspector] public Mount riding;
        /// <summary>The looking-round flight: its ordinary and its fast speed, and how high over the ground it goes.</summary>
        public float flySpeed = 12f, flyFast = 30f, flyCeiling = 500f;
        /// <summary>The streamed world, for the ground's height and where it ends. Without it nobody flies.</summary>
        [HideInInspector] public TileStreamer world;
        public bool Flying { get; private set; }
        /// <summary>On the way down to stand: flight ends when the feet touch.</summary>
        public bool Landing { get; private set; }
        Vector3 flight;
        /// <summary>The sword comes from the hip to under their feet before it lifts them: this long, seconds (SwordFlight.cs draws it).</summary>
        public const float Drawing = 0.32f;
        float gather;
        /// <summary>What a dive has won over the ordinary speed, or a climb has cost, metres a second; and how far a town below holds them back, 0 to 1.</summary>
        float won, hush;
        /// <summary>A cliff they touch: which way its face looks, and when they last touched it.</summary>
        Vector3 cliff; float touched = -9f;
        /// <summary>How often they have come down to stand, and how fast the last time, metres a second.</summary>
        public int Touchdowns { get; private set; }
        public float TouchedAt { get; private set; }
        /// <summary>How they are moving through the air, metres a second; nothing on the ground.</summary>
        public Vector3 Flight { get { return Flying ? flight : Vector3.zero; } }
        /// <summary>The figure's own frame, which leans and turns without moving the body.</summary>
        internal Transform Visual { get { return visual; } }
        public Transform cam;
        [HideInInspector] public Controls controls;
        [HideInInspector] public bool frozen;
        /// <summary>Set by the autotest: where to walk to instead of reading the controls.</summary>
        [HideInInspector] public Vector3? steerTo;
        [HideInInspector] public bool steerRun;
        public bool Drawn { get; private set; }
        /// <summary>What the body does while it stands still at some work (Acts.cs): a looping clip's name, or null to rest.</summary>
        [System.NonSerialized] public string pose;
        /// <summary>At work with their hands: the sword stays where it is.</summary>
        [System.NonSerialized] public bool handsFull;
        /// <summary>What is left of their pace under what they carry or climb with, 1 for all of it (Errand.Slips.cs).</summary>
        [System.NonSerialized] public float burden = 1f;
        /// <summary>The water carries them. Only where a place lets one swim (School.Waters.cs); they have no stroke of their own yet and go upright, head and shoulders out.</summary>
        public bool Swimming { get; private set; }
        float weighs = 1f, splash;
        CharacterController body;
        Transform hand, hip;
        Transform leftBoot, rightBoot, leftToe, rightToe, visual;
        Vector3 visualRest;
        float soleOffset;
        internal float GroundOffset { get; private set; }
        string transfer;
        // Gear meshes extend along -Z. The player's sockets use +Y.
        static readonly Quaternion GearRotation = Quaternion.Euler(90f, 0f, 0f);
        float fallSpeed, saying;
        /// <summary>How fast their own legs carry them now, and which way they went last: a run gathers and runs out (Gathered).</summary>
        float pace; Vector3 heading = Vector3.forward; bool led; int bank = 1;
        /// <summary>Metres a second gained and lost in a second: a full run after 0.12 s and at rest in 0.08; a beast is heavier.</summary>
        const float Gather = 52f, RunOut = 78f, GatherRiding = 25f, RunOutRiding = 62f;
        /// <summary>For the checks, to see that they can fail: everything as it was before the run gathered (`-plainmoves`).</summary>
        static bool plain, askedPlain;
        internal static bool Plain { get { if (!askedPlain) { askedPlain = true; plain = Route.Flag("-plainmoves"); } return plain; } }
        /// <summary>A real fall: this fast, and nothing under the feet. Running down a steep hill they leave the ground at every other step, as fast, but never far from it.</summary>
        const float Falling = -8f, Clear = 0.9f;
        bool falling;

        /// <summary>They speak to somebody: their hands go with it for a moment, if they stand and are free.</summary>
        public void Speaks(float seconds = 1.8f) { saying = Time.time + seconds; }

        void Awake()
        {
            body = GetComponent<CharacterController>();
            SetFigure(figure); Breeze.Walks(transform, 0.95f);
        }

        /// <summary>Wear this figure (male or female): the sword and scabbard move to its sockets.</summary>
        public void SetFigure(Figure f)
        {
            if (visual) visual.localPosition = visualRest;
            visual = null;
            soleOffset = 0;
            transfer = null;
            figure = f;
            hand = hip = null;
            if (figure != null)
            {
                hand = Figure.Find(figure.transform, "SwordHand") ?? Figure.Find(figure.transform, "RightHand");
                hip = Figure.Find(figure.transform, "SwordHip") ?? Figure.Find(figure.transform, "Hips");
                leftBoot = Figure.Find(figure.transform, "LeftFoot");
                rightBoot = Figure.Find(figure.transform, "RightFoot");
                leftToe = Figure.Find(figure.transform, "LeftToeBase");
                rightToe = Figure.Find(figure.transform, "RightToeBase");
                if (figure.transform.parent && figure.transform.parent.parent == transform)
                {
                    visual = figure.transform.parent;
                    visualRest = visual.localPosition;
                }
            }
            Sheath(true);
        }

        internal void Sheath(bool sheathed)
        {
            Drawn = !sheathed;
            if (sword == null) return;
            var at = sheathed ? hip : hand;
            if (at == null) return;
            sword.SetParent(at, false);
            sword.localPosition = Vector3.zero;
            sword.localRotation = GearRotation;
            if (!sword.GetComponent<BladeLook>()) sword.gameObject.AddComponent<BladeLook>();
            if (scabbard != null && hip != null)
            {
                scabbard.SetParent(hip, false);
                scabbard.localPosition = Vector3.zero;
                scabbard.localRotation = GearRotation;
            }
        }

        public void ToggleSword()
        {
            // Struck just now: the hand does it as soon as the flinch is over, and the key need not be pressed again.
            if (Flinching && !(handsFull && !Drawn)) { wish = true; wishDrawn = !Drawn; return; }
            if (figure != null && figure.Busy || handsFull && !Drawn) return; // put away for the work, and not drawn till it is laid down
            if (figure == null || hand == null || hip == null || sword == null) return;
            string clip = Drawn ? "SwordSheathe" : "SwordDraw";
            if (figure.Once(clip)) transfer = clip;
            else Sheath(Drawn);
        }

        void OnDisable() { pace = 0f; wish = false; }

        bool wish, wishDrawn;
        bool Flinching { get { return figure != null && figure.Busy && figure.TargetClip == "Flinch"; } }
        /// <summary>The sword asked for in a flinch. Anything else begun since then has taken its place.</summary>
        void Wished()
        {
            if (!wish || Flinching) return;
            wish = false; if (Drawn != wishDrawn && (figure == null || !figure.Busy)) ToggleSword();
        }

        // Evaluate after animation. Contact occurs at different phases for
        // each rig. A skipped frame must still complete the handoff.
        internal void LateUpdate()
        {
            GroundBoots();
            if (transfer == null) return;
            if (figure.TargetClip == transfer)
            {
                float phase = figure.Through(transfer);
                if (phase < (Drawn ? .8f : .48f) && Vector3.Distance(hand.position, hip.position) > .02f) return;
            }
            else if (figure.Busy) { transfer = null; return; }
            Sheath(Drawn);
            transfer = null;
        }

        // Correct the animated model only. The capsule retains its collision skin
        // and the running clip retains its flight phase between contacts.
        void GroundBoots()
        {
            if (!visual || !leftBoot || !rightBoot || !leftToe || !rightToe) return;
            visual.localPosition = visualRest;
            var origin = transform.position;
            GroundOffset = 0;
            if (!Physics.Raycast(origin + Vector3.up * .32f, Vector3.down, out var hit, .65f,
                FollowCamera.Solid, QueryTriggerInteraction.Ignore) || hit.transform.IsChildOf(transform)) return;
            GroundOffset = hit.point.y - origin.y;
            if (riding) { soleOffset = 0; return; }
            float scale = figure.transform.lossyScale.y;
            float heel = Mathf.Min(leftBoot.position.y, rightBoot.position.y) - .112f * scale;
            float toe = Mathf.Min(leftToe.position.y, rightToe.position.y) - .04f * scale;
            float gap = Mathf.Min(heel, toe) - origin.y;
            // At speed use the contact height, not the height of the raised foot.
            if (figure.Has("Run") && figure.Contribution("Run") > .01f) gap = Mathf.Min(gap, .075f * scale);
            // Ease down, but release the offset immediately on landing so a
            // foot descending faster than the smoothing rate cannot sink.
            soleOffset = Mathf.Min(soleOffset + Time.deltaTime * .85f, Mathf.Clamp(gap, -.09f, .13f));
            visual.position += Vector3.up * (GroundOffset - soleOffset);
        }

        /// <summary>The frame they were last set down somewhere else and not walked there: an array, a ferry, a save come back to (Weather.cs).</summary>
        public int Jumped { get; private set; } = -100;

        public void Teleport(Vector3 at, float facingDeg)
        {
            if ((at - transform.position).sqrMagnitude > 30f * 30f) Jumped = Time.frameCount;
            if (body == null) body = GetComponent<CharacterController>();
            body.enabled = false;
            transform.SetPositionAndRotation(at, Quaternion.Euler(0, facingDeg, 0));
            body.enabled = true;
            fallSpeed = 0; falling = false; pace = 0f;
            Flying = Landing = Swimming = Dived = false;
        }

        /// <summary>
        /// Off the ground, or down again (the F key). A way to look round the world while it is built, kept apart from
        /// the flight a player will earn: it costs nothing, asks no realm, and nothing is found or saved in the air.
        /// </summary>
        public bool Fly()
        {
            // Asked again while the sword is still coming, and they still stand: they stay where they are. A landing would be refused in water, and leave them flying on its bed.
            if (Flying && gather > 0f && Physics.Raycast(transform.position + Vector3.up * 0.5f, Vector3.down, 0.9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { Flying = Landing = false; gather = 0f; fallSpeed = 0f; falling = false; return true; }
            if (Flying) { Landing = !Landing; return true; }
            if (world == null || riding != null || Underground.Now != null) return false;
            Flying = true; Landing = Swimming = false; pace = 0f;
            won = hush = 0f; gather = Plain ? 0f : Drawing;
            flight = gather > 0f ? Vector3.zero : Vector3.up * Lift; // clear of the ground at once
            return true;
        }

        /// <summary>
        /// Too low over water to come down any further. Not where something dry lies right under them: a pier's planks or a
        /// low bank stand little more than a metre out of the water, and could never be landed on. Never over molten rock.
        /// </summary>
        static bool NoFooting(Vector3 p, float to)
        {
            float water = Waters.Over(p, out bool hot); if (to >= water + 1.4f) return false;
            return hot || !Physics.Raycast(p + Vector3.up * 0.5f, Vector3.down, out var under, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || under.point.y < water + 0.1f;
        }

        const float Lift = 8f;

        /// <summary>Flight is learnt at Foundation (the owner, 29 December 2026). Off until every early way has been walked: -learnflight turns it on. Only the key asks; the checks call Fly() as ever.</summary>
        public static readonly bool MustLearn = Route.Flag("-learnflight");
        public const int FlightRealm = 2;
        const string NotYet = "You cannot stand on a sword yet. That is learnt at Foundation Establishment.";
        /// <summary>Their realm as it is now (SaveKeeper), or below nought where nobody knows it: then nothing is refused.</summary>
        public System.Func<int> realmNow;
        public bool KnowsFlight { get { if (!MustLearn || realmNow == null) return true; int r = realmNow(); return r < 0 || r >= FlightRealm; } }

        /// <summary>A cliff takes only the speed that went into it: the sword goes on along its face, and does not lean there.</summary>
        static readonly bool heldOnBank = Route.Flag("-heldonbank");
        /// <summary>Slantwise at a bank too steep to go up they stood still against it. They go along it instead, as fast as their way lies along it; whoever walks straight at it still stops.</summary>
        void Along(Vector3 step, Vector3 before)
        {
            float want = step.magnitude; var gone = transform.position - before; gone.y = 0f; if (want < 0.0001f || Vector3.Dot(gone, step) > want * want * 0.5f) return;
            RaycastHit hit; if (!Physics.Raycast(before + step / want * (body.radius + 0.15f) + Vector3.up * 1.2f, Vector3.down, out hit, 2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y > Mathf.Cos(body.slopeLimit * Mathf.Deg2Rad)) return;
            var along = Vector3.Cross(Vector3.up, hit.normal).normalized; float part = Vector3.Dot(along, step); if (Mathf.Abs(part) < want * 0.3f) return;
            var aside = along * part - Vector3.Project(gone, along); if (Vector3.Dot(aside, along * part) > 0f) body.Move(Ashore(aside) + Vector3.down * 0.02f);
        }

        void OnControllerColliderHit(ControllerColliderHit hit)
        {
            if (!Flying || Plain || Mathf.Abs(hit.normal.y) > 0.7f) return;
            var n = hit.normal; n.y = 0f; n.Normalize(); cliff = n; touched = Time.time;
            float into = Vector3.Dot(flight, n); if (into < 0f) flight -= n * into;
        }

        /// <summary>How much of a town lies close below: 0 none, 1 a full street a few storeys down.</summary>
        static float TownBelow(float over)
        {
            var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd == null || !crowd.isActiveAndEnabled) return 0f;
            return Mathf.InverseLerp(6f, 34f, crowd.LiveCount) * Mathf.InverseLerp(60f, 25f, over);
        }

        /// <summary>
        /// A dive gathers speed and a climb spends it, as far as they go forward. Never over the fastest there is: the ground
        /// has to be in before they reach it. Going level it is gone again in a few seconds.
        /// </summary>
        void Weigh(float most, bool forward)
        {
            float dt = Time.deltaTime; if (!forward) { won = Mathf.MoveTowards(won, 0f, dt * 12f); return; }
            won = Mathf.Clamp((won - flight.y * 0.55f * dt) * Mathf.Exp(-0.45f * dt), -0.35f * most, Mathf.Max(0f, flyFast - most));
        }

        void Fly(Vector2 input, bool fast, float rise)
        {
            if (gather > 0f)
            {
                // The sword is on its way under their feet: they wait for it where they are.
                gather -= Time.deltaTime; if (figure != null) figure.Loop("Idle", 0.25f);
                if (gather <= 0f && !Landing) flight = Vector3.up * Lift; return;
            }
            float yaw = cam != null ? cam.eulerAngles.y - FollowCamera.Turned : 0, most = fast ? flyFast : flySpeed;
            var p = transform.position;
            float over = p.y - world.CoarseHeight(p.x, p.z), ahead = most;
            if (!Plain)
            {
                hush = Mathf.MoveTowards(hush, TownBelow(over), Time.deltaTime * 0.6f); most *= 1f - 0.4f * hush;
                Weigh(most, input.sqrMagnitude > 0.01f && !Landing); ahead = most + won;
            }
            var want = Quaternion.Euler(0, yaw, 0) * new Vector3(input.x, 0, input.y) * ahead + Vector3.up * (rise * most * 0.6f);
            if (rise != 0) Landing = false;
            if (Landing)
            {
                // Fast while high, gentle at the last.
                RaycastHit hit;
                float left = Physics.Raycast(p + Vector3.up * 0.5f, Vector3.down, out hit, 700f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? hit.distance : over;
                want = new Vector3(want.x * 0.3f, -Mathf.Clamp(left * 1.2f, 3f, 40f), want.z * 0.3f);
            }
            if (Time.time - touched < 0.15f) { float into = Vector3.Dot(want, cliff); if (into < 0f) want -= cliff * into; }
            want = Within(want, 5f, 110f);
            flight = Vector3.Lerp(flight, want, 1 - Mathf.Exp(-4 * Time.deltaTime));
            var step = flight * Time.deltaTime;
            // The world ends where its tiles do; and where a tile is still on its way there is nothing to land on.
            // They are slowed long before it (Within); this is the last of it, and leaves them the way along the border.
            if (world.Has(p))
            {
                if (!world.Has(p + new Vector3(step.x, 0, 0) * 8f)) step.x = 0;
                if (!world.Has(p + new Vector3(0, 0, step.z) * 8f)) step.z = 0;
                if (!world.Has(p + new Vector3(step.x, 0, step.z) * 8f)) step.x = step.z = 0;
            }
            if (step.y < 0 && NoFooting(p, p.y + step.y)) { step.y = 0; Landing = false; } // nobody comes down on water
            if (over > flyCeiling && step.y > 0 || !world.Ready && over < 30f && step.y < 0) step.y = 0;
            if (input.sqrMagnitude > 0.01f && new Vector2(want.x, want.z).sqrMagnitude > 0.25f)
                transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.Euler(0, Mathf.Atan2(want.x, want.z) * Mathf.Rad2Deg, 0), 1 - Mathf.Exp(-6 * Time.deltaTime));
            body.Move(step);
            // Coming down onto something, on purpose or by holding the down key: standing again.
            if (step.y < 0 && body.isGrounded) { Flying = Landing = false; fallSpeed = 0; falling = false; TouchedAt = -flight.y; Touchdowns++; }
            if (figure != null) figure.Loop("Idle", 0.25f);
        }

        void Update()
        {
            Wished();
            Vector2 input = Vector2.zero;
            bool run = false;
            float rise = 0;
            if (steerTo.HasValue)
            {
                var d = steerTo.Value - transform.position;
                d.y = 0;
                if (d.magnitude > 0.4f)
                {
                    var local = cam != null ? Quaternion.Inverse(Quaternion.Euler(0, cam.eulerAngles.y - FollowCamera.Turned, 0)) * d.normalized : d.normalized;
                    input = new Vector2(local.x, local.z);
                }
                run = steerRun;
            }
            else if (!frozen && controls != null && controls.World.enabled)
            {
                input = controls.Move.ReadValue<Vector2>();
                run = controls.Run.IsPressed();
                rise = controls.Rise.ReadValue<float>();
                if (controls.Fly.WasPressedThisFrame()) { if (!Flying && !KnowsFlight) { var folk = Folk.Here; if (folk != null && folk.keeper != null) folk.keeper.Hud.Toast(NotYet, 4f); } else if (Flying || !Hunts.Pinned()) Fly(); }
                if (controls.Draw.WasPressedThisFrame() && !handsFull) ToggleSword();
            }
            if (input.sqrMagnitude > 1) input.Normalize();
            if (Flying) { Fly(input, run, rise); return; }
            float yaw = cam != null ? cam.eulerAngles.y - FollowCamera.Turned : 0;
            var move = Quaternion.Euler(0, yaw, 0) * new Vector3(input.x, 0, input.y);
            bool landed = body.isGrounded && falling, sinks = body.velocity.y < Falling * 0.5f; // one caught between two rocks is not grounded, and does not fall either
            falling = !body.isGrounded && sinks && (falling || fallSpeed < Falling && !Physics.Raycast(transform.position + Vector3.up * 0.3f, Vector3.down, 0.3f + Clear, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore));
            float want = move.magnitude * (riding != null ? (run ? rideSpeed : trotSpeed) : (run ? runSpeed : walkSpeed)); float rises = Swims(rise); weighs = steerTo.HasValue ? 1f : Mathf.MoveTowards(weighs, burden, Time.deltaTime * 1.5f); // whoever is led, as in a fight, is as fast as ever
            if (riding == null) want *= weighs * (Swimming ? Afloat.Pace : 1f); float speed = Gathered(want);
            if (want > 0.01f) heading = move.normalized;
            if (move.sqrMagnitude > 0.0004f)
            {
                var face = Quaternion.LookRotation(move.normalized, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, face, 1 - Mathf.Exp(-12 * Time.deltaTime));
            }
            if (Swimming) { fallSpeed = rises; falling = false; } else fallSpeed = body.isGrounded ? -2f : fallSpeed - 20f * Time.deltaTime;
            var step = heading * speed * Time.deltaTime;
            step = Within(step, 2.5f, 6f); speed *= 1f - Turned; want *= 1f - Turned; if (speed > 0f) step = Ashore(step);
            var before = transform.position; body.Move(step + Vector3.up * (fallSpeed * Time.deltaTime)); if (speed > 0.5f && !Swimming && !falling && !heldOnBank) Along(step, before);
            if (figure != null && riding != null)
            {
                // Mount fits the lower body to the moving saddle after animation.
                figure.Loop("Idle", 0.2f);
            }
            else if (figure != null)
            {
                // Which clip by what they want: a run that is only gathering is a run already, and one that runs out is at rest.
                if (want > 0.1f) figure.Yield();
                else if (landed && !figure.Busy) figure.Settle("JumpLand", 0.08f, 0.35f, 1.5f);
                // At the pace that keeps a planted foot where it was put: the clips are made for these speeds (unity/tools/player-gaits.mjs) at the model's own size.
                float pace = speed / Mathf.Max(0.1f, figure.transform.lossyScale.y);
                if (Swimming) { figure.Loop(want > 0.1f ? "Walk" : "Idle", 0.35f, want > 0.1f ? 0.55f : 1f); if (want > 0.1f && (splash -= Time.deltaTime) < 0f) { splash = 0.85f; HandSound.Play(HandSound.Of.Plop, 0.14f, 0.8f); } }
                else if (falling && figure.Has("JumpAir")) figure.Loop("JumpAir", 0.2f);
                else if (want > 3.5f) figure.Loop("Run", 0.18f, Mathf.Clamp(pace / RunMade, 0.5f, 1.6f), figure.TargetClip == "Walk");
                else if (want > 0.1f) figure.Loop("Walk", 0.18f, Mathf.Clamp(pace / WalkMade, 0.3f, 1.8f), figure.TargetClip == "Run");
                else if (pose == null && !Drawn && Time.time < saying && figure.Has("Talk")) figure.Loop("Talk", 0.3f);
                else figure.Loop(pose != null && !Drawn && figure.Has(pose) ? pose : figure.Has("Idle") ? "Idle" : Drawn && figure.Has("SwordReady") ? "SwordReady" : "Stand", 0.25f); // a disciple in a friendly bout has no "Idle"
            }
        }

        /// <summary>Whether the water carries them now, and how fast it lifts or lets them down. It is only asked where there is such a water by them.</summary>
        float Swims(float rise)
        {
            var p = transform.position; if (riding != null || !School.Swims(p)) { Swimming = Dived = false; return 0f; }
            bool hot; float deep = Waters.Over(p, out hot) - p.y; bool now = !hot && Afloat.Lifts(deep, Waters.Wade, Swimming); if (now && !Swimming) { splash = 0f; if (Drawn) Sheath(true); HandSound.Play(HandSound.Of.Splash, 0.35f, 0.8f); }
            Swimming = now; float lies = now ? Afloat.Rise(deep) : 0f; if (!now || !School.Dives(p)) { Dived = false; return lies; }
            // Down while the key for it is held, the one that takes a flyer down; let go, they come up by themselves, so nobody is ever lost below. Up is quicker with the other.
            if (rise < -0.1f) { if (!Dived) DiveFilm.Ready(); Dived = true; return Down; }
            if (Dived && lies < Up) Dived = false; // at the top again, or very nearly
            return !Dived ? lies : rise > 0.1f ? Quick : Up;
        }
        const float Down = -1.3f, Up = 0.5f, Quick = 1.5f;
        /// <summary>Under the water, in a cavern where the plan lets them (School.Dives).</summary>
        public bool Dived { get; private set; }

        /// <summary>
        /// The speed of this frame on the way to the one they want. Only what the player's own hands steer is eased: a step in a
        /// fight, a step aside, a craft and every check that leads them go as fast and as far as ever, and a page or a blow
        /// stops them where they stand.
        /// </summary>
        float Gathered(float want)
        {
            if (Plain || steerTo.HasValue || frozen) { led = steerTo.HasValue; return pace = frozen && !led ? 0f : want; }
            if (led) { led = false; if (want <= 0f) pace = 0f; }
            if (riding == null) pace = Mathf.Min(pace, runSpeed);
            bool more = want > pace; return pace = Mathf.MoveTowards(pace, want, (riding != null ? more ? GatherRiding : RunOutRiding : more ? Gather : RunOut) * Time.deltaTime);
        }

        /// <summary>How much of the way they want to go the border of the world is keeping them from: 0 none, 1 all of it (Outskirts.cs says so).</summary>
        public float Turned { get; private set; }

        /// <summary>A way to go, less the part of it that leads off the last of the ground: they come to rest there gently, and can go along it. On foot nothing held them, and they fell.</summary>
        Vector3 Within(Vector3 go, float stop, float ease)
        {
            Turned = 0f; float all = new Vector2(go.x, go.z).magnitude; if (world == null || Underground.Now != null || all < 1e-5f) return go;
            var p = transform.position; go.x *= world.Way(p, true, go.x, stop, ease); go.z *= world.Way(p, false, go.z, stop, ease);
            Turned = 1f - new Vector2(go.x, go.z).magnitude / all; return go;
        }

        /// <summary>A step, or what is left of it along the bank where the whole of it would go in over the chest (Waters.cs).</summary>
        Vector3 Ashore(Vector3 step)
        {
            if (Dry(step)) return step;
            if (!Plain)
            {
                // Along the bank, whichever way it runs: the least turn that keeps them out, to the side they were going round by first.
                foreach (float turn in Turns)
                    for (int k = 0; k < 2; k++)
                    {
                        int side = k == 0 ? bank : -bank; var by = Quaternion.Euler(0, side * turn, 0) * step * Mathf.Cos(turn * Mathf.Deg2Rad);
                        if (Dry(by)) { bank = side; return by; }
                    }
                return Vector3.zero;
            }
            var along = new Vector3(step.x, 0, 0); if (Dry(along)) return along;
            along = new Vector3(0, 0, step.z); return Dry(along) ? along : Vector3.zero;
        }

        static readonly float[] Turns = { 15f, 30f, 45f, 60f, 72f };

        bool Dry(Vector3 step)
        {
            if (step.sqrMagnitude < 1e-10f) return true;
            var from = transform.position; var to = from + step.normalized * 0.45f; RaycastHit hit;
            if (Physics.Raycast(to + Vector3.up * 0.9f, Vector3.down, out hit, 6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) to.y = hit.point.y - Breathing.Sinks(hit.collider); else to.y -= 5f;
            from.y += GroundOffset - Breathing.Sinks(Breathing.Under(from)); // the body hangs a hair over the bed, and `to` is on it
            if (!Waters.TooDeep(from, to, riding != null ? Waters.Ride : Waters.Wade)) return true;
            if (riding != null || !School.Swims(to)) return false; Waters.Over(to, out bool hot); return !hot;
        }

        public float Speed { get { return body.velocity.magnitude; } }
    }
}
