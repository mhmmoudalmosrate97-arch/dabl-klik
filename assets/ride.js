"use strict";
/* A double click opens each system: its colour floods out from the pointer, and the ribbons racing through the page line up, strip by strip, until they are its screen. */
(() => {
  const root = document.documentElement, cv = document.getElementById("ride"), stage = document.querySelector(".stage"), end = document.querySelector(".end"), rtl = root.dir === "rtl";
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return;
  const N = 84, S = 72;
  const VS = `precision highp float;attribute vec3 a;uniform float uN,uP,uT,uA,uDir,uAmp,uLow;uniform vec4 uBox;uniform vec3 uTilt;varying vec2 vUv;varying float vM,vS,vI;
  float h(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
  void main(){float i=a.z,s=a.x,side=a.y,r=h(i),lane=(i+.5)/uN;
   float m=clamp(uP*1.5-r*.29,0.,1.);m=m*m*(3.-2.*m);
   float q=uDir>0.?s:1.-s;                       /* 1 = far, 0 = past the viewer */
   float k=pow(q,1.7);float per=mix(2.3,.12,k);
   float bend=sin(q*3.6+uT*.35)*.42*uAmp+sin(q*7.+r*2.+uT*.6)*.05*per;
   vec2 f=vec2(mix(-1.35,1.2,q)*uA,bend*mix(1.,.34,uLow)+mix(mix(-.25,.42,q),mix(-.93,-.70,q),uLow)+(lane-.5)*per*mix(.95,.21,uLow));
   f.y+=(side-.5)*.016*per*(.5+r*1.1)*mix(1.,.62,uLow);f.x*=uDir;
   vec3 b=vec3((s-.5)*uBox.z,(.5-lane-(side-.5)/uN*1.02)*uBox.w,0.);
   b.z+=sin(s*5.+lane*4.+uT*1.1)*.05*uTilt.z;
   float cx=cos(uTilt.x),sx=sin(uTilt.x),cy=cos(uTilt.y),sy=sin(uTilt.y);
   b.yz=vec2(b.y*cx-b.z*sx,b.y*sx+b.z*cx);b.xz=vec2(b.x*cy+b.z*sy,-b.x*sy+b.z*cy);
   float w=1./(1.-b.z*.34);vec2 g=b.xy*w+uBox.xy;
   float arc=sin(m*3.14159);vec2 p=mix(f,g,m);p.y+=arc*(r-.5)*.12;
   vUv=vec2(s,(i+side)/uN);vM=m;vS=q;vI=i;gl_Position=vec4(p.x/uA,p.y,0.,1.);}`;
  const FS = `precision highp float;uniform sampler2D uTex;uniform float uT,uFade,uP;uniform vec3 uC[5];varying vec2 vUv;varying float vM,vS,vI;
  float h(float n){return fract(sin(n*91.7+3.1)*43758.5453);}
  void main(){float r=h(vI),c=floor(h(vI+40.)*5.);vec3 col=uC[0];if(c>3.5)col=uC[4];else if(c>2.5)col=uC[3];else if(c>1.5)col=uC[2];else if(c>.5)col=uC[1];
   float run=fract(vS*(.7+r*.4)+uT*(.10+r*.10)+r*7.),on=smoothstep(0.,.22,run)*(1.-smoothstep(.5+r*.15,.85+r*.12,run));
   on*=step(h(vI+11.),.36)*uFade; /* a few soft ribbons; all of them join only to build a screen */
   vec4 t=texture2D(uTex,vUv);float x=smoothstep(.86,1.,uP); /* the strips are all in place before the screen shows, so it never looks torn */
   vec4 o=mix(vec4(col,1.)*on*.55*smoothstep(.02,.4,vM),t,x);gl_FragColor=o;}`;
  const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const v = []; for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const a = k / S, b = (k + 1) / S; v.push(a, 0, i, b, 0, i, a, 1, i, a, 1, i, b, 0, i, b, 1, i); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); const la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 3, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(["uN", "uP", "uT", "uA", "uDir", "uAmp", "uLow", "uBox", "uTilt", "uFade", "uTex"].map(n => [n, U(n)])), uC = U("uC[0]");
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const wide = () => innerWidth > 900, steps = [...document.querySelectorAll(".step")];
  let tex = [], kind = null;
  function load() { // the pictures already in the page are the textures
    const k = wide() ? "w" : "m"; if (k === kind) return; kind = k; tex = steps.map(() => null);
    steps.forEach((s, i) => { const im = new Image(); im.onload = () => { if (kind !== k) return; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); tex[i] = { t, r: im.width / im.height }; ask(); }; im.src = s.querySelector("img").dataset[k]; });
  }
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, seg = (p, a, b) => cl((p - a) / (b - a)), io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), INK = "#1A1433", SUN = "#FFC62B";
  const ground = [SUN, "#0B4A38", "#17264D", "#B5173C", SUN], click = [.115, .41, .705, .935], flood = document.getElementById("flood");
  const dye = { sun: ["#F0A800", "#FFF0BF", "#FFE08A", "#F2B21A", "#FFF6DC"], dark: ["#FFC62B", "#FFFFFF", "#FFE08A", "#DCEBFF", "#FFFFFF"] };
  const pal = k => dye[k].flatMap(hex), P1 = pal("sun"), P2 = pal("dark");
  /* when each system comes together, stays, and lets go */
  const beat = [[.118, .21, .31, .355], [.413, .505, .605, .65], [.708, .80, .885, .925]];
  const icons = [...document.querySelectorAll(".ico")], rings = [...document.querySelectorAll(".ring")], cur = document.querySelector(".cur");
  const hero = document.querySelector(".hero"), out = document.querySelector(".close"), set = (e, s) => { for (const k in s) e.style[k] = s[k]; };
  let p = -1, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, last = 0, clock = 0, speed = 0, oldY = scrollY;

  const hit = (q, c) => { const d = Math.abs(q - c) / .0045; return d < 1 ? 1 - d : 0; };
  function draw(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const rs = stage.getBoundingClientRect(), re = end.getBoundingClientRect(), H = innerHeight, onS = rs.bottom > 0, onE = re.top < H;
    cv.style.visibility = onS || onE ? "visible" : "hidden"; if (!onS && !onE) { p = -1; return; }
    const goal = cl(-rs.top / (rs.height - H)); p = p < 0 ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(p - goal) < .0002) p = goal;
    speed = mix(speed, Math.min(9, Math.abs(scrollY - oldY) / 16), .12); oldY = scrollY; clock += dt * (.3 + speed * .22); mx += (tx - mx) * .06; my += (ty - my) * .06;
    const q = onS ? p : 1, W = wide(), r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    const A = w / h, cxp = w / 2, cyp = h * .53;
    let f = 0; click.forEach((c, i) => { if (q > c) f = i + 1; }); const spill = f ? io(seg(q, click[f - 1], click[f - 1] + .042)) : 1;
    document.body.style.backgroundColor = ground[Math.max(0, f - 1)]; set(flood, { backgroundColor: ground[f], clipPath: `circle(${spill * Math.hypot(w, h) * .62}px at ${cxp}px ${cyp}px)` });
    let n = 0; beat.forEach((b, i) => { if (q > b[0] - .002) n = i; }); const b = beat[n], come = io(seg(q, b[0], b[1])), go = io(seg(q, b[2], b[3])), T = tex[n], P = T ? come * (1 - go) : 0;
    const ratio = T ? T.r : 1.6; let bw, bh, x, y;
    if (W) { bw = Math.min(A * 2 * .6, 1.62 * ratio); bh = bw / ratio; x = (rtl ? -1 : 1) * (A - bw / 2 - A * .035); y = -.01; } else { bw = Math.min(A * 2 * .93, .98 * ratio); bh = bw / ratio; x = 0; y = 1 - .02 - bh / 2; }
    const hold = seg(q, b[1], b[2]), lean = (1 - come) * 1.1 - go * .7;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (T) gl.bindTexture(gl.TEXTURE_2D, T.t);
    gl.uniform1f(u.uN, N); gl.uniform1f(u.uP, P); gl.uniform1f(u.uT, clock + q * 5); gl.uniform1f(u.uA, A); gl.uniform1f(u.uDir, rtl ? 1 : -1); gl.uniform1f(u.uAmp, 1 + my * .3); gl.uniform4f(u.uBox, x, y, bw, bh);
    gl.uniform3f(u.uTilt, lean + mix(.05, -.05, hold) + my * .08, (rtl ? 1 : -1) * mix(.2, .03, hold) + mx * .1, .25 + (1 - P) * 3);  gl.uniform1f(u.uLow, onS ? 1 - io(seg(q, .02, .085)) + io(seg(q, .94, .985)) : 1);
    const dk = seg(q, .13, .14) * (1 - seg(q, .95, .96)); gl.uniform1f(u.uFade, mix(.75, .3, dk)); gl.uniform3fv(uC, P1.map((c, i) => mix(c, P2[i], dk))); gl.drawArrays(gl.TRIANGLES, 0, v.length / 3);

    const hx = io(seg(q, .012, .055)); set(hero, { transform: `translate3d(${(rtl ? -1 : 1) * hx * -110}vw,0,0) skewX(${(rtl ? 1 : -1) * hx * 5}deg)`, visibility: hx >= 1 ? "hidden" : "visible" });
    steps.forEach((s, i) => { const [a, b1, c, d] = beat[i], I = io(seg(q, mix(a, b1, .45), b1 + .012)), O = io(seg(q, c, mix(c, d, .6))), on = I * (1 - O); s.style.visibility = on > .001 ? "visible" : "hidden"; [...s.children].forEach((e, k) => { if (e.tagName === "PICTURE" || e.tagName === "IMG") return; const l = (1 - I) * (1 + k * .35) * (rtl ? 1 : -1) - O * (1 + k * .2) * (rtl ? 1 : -1); set(e, { transform: `translate3d(${l * 46}vw,0,0)`, opacity: cl(on * 1.5) }); }); });
    /* the pointer: rests by the headline, crosses to the icon, clicks twice */
    const S = Math.min(w, h) * .16, D = rtl ? 1 : -1; let px = W ? cxp - D * w * .3 : cxp - D * w * .24, py = h * (W ? .74 : .86), press = 1, seen = 1;
    icons.forEach((e, i) => { const c = click[i], I = io(seg(q, c - .058, c - .026)), O = seg(q, c, c + .02), wob = 1 - .1 * hit(q, c - .013) - .1 * hit(q, c - .002); set(e, { visibility: I > 0 && O < 1 ? "visible" : "hidden", opacity: 1 - O, transform: `translate(${cxp}px,${cyp}px) translate(-50%,-50%) translateY(${(1 - I) * h * .7}px) scale(${wob * (1 + O * 2.4)})` }); });
    for (let i = 0; i < 4; i++) { const c = click[i], G = io(seg(q, c - .045, c - .018)), L = io(seg(q, c + .012, c + .05)); if (q > c - .06) { const fx = i ? cxp - D * w * .62 : cxp - D * w * (W ? .3 : .24), fy = i ? h * .8 : h * (W ? .74 : .86); px = mix(fx, cxp, G); py = mix(fy, cyp, G) - Math.sin(Math.PI * G) * h * .1; px = mix(px, cxp - D * w * .7, L); press = 1 - .22 * hit(q, c - .013) - .22 * hit(q, c - .002); } }
    set(cur, { transform: `translate(${px + mx * 14}px,${py + my * 10 + Math.sin(clock * 1.4) * 5}px) scale(${press})` });
    const next = click.findIndex(c => q < c + .03), k0 = click[next < 0 ? 3 : next]; rings.forEach((e, i) => { const t = seg(q, k0 - [.013, .002][i], k0 + [.012, .026][i]); set(e, { opacity: t > 0 && t < 1 ? 1 - t : 0, transform: `translate(${cxp}px,${cyp}px) translate(-50%,-50%) scale(${.3 + t * 3.4})` }); });
    const cx = io(seg(q, .95, .985)); set(out, { visibility: cx > 0 && onS ? "visible" : "hidden", transform: `translate3d(${(rtl ? 1 : -1) * (1 - cx) * 110}vw,0,0) skewX(${(rtl ? 1 : -1) * (1 - cx) * 5}deg)` });
    raf ||= requestAnimationFrame(draw);
  }
  const ask = () => { raf ||= requestAnimationFrame(draw); };
  root.classList.add("live"); load(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", () => { load(); ask(); });
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  document.addEventListener("visibilitychange", () => { last = performance.now(); ask(); });
  /* links to a system stop where its screen is complete */
  document.querySelectorAll("[data-to]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const r = stage.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * (beat[+a.dataset.to][1] + .03), behavior: "instant" }); }));
  /* the clients' names walk past, line against line */
  const rows = [...document.querySelectorAll(".names li")]; const walk = () => { for (const [i, e] of rows.entries()) { const r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.firstElementChild.style.transform = `translateX(${(rtl ? -1 : 1) * (i % 2 ? -1 : 1) * ((r.top + r.height / 2) / innerHeight - .5) * 16}vw)`; } }; addEventListener("scroll", walk, { passive: true }); walk();
  ask();
})();
