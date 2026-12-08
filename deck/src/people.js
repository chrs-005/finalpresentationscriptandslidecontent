import * as THREE from 'three';

// Bake a Scitizia character (Portuguese 19-bone rig) into a static seated, phone-holding geometry.
// Origin stays on the floor between the feet; facing +Z.
export function bakeSitting(gltf, pose = 'sit') {
  const root = gltf.scene;
  const mixer = new THREE.AnimationMixer(root);
  const clip = gltf.animations.find(a => a.name === (pose === 'point' ? 'apontar' : 'sentar'));
  if (clip) { mixer.clipAction(clip).play(); mixer.update(pose === 'point' ? 1.1 : 0.35); }
  root.updateMatrixWorld(true);
  const bones = {}; root.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const aim = (b, ch, d) => {
    if (!b || !ch) return; root.updateMatrixWorld(true);
    const a = b.getWorldPosition(new THREE.Vector3()), e = ch.getWorldPosition(new THREE.Vector3());
    const q = new THREE.Quaternion().setFromUnitVectors(e.sub(a).normalize(), d.clone().normalize());
    const nq = q.multiply(b.getWorldQuaternion(new THREE.Quaternion()));
    b.quaternion.copy(b.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(nq));
    root.updateMatrixWorld(true);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (pose === 'sit') {
    for (const s of [1, -1]) {
      const L = s > 0 ? 'E' : 'D';
      aim(bones['Braco_' + L], bones['Antebraco_' + L], V(0.16 * s, -1, 0.32));
      aim(bones['Antebraco_' + L], bones['Mao_' + L], V(-0.45 * s, 0.3, 1));
    }
    aim(bones['Pescoco'], bones['Cabeca'], V(0, 1, 0.42));
  } else if (pose === 'raise') {
    aim(bones['Braco_E'], bones['Antebraco_E'], V(0.16, -1, 0.32));
    aim(bones['Antebraco_E'], bones['Mao_E'], V(-0.45, 0.3, 1));
    aim(bones['Braco_D'], bones['Antebraco_D'], V(-0.15, 0.55, 1));
    aim(bones['Antebraco_D'], bones['Mao_D'], V(0.05, 1, 0.45));
    aim(bones['Pescoco'], bones['Cabeca'], V(0, 1, 0.12));
  }
  root.updateMatrixWorld(true);
  const wp = n => bones[n].getWorldPosition(new THREE.Vector3());
  const phone = pose === 'raise' ? wp('Mao_D').add(V(0, 0.08, 0.02)) : wp('Mao_E').add(wp('Mao_D')).multiplyScalar(0.5); if (pose === 'sit') { phone.y += 0.02; phone.z += 0.03; }
  let mesh = null; root.traverse(o => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  mesh.skeleton.update();
  const src = mesh.geometry, pos = src.attributes.position, n = pos.count;
  const out = new Float32Array(n * 3), t = new THREE.Vector3();
  for (let i = 0; i < n; i++) { t.fromBufferAttribute(pos, i); mesh.applyBoneTransform(i, t); t.applyMatrix4(mesh.matrixWorld); out.set([t.x, t.y, t.z], i * 3); }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  if (src.index) g.setIndex(src.index.clone());
  g = g.toNonIndexed(); g.computeVertexNormals();
  g.computeBoundingBox();
  return { geometry: g, phone, chest: wp('Peito'), head: wp('Cabeca'), hips: wp('Quadril'), height: g.boundingBox.max.y };
}

// Dark clay with neon rim. Per-instance focus; non-focused figures fade to silhouettes when uDim → 1.
export function clayMaterial(U, morph = false) {
  return new THREE.ShaderMaterial({
    defines: morph ? { MORPH: '' } : {},
    uniforms: {
      uTime: U.uTime, uDim: U.uDim, uSpot: U.uSpot, uSpotOn: U.uSpotOn, uClip: { value: -10 }, uBright: { value: 1 },
      uKey: { value: new THREE.Vector3(-0.4, 0.8, 0.45).normalize() },
    },
    vertexShader: `
      attribute float aFocus; attribute float aSeed;
      varying vec3 vW; varying float vFocus; varying float vLY; varying float vSeed;
      #ifdef MORPH
      attribute vec3 position2; attribute float aMix;
      #endif
      void main(){
        vec3 P = position;
        #ifdef MORPH
        P = mix(position, position2, aMix);
        #endif
        vec4 wp = modelMatrix * instanceMatrix * vec4(P,1.0);
        vW = wp.xyz; vFocus = aFocus; vLY = position.y; vSeed = aSeed;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform float uTime; uniform float uDim; uniform vec3 uSpot; uniform float uSpotOn; uniform float uClip; uniform vec3 uKey; uniform float uBright;
      varying vec3 vW; varying float vFocus; varying float vLY; varying float vSeed;
      void main(){
        if (vLY < uClip) discard;
        vec3 N = normalize(cross(dFdx(vW), dFdy(vW)));
        vec3 V = normalize(cameraPosition - vW);
        if (dot(N, V) < 0.0) N = -N;
        float diff = max(dot(N, uKey), 0.0);
        float hemi = 0.5 + 0.5*N.y;
        float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 L = uSpot - vW; float d = length(L); L /= d;
        float cone = smoothstep(0.86, 0.97, dot(-L, vec3(0.0,-1.0,0.0)));
        float spot = uSpotOn * cone * max(dot(N, L), 0.0) * 1.3 / (1.0 + 0.08*d*d);
        vec3 clay = vec3(0.15, 0.155, 0.22);
        vec3 col = clay * (0.08 + diff*0.38 + hemi*0.14) + clay * spot * 0.8;
        vec3 rimC = mix(vec3(0.55,0.36,1.0), vec3(0.18,0.95,0.88), smoothstep(-0.2, 0.6, N.y) * 0.6 + vFocus*0.4);
        col += rimC * rim * (0.95 + vFocus*0.3);
        float keep = mix(1.0, mix(0.014, 1.0, vFocus), uDim);
        col *= keep;
        col += rimC * rim * 0.035 * (1.0 - vFocus) * uDim;   // faint silhouette edge
        gl_FragColor = vec4(col * uBright, 1.0);
      }`,
  });
}
