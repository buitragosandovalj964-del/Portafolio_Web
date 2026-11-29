import type { CategoriaEvento } from "@/dominio/tipos";

/** Recomendaciones base de seguridad por tipo de evento (se usan sin IA o si esta falla). */
export const RECOMENDACIONES_POR_CATEGORIA: Record<CategoriaEvento, string[]> = {
  sismo: [
    "Durante el temblor: agáchate, cúbrete y sujétate (lejos de ventanas y objetos que puedan caer).",
    "Después: revisa si hay fugas de gas o daños estructurales antes de volver a entrar.",
    "Prepárate para réplicas y ten una mochila de emergencia lista.",
  ],
  incendio: [
    "Si estás cerca, sigue las indicaciones de evacuación de las autoridades locales.",
    "Cierra ventanas y puertas para reducir la entrada de humo; usa mascarilla N95 si hay humo.",
    "Evita actividades al aire libre y mantén las rutas de evacuación despejadas.",
  ],
  tormenta: [
    "Busca refugio en un edificio sólido; evita zonas abiertas y árboles aislados.",
    "Mantente informado por canales oficiales y carga tus dispositivos.",
    "No cruces calles inundadas ni cables caídos.",
  ],
  volcan: [
    "Respeta las zonas de exclusión y los avisos de evacuación.",
    "Ante caída de ceniza: protege vías respiratorias y cubre fuentes de agua.",
    "Evita conducir con ceniza: reduce la visibilidad y daña los motores.",
  ],
  inundacion: [
    "Sube a zonas altas y evita cruzar corrientes: 15 cm de agua en movimiento pueden arrastrarte.",
    "Desconecta la electricidad si el agua puede alcanzarla.",
    "No consumas agua de la red hasta confirmar que es segura.",
  ],
  sequia: [
    "Haz un uso responsable del agua y respeta las restricciones locales.",
    "Almacena agua potable y revisa posibles fugas.",
    "Atención a riesgo de incendios: evita fuegos al aire libre.",
  ],
  otro: [
    "Consulta la fuente oficial del evento para conocer el alcance y las medidas recomendadas.",
    "Sigue siempre las instrucciones de protección civil de tu zona.",
  ],
};
