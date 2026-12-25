'use strict';
/* Beat Leap: the light. The picture drawn in draw.js goes through the graphics chip once more: real glow, shock waves that bend the picture, colour split on hits,
 * and a soft edge. If the computer is too slow for it, it switches itself off and the plain picture shows. */
window.BLGlow = function (src, out) {
  const gl = out.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const VS = `#version 300 es
precision highp float; out vec2 u; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); u=p; gl_Position=vec4(p*2.-1.,0.,1.); }`,
    BRIGHT = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D uP; uniform vec2 uS; out vec4 o; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=(vec2(i&1,i>>1)-.5)*uS*2.; vec3 t=texture(uP,u+d).rgb; float m=max(t.r,max(t.g,t.b)), n=min(t.r,min(t.g,t.b)); c+=t*smoothstep(.62,1.,m)*(.45+.55*smoothstep(.0,.5,m-n)); } o=vec4(c*.25,1.); }`,
    MIX = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D uP,uB; uniform vec4 uW[4]; uniform vec3 uK; uniform float uA,uG,uT; out vec4 o;
vec3 soft(vec2 p,float l,vec2 px){ vec2 r=px*exp2(l)*.75; vec3 s=vec3(0.); for(int i=0;i<5;i++){ float a=float(i)*1.2566+l; s+=textureLod(uB,p+vec2(cos(a),sin(a))*r,l).rgb; } return s*.2; }
void main(){ vec2 p=u, sp=vec2(0.); for(int i=0;i<4;i++){ vec4 w=uW[i]; if(w.w<=0.) continue; vec2 d=(u-w.xy)*vec2(uA,1.); float r=length(d), q=(r-w.z)/.07; sp+=normalize(d+1e-5)/vec2(uA,1.)*exp(-q*q)*w.w; } p-=sp*.045;
 vec2 e=(p-.5); float k=uK.x*.012+length(sp)*.006; vec3 c=vec3(texture(uP,p+e*k).r,texture(uP,p).g,texture(uP,p-e*k).b);
 vec2 px=1./vec2(textureSize(uB,0)); vec3 b=soft(p,1.,px)*.42+soft(p,2.4,px)*.42+soft(p,3.8,px)*.34+soft(p,5.2,px)*.24; c+=b*uG*(.85+.35*uK.y);
 float v=dot(e,e); c*=1.-v*(.55+.25*uK.z); float mx=max(c.r,max(c.g,c.b)); if(mx>.8){ float t=.8+.2*(1.-exp(-(mx-.8)*2.2)); c=mix(c*t/mx,vec3(t),clamp((mx-1.)*.28,0.,.6)); } c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.18); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.,1.); }`;
  let P1, P2, tex, bt, fb, bw = 0, bh = 0, slow = 0, dead = false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, prog = f => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return { p, u: n => gl.getUniformLocation(p, n) }; };
  const T = min => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return t; };
  const init = () => { P1 = prog(BRIGHT); P2 = prog(MIX); tex = T(gl.LINEAR); bt = T(gl.LINEAR_MIPMAP_LINEAR); fb = gl.createFramebuffer(); bw = 0; gl.bindVertexArray(gl.createVertexArray()); };
  try { init(); } catch (e) { console.error(e); return null; }
  out.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; out.hidden = true; }); out.addEventListener('webglcontextrestored', () => { try { init(); dead = false; } catch (e) { /* plain picture */ } });
  const waves = [];
  return {
    /** a wave from a place on the screen (0–1, y up) */
    wave(x, y, power, speed) { waves.push({ x, y, r: .02, p: power, v: speed || 1.1 }); if (waves.length > 4) waves.shift(); },
    clear() { waves.length = 0; },
    draw(o) {   // o: dt, hit 0–1, beat 0–1, dark 0–1, on
      if (dead || !o.on || slow > 2.5) { if (!out.hidden) out.hidden = true; return; }
      if (o.raw > .024 && o.raw < .2) slow += o.raw; else slow = Math.max(0, slow - o.raw * .4);
      const w = src.width, h = src.height; if (w < 4 || h < 4) return; if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      const nw = Math.max(8, w >> 2), nh = Math.max(8, h >> 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bt); if (nw !== bw || nh !== bh) { bw = nw; bh = nh; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bt, 0); gl.viewport(0, 0, bw, bh); gl.useProgram(P1.p); gl.uniform1i(P1.u('uP'), 0); gl.uniform2f(P1.u('uS'), 1 / w, 1 / h); gl.bindTexture(gl.TEXTURE_2D, null); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, bt); gl.generateMipmap(gl.TEXTURE_2D);
      const a = new Float32Array(16); for (let i = waves.length - 1; i >= 0; i--) { const q = waves[i]; q.r += o.dt * q.v; q.p *= Math.exp(-o.dt * 3.2); if (q.p < .02) waves.splice(i, 1); } waves.forEach((q, i) => a.set([q.x, q.y, q.r, q.p], i * 4));
      gl.viewport(0, 0, w, h); gl.useProgram(P2.p); gl.uniform1i(P2.u('uP'), 0); gl.uniform1i(P2.u('uB'), 1); gl.uniform4fv(P2.u('uW'), a); gl.uniform3f(P2.u('uK'), o.hit, o.beat, o.dark); gl.uniform1f(P2.u('uA'), w / h); gl.uniform1f(P2.u('uG'), o.power); gl.drawArrays(gl.TRIANGLES, 0, 3); if (out.hidden) out.hidden = false;
    },
    get off() { return slow > 2.5; },
  };
};
