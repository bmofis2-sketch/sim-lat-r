export interface SimulationState {
  magnitude: number;
  isRunning: boolean;
  elapsedTime: number;
}

export interface BuildingStats {
  maxDrift: number; // Maximum inter-story drift percentage
  baseShear: number; // Arbitrary units
  damageLevel: 'Yok' | 'Hafif' | 'Orta' | 'Ağır' | 'Yıkılma';
}
