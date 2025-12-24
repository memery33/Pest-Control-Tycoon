// Game Types for Pest Control Tycoon - Incremental Clicker

export interface Worker {
  id: string;
  name: string;
  level: number;
  efficiency: number; // multiplier for mission rewards
  assignedTo: 'idle' | 'mission' | 'autoExterminate';
  missionId?: string;
  color: string;
  avatar: string;
}

export interface TechBay {
  id: string;
  level: number;
  workerId: string | null;
  position: number; // floor position in tower
  unlocked: boolean;
}

export interface TowerFloor {
  id: string;
  type: 'techBay' | 'storage' | 'training' | 'research' | 'autoExterminator';
  level: number;
  position: number;
  workerId?: string | null;
  bonus: number; // percentage bonus this floor provides
}

export type PestType = 'ant' | 'roach' | 'spider' | 'fly' | 'wasp' | 'termite' | 'rat';

export interface Pest {
  id: string;
  type: PestType;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  value: number;
  health: number;
  size: number;
}

export interface Mission {
  id: string;
  name: string;
  description: string;
  location: string;
  difficulty: number; // 1-5
  duration: number; // seconds
  reward: number;
  xpReward: number;
  requiredLevel: number;
  pestTypes: PestType[];
  buildingType: 'house' | 'restaurant' | 'warehouse' | 'office' | 'hospital' | 'factory';
  startedAt?: number;
  assignedWorkerId?: string;
  completed?: boolean;
}

export interface ActiveMission extends Mission {
  progress: number; // 0-100
  startedAt: number;
  assignedWorkerId: string;
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  category: 'tap' | 'auto' | 'mission' | 'special';
  level: number;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
  effect: number;
  effectType: 'tapPower' | 'autoRate' | 'missionSpeed' | 'coinMultiplier' | 'pestSpawn';
}

export interface GameState {
  coins: number;
  totalCoins: number;
  totalTaps: number;
  totalPestsKilled: number;
  tapPower: number;
  autoExterminate: number; // coins per second
  coinMultiplier: number;
  workers: Worker[];
  towerFloors: TowerFloor[];
  missions: Mission[];
  activeMissions: ActiveMission[];
  completedMissions: number;
  upgrades: Upgrade[];
  maxWorkers: number;
  pestSpawnRate: number; // pests per second
  lastSaved?: number;
}

export const PEST_CONFIG: Record<PestType, { emoji: string; baseValue: number; speed: number; size: number; color: string }> = {
  ant: { emoji: '🐜', baseValue: 1, speed: 2, size: 24, color: '#4a4a4a' },
  roach: { emoji: '🪳', baseValue: 3, speed: 1.5, size: 32, color: '#8B4513' },
  spider: { emoji: '🕷️', baseValue: 5, speed: 2.5, size: 28, color: '#2d2d2d' },
  fly: { emoji: '🪰', baseValue: 2, speed: 4, size: 20, color: '#228B22' },
  wasp: { emoji: '🐝', baseValue: 8, speed: 3, size: 30, color: '#FFD700' },
  termite: { emoji: '🐛', baseValue: 4, speed: 1, size: 22, color: '#D2691E' },
  rat: { emoji: '🐀', baseValue: 15, speed: 2, size: 40, color: '#808080' },
};

export const BUILDING_TYPES = {
  house: { emoji: '🏠', name: 'House' },
  restaurant: { emoji: '🍽️', name: 'Restaurant' },
  warehouse: { emoji: '🏭', name: 'Warehouse' },
  office: { emoji: '🏢', name: 'Office Building' },
  hospital: { emoji: '🏥', name: 'Hospital' },
  factory: { emoji: '🏭', name: 'Factory' },
};
