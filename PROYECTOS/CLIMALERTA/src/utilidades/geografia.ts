/** Convierte latitud/longitud en grados a coordenadas 3D sobre una esfera. */
export function coordenadasAPosicion3D(
  latitud: number,
  longitud: number,
  radio: number,
): [number, number, number] {
  const phi = ((90 - latitud) * Math.PI) / 180;
  const theta = ((longitud + 180) * Math.PI) / 180;
  return [
    -radio * Math.sin(phi) * Math.cos(theta),
    radio * Math.cos(phi),
    radio * Math.sin(phi) * Math.sin(theta),
  ];
}
