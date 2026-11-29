/** Nubes procedurales: ruido fractal 3D sobre la esfera (sin costuras ni pixelado). */
export const verticeNubes = /* glsl */ `
  varying vec3 vPosicionLocal;
  varying vec3 vNormalMundo;

  void main() {
    vPosicionLocal = position;
    vNormalMundo = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentoNubes = /* glsl */ `
  uniform float tiempo;
  uniform vec3 direccionSol;

  varying vec3 vPosicionLocal;
  varying vec3 vNormalMundo;

  float hash(vec3 punto) {
    punto = fract(punto * 0.3183099 + 0.1);
    punto *= 17.0;
    return fract(punto.x * punto.y * punto.z * (punto.x + punto.y + punto.z));
  }

  float ruido(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 punto) {
    float valor = 0.0;
    float amplitud = 0.5;
    for (int octava = 0; octava < 6; octava++) {
      valor += amplitud * ruido(punto);
      punto *= 2.03;
      amplitud *= 0.5;
    }
    return valor;
  }

  void main() {
    vec3 punto = normalize(vPosicionLocal) * 3.2 + vec3(tiempo * 0.02, 0.0, 0.0);
    float densidad = smoothstep(0.5, 0.78, fbm(punto));

    float luz = clamp(dot(normalize(vNormalMundo), normalize(direccionSol)) * 1.2 + 0.15, 0.0, 1.0);
    vec3 color = mix(vec3(0.05, 0.07, 0.1), vec3(1.0), luz);

    gl_FragColor = vec4(color, densidad * 0.85);
  }
`;
