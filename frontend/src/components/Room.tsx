// Room Component
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Room as RoomType, Worker } from '../types/game';
import { ROOM_CONFIGS } from '../data/gameConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ROOM_WIDTH = SCREEN_WIDTH * 0.42;
const ROOM_HEIGHT = 160;

interface RoomProps {
  room: RoomType;
  workers: Worker[];
  onPress: () => void;
  onCollect?: () => void;
  pendingRevenue?: number;
}

const ROOM_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  office: 'call',
  training: 'school',
  storage: 'cube',
};

export const Room: React.FC<RoomProps> = ({
  room,
  workers,
  onPress,
  onCollect,
  pendingRevenue = 0,
}) => {
  const config = ROOM_CONFIGS[room.type];
  const roomWorkers = workers.filter(w => room.workers.includes(w.id));

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: config.color + '20', borderColor: config.color },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Room Header */}
      <View style={[styles.header, { backgroundColor: config.color }]}>
        <Ionicons name={ROOM_ICONS[room.type]} size={18} color="#fff" />
        <Text style={styles.headerText}>{config.name}</Text>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>Lv.{room.level}</Text>
        </View>
      </View>

      {/* Room Interior */}
      <View style={styles.interior}>
        {/* Floor */}
        <View style={styles.floor} />

        {/* Workers */}
        <View style={styles.workersContainer}>
          {roomWorkers.map((worker, index) => (
            <View
              key={worker.id}
              style={[
                styles.workerAvatar,
                {
                  backgroundColor: worker.color,
                  left: 20 + index * 35,
                },
              ]}
            >
              <Text style={styles.workerInitial}>
                {worker.name.charAt(0)}
              </Text>
            </View>
          ))}
          {roomWorkers.length === 0 && (
            <Text style={styles.emptyText}>No workers</Text>
          )}
        </View>

        {/* Capacity indicator */}
        <View style={styles.capacityContainer}>
          <Ionicons name="people" size={14} color="#666" />
          <Text style={styles.capacityText}>
            {roomWorkers.length}/{room.maxWorkers}
          </Text>
        </View>
      </View>

      {/* Revenue Collect Button (Office only) */}
      {room.type === 'office' && pendingRevenue > 0 && (
        <TouchableOpacity
          style={styles.collectButton}
          onPress={onCollect}
        >
          <Ionicons name="cash" size={16} color="#fff" />
          <Text style={styles.collectText}>+${pendingRevenue}</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    borderRadius: 12,
    borderWidth: 2,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  headerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  levelBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  levelText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  interior: {
    flex: 1,
    position: 'relative',
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#8B4513',
  },
  workersContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 15,
    paddingHorizontal: 5,
  },
  workerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 12,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  workerInitial: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    color: '#999',
    fontSize: 12,
    fontStyle: 'italic',
    marginLeft: 10,
    marginBottom: 20,
  },
  capacityContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 3,
  },
  capacityText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666',
  },
  collectButton: {
    position: 'absolute',
    top: 40,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  collectText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
});
