/* Cepheleri ekran kartında çizer: her yüzeyin bir derinliği, malzemesi ve gerçek güneş gölgesi vardır.
   Ölçü birimi cephe yüksekliğidir; oran değişince yalnızca aralıklar açılır, sütun ve tuğla esnemez.
   WebGL2 yoksa window.Isik.hazir false kalır ve cepheler.js'deki çizgi cepheler kullanılır. */
(function () {
  "use strict";
  const ORTAK = `#version 300 es
precision highp float;precision highp int;
uniform vec3 uB;uniform float uW,uEnv,uT,uH,uA;uniform vec3 uL;uniform int uN,uK;out vec4 cikti;
float M,I;                       // son okunan noktanın malzemesi ve parça numarası
const float YOK=-9.;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return gr(p)*.55+gr(p*2.3+7.)*.3+gr(p*5.1+3.)*.15;}
bool ic(float v,float a,float b){return v>=a&&v<b;}
bool kutu(vec2 p,float x,float y,float w,float h){return p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h;}
// 1 taş, 2 sıva, 3 tuğla, 4 cam, 5 koyu metal, 6 beyaz doğrama, 7 beton, 8 kapı, 9 kiremit, 10 perde, 11 sıcak iç mekan, 12 yeşil duvar
`;
  const H = {
    tapinak: `const float D=.42;float yz(vec2 p){float x=p.x,y=p.y;I=0.;M=1.;
 if(y<.09){float i=floor(y/.03);if(!ic(x,.008*i,uW-.008*i))return YOK;I=i+3.;return .19-.026*i;}
 if(y>.945){float z=y>.966?.165:.148;return z;}
 if(y>.815){if(!ic(x,.02,uW-.02))return YOK;if(y>.935)return .132;if(y>.876){float s=(uW-.04-.034)/10.,c=x-.02-.017;float k=c-s*floor(c/s+.5);if(abs(k)<.017){I=2.;return .124-.005*step(.3,abs(fract(abs(k)/.0113)-.5));}return .108;}if(y>.868)return .126;return y>.842?.112:.106;}
 float d=.085,x0=.02+.015+d*.5,s=(uW-2.*x0)/5.,i=clamp(floor((x-x0)/s+.5),0.,5.),c=x-x0-s*i;I=10.+i;
 if(y>.793&&abs(c)<d*.62)return .118;
 float t=(y-.09)/.703,r=d*(.5-.09*t*t*.6-.09*t*.4);if(y>.768)r=mix(r,d*.6,smoothstep(.768,.793,y));
 if(y<.104)r=d*.56;
 if(abs(c)<r){float a=asin(clamp(c/r,-1.,1.));float z=.055+sqrt(max(0.,r*r-c*c));if(y>.104&&y<.762)z-=.0036*(1.-abs(sin(a*9.)));return z;}
 if(!ic(x,.05,uW-.05))return YOK;
 I=40.;float cw=.085;if(abs(x-uW*.5)<cw&&y<.66){if(abs(x-uW*.5)<cw-.014&&y<.646){M=8.;return -.2-.006*step(abs(x-uW*.5),.003);}return -.1;}
 M=1.;return -.12;}`,
    villa: `const float D=.46;float yz(vec2 p){float x=p.x,y=p.y;I=0.;M=2.;
 if(y<.025){M=7.;return .06;}
 if(y>=.36){if(y>.985)return .006;
  float wx=.07,g=uW-.14,tw=g*.3,gw=g-tw-.05;
  if(ic(y,.552,.77)){if(ic(x,wx,wx+gw)){float s=gw/8.,k=mod(x-wx,s);I=floor((x-wx)/s);if(k<.005||k>s-.005||y>.763||y<.559){M=6.;return -.04;}M=4.;return -.052;}
   float tx=wx+gw+.05;if(ic(x,tx,tx+tw)){if(y<.63){float b=mod(y-.552,.026);if(b>.019){M=5.;return -.012;}}I=9.;if(ic(x,tx+tw*.45,tx+tw*.92)&&y<.735){M=4.;return -.235;}M=2.;return -.22;}}
  if(ic(y,.54,.552)&&ic(x,wx-.006,uW-wx+.006))return .01;
  return 0.;}
 float s=(uW-.1-.024)/4.,c=x-.062,i=clamp(floor(c/s+.5),0.,4.);c-=s*i;if(abs(c)<.0125){I=i;return -.03+sqrt(.000157-c*c);}
 if(!ic(x,uW*.1,uW*.92))return YOK;
 float k=x-uW*.58;if(ic(k,0.,.27)){M=12.;float q=(k-.135)/.135;return -.27+.12*sqrt(1.-q*q);}
 if(kutu(p,uW*.3,.025,.125,.29)){M=8.;return -.255;}
 float m=mod(x-uW*.1,uW*.82/14.);I=floor((x-uW*.1)/(uW*.82/14.));if(m<.006||y>.35){M=6.;return -.245;}M=4.;return -.26;}`,
    konut: `const float D=.27;float yz(vec2 p){float x=p.x,y=p.y;I=0.;
 if(y>.95){M=7.;return y>.985?.03:.018;}
 float m=.035,b=(uW-2.*m)/5.,bi=clamp(floor((x-m)/b),0.,4.),c=x-m-b*(bi+.5);
 if(y<.17){M=7.;if(y>.156)return .02;if(ic(y,.128,.145)&&bi==2.&&abs(c)<b*.55){M=5.;return .13;}
  if(abs(c)<b*.42&&y<.136){I=bi;float k=abs(c);if(k<.0035||k>b*.42-.005||y>.13||y<.012){M=5.;return -.05;}M=bi==2.?8.:11.;return -.065;}return .008;}
 float fh=.156,f=floor((y-.17)/fh),v=(y-.17)-f*fh;float ww=b*.17+fh*.15,wb=fh*.15,wt=fh*.83;bool bal=mod(f+bi*2.,3.)!=1.;I=bi+f*5.;
 if(bal){float bw=b*.44;if(abs(c)<bw){if(ic(v,wb-.016,wb)){M=7.;return .085;}
   if(ic(v,wb,wb+fh*.33)){if(v>wb+fh*.33-.006){M=5.;return .085;}float s=bw/9.;float q=abs(mod(c+s*.5,s)-s*.5);if(q<.0019){M=5.;return .082;}}}}
 else if(ic(v,wb-.01,wb)&&abs(c)<ww+.008){M=7.;return .018;}
 if(abs(c)<ww&&ic(v,wb,wt)){float k=min(min(ww-abs(c),abs(c)),min(v-wb,wt-v));if(k<.0045){M=6.;return -.045;}
  float r=hs(vec2(bi,f)+3.);if(r>.55&&c>0.&&c>ww*(1.3-r)){M=10.;return -.066+.002*sin(c*420.);}M=4.;return -.058;}
 if(ic(v,wt,wt+.016)&&abs(c)<ww+.01){M=3.;I=99.;return .004;}
 M=3.;float ro=floor(y/.0135),fx=fract(x/.043+.5*mod(ro,2.)),fy=fract(y/.0135);return (fy<.17||fx<.055)?-.004:0.;}`,
    muze: `const float D=.38;float yz(vec2 p){float x=p.x,y=p.y;I=0.;M=7.;
 if(y<.05){float i=floor(y/.0167);I=i;return .13-.035*i;}
 if(y>=.37){float q=.34,qx=uW-q-.13,qy=.51;
  if(kutu(p,qx-.018,qy-.018,q+.036,q+.036)){if(!kutu(p,qx,qy,q,q)){M=5.;return .035;}float c=x-qx,v=y-qy;if(abs(c-q*.62)<.004||abs(v-q*.3)<.004){M=5.;return -.075;}M=4.;I=c>q*.62?1.:2.;if(v<q*.3)I+=2.;return -.09;}
  if(y>.978)return .02;if(y<.385)return .012;
  float s=uW/34.,k=fract(x/s);I=floor(x/s);return k<.5?.022:0.;}
 float a=uW*.05+.13;if(x<a||x>uW*.95){I=50.;return -.03;}
 float ex=uW*.05+.2;if(kutu(p,ex,.05,.2,.27)){if(abs(x-ex-.1)<.0025||y>.314){M=5.;return -.17;}M=8.;return -.18;}
 float s=(uW*.95-a)/9.,k=mod(x-a,s);I=floor((x-a)/s);if(k<.006||y>.362){M=5.;return -.19;}
 M=11.;return -.2;}`,
    avlu: `const float D=.26;
float kemer(float c,float y,float r,float al,float us){float t=us-r;return y<al?1.:y<t?abs(c)-r:length(vec2(c,y-t))-r;}
float yz(vec2 p){float x=p.x,y=p.y;I=0.;M=2.;
 if(y>.962){M=9.;float k=fract(x/.03)-.5;return .06+.012*sqrt(max(0.,1.-4.*k*k))-(y-.962)*.6;}
 if(x<.008||x>uW-.008)return y>.94?.045:YOK;
 if(y>.94){M=1.;return y>.95?.045:.03;}
 if(y<.03){M=1.;return .03;}
 float b=(uW-.076)/5.,x0=.038;
 if(y>.62){float h2=b*.5,i=clamp(floor((x-x0)/h2),0.,9.),c=x-x0-h2*(i+.5),r=min(h2*.33,.099),us=.8824,al=.652;float k=kemer(c,y,r,al,us);I=i;
  if(k<0.){if(k>-.006){M=6.;return -.075;}if(abs(c)<.003||abs(y-(us-r))<.003){M=6.;return -.078;}M=4.;return -.09;}
  if(k<.013&&y>al){M=1.;return .008;}if(ic(y,al-.014,al)&&abs(c)<r+.018){M=1.;return .02;}return 0.;}
 if(y>.595){M=1.;return y>.612?.03:.02;}
 float i=clamp(floor((x-x0)/b),0.,4.),c=x-x0-b*(i+.5),r=min(b*.37,.297),us=.514+.03;float k=kemer(c,y,r,.0,us);I=i;
 if(k<0.){float pw=.062;if(i==2.&&abs(c)<pw&&y<.31){M=8.;return -.17-.004*step(abs(c),.002);}if(i!=2.&&abs(c)<.05&&ic(y,.16,.33)){M=4.;return -.175;}M=2.;I=20.;return -.16;}
 if(k<.018&&y>us-r){M=1.;float a=atan(y-(us-r),c);return .012-.004*step(abs(fract(a*4.14+.5)-.5),.035);}
 float px=x-x0-b*floor((x-x0)/b+.5);if(y<us-r){if(y>us-r-.022&&abs(px)<max(.03,b*.13+.006)){M=1.;return .022;}if(y<.06&&abs(px)<max(.03,b*.13+.004)){M=1.;return .016;}}
 return 0.;}`
  };
  const SON = `
vec3 renk(vec2 p,float m,float id,out float cam){cam=0.;float n=fb(p*9.+id*3.1),i=gr(p*150.),L=gr(vec2(p.x*46.,p.y*2.5));
 if(m<1.5){vec3 c=mix(vec3(.70,.655,.575),vec3(.82,.785,.71),n);if(id>39.){float r=floor(p.y/.052),f=fract(p.y/.052),g=fract(p.x/.13+.5*mod(r,2.));c*=.86+.12*hs(vec2(r,floor(p.x/.13+.5*mod(r,2.))));if(f<.05||g<.02)c*=.72;}return c*(.93+.1*i)*(.93+.1*L);}
 if(m<2.5){vec3 c=uH==1.?mix(vec3(.72,.47,.33),vec3(.82,.60,.44),n):mix(vec3(.80,.795,.77),vec3(.88,.875,.85),n);return c*(.96+.06*i)*(.93+.1*L);}
 if(m<3.5){if(id>98.){float g=fract(p.x/.0135);return vec3(.46,.20,.135)*(g<.16?.75:1.);}float ro=floor(p.y/.0135),bx=floor(p.x/.043+.5*mod(ro,2.)),fx=fract(p.x/.043+.5*mod(ro,2.)),fy=fract(p.y/.0135);if(fy<.17||fx<.055)return vec3(.50,.45,.40);float h=hs(vec2(bx,ro));vec3 c=mix(vec3(.34,.125,.08),vec3(.56,.26,.17),h);if(h>.93)c=vec3(.24,.11,.09);return c*(.82+.3*n)*(.9+.2*i);}
 if(m<4.5){cam=1.;return vec3(.03,.045,.055);}
 if(m<5.5)return vec3(.055,.065,.075);
 if(m<6.5)return vec3(.80,.79,.76);
 if(m<7.5){vec3 c=mix(vec3(.56,.555,.535),vec3(.70,.695,.67),n);return c*(.93+.12*i)*(.86+.2*L)*(.95+.06*hs(vec2(id,2.)));}
 if(m<8.5)return mix(vec3(.12,.06,.032),vec3(.21,.11,.058),gr(vec2(p.x*120.,p.y*6.)))*(fract(p.y/.09)<.04?.6:1.);
 if(m<9.5)return vec3(.52,.21,.125)*(.75+.4*hs(vec2(floor(p.x/.03),3.)));
 if(m<10.5)return vec3(.70,.66,.58);
 if(m<11.5){cam=.45;return vec3(.05);}
 return vec3(.075,.135,.10);}
vec3 gok(float y){return mix(vec3(.86,.87,.83),vec3(.50,.655,.76),smoothstep(0.,1.,y));}
vec4 golge(vec2 p,float e){float z=yz(p),m=M,id=I;if(z<-8.)return vec4(0);
 vec2 eg=vec2(0);for(int i=0;i<4*uK;i++){vec2 y=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1);float h=yz(p+y*e);if(h>-8.)eg+=y*(h-z);}
 vec3 N=normalize(vec3(-clamp(eg/(2.*e),-1.7,1.7),1.));
 float sn=clamp(dot(N,uL),0.,1.),ac=1.,T=min((D-z)/uL.z*.62,.62);
 if(sn>0.){ac=1.;for(int i=1;i<=44*uK;i++){float f=float(i)/44.;float t=T*f*(.35+.65*f)+.0025;float h=yz(p+uL.xy*t)-(z+uL.z*t);if(h>-.0035)ac=min(ac,clamp(-h/.0035*.5-.0,0.,1.));if(h>0.){ac=0.;break;}}}
 float o=0.;for(int i=0;i<12*uK;i++){float a=float(i)*2.39996,r=.012+.0085*float(i);vec2 q=p+vec2(cos(a),sin(a))*r;float h=yz(q);if(h>-8.)o+=clamp((h-z)/r,0.,1.4);}
 // derindeki yüzey gökyüzünü daha az görür
 float ao=clamp(1.-o/12.*.95,.12,1.);float cam;vec3 a=renk(p,m,id,cam);
 vec3 c=a*(vec3(1.62,1.42,1.14)*sn*ac+vec3(.40,.50,.63)*ao*(.72+.28*N.y)+vec3(.20,.165,.12)*ao*clamp(1.-p.y*1.3,0.,1.));
 if(cam>0.){float t=hs(vec2(id,5.))-.5;float b=smoothstep(.42,.62,fb(vec2(p.x*2.2+t*1.5-p.y*.9,p.y*2.6+t)));
  vec3 y=mix(vec3(.10,.17,.23),vec3(.45,.58,.66),clamp(p.y*.75+.12+t*.3,0.,1.));y=mix(y,vec3(.80,.83,.83),b*.5);
  if(cam<.9){float tv=uH>1.5?.37:.13,k=clamp(p.y/tv,0.,1.),v=hs(vec2(id,1.));vec3 ic1=mix(vec3(.10,.075,.05),vec3(.50,.36,.21),k*k)*(.7+.5*v);ic1+=vec3(.75,.55,.32)*smoothstep(.10,.0,abs(k-.93))*.7;c=mix(ic1,y,.34)*(.5+.5*ao)+c*.2;}
  else c+=y*(.34+.5*ac)*(.4+.6*ao);}
 return vec4(c,1.);}
vec3 ton(vec3 c){c*=.86;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){vec2 f=vec2(gl_FragCoord.x,uB.y-0.)*1.;vec4 t=vec4(0);float e=.55/uB.z;e=max(e,.0012);
 vec2 g=vec2(gl_FragCoord.x-uB.x,gl_FragCoord.y-uB.y)/uB.z;
 vec3 zemin=vec3(0);
 if(uEnv>.5){if(g.y>=0.){float k=clamp(g.y*uB.z/uEnv,0.,1.);zemin=mix(vec3(.955,.945,.915),vec3(.80,.865,.895),smoothstep(0.,.95,k));}
  else{float d=-g.y*uB.z/uEnv;zemin=mix(vec3(.80,.795,.775),vec3(.905,.91,.90),smoothstep(0.,.34,d));
   float s=log2(1.+d*26.)*2.6,w=fwidth(s);zemin*=1.-.085*(1.-smoothstep(0.,max(w,.03)*1.3,abs(fract(s)-.5)-0.))*smoothstep(.0,.03,d);
   float ux=max(max(-g.x,g.x-uW),0.),q=length(vec2(ux*1.3,g.y*2.6));zemin*=1.-(.42+.12*uT)*exp(-q*9.)*uA-.16*uA*exp(-q*2.6);}
  zemin+=(hs(gl_FragCoord.xy*.013)-.5)*.007;}
 if(g.x>-.02&&g.x<uW+.02&&g.y>-.02&&g.y<1.02){for(int i=0;i<uN;i++){vec2 o=uN==1?vec2(0):uN==2?(i==0?vec2(.25):vec2(-.25)):i==0?vec2(.125,.375):i==1?vec2(-.125,-.375):i==2?vec2(.375,-.125):vec2(-.375,.125);vec2 p=g+o/uB.z;if(p.x>=0.&&p.x<uW&&p.y>=0.&&p.y<1.){vec4 c=golge(p,e);t+=vec4(ton(c.rgb)*c.a,c.a);}}t*=uA/float(uN);}
 if(uEnv>.5)cikti=vec4(t.rgb+zemin*(1.-t.a),1.);else cikti=t;}`;

  const GUNES = [-0.56, 0.62, 0.62];
  const tuval = document.createElement("canvas");
  let gl = null, prog = {}, kademe = 0, yavas = 0, sonKare = 0;
  const KADEME = [[2, 1], [1, 1], [1, 0.75], [1, 0.55]]; // hareket hâlinde [örnek, çözünürlük]; durunca hep 4 örnek ve tam çözünürlük
  const sade = new URLSearchParams(location.search).get("sade") === "1";
  try { if (!sade) gl = tuval.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: "high-performance" }); } catch {}

  function derle(ad) { // derlemeyi başlatır, sonucu beklemez
    if (prog[ad]) return prog[ad];
    const p = gl.createProgram(), ek = (tur, kod) => { const s = gl.createShader(tur); gl.shaderSource(s, kod); gl.compileShader(s); gl.attachShader(p, s); return s; };
    ek(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}");
    const fs = ek(gl.FRAGMENT_SHADER, ORTAK + H[ad] + SON);
    gl.linkProgram(p);
    return (prog[ad] = { p, fs, u: null });
  }
  const pk = gl && gl.getExtension("KHR_parallel_shader_compile");
  function al(ad) {
    const k = derle(ad);
    if (!k.u) {
      if (!gl.getProgramParameter(k.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) { console.warn("cephe derlenemedi", ad, gl.getShaderInfoLog(k.fs)); Isik.hazir = false; } return null; }
      k.u = {}; for (const n of ["uB", "uW", "uEnv", "uT", "uL", "uN", "uH", "uK", "uA"]) k.u[n] = gl.getUniformLocation(k.p, n);
    }
    return k;
  }

  const Isik = window.Isik = {
    hazir: !!gl, tuval,
    // önce istenen cephe derlenir, diğerleri sırayla arkadan gelir: ilk görüntü beklemez
    hazirla(ilk = []) {
      const sira = [...new Set([...ilk, ...Object.keys(H)])];
      const adim = () => { if (!gl || !sira.length) return; const ad = sira[0]; derle(ad); if (Isik.derli(ad)) sira.shift(); setTimeout(adim, 60); };
      adim();
    },
    // derleme arka planda bitti mi (bekletmeden sorar)
    derli(ad) { return !!gl && !gl.isContextLost() && (!pk || gl.getProgramParameter(derle(ad).p, pk.COMPLETION_STATUS_KHR)); },
    // a: {id, oran, W, H (css px), x, yer, gh, ortam, tutus, gunes, gorunur, hareket}
    ciz(a) {
      if (!Isik.hazir || gl.isContextLost()) return false;
      const k = al(a.id); if (!k) return false;
      if (a.hareket && a.say !== false) { const t = performance.now(); Isik.kare(t - sonKare); sonKare = t; }
      const hk = a.hareket ? KADEME[kademe] : [4, 1], d = a.dpr || Isik.dpr(a.W, a.H) * hk[1], w = Math.round(a.W * d), h = Math.round(a.H * d);
      if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
      const g = a.gunes || GUNES, b = Math.hypot(g[0], g[1], g[2]), u = k.u;
      gl.viewport(0, 0, w, h); gl.useProgram(k.p);
      gl.uniform3f(u.uB, a.x * d, h - a.yer * d, a.gh * d); gl.uniform1f(u.uW, a.oran); gl.uniform1f(u.uEnv, a.ortam ? h : 0);
      gl.uniform1f(u.uT, a.tutus || 0); gl.uniform1f(u.uH, a.id === "avlu" ? 1 : a.id === "muze" ? 2 : 0); gl.uniform1f(u.uA, a.gorunur ?? 1); gl.uniform3f(u.uL, g[0] / b, g[1] / b, g[2] / b); gl.uniform1i(u.uK, 1); gl.uniform1i(u.uN, a.ornek || hk[0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    },
    dpr(W, H) { return Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(4.2e6 / (W * H))); },
    // art arda yavaş kare gelirse hareketli görüntü sadeleşir; şekil ve oran değişmez
    kare(ms) { if (ms > 30 && ms < 400) { if (++yavas > 5 && kademe < KADEME.length - 1) { kademe++; yavas = 0; } } else if (yavas) yavas--; },
    kopya(a, hedef) { const d = Math.min(3, (window.devicePixelRatio || 1) * 1.5); if (!Isik.ciz({ ...a, dpr: d, ornek: 4 })) return false; hedef.width = tuval.width; hedef.height = tuval.height; hedef.getContext("2d").drawImage(tuval, 0, 0); return true; }
  };
  if (gl) {
    tuval.addEventListener("webglcontextlost", (e) => { e.preventDefault(); prog = {}; });
    tuval.addEventListener("webglcontextrestored", () => { Isik.hazirla(); window.dispatchEvent(new Event("resize")); });
  }
})();
