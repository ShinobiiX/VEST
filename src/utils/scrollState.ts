// Shared mutable bridge read directly in R3F useFrame for 60fps zero-re-render choreography
export const cadastreState = {
  scrollProgress: 0, // 0..1 across full document
  scrollVelocity: 0, // smoothed scroll velocity impulse
  mouseX: 0, // -1..1
  mouseY: 0, // -1..1
  activeLayer: 2, // 0..4 highlighted in Proof of Ownership ledger
  activeEcoIndex: 0, // 0..6 highlighted in Ecosystem dossier deck
  surveyMode: 'scan' as 'scan' | 'fracture' | 'axon' | 'horizon',
};
