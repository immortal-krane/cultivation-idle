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
        /// <summary>On a mount: a trot, and the gallop with the run key (the masterplan's 11.16 m/s).</summary>
        public float trotSpeed = 4.5f, rideSpeed = 11.16f;
        /// <summary>The mount being ridden, or null on foot (Mount.Ride and Mount.Leave set it).</summary>
        [HideInInspector] public Mount riding;
        public Transform cam;
        [HideInInspector] public Controls controls;
        [HideInInspector] public bool frozen;
        /// <summary>Set by the autotest: where to walk to instead of reading the controls.</summary>
        [HideInInspector] public Vector3? steerTo;
        [HideInInspector] public bool steerRun;
        public bool Drawn { get; private set; }
        CharacterController body;
        Transform hand, hip;
        Transform leftBoot, rightBoot, leftToe, rightToe, visual;
        Vector3 visualRest;
        float soleOffset;
        internal float GroundOffset { get; private set; }
        string transfer;
        // Gear meshes extend along -Z. The player's sockets use +Y.
        static readonly Quaternion GearRotation = Quaternion.Euler(90f, 0f, 0f);
        float fallSpeed;

        void Awake()
        {
            body = GetComponent<CharacterController>();
            SetFigure(figure);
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
            if (scabbard != null && hip != null)
            {
                scabbard.SetParent(hip, false);
                scabbard.localPosition = Vector3.zero;
                scabbard.localRotation = GearRotation;
            }
        }

        public void ToggleSword()
        {
            if (figure != null && figure.Busy) return;
            if (figure == null || hand == null || hip == null || sword == null) return;
            string clip = Drawn ? "SwordSheathe" : "SwordDraw";
            if (figure.Once(clip)) transfer = clip;
            else Sheath(Drawn);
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

        public void Teleport(Vector3 at, float facingDeg)
        {
            if (body == null) body = GetComponent<CharacterController>();
            body.enabled = false;
            transform.SetPositionAndRotation(at, Quaternion.Euler(0, facingDeg, 0));
            body.enabled = true;
            fallSpeed = 0;
        }

        void Update()
        {
            Vector2 input = Vector2.zero;
            bool run = false;
            if (steerTo.HasValue)
            {
                var d = steerTo.Value - transform.position;
                d.y = 0;
                if (d.magnitude > 0.4f)
                {
                    var local = cam != null ? Quaternion.Inverse(Quaternion.Euler(0, cam.eulerAngles.y, 0)) * d.normalized : d.normalized;
                    input = new Vector2(local.x, local.z);
                }
                run = steerRun;
            }
            else if (!frozen && controls != null && controls.World.enabled)
            {
                input = controls.Move.ReadValue<Vector2>();
                run = controls.Run.IsPressed();
                if (controls.Draw.WasPressedThisFrame()) ToggleSword();
            }
            if (input.sqrMagnitude > 1) input.Normalize();
            float yaw = cam != null ? cam.eulerAngles.y : 0;
            var move = Quaternion.Euler(0, yaw, 0) * new Vector3(input.x, 0, input.y);
            float speed = move.magnitude * (riding != null ? (run ? rideSpeed : trotSpeed) : (run ? runSpeed : walkSpeed));
            if (move.sqrMagnitude > 0.0004f)
            {
                var face = Quaternion.LookRotation(move.normalized, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, face, 1 - Mathf.Exp(-12 * Time.deltaTime));
            }
            fallSpeed = body.isGrounded ? -2f : fallSpeed - 20f * Time.deltaTime;
            body.Move((move.normalized * speed + Vector3.up * fallSpeed) * Time.deltaTime);
            if (figure != null && riding != null)
            {
                // Mount fits the lower body to the moving saddle after animation.
                figure.Loop("Idle", 0.2f);
            }
            else if (figure != null)
            {
                if (speed > 3.5f) figure.Loop("Run", 0.18f, 1f);
                else if (speed > 0.1f) figure.Loop("Walk", 0.18f, Mathf.Clamp(speed / walkSpeed, 0.6f, 1.4f));
                else figure.Loop("Idle", 0.25f);
            }
        }

        public float Speed { get { return body.velocity.magnitude; } }
    }
}
