/** Shader del planeta: mezcla día/noche según la dirección del sol y agrega brillo especular en océanos. */
export const verticePlaneta = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalMundo;
  varying vec3 vPosicionMundo;

  void main() {
    vUv = uv;
    vNormalMundo = normalize(mat3(modelMatrix) * normal);
    vec4 posicionMundo = modelMatrix * vec4(position, 1.0);
    vPosicionMundo = posicionMundo.xyz;
    gl_Position = projectionMatrix * viewMatrix * posicionMundo;
  }
`;

export const fragmentoPlaneta = /* glsl */ `
  uniform sampler2D mapaDia;
  uniform sampler2D mapaNoche;
  uniform sampler2D mapaOceanos;
  uniform vec3 direccionSol;
  uniform float iluminacionTotal;

  varying vec2 vUv;
  varying vec3 vNormalMundo;
  varying vec3 vPosicionMundo;

  void main() {
    vec3 normal = normalize(vNormalMundo);
    float luz = dot(normal, normalize(direccionSol));

    vec3 colorDia = texture2D(mapaDia, vUv).rgb;
    vec3 colorNoche = texture2D(mapaNoche, vUv).rgb * 1.6;
    float esOceano = texture2D(mapaOceanos, vUv).r;

    // Transición suave en el terminador (amanecer/atardecer)
    float mezcla = smoothstep(-0.12, 0.2, luz);
    vec3 color = mix(colorNoche, colorDia * (0.4 + 0.85 * max(luz, 0.0)), mezcla);

    // Reflejo especular del sol en los océanos
    vec3 haciaCamara = normalize(cameraPosition - vPosicionMundo);
    vec3 reflejo = reflect(-normalize(direccionSol), normal);
    float brillo = pow(max(dot(reflejo, haciaCamara), 0.0), 40.0);
    color += vec3(1.0, 0.95, 0.85) * brillo * esOceano * mezcla * 0.7;

    // Tono cálido en el borde del terminador
    float borde = smoothstep(0.0, 0.25, luz) * (1.0 - smoothstep(0.25, 0.5, luz));
    color += vec3(0.9, 0.35, 0.1) * borde * 0.12;

    // Modo satélite: planeta completamente iluminado, con leve oscurecimiento en el borde
    float vista = max(dot(normal, haciaCamara), 0.0);
    vec3 colorSatelite = pow(colorDia, vec3(0.78)) * 1.3 * mix(0.5, 1.0, smoothstep(0.0, 0.5, vista));
    colorSatelite += vec3(1.0, 0.95, 0.85) * pow(vista, 12.0) * esOceano * 0.08;
    color = mix(color, colorSatelite, iluminacionTotal);

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Shader de la atmósfera: resplandor azul basado en efecto Fresnel. */
export const verticeAtmosfera = /* glsl */ `
  varying vec3 vNormalVista;
  void main() {
    vNormalVista = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragmentoAtmosfera = /* glsl */ `
  varying vec3 vNormalVista;
  void main() {
    float intensidad = pow(0.7 - dot(vNormalVista, vec3(0.0, 0.0, 1.0)), 3.0);
    gl_FragColor = vec4(0.25, 0.6, 1.0, 1.0) * intensidad * 0.9;
  }
`;
