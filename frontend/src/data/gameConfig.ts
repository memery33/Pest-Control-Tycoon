// Game Configuration
import { RoomConfig, PestType } from '../types/game';

export const ROOM_CONFIGS: Record<string, RoomConfig> = {
  office: {
    type: 'office',
    name: 'Office',
    description: 'Workers handle customer calls and generate passive income',
    baseCost: 100,
    upgradeCost: [250, 500],
    maxWorkers: [2, 3, 4],
    revenuePerWorker: 5,
    icon: 'phone',
    color: '#4CAF50',
  },
  training: {
    type: 'training',
    name: 'Training Room',
    description: 'Workers train here to improve their skills',
    baseCost: 200,
    upgradeCost: [400, 800],
    maxWorkers: [1, 2, 3],
    skillBoostPerHour: 5,
    icon: 'school',
    color: '#2196F3',
  },
  storage: {
    type: 'storage',
    name: 'Equipment Storage',
    description: 'Stores supplies needed for pest control missions',
    baseCost: 150,
    upgradeCost: [300, 600],
    maxWorkers: [1, 1, 2],
    storageCapacity: [50, 100, 200],
    icon: 'inventory',
    color: '#FF9800',
  },
};

export const WORKER_NAMES = [
  'Mike', 'Sarah', 'Tom', 'Lisa', 'Dave', 'Emma', 'Jake', 'Amy',
  'Chris', 'Maria', 'Kevin', 'Rachel', 'Steve', 'Diana', 'Paul', 'Nina',
];

export const WORKER_COLORS = [
  '#E91E63', '#9C27B0', '#673AB7', '#3F51B5', '#009688', '#FF5722',
  '#795548', '#607D8B', '#F44336', '#00BCD4',
];

export const WORKER_HIRE_COST = 50;

export const PEST_TYPES: Record<PestType, { name: string; icon: string; difficulty: number }> = {
  ants: { name: 'Ants', icon: '🐜', difficulty: 1 },
  roaches: { name: 'Roaches', icon: '🪳', difficulty: 2 },
  termites: { name: 'Termites', icon: '🐛', difficulty: 3 },
  rodents: { name: 'Rodents', icon: '🐀', difficulty: 4 },
  wasps: { name: 'Wasps', icon: '🐝', difficulty: 5 },
};

export const MISSION_TEMPLATES = [
  { title: 'Ant Infestation', pest: 'ants' as PestType, baseReward: 30, baseSupply: 5 },
  { title: 'Kitchen Roaches', pest: 'roaches' as PestType, baseReward: 50, baseSupply: 10 },
  { title: 'Termite Damage', pest: 'termites' as PestType, baseReward: 80, baseSupply: 15 },
  { title: 'Rodent Problem', pest: 'rodents' as PestType, baseReward: 100, baseSupply: 20 },
  { title: 'Wasp Nest Removal', pest: 'wasps' as PestType, baseReward: 120, baseSupply: 25 },
];

export const INITIAL_MONEY = 300;
export const INITIAL_SUPPLIES = 30;
export const MAX_ACTIVE_MISSIONS = 3;
export const MISSION_REFRESH_INTERVAL = 30000; // 30 seconds
export const PASSIVE_INCOME_INTERVAL = 5000; // 5 seconds
export const SUPPLY_PURCHASE_COST = 2; // $2 per supply unit
