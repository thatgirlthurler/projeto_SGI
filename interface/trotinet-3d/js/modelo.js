import * as THREE from "three";

// O ponto mais baixo e o centro (em X) do pneu, para saber como a trotinete assenta
function medirPneu(modelo, nome) {
  const pneu = modelo.getObjectByName(nome);
  if (!pneu) return null;
  const caixa = new THREE.Box3().setFromObject(pneu, true);
  return { x: (caixa.min.x + caixa.max.x) / 2, y: caixa.min.y };
}

// Prepara uma trotinete acabada de carregar: todas ficam com 1.6 unidades na
// maior dimensão, direitas, centradas na origem e com os pneus no chão (y = 0).
// Devolve o sentido em X para onde está virada (1 ou -1).
export function prepararModelo(modelo) {
  const tamanho = new THREE.Box3().setFromObject(modelo).getSize(new THREE.Vector3());
  const maxDim = Math.max(tamanho.x, tamanho.y, tamanho.z);
  if (maxDim > 0) modelo.scale.setScalar(1.6 / maxDim);

  // Alguns modelos vêm inclinados: roda-os até os dois pneus tocarem no chão
  const pneuFrente = medirPneu(modelo, "Roda_Dianteira_Pneu");
  const pneuTras = medirPneu(modelo, "Roda_Traseira_Pneu");
  let frente = 1;
  if (pneuFrente && pneuTras) {
    const distancia = pneuFrente.x - pneuTras.x;
    frente = Math.sign(distancia);
    modelo.rotation.z = -Math.atan((pneuFrente.y - pneuTras.y) / distancia);
  }

  const caixa = new THREE.Box3().setFromObject(modelo);
  const centro = caixa.getCenter(new THREE.Vector3());
  modelo.position.x -= centro.x;
  modelo.position.z -= centro.z;
  modelo.position.y -= caixa.min.y;

  return frente;
}
