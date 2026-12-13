import { Color, ShaderMaterial, Vector2 } from "three";

// Studio lighting in display space. The large upper softbox, strip lights
// and orange bounce stay fixed while the case turns under the light.
const vertexShader = /* glsl */ `
  varying vec3 normalV, eye, local;
  varying vec2 st;
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    normalV = normalMatrix * normal;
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

export function finish(hex: string, gloss = 0.16, metal = 0) {
  return new ShaderMaterial({
    uniforms: {
      tint: { value: new Color(hex).convertLinearToSRGB() },
      gloss: { value: gloss },
      metal: { value: metal },
    },
    vertexShader,
    fragmentShader:
      studio +
      /* glsl */ `
      uniform vec3 tint;
      uniform float gloss, metal;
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
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader:
      studio +
      /* glsl */ `
      uniform float time, chapter, blink;
      uniform vec2 gaze;
      float stroke(float d, float width) {
        return 1.-smoothstep(width-.009,width+.009,abs(d));
      }
      float signal(vec2 p, float mode) {
        if (mode < .5) {
          p -= gaze;
          vec2 e = vec2(abs(p.x)-.295, p.y-.14);
          float eyes = length(vec2(e.x, max(abs(e.y) - .092*blink,0.)));
          float smile = length(vec2(max(abs(p.x)-.31,0.), p.y+.32-.14*pow(min(abs(p.x)/.31,1.),2.)));
          return max(stroke(eyes,.062*blink+.014),stroke(smile,.038));
        }
        if (mode < 1.5) {
          float id = floor(p.x*8.+.5);
          float h = .28+.16*sin(id*.82+time*2.+gaze.x*17.)+.09*cos(id*1.3-time*3.);
          return box(vec2(p.x-id/8.,p.y),vec2(.039,h),.008)*step(abs(id),5.);
        }
        if (mode < 2.5) {
          float rad = .5;
          float d = rad-length(p);
          float z = sqrt(max(0.,rad*rad-dot(p,p)));
          float u = atan(p.x,z) + time*.38+gaze.x*3.;
          float grid = min(abs(sin(u*7.))*z,.44*abs(sin(p.y*19.)));
          return max(stroke(d,.012),step(0.,d)*stroke(grid,.065));
        }
        if (mode < 3.5) {
          vec2 q = p - vec2(0.,.2+.032*sin(time*3.));
          float hook = abs(length(q)-.215);
          if(q.x < 0. && q.y < 0.) hook = 1.;
          return max(stroke(hook,.055),max(box(p+vec2(0.,.084),vec2(.055,.115),.008),stroke(length(p+vec2(0.,.386)),.074)));
        }
        p *= 1.+.048*sin(time*4.);
        p.x = abs(p.x);
        p.y += .05;
        float lobes = length(p-vec2(.23,.23))-.305;
        float point = (p.x-p.y)*.707-.305;
        return 1.-smoothstep(-.01,.01,p.x+p.y>.46 ? lobes : point);
      }
      void main(){
        vec2 p = (st*2.-1.) * vec2(1.,.746);
        vec3 n = normalize(normalV), v = normalize(eye);
        vec3 r = reflect(-v,n);
        float t = fract(chapter);
        float ch = floor(chapter+.5);
        float power = smoothstep(.0,.32,abs(t-.5));
        vec2 coord = p * (1.+.065*dot(p,p));
        coord.y /= .025+.975*power;
        vec2 pixel = floor(coord*48.+.5)/48.;
        float beam = signal(pixel,ch);
        float glow = 0.;
        for(int i=0;i<8;i++){
          float a = float(i)*.7854;
          vec2 dir = vec2(cos(a),sin(a));
          glow += .082*signal(coord+dir*.043,ch) + .046*signal(coord+dir*.092,ch);
        }
        vec3 col = vec3(.066,.062,.057) + vec3(.078,.034,.012)*max(0.,1.-dot(p,p));
        col += vec3(.08,.075,.064) * smoothstep(.02,.8,p.y);
        float scan = .91 + .09*cos(p.y*520.) + .035*sin(18.*p.y-time*3.);
        col += power*(vec3(1.,.56,.17)*beam*scan + vec3(.62,.22,.04)*glow);
        col += vec3(1.,.4,.14)*(1.-power)*exp(-abs(p.y)*75.);
        // Reflections on the bowed glass and a dark lip under the bezel.
        float reflection = box(r.xy - vec2(-.45,.64),vec2(.66,.09),.045);
        reflection += .7 * box(r.xy - vec2(-.94,.48),vec2(.032,.26),.03);
        col += vec3(.31,.29,.26) * reflection * smoothstep(.0,.65,p.y+.16);
        col += vec3(.24,.19,.15)*pow(1.-max(0.,dot(n,v)),2.);
        col *= .6+.4*smoothstep(0.,.08,min(1.-abs(p.x),.746-abs(p.y)));
        gl_FragColor = vec4(col + .03*grain(gl_FragCoord.xy),1.);
      }
    `,
  });
  return { material, uniforms };
}
