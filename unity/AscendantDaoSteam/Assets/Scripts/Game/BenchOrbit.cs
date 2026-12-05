using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>The marsh benchmark's camera: circles the test area at a steady rate.</summary>
    public sealed class BenchOrbit : MonoBehaviour
    {
        public Vector3 centre;
        public float radius = 22, height = 7, speed = 20;
        float angle;
        void LateUpdate()
        {
            angle += speed * Time.deltaTime;
            var a = angle * Mathf.Deg2Rad;
            transform.position = centre + new Vector3(Mathf.Sin(a) * radius, height, Mathf.Cos(a) * radius);
            transform.LookAt(centre + Vector3.up * 1.5f);
        }
    }
}
