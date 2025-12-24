// Zustand Game Store - Incremental Clicker
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GameState,
  Worker,
  TowerFloor,
  Mission,
  ActiveMission,
  Upgrade,
  PestType,
  PEST_CONFIG,
} from '../types/game';

const generateId = () => Math.random().toString(36).substring(2, 9);

const WORKER_NAMES = ['Jake', 'Sarah', 'Mike', 'Emma', 'Dave', 'Lisa', 'Tom', 'Amy', 'Chris', 'Nina', 'Paul', 'Maria'];
const WORKER_COLORS = ['#E91E63', '#9C27B0', '#3F51B5', '#009688', '#FF5722', '#795548', '#607D8B', '#F44336'];
const WORKER_AVATARS = ['👨‍🔧', '👩‍🔧', '🧑‍🔧', '👷', '👷‍♀️', '🦸', '🦸‍♀️', '🥷'];

const MISSION_LOCATIONS = [
  { name: 'Maple Street House', building: 'house' as const, difficulty: 1 },
  { name: 'Downtown Diner', building: 'restaurant' as const, difficulty: 2 },
  { name: 'Harbor Warehouse', building: 'warehouse' as const, difficulty: 3 },
  { name: 'Tech Corp Office', building: 'office' as const, difficulty: 3 },
  { name: 'City Hospital', building: 'hospital' as const, difficulty: 4 },
  { name: 'Industrial Factory', building: 'factory' as const, difficulty: 5 },
];

const generateMission = (): Mission => {
  const location = MISSION_LOCATIONS[Math.floor(Math.random() * MISSION_LOCATIONS.length)];
  const pestTypes: PestType[] = ['ant', 'roach', 'spider', 'fly', 'wasp', 'termite', 'rat'];
  const selectedPests = pestTypes.filter(() => Math.random() > 0.5).slice(0, 3);
  if (selectedPests.length === 0) selectedPests.push('ant', 'roach');
  
  return {
    id: generateId(),
    name: `${location.name} Infestation`,
    description: `Clear out pests from ${location.name}`,
    location: location.name,
    difficulty: location.difficulty,
    duration: 30 + location.difficulty * 20,
    reward: Math.floor(50 * location.difficulty * (0.8 + Math.random() * 0.4)),
    xpReward: location.difficulty * 10,
    requiredLevel: Math.max(1, location.difficulty - 1),
    pestTypes: selectedPests,
    buildingType: location.building,
  };
};

const getInitialUpgrades = (): Upgrade[] => [
  {
    id: 'tap1',
    name: 'Better Swatter',
    description: '+1 tap power',
    category: 'tap',
    level: 0,
    maxLevel: 50,
    baseCost: 10,
    costMultiplier: 1.5,
    effect: 1,
    effectType: 'tapPower',
  },
  {
    id: 'tap2',
    name: 'Power Spray',
    description: '+5 tap power',
    category: 'tap',
    level: 0,
    maxLevel: 25,
    baseCost: 100,
    costMultiplier: 1.8,
    effect: 5,
    effectType: 'tapPower',
  },
  {
    id: 'auto1',
    name: 'Bug Zapper',
    description: '+1 auto coins/sec',
    category: 'auto',
    level: 0,
    maxLevel: 50,
    baseCost: 50,
    costMultiplier: 1.6,
    effect: 1,
    effectType: 'autoRate',
  },
  {
    id: 'auto2',
    name: 'Pest Turret',
    description: '+5 auto coins/sec',
    category: 'auto',
    level: 0,
    maxLevel: 25,
    baseCost: 500,
    costMultiplier: 2.0,
    effect: 5,
    effectType: 'autoRate',
  },
  {
    id: 'multi1',
    name: 'Efficient Hunting',
    description: '+10% coin multiplier',
    category: 'special',
    level: 0,
    maxLevel: 20,
    baseCost: 1000,
    costMultiplier: 2.5,
    effect: 0.1,
    effectType: 'coinMultiplier',
  },
  {
    id: 'spawn1',
    name: 'Pest Attractant',
    description: '+0.5 pests/sec spawn',
    category: 'special',
    level: 0,
    maxLevel: 20,
    baseCost: 200,
    costMultiplier: 1.8,
    effect: 0.5,
    effectType: 'pestSpawn',
  },
];

const getInitialState = (): GameState => ({
  coins: 0,
  totalCoins: 0,
  totalTaps: 0,
  totalPestsKilled: 0,
  tapPower: 1,
  autoExterminate: 0,
  coinMultiplier: 1,
  workers: [],
  towerFloors: [
    { id: 'floor1', type: 'techBay', level: 1, position: 0, workerId: null, bonus: 0 },
  ],
  missions: [generateMission(), generateMission(), generateMission()],
  activeMissions: [],
  completedMissions: 0,
  upgrades: getInitialUpgrades(),
  maxWorkers: 1,
  pestSpawnRate: 2,
});

interface GameStore extends GameState {
  // Actions
  tap: (pestValue?: number) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  hireWorker: () => boolean;
  purchaseUpgrade: (upgradeId: string) => boolean;
  buildFloor: (floorType: TowerFloor['type']) => boolean;
  upgradeFloor: (floorId: string) => boolean;
  startMission: (missionId: string, workerId: string) => boolean;
  completeMission: (missionId: string) => void;
  refreshMissions: () => void;
  tick: () => void;
  saveGame: () => Promise<void>;
  loadGame: () => Promise<void>;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...getInitialState(),

  tap: (pestValue = 0) => {
    const state = get();
    const earned = Math.floor((state.tapPower + pestValue) * state.coinMultiplier);
    set({
      coins: state.coins + earned,
      totalCoins: state.totalCoins + earned,
      totalTaps: state.totalTaps + 1,
      totalPestsKilled: pestValue > 0 ? state.totalPestsKilled + 1 : state.totalPestsKilled,
    });
  },

  addCoins: (amount: number) => {
    const state = get();
    const earned = Math.floor(amount * state.coinMultiplier);
    set({
      coins: state.coins + earned,
      totalCoins: state.totalCoins + earned,
    });
  },

  spendCoins: (amount: number) => {
    const state = get();
    if (state.coins < amount) return false;
    set({ coins: state.coins - amount });
    return true;
  },

  hireWorker: () => {
    const state = get();
    const cost = 100 * Math.pow(1.5, state.workers.length);
    if (state.coins < cost) return false;
    if (state.workers.length >= state.maxWorkers) return false;

    const usedNames = state.workers.map(w => w.name);
    const availableName = WORKER_NAMES.find(n => !usedNames.includes(n)) || `Tech ${state.workers.length + 1}`;

    const newWorker: Worker = {
      id: generateId(),
      name: availableName,
      level: 1,
      efficiency: 1,
      assignedTo: 'idle',
      color: WORKER_COLORS[state.workers.length % WORKER_COLORS.length],
      avatar: WORKER_AVATARS[state.workers.length % WORKER_AVATARS.length],
    };

    set({
      coins: state.coins - cost,
      workers: [...state.workers, newWorker],
    });
    return true;
  },

  purchaseUpgrade: (upgradeId: string) => {
    const state = get();
    const upgrade = state.upgrades.find(u => u.id === upgradeId);
    if (!upgrade || upgrade.level >= upgrade.maxLevel) return false;

    const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level));
    if (state.coins < cost) return false;

    const updates: Partial<GameState> = { coins: state.coins - cost };

    // Apply upgrade effect
    switch (upgrade.effectType) {
      case 'tapPower':
        updates.tapPower = state.tapPower + upgrade.effect;
        break;
      case 'autoRate':
        updates.autoExterminate = state.autoExterminate + upgrade.effect;
        break;
      case 'coinMultiplier':
        updates.coinMultiplier = state.coinMultiplier + upgrade.effect;
        break;
      case 'pestSpawn':
        updates.pestSpawnRate = state.pestSpawnRate + upgrade.effect;
        break;
    }

    updates.upgrades = state.upgrades.map(u =>
      u.id === upgradeId ? { ...u, level: u.level + 1 } : u
    );

    set(updates);
    return true;
  },

  buildFloor: (floorType: TowerFloor['type']) => {
    const state = get();
    const floorCosts: Record<TowerFloor['type'], number> = {
      techBay: 500,
      storage: 300,
      training: 800,
      research: 1500,
      autoExterminator: 2000,
    };
    const cost = floorCosts[floorType] * Math.pow(1.5, state.towerFloors.length);
    if (state.coins < cost) return false;

    const newFloor: TowerFloor = {
      id: generateId(),
      type: floorType,
      level: 1,
      position: state.towerFloors.length,
      workerId: null,
      bonus: floorType === 'techBay' ? 0 : 10,
    };

    let maxWorkers = state.maxWorkers;
    if (floorType === 'techBay') maxWorkers += 1;

    set({
      coins: state.coins - cost,
      towerFloors: [...state.towerFloors, newFloor],
      maxWorkers,
    });
    return true;
  },

  upgradeFloor: (floorId: string) => {
    const state = get();
    const floor = state.towerFloors.find(f => f.id === floorId);
    if (!floor || floor.level >= 5) return false;

    const cost = 200 * floor.level * Math.pow(1.5, floor.level);
    if (state.coins < cost) return false;

    set({
      coins: state.coins - cost,
      towerFloors: state.towerFloors.map(f =>
        f.id === floorId ? { ...f, level: f.level + 1, bonus: f.bonus + 5 } : f
      ),
    });
    return true;
  },

  startMission: (missionId: string, workerId: string) => {
    const state = get();
    const mission = state.missions.find(m => m.id === missionId);
    const worker = state.workers.find(w => w.id === workerId);

    if (!mission || !worker) return false;
    if (worker.assignedTo !== 'idle') return false;
    if (worker.level < mission.requiredLevel) return false;

    const activeMission: ActiveMission = {
      ...mission,
      progress: 0,
      startedAt: Date.now(),
      assignedWorkerId: workerId,
    };

    set({
      missions: state.missions.filter(m => m.id !== missionId),
      activeMissions: [...state.activeMissions, activeMission],
      workers: state.workers.map(w =>
        w.id === workerId ? { ...w, assignedTo: 'mission', missionId } : w
      ),
    });
    return true;
  },

  completeMission: (missionId: string) => {
    const state = get();
    const mission = state.activeMissions.find(m => m.id === missionId);
    if (!mission) return;

    const worker = state.workers.find(w => w.id === mission.assignedWorkerId);
    const bonus = worker ? worker.efficiency : 1;
    const reward = Math.floor(mission.reward * bonus * state.coinMultiplier);

    set({
      coins: state.coins + reward,
      totalCoins: state.totalCoins + reward,
      completedMissions: state.completedMissions + 1,
      activeMissions: state.activeMissions.filter(m => m.id !== missionId),
      workers: state.workers.map(w =>
        w.id === mission.assignedWorkerId
          ? { ...w, assignedTo: 'idle', missionId: undefined, efficiency: w.efficiency + 0.05 }
          : w
      ),
    });
  },

  refreshMissions: () => {
    const state = get();
    if (state.missions.length < 5) {
      const newMissions = [...state.missions];
      while (newMissions.length < 5) {
        newMissions.push(generateMission());
      }
      set({ missions: newMissions });
    }
  },

  tick: () => {
    const state = get();
    
    // Auto-exterminate income
    if (state.autoExterminate > 0) {
      const earned = state.autoExterminate * state.coinMultiplier;
      set({
        coins: state.coins + earned,
        totalCoins: state.totalCoins + earned,
      });
    }

    // Check mission completion
    const now = Date.now();
    state.activeMissions.forEach(mission => {
      const elapsed = (now - mission.startedAt) / 1000;
      if (elapsed >= mission.duration) {
        get().completeMission(mission.id);
      }
    });
  },

  saveGame: async () => {
    const state = get();
    const saveData = {
      coins: state.coins,
      totalCoins: state.totalCoins,
      totalTaps: state.totalTaps,
      totalPestsKilled: state.totalPestsKilled,
      tapPower: state.tapPower,
      autoExterminate: state.autoExterminate,
      coinMultiplier: state.coinMultiplier,
      workers: state.workers,
      towerFloors: state.towerFloors,
      missions: state.missions,
      activeMissions: state.activeMissions,
      completedMissions: state.completedMissions,
      upgrades: state.upgrades,
      maxWorkers: state.maxWorkers,
      pestSpawnRate: state.pestSpawnRate,
      lastSaved: Date.now(),
    };
    await AsyncStorage.setItem('pestClickerSave', JSON.stringify(saveData));
  },

  loadGame: async () => {
    try {
      const saved = await AsyncStorage.getItem('pestClickerSave');
      if (saved) {
        const data = JSON.parse(saved);
        set(data);
      }
    } catch (e) {
      console.error('Failed to load game:', e);
    }
  },

  resetGame: () => {
    set(getInitialState());
    AsyncStorage.removeItem('pestClickerSave');
  },
}));
