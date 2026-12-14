// A beast the cultivator rides (docs/STEAM-WORLD-MASTERPLAN.md, foundations 4 and 6): mounted on roads
// and open ground, off at doors and stairs. While ridden the beast travels under the cultivator and the
// cultivator's body grows to the pair's size, so doors and narrow ways stop it as they would.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(50)]
    public sealed class Mount : MonoBehaviour
    {
        /// <summary>Where the rider sits, metres above the ground.</summary>
        public float seat = 1.1f;
        /// <summary>The body of beast and rider together.</summary>
        public float radius = 0.7f, height = 2.9f;
        Walker rider;
        Transform pelvis;
        BeastMotion back;
        readonly Transform[] legs = new Transform[6];
        readonly Transform[] arms = new Transform[6];
        Vector3 approach, landing;
        Quaternion facing;
        float amount;
        Walker posing;
        float oldRadius, oldHeight;
        Vector3 oldCentre;

        public bool Ridden { get { return rider != null; } }

        public void Ride(Walker w)
        {
            if (rider != null || w == null || w.riding != null) return;
            rider = w;
            w.riding = this;
            posing = w;
            transform.SetParent(w.transform, true);
            approach = transform.localPosition;
            facing = transform.localRotation;
            back = GetComponentInChildren<BeastMotion>();
            if (w.figure != null)
            {
                pelvis = Figure.Find(w.figure.transform, "Hips");
                int i = 0;
                foreach (var side in new[] { "Left", "Right" })
                    foreach (var joint in new[] { "UpLeg", "Leg", "Foot" })
                        legs[i++] = Figure.Find(w.figure.transform, side + joint);
                i = 0;
                foreach (var side in new[] { "Left", "Right" })
                    foreach (var joint in new[] { "Arm", "ForeArm", "Hand" })
                        arms[i++] = Figure.Find(w.figure.transform, side + joint);
            }
            var body = w.GetComponent<CharacterController>();
            oldRadius = body.radius; oldHeight = body.height; oldCentre = body.center;
            body.radius = radius; body.height = height; body.center = new Vector3(0, height / 2, 0);
        }

        /// <summary>Off the beast; it stands at the cultivator's right.</summary>
        public void Leave(Vector3? parkAt = null)
        {
            if (rider == null) return;
            var w = rider;
            rider = null;
            w.riding = null;
            var body = w.GetComponent<CharacterController>();
            body.radius = oldRadius; body.height = oldHeight; body.center = oldCentre;
            transform.SetParent(w.transform.parent, true);
            var at = parkAt ?? (w.transform.position + w.transform.right * 1.8f);
            RaycastHit hit;
            if (Physics.Raycast(at + Vector3.up * 3f, Vector3.down, out hit, 10f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) at.y = hit.point.y;
            landing = at;
            approach = transform.position;
        }

        internal void ReturnTo(Vector3 at, Quaternion rotation)
        {
            if (rider) Leave();
            posing = null;
            amount = 0;
            transform.SetPositionAndRotation(at, rotation);
        }

        // After the animator and beast have moved. Follow the back instead of
        // repeating a kneeling clip, leaving the upper body free to act.
        void LateUpdate()
        {
            if (!posing) return;
            amount = Mathf.MoveTowards(amount, rider ? 1 : 0, Time.deltaTime / .46f);
            float fit = Mathf.SmoothStep(0, 1, amount);
            float approachWeight = Mathf.SmoothStep(0, 1, (amount - .24f) / .58f);
            if (rider)
            {
                transform.localPosition = Vector3.Lerp(approach, Vector3.up * rider.GroundOffset, approachWeight);
                transform.localRotation = Quaternion.Slerp(facing, Quaternion.identity, fit);
            }
            else
            {
                transform.position = Vector3.Lerp(landing, approach, approachWeight);
                if (amount <= 0) { posing = null; return; }
            }
            if (!pelvis) return;
            var root = posing.transform;
            float lift = Mathf.SmoothStep(0, 1, amount * 1.55f);
            // The wing roots flank the saddle. Seat the pelvis just in front
            // of them and account for the animated back's rise and fall.
            float y = seat + .33f;
            if (back) y += back.Rise(y);
            var saddle = root.TransformPoint(0, y + posing.GroundOffset + .12f * Mathf.Sin(amount * Mathf.PI), .16f);
            pelvis.position = Vector3.Lerp(pelvis.position, saddle, lift);
            float hold = posing.figure.Has("Idle") ? fit * posing.figure.Contribution("Idle") : 0;
            float speed = Mathf.Clamp01(posing.Speed / posing.rideSpeed);
            pelvis.rotation = Quaternion.AngleAxis((5 + 9 * speed) * hold, root.right) * pelvis.rotation;
            for (int i = 0; i < legs.Length; i += 3)
            {
                var thigh = legs[i]; var shin = legs[i + 1]; var foot = legs[i + 2];
                if (!thigh || !shin || !foot) continue;
                float side = i == 0 ? -1 : 1;
                var boot = foot.rotation;
                var knee = root.TransformDirection(side * .30f, -.20f, .24f);
                var ankle = root.TransformDirection(side * .045f, -.41f, -.105f);
                thigh.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(shin.position - thigh.position, knee), fit) * thigh.rotation;
                shin.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(foot.position - shin.position, ankle), fit) * shin.rotation;
                foot.rotation = boot;
                // Bring the resting hands forward, fading out as the player
                // starts an action so the authored gesture has full control.
                var arm = arms[i]; var elbow = arms[i + 1]; var hand = arms[i + 2];
                if (!arm || !elbow || !hand || hold <= 0) continue;
                var reach = root.TransformDirection(side * .06f, -.21f, .06f);
                var rest = root.TransformDirection(-side * .08f, -.15f, .22f);
                arm.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(elbow.position - arm.position, reach), hold) * arm.rotation;
                elbow.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(hand.position - elbow.position, rest), hold) * elbow.rotation;
            }
        }
    }
}
