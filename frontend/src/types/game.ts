// Game Types for Pest Control Tycoon

export interface Worker {
  id: string;
  name: string;
  skill: number; // 1-100
  happiness: number; // 1-100
  assignedRoomId: string | null;
  color: string;
  hireDate: number;
}

export type RoomType = 'office' | 'training' | 'storage';

export interface Room {
  id: string;
  type: RoomType;
  level: number; // 1-3
  position: number; // horizontal position in building
  floor: number; // 0 = ground, 1 = second floor, etc.
  workers: string[]; // worker IDs assigned
  maxWorkers: number;
  lastCollected?: number; // timestamp for revenue collection
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  reward: number;
  supplyCost: number;
  requiredSkill: number;
  duration: number; // milliseconds
  startedAt?: number;
  assignedWorkerId?: string;
  pestType: PestType;
}

export type PestType = 'ants' | 'roaches' | 'termites' | 'rodents' | 'wasps';

export interface GameState {
  money: number;
  supplies: number;
  workers: Worker[];
  rooms: Room[];
  missions: Mission[];
  activeMissions: Mission[];
  completedMissions: number;
  totalEarnings: number;
  gameTime: number; // in-game time
  lastSaved?: number;
}

export interface RoomConfig {
  type: RoomType;
  name: string;
  description: string;
  baseCost: number;
  upgradeCost: number[];
  maxWorkers: number[];
  revenuePerWorker?: number;
  skillBoostPerHour?: number;
  storageCapacity?: number[];
  icon: string;
  color: string;
}
