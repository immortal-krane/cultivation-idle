using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>Goes round and round on its own axle: a mill's wheel.</summary>
    public sealed class Turning : MonoBehaviour
    {
        public Vector3 axle = Vector3.forward;
        public float degreesASecond = 14f;

        void Update() { transform.Rotate(axle, degreesASecond * Time.deltaTime, Space.Self); }
    }
}
