/** GLSL used by the 3D scenes. Colours are in linear space; output is converted by <colorspace_fragment>. */

export const dissolveVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Burns a texture away along a noise field, with a hot glowing edge that the bloom pass picks up. */
export const dissolveFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uField;
  uniform float uProgress;
  uniform float uOpacity;
  uniform vec3 uEdgeA;
  uniform vec3 uEdgeB;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float n = texture2D(uField, vUv).r;
    float t = uProgress * 1.25 - 0.12;
    float d = n - t;
    if (d < 0.0 || c.a < 0.01) discard;
    float edge = (1.0 - smoothstep(0.0, 0.07, d)) * step(0.0005, uProgress);
    vec3 hot = mix(uEdgeA, uEdgeB, smoothstep(0.0, 0.07, d)) * 3.0;
    vec3 col = mix(c.rgb, hot, edge);
    gl_FragColor = vec4(col, c.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

export const particleVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute float aThr;
  attribute vec3 aDir;
  attribute float aSize;
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float t = uProgress * 1.25 - 0.12;
    float life = clamp((t - aThr) / 0.32, 0.0, 1.0);
    vec3 pos = position;
    pos += aDir * (life * 0.9 + life * life * 1.6);
    pos.y += life * 0.35 + sin(uTime * 1.7 + aThr * 31.0) * 0.04 * life;
    pos.z += life * (0.6 + aThr);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float alive = step(0.0001, life) * (1.0 - smoothstep(0.55, 1.0, life));
    vAlpha = alive;
    vec3 hot = mix(vec3(0.20, 0.11, 1.0), vec3(0.02, 0.65, 0.86), aThr);
    vColor = mix(aColor, hot * 2.4, smoothstep(0.0, 0.5, life));
    gl_PointSize = aSize * uPixelRatio * uScale * (1.0 - life * 0.5) * (10.0 / -mv.z);
  }
`;

export const particleFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vAlpha <= 0.001) discard;
    float a = smoothstep(0.5, 0.05, d) * vAlpha;
    gl_FragColor = vec4(vColor, a);
    #include <colorspace_fragment>
  }
`;

/** Soft radial glows behind the hero, matched to the CSS poster background. */
export const backdropFragment = /* glsl */ `
  uniform vec2 uA;
  uniform vec2 uB;
  uniform vec2 uC;
  uniform float uAspect;
  uniform float uTime;
  uniform vec2 uRes;
  uniform float uGrid;
  varying vec2 vUv;
  float glow(vec2 uv, vec2 p, float r) {
    vec2 d = uv - p;
    d.x *= uAspect;
    return exp(-dot(d, d) / (r * r));
  }
  void main() {
    vec3 base = vec3(0.0021, 0.0021, 0.0033);
    vec3 violet = vec3(0.202, 0.107, 1.0);
    vec3 cyan = vec3(0.016, 0.651, 0.855);
    vec3 saffron = vec3(1.0, 0.35, 0.012);
    float breathe = 0.9 + 0.1 * sin(uTime * 0.5);
    vec3 col = base;
    col += violet * 0.11 * glow(vUv, uA, 0.42) * breathe;
    col += cyan * 0.06 * glow(vUv, uB, 0.36);
    col += saffron * 0.018 * glow(vUv, uC, 0.22);
    if (uGrid > 0.5) {
      // 64 px grid in CSS pixels, centred horizontally, faded toward the edges
      vec2 px = vec2(vUv.x * uRes.x - uRes.x * 0.5, (1.0 - vUv.y) * uRes.y);
      vec2 cell = mod(px, 64.0);
      float line = max(1.0 - step(1.0, cell.x), 1.0 - step(1.0, cell.y));
      vec2 m = vec2((vUv.x - 0.5) / 0.7, ((1.0 - vUv.y) - 0.4) / 0.6);
      float mask = 1.0 - smoothstep(0.3, 1.0, length(m));
      col += vec3(0.0042) * line * mask;
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export const orbVertex = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;

  // Ashima simplex noise
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);
    const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));
    vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);
    vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);
    vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;
    vec3 x2=x0-i2+C.yyy;
    vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;
    vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);
    vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;
    vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);
    vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;
    vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
    vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);
    vec3 p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z);
    vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main() {
    float n = snoise(normal * 1.4 + vec3(uTime * 0.18));
    float n2 = snoise(normal * 3.0 - vec3(uTime * 0.12));
    float disp = (n * 0.75 + n2 * 0.25) * uAmp;
    vNoise = n;
    vec3 pos = position + normal * disp;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

export const orbFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vNoise;
  void main() {
    vec3 violet = vec3(0.202, 0.107, 1.0);
    vec3 cyan = vec3(0.016, 0.651, 0.855);
    vec3 saffron = vec3(1.0, 0.35, 0.012);
    vec3 deep = vec3(0.01, 0.006, 0.04);
    float fres = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.2);
    float band = smoothstep(-0.6, 0.8, vNormal.y + vNoise * 0.45);
    vec3 col = mix(violet, cyan, band);
    col = mix(deep, col, 0.35 + 0.65 * fres);
    col += saffron * smoothstep(0.55, 0.95, vNoise) * 0.55;
    col += mix(violet, cyan, fres) * fres * 1.4;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
