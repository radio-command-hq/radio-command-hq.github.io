// 11.29 천천히 펄럭이는 깃발: 깃대 쪽은 붙어 있고 끝으로 갈수록 크게 물결친다. 그림자도 함께 움직인다. landmarks.js, land9.js, story3.js가 쓴다
// 흔들림은 그래픽카드의 꼭짓점 셈으로만 한다. 판자 모양의 uv.x = 0이 깃대 쪽이다
(function (G) {
const V = ['#include <common>', `#include <common>
uniform vec4 f29; uniform float t29;
vec2 w29(vec2 p){ float a=p.x*5.4-t29*2.3+f29.w, b=p.x*9.1-t29*3.1+p.y*1.7+f29.w*2.; return f29.z*vec2(p.x*(sin(a)+.32*sin(b)), (sin(a)+.32*sin(b)+p.x*(5.4*cos(a)+2.9*cos(b)))/f29.x); }`],
  N = ['#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(-w29(uv).y,0.,1.));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(tangent.xyz);\n#endif'],
  P = ['#include <begin_vertex>', `vec3 transformed=position; { float k=uv.x; transformed.z+=w29(uv).x; transformed.x-=f29.x*k*k*.035*(1.+.5*sin(t29*1.1+f29.w)); transformed.y-=f29.y*k*k*(.14+.05*sin(t29*.9+f29.w+k*2.)); transformed.y+=f29.y*.11*k*sin(k*4.6-t29*2.1+f29.w); /* 11.30 정면에서도 위아래로 물결친다 */ }`];
const clock = { value: 0 }, tick = () => { clock.value = performance.now() / 1000 % 3600; };
const put = (s, q) => { s.uniforms.f29 = q; s.uniforms.t29 = clock; for (const [a, b] of [V, N, P]) s.vertexShader = s.vertexShader.replace(a, b); };
let n = 0;
// 가로 w, 세로 d인 깃발. 재질은 부른 곳에서 만든 것을 쓴다
const mesh = (w, d, mat, amp = .125 /* 11.30 멀리서도 보이게 키움(전 .075) */) => { const T = G.THREE || THREE, q = { value: new T.Vector4(w, d, w * amp, n++ * 1.9) }, g = new T.PlaneGeometry(w, d, 22, 5), dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); mat.onBeforeCompile = s => put(s, q); dm.onBeforeCompile = s => { put(s, q); };
  const m = new T.Mesh(g, mat); m.name = 'flag29c'; m.customDepthMaterial = dm; m.castShadow = m.receiveShadow = true; m.onBeforeRender = m.onBeforeShadow = tick; g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3; return m; };
G.Flag29c = { mesh };
})(window);
