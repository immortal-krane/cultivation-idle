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
        public Transform cam;
        [HideInInspector] public Controls controls;
        [HideInInspector] public bool frozen;
        /// <summary>Set by the autotest: where to walk to instead of reading the controls.</summary>
        [HideInInspector] public Vector3? steerTo;
        [HideInInspector] public bool steerRun;
        public bool Drawn { get; private set; }
        CharacterController body;
        Transform hand, hip;
        float fallSpeed;

        void Awake()
        {
            body = GetComponent<CharacterController>();
            SetFigure(figure);
        }

        /// <summary>Wear this figure (male or female): the sword and scabbard move to its sockets.</summary>
        public void SetFigure(Figure f)
        {
            figure = f;
            hand = hip = null;
            if (figure != null)
            {
                hand = Figure.Find(figure.transform, "SwordHand") ?? Figure.Find(figure.transform, "RightHand");
                hip = Figure.Find(figure.transform, "SwordHip") ?? Figure.Find(figure.transform, "Hips");
            }
            Sheath(true);
        }

        void Sheath(bool sheathed)
        {
            Drawn = !sheathed;
            if (sword == null) return;
            var at = sheathed ? hip : hand;
            if (at == null) return;
            sword.SetParent(at, false);
            sword.localPosition = Vector3.zero;
            sword.localRotation = Quaternion.identity;
            if (scabbard != null && hip != null) { scabbard.SetParent(hip, false); scabbard.localPosition = Vector3.zero; scabbard.localRotation = Quaternion.identity; }
        }

        public void ToggleSword()
        {
            if (figure != null && figure.Busy) return;
            bool draw = !Drawn;
            if (figure != null) figure.Once(draw ? "SwordDraw" : "SwordSheathe");
            // The blade changes hands at the motion's midpoint, as the web walk does.
            CancelInvoke(nameof(SwapHands));
            Invoke(nameof(SwapHands), 0.35f);
        }

        void SwapHands() { Sheath(Drawn); }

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
            float speed = move.magnitude * (run ? runSpeed : walkSpeed);
            if (move.sqrMagnitude > 0.0004f)
            {
                var face = Quaternion.LookRotation(move.normalized, Vector3.up);
                transform.rotation = Quaternion.Slerp(transform.rotation, face, 1 - Mathf.Exp(-12 * Time.deltaTime));
            }
            fallSpeed = body.isGrounded ? -2f : fallSpeed - 20f * Time.deltaTime;
            body.Move((move.normalized * speed + Vector3.up * fallSpeed) * Time.deltaTime);
            if (figure != null)
            {
                if (speed > 3.5f) figure.Loop("Running", 0.18f, 1f);
                else if (speed > 0.1f) figure.Loop("Walking", 0.18f, Mathf.Clamp(speed / walkSpeed, 0.6f, 1.4f));
                else figure.Loop("Idle", 0.25f);
            }
        }

        public float Speed { get { return body.velocity.magnitude; } }
    }
}
