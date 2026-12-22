import { Color, ShaderMaterial, Vector2, type Texture } from "three";

// Studio lighting in display space. The large upper softbox, strip lights
// and orange bounce stay fixed while the case turns under the light.
const vertexShader = /* glsl */ `
  varying vec3 normalV, eye, local;
  varying vec2 st;
  void main() {
    vec4 q = vec4(position, 1.);
    vec3 m = normal;
    #ifdef USE_INSTANCING
      q = instanceMatrix * q;
      m = mat3(instanceMatrix) * m;
    #endif
    vec4 p = modelViewMatrix * q;
    normalV = normalMatrix * m;
    local = position;
    eye = -p.xyz;
    st = uv;
    gl_Position = projectionMatrix * p;
  }
`;

const studio = /* glsl */ `
  varying vec3 normalV, eye, local;
  varying vec2 st;
  float grain(vec2 p) {
    return fract(52.982 * fract(dot(p, vec2(.06711056, .00583715)))) - .5;
  }
  float box(vec2 p, vec2 b, float blur) {
    vec2 d = abs(p) - b;
    return 1. - smoothstep(-blur, blur, max(d.x,d.y));
  }
`;

/** The shaders work in display space, so tints skip the linear conversion. */
export function setTint(material: ShaderMaterial, hex: string) {
  material.uniforms.tint.value.set(hex).convertLinearToSRGB();
}

export function finish(hex: string, gloss = 0.16, metal = 0) {
  return new ShaderMaterial({
    uniforms: {
      tint: { value: new Color(hex).convertLinearToSRGB() },
      dark: { value: 0 },
      gloss: { value: gloss },
      metal: { value: metal },
      sketch: { value: 0 },
    },
    vertexShader,
    fragmentShader:
      studio +
      /* glsl */ `
      uniform vec3 tint;
      uniform float gloss, metal, sketch, dark;
      void main() {
        vec3 n = normalize(normalV), v = normalize(eye);
        vec3 r = reflect(-v, n);
        float rim = pow(1. - max(0., dot(n,v)), 3.);
        float key = max(0., dot(n, normalize(vec3(-.62,.83,.62))));
        float sky = max(0., n.y);
        float ground = max(0., -n.y);
        vec3 light = vec3(.41,.35,.32) + key * vec3(.67,.69,.71)
                   + sky * .13 + ground * vec3(.46,.175,.065);
        light += vec3(.34,.119,.038) * max(n.x,0.);
        light *= 1. + clamp(local.y,-1.,1.) * .085;
        float grainy = grain(gl_FragCoord.xy);
        vec3 col = tint * light;
        float studio = box(r.xy - vec2(-.38,.76), vec2(.5,.14),.085);
        studio += box(r.xy - vec2(.91,.23), vec2(.06,.41),.065);
        studio += pow(max(0., dot(r, normalize(vec3(-.72,.68,.27)))), 23.);
        col += gloss * studio * vec3(1.,.94,.82);
        col += vec3(1.,.72,.47) * rim * (.1 + gloss*.42);
        col += vec3(1.,.43,.16) * pow(max(0., dot(n,normalize(vec3(.85,.22,-.45)))), 5.) * .85;
        col = mix(col, vec3(.11,.085,.07) + vec3(.62,.58,.54) *
            (.5+.5*sin(10.*r.y + 2.*r.x)) + studio*.8 + rim*.4, metal);
        // Compress the highlights without burning out the ivory.
        col = min(col, .88 + .12*(1.-exp(-max(col-.88,vec3(0.))*8.)));
        if (sketch>.001) {
          float outline = smoothstep(.04,.22,length(fwidth(n)));
          vec3 lines = abs(fract(local*4.+.5)-.5)/max(fwidth(local)*4.,vec3(.001));
          vec3 ink = (1.-smoothstep(vec3(.1),vec3(.8),lines))*smoothstep(vec3(.0001),vec3(.001),fwidth(local));
          float grid = max(max(ink.x,ink.y),ink.z);
          vec3 pencil = vec3(.19,.078,.043)+vec3(1.,.73,.43)*(.19*key+.18*grid+outline+.48*rim);
          col=mix(col,pencil,sketch);
        }
        // Lights out: the case falls back to a warm silhouette, and the tube
        // spills amber on anything that faces the viewer or catches an edge.
        if (dark>.001) {
          float spill = pow(max(0.,n.z),3.)*.2 + rim*.95 + studio*gloss*.5;
          vec3 night = tint*light*vec3(.2,.085,.065) + tint*vec3(1.,.5,.15)*spill;
          col = mix(col, night, dark);
        }
        gl_FragColor = vec4(col + grainy * (.055 - metal*.035), 1.);
      }
    `,
  });
}

export function phosphor() {
  const uniforms = {
    time: { value: 0 },
    chapter: { value: 0 },
    gaze: { value: new Vector2() },
    blink: { value: 1 },
    pattern: { value: 0 },
    night: { value: 1 },
    petals: { value: 6 },
    stepIndex: { value: 0 },
    // The glass as a window: a world drawn in screen space behind it.
    portal: { value: null as Texture | null },
    resolution: { value: new Vector2(1, 1) },
    tune: { value: 0 },
    lock: { value: 0 },
    hiss: { value: 0 },
    // The face a visitor drew, one texel per phosphor cell.
    doodle: { value: null as Texture | null },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      studio +
      /* glsl */ `
      uniform float time, chapter, blink, pattern, night, petals, stepIndex;
      uniform float tune, lock, hiss;
      uniform vec2 gaze, resolution;
      uniform sampler2D portal, doodle;
      float stroke(float d, float width) {
        return 1.-smoothstep(width-.009,width+.009,abs(d));
      }
      float smiley(vec2 p) {
        vec2 e = vec2(abs(p.x)-.295, p.y-.14);
        float eyes = length(vec2(e.x, max(abs(e.y) - .092*blink,0.)));
        float smile = length(vec2(max(abs(p.x)-.31,0.), p.y+.32-.14*pow(min(abs(p.x)/.31,1.),2.)));
        return max(stroke(eyes,.062*blink+.014),stroke(smile,.038));
      }
      float signal(vec2 p, float mode) {
        float result=0.;
        // 10 is a blank tube, 9 is the main site's star, just arrived.
        if(mode>9.5) return 0.;
        if(mode>8.5){
          float r=.46+.17*cos(4.*(atan(p.y,p.x+.00001)+.21));
          return max(0.,1.-smoothstep(r-.012,r+.012,length(p))-smiley(p*1.75+vec2(0.,.1)));
        }
        // An explicit level: a plain lookup in here makes Windows unroll the
        // glow loop, and the shader then takes seconds to compile.
        if(mode>7.5) return textureLod(doodle,(p*48.+vec2(48.5,36.5))/vec2(96.,72.),0.).r;
        if(mode>6.5 && stepIndex<1.5){
          if(stepIndex<.5){
            vec2 q=abs(p);
            float frame=box(p,vec2(.61,.405),.012)-box(p,vec2(.58,.375),.012);
            float slots=step(-.25,p.y)*stroke(p.x+.25,.012)*step(p.y,.4);
            float rows=stroke(p.y+.24,.012)*step(q.x,.6);
            result = max(frame,max(slots,rows));
          } else {
            vec2 q=vec2(abs(p.x)-.43,abs(p.y));
            float bracket=stroke(q.x+.86*q.y,.038)*step(q.y,.24);
            result = max(bracket,stroke(p.x-.38*p.y,.037)*step(abs(p.y),.35));
          }
        }
        else if(mode>5.5 && mode<6.5){
          float angle=atan(p.y,p.x+.00001);
          float a=petals*angle+time*.85+gaze.x*4.;
          float wave=length(p)-.39-.15*sin(a);
          float second=length(p)-.32-.17*sin(a+.9+.45*cos(time));
          result = max(stroke(wave,.029),stroke(second,.023));
        }
        else if(mode>4.5 && mode<5.5){
          vec2 q=p-vec2(-.07,.01);
          if(night>.5){
            float moon=(1.-smoothstep(.416,.432,length(q)))*smoothstep(.37,.389,length(q-vec2(.18,.12)));
            vec2 a=abs(p-vec2(.37,.33+.025*cos(time)));
            vec2 b=abs(p-vec2(.48,-.075));
            float stars=min(sqrt(a.x)+sqrt(a.y),1.44*(sqrt(b.x)+sqrt(b.y)));
            result = max(moon,1.-smoothstep(.39,.412,stars));
          } else {
            float rays=abs(sin(6.*atan(p.y,p.x+.00001)+time*.42))*length(p);
            result = max(1.-smoothstep(.26,.28,length(p)),stroke(rays,.145)*stroke(length(p)-.445,.091));
          }
        }
        else if (mode < .5 || mode>6.5) {
          result = smiley(p-gaze);
        }
        else if (mode < 1.5) {
          float id = floor(p.x*8.+.5);
          float h = .28+.16*sin(id*.82+time*2.+gaze.x*17.)+.09*cos(id*1.3-time*3.);
          result = box(vec2(p.x-id/8.,p.y),vec2(.039,h),.008)*step(abs(id),5.);
        }
        else if (mode < 2.5) {
          float rad = .5;
          float d = rad-length(p);
          float z = sqrt(max(0.,rad*rad-dot(p,p)));
          float u = atan(p.x,z) + time*.38+gaze.x*3.;
          float grid = min(abs(sin(u*7.))*z,.44*abs(sin(p.y*19.)));
          result = max(stroke(d,.012),step(0.,d)*stroke(grid,.065));
        }
        else if (mode < 3.5) {
          vec2 q = p - vec2(0.,.2+.032*sin(time*3.));
          float hook = abs(length(q)-.215);
          if(q.x < 0. && q.y < 0.) hook = 1.;
          result = max(stroke(hook,.055),max(box(p+vec2(0.,.084),vec2(.055,.115),.008),stroke(length(p+vec2(0.,.386)),.074)));
        }
        else {
          p *= 1.+.048*sin(time*4.);
          p.x = abs(p.x);
          p.y += .05;
          float lobes = length(p-vec2(.23,.23))-.305;
          float point = (p.x-p.y)*.707-.305;
          result = 1.-smoothstep(-.01,.01,p.x+p.y>.46 ? lobes : point);
        }
        return result;
      }
      void main(){
        vec2 p = (st*2.-1.) * vec2(1.,.746);
        vec3 n = normalize(normalV), v = normalize(eye);
        vec3 r = reflect(-v,n);
        float t = fract(chapter);
        float ch = pattern;
        float power = smoothstep(.0,.32,abs(t-.5));
        vec2 coord = p * (1.+.065*dot(p,p));
        coord.y /= .025+.975*power;
        vec2 pixel = floor(coord*48.+.5)/48.;
        float beam = 0., glow = 0.;
        // Once a world covers the tube its own picture can't be seen, and this
        // is the costly part just as the glass fills the screen.
        if(tune<.95 || power<.999){
          beam = signal(pixel,ch);
          for(int i=0;i<8;i++){
            float a = float(i)*.7854;
            vec2 dir = vec2(cos(a),sin(a));
            glow += .082*signal(coord+dir*.043,ch) + .046*signal(coord+dir*.092,ch);
          }
        }
        vec3 col = vec3(.066,.062,.057) + vec3(.078,.034,.012)*max(0.,1.-dot(p,p));
        col += vec3(.08,.075,.064) * smoothstep(.02,.8,p.y);
        float scan = .91 + .09*cos(p.y*520.) + .035*sin(18.*p.y-time*3.);
        col += power*(vec3(1.,.56,.17)*beam*scan + vec3(.62,.22,.04)*glow);
        col += vec3(1.,.4,.14)*(1.-power)*exp(-abs(p.y)*75.);
        // Between stations: rolling snow that tears sideways.
        if(hiss>.001){
          float row=floor(p.y*64.), beat=floor(time*24.);
          float snow=fract(sin(dot(vec2(floor(p.x*84.)+row*3.1,beat+row*7.7),vec2(12.99,78.23)))*43758.5);
          float bar=.55+.45*sin(p.y*7.-time*9.);
          col=mix(col,vec3(1.,.6,.22)*snow*snow*bar*1.15+vec3(.07,.045,.03),hiss*power);
        }
        // The world behind the glass. Out here it is an amber picture made of
        // the tube's own pixels; as the camera arrives the pixels let go and
        // the real colours come through.
        if(tune>.001){
          vec2 q=p*(1.+.045*dot(p,p));
          mat2 J=mat2(dFdx(q),dFdy(q));
          vec2 cell=(floor(q*62.)+.5)/62.-q;
          vec2 off=inverse(J)*cell*(1.-smoothstep(.0,.62,lock));
          vec3 seen=texture2D(portal,(gl_FragCoord.xy+off)/resolution).rgb;
          float lum=dot(seen,vec3(.3,.56,.14));
          lum=smoothstep(.16,.92,lum);
          vec3 mono=vec3(.07,.05,.036)+vec3(1.,.55,.16)*lum*1.12+vec3(.3,.22,.12)*lum*lum;
          float dots=1.-.34*smoothstep(.2,.5,max(abs(fract(q.x*62.)-.5),abs(fract(q.y*62.)-.5)));
          float lines=.93+.07*cos(p.y*520.);
          vec3 view=mix(mono*dots*lines,seen,smoothstep(.12,.8,lock));
          // It tunes in from the middle of the tube outwards.
          float open=smoothstep(0.,.16,tune*1.5-length(p)-.05*sin(p.y*40.+time*9.)*(1.-tune));
          col=mix(col,view,open*power);
        }
        float bare=1.-smoothstep(.45,.95,lock);
        // Reflections on the bowed glass and a dark lip under the bezel.
        float reflection = box(r.xy - vec2(-.45,.64),vec2(.66,.09),.045);
        reflection += .7 * box(r.xy - vec2(-.94,.48),vec2(.032,.26),.03);
        col += bare*vec3(.31,.29,.26) * reflection * smoothstep(.0,.65,p.y+.16);
        col += bare*vec3(.24,.19,.15)*pow(1.-max(0.,dot(n,v)),2.);
        col *= mix(1.,.6+.4*smoothstep(0.,.08,min(1.-abs(p.x),.746-abs(p.y))),bare);
        gl_FragColor = vec4(col + .03*bare*grain(gl_FragCoord.xy),1.);
      }
    `,
  });
  return { material, uniforms };
}
