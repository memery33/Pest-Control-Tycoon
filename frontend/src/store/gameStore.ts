// Zustand Game Store
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GameState,
  Worker,
  Room,
  Mission,
  RoomType,
  PestType,
} from '../types/game';
import {
  ROOM_CONFIGS,
  WORKER_NAMES,
  WORKER_COLORS,
  WORKER_HIRE_COST,
  INITIAL_MONEY,
  INITIAL_SUPPLIES,
  MISSION_TEMPLATES,
  PEST_TYPES,
} from '../data/gameConfig';

const generateId = () => Math.random().toString(36).substring(2, 9);

const generateMission = (): Mission => {
  const template = MISSION_TEMPLATES[Math.floor(Math.random() * MISSION_TEMPLATES.length)];
  const difficulty = PEST_TYPES[template.pest].difficulty;
  const multiplier = 0.8 + Math.random() * 0.4;
  
  return {
    id: generateId(),
    title: template.title,
    description: `Customer needs help with ${template.pest} problem`,
    reward: Math.round(template.baseReward * multiplier),
    supplyCost: Math.round(template.baseSupply * multiplier),
    requiredSkill: difficulty * 15,
    duration: (5 + difficulty * 3) * 1000, // 8-20 seconds
    pestType: template.pest,
  };
};

interface GameStore extends GameState {
  // Actions
  buildRoom: (type: RoomType, floor: number) => boolean;
  upgradeRoom: (roomId: string) => boolean;
  hireWorker: () => boolean;
  assignWorker: (workerId: string, roomId: string | null) => void;
  acceptMission: (missionId: string, workerId: string) => boolean;
  completeMission: (missionId: string) => void;
  collectRevenue: (roomId: string) => number;
  buySupplies: (amount: number) => boolean;
  refreshMissions: () => void;
  updateGameTime: () => void;
  trainWorkers: () => void;
  saveGame: () => Promise<void>;
  loadGame: () => Promise<void>;
  resetGame: () => void;
}

const getInitialState = (): GameState => ({
  money: INITIAL_MONEY,
  supplies: INITIAL_SUPPLIES,
  workers: [],
  rooms: [
    {
      id: 'office-1',
      type: 'office',
      level: 1,
      position: 0,
      floor: 0,
      workers: [],
      maxWorkers: ROOM_CONFIGS.office.maxWorkers[0],
      lastCollected: Date.now(),
    },
  ],
  missions: [generateMission(), generateMission(), generateMission()],
  activeMissions: [],
  completedMissions: 0,
  totalEarnings: 0,
  gameTime: 0,
});

export const useGameStore = create<GameStore>((set, get) => ({
  ...getInitialState(),

  buildRoom: (type: RoomType, floor: number) => {
    const state = get();
    const config = ROOM_CONFIGS[type];
    
    if (state.money < config.baseCost) return false;
    
    const roomsOnFloor = state.rooms.filter(r => r.floor === floor);
    const position = roomsOnFloor.length;
    
    if (position >= 4) return false; // Max 4 rooms per floor
    
    const newRoom: Room = {
      id: generateId(),
      type,
      level: 1,
      position,
      floor,
      workers: [],
      maxWorkers: config.maxWorkers[0],
      lastCollected: Date.now(),
    };
    
    set({
      money: state.money - config.baseCost,
      rooms: [...state.rooms, newRoom],
    });
    
    return true;
  },

  upgradeRoom: (roomId: string) => {
    const state = get();
    const room = state.rooms.find(r => r.id === roomId);
    
    if (!room || room.level >= 3) return false;
    
    const config = ROOM_CONFIGS[room.type];
    const upgradeCost = config.upgradeCost[room.level - 1];
    
    if (state.money < upgradeCost) return false;
    
    set({
      money: state.money - upgradeCost,
      rooms: state.rooms.map(r =>
        r.id === roomId
          ? {
              ...r,
              level: r.level + 1,
              maxWorkers: config.maxWorkers[r.level],
            }
          : r
      ),
    });
    
    return true;\n  },

  hireWorker: () => {
    const state = get();
    
    if (state.money < WORKER_HIRE_COST) return false;
    if (state.workers.length >= 12) return false; // Max workers
    
    const usedNames = state.workers.map(w => w.name);
    const availableNames = WORKER_NAMES.filter(n => !usedNames.includes(n));
    const name = availableNames[Math.floor(Math.random() * availableNames.length)] || `Worker ${state.workers.length + 1}`;
    
    const newWorker: Worker = {
      id: generateId(),
      name,
      skill: 10 + Math.floor(Math.random() * 20),
      happiness: 70 + Math.floor(Math.random() * 20),
      assignedRoomId: null,
      color: WORKER_COLORS[state.workers.length % WORKER_COLORS.length],
      hireDate: Date.now(),
    };
    
    set({
      money: state.money - WORKER_HIRE_COST,
      workers: [...state.workers, newWorker],
    });
    
    return true;
  },

  assignWorker: (workerId: string, roomId: string | null) => {
    const state = get();
    
    // Remove from current room
    const currentRoomId = state.workers.find(w => w.id === workerId)?.assignedRoomId;
    
    let updatedRooms = state.rooms.map(room => ({
      ...room,
      workers: room.workers.filter(wId => wId !== workerId),
    }));
    
    // Add to new room if specified
    if (roomId) {
      const targetRoom = updatedRooms.find(r => r.id === roomId);
      if (targetRoom && targetRoom.workers.length < targetRoom.maxWorkers) {
        updatedRooms = updatedRooms.map(room =>
          room.id === roomId
            ? { ...room, workers: [...room.workers, workerId] }
            : room
        );
      } else {
        return; // Room is full
      }
    }
    
    set({
      rooms: updatedRooms,
      workers: state.workers.map(w =>
        w.id === workerId ? { ...w, assignedRoomId: roomId } : w
      ),
    });
  },

  acceptMission: (missionId: string, workerId: string) => {
    const state = get();
    const mission = state.missions.find(m => m.id === missionId);
    const worker = state.workers.find(w => w.id === workerId);
    
    if (!mission || !worker) return false;
    if (state.supplies < mission.supplyCost) return false;
    if (state.activeMissions.length >= 3) return false;
    if (worker.assignedRoomId) return false; // Worker must be unassigned
    
    const activeMission: Mission = {
      ...mission,
      startedAt: Date.now(),
      assignedWorkerId: workerId,
    };
    
    set({
      supplies: state.supplies - mission.supplyCost,
      missions: state.missions.filter(m => m.id !== missionId),
      activeMissions: [...state.activeMissions, activeMission],
      workers: state.workers.map(w =>
        w.id === workerId ? { ...w, assignedRoomId: 'mission' } : w
      ),
    });
    
    return true;
  },

  completeMission: (missionId: string) => {
    const state = get();
    const mission = state.activeMissions.find(m => m.id === missionId);
    
    if (!mission || !mission.assignedWorkerId) return;
    
    // Boost worker skill
    const skillGain = Math.floor(Math.random() * 3) + 1;
    
    set({
      money: state.money + mission.reward,
      totalEarnings: state.totalEarnings + mission.reward,
      completedMissions: state.completedMissions + 1,
      activeMissions: state.activeMissions.filter(m => m.id !== missionId),
      workers: state.workers.map(w =>
        w.id === mission.assignedWorkerId
          ? {
              ...w,
              skill: Math.min(100, w.skill + skillGain),
              assignedRoomId: null,
            }
          : w
      ),
    });
  },

  collectRevenue: (roomId: string) => {
    const state = get();
    const room = state.rooms.find(r => r.id === roomId);
    
    if (!room || room.type !== 'office') return 0;
    
    const config = ROOM_CONFIGS.office;
    const workerCount = room.workers.length;
    const timePassed = Date.now() - (room.lastCollected || Date.now());
    const revenue = Math.floor((timePassed / 5000) * workerCount * (config.revenuePerWorker || 5) * room.level);
    
    if (revenue <= 0) return 0;
    
    set({
      money: state.money + revenue,
      totalEarnings: state.totalEarnings + revenue,
      rooms: state.rooms.map(r =>
        r.id === roomId ? { ...r, lastCollected: Date.now() } : r
      ),
    });
    
    return revenue;
  },

  buySupplies: (amount: number) => {
    const state = get();
    const cost = amount * 2;
    
    if (state.money < cost) return false;
    
    // Check storage capacity
    const storageRooms = state.rooms.filter(r => r.type === 'storage');
    const maxCapacity = storageRooms.reduce((sum, room) => {
      const config = ROOM_CONFIGS.storage;
      return sum + (config.storageCapacity?.[room.level - 1] || 50);
    }, 50); // Base capacity of 50
    
    if (state.supplies + amount > maxCapacity) return false;
    
    set({
      money: state.money - cost,
      supplies: state.supplies + amount,
    });
    
    return true;
  },

  refreshMissions: () => {
    const state = get();
    if (state.missions.length < 3) {
      const newMissions = [...state.missions];
      while (newMissions.length < 3) {
        newMissions.push(generateMission());
      }
      set({ missions: newMissions });
    }
  },

  updateGameTime: () => {
    set(state => ({ gameTime: state.gameTime + 1 }));
  },

  trainWorkers: () => {
    const state = get();
    const trainingRooms = state.rooms.filter(r => r.type === 'training');
    
    const workerIdsInTraining = trainingRooms.flatMap(r => r.workers);
    
    if (workerIdsInTraining.length === 0) return;
    
    set({
      workers: state.workers.map(w =>
        workerIdsInTraining.includes(w.id)
          ? { ...w, skill: Math.min(100, w.skill + 1) }
          : w
      ),
    });
  },

  saveGame: async () => {
    const state = get();
    const saveData: GameState = {
      money: state.money,
      supplies: state.supplies,
      workers: state.workers,
      rooms: state.rooms,
      missions: state.missions,
      activeMissions: state.activeMissions,
      completedMissions: state.completedMissions,
      totalEarnings: state.totalEarnings,
      gameTime: state.gameTime,
      lastSaved: Date.now(),
    };
    
    await AsyncStorage.setItem('pestControlSave', JSON.stringify(saveData));
  },

  loadGame: async () => {
    try {
      const saved = await AsyncStorage.getItem('pestControlSave');
      if (saved) {
        const data = JSON.parse(saved) as GameState;
        set(data);
      }
    } catch (e) {
      console.error('Failed to load game:', e);
    }
  },

  resetGame: () => {
    set(getInitialState());
    AsyncStorage.removeItem('pestControlSave');
  },
}));
