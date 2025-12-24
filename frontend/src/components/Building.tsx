// Building Component - Side-scrolling view
import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Room } from './Room';
import { useGameStore } from '../store/gameStore';
import { Room as RoomType, RoomType as RoomTypeEnum } from '../types/game';
import { ROOM_CONFIGS } from '../data/gameConfig';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FLOOR_HEIGHT = 180;
const MAX_FLOORS = 3;

interface BuildingProps {
  onRoomPress: (room: RoomType) => void;
  onAddRoom: (floor: number) => void;
}

export const Building: React.FC<BuildingProps> = ({ onRoomPress, onAddRoom }) => {
  const { rooms, workers, collectRevenue } = useGameStore();
  const scrollRef = useRef<ScrollView>(null);
  const [revenues, setRevenues] = useState<Record<string, number>>({});

  // Calculate pending revenue for office rooms
  useEffect(() => {
    const interval = setInterval(() => {
      const newRevenues: Record<string, number> = {};
      rooms.forEach(room => {
        if (room.type === 'office') {
          const config = ROOM_CONFIGS.office;
          const workerCount = room.workers.length;
          const timePassed = Date.now() - (room.lastCollected || Date.now());
          const revenue = Math.floor(
            (timePassed / 5000) * workerCount * (config.revenuePerWorker || 5) * room.level
          );
          if (revenue > 0) newRevenues[room.id] = revenue;
        }
      });
      setRevenues(newRevenues);
    }, 1000);

    return () => clearInterval(interval);
  }, [rooms]);

  const handleCollect = (roomId: string) => {
    collectRevenue(roomId);
  };

  const renderFloor = (floorNumber: number) => {
    const floorRooms = rooms.filter(r => r.floor === floorNumber);
    const canAddRoom = floorRooms.length < 4;

    return (
      <View key={floorNumber} style={styles.floor}>
        {/* Floor label */}
        <View style={styles.floorLabel}>
          <Text style={styles.floorLabelText}>
            {floorNumber === 0 ? 'Ground' : `Floor ${floorNumber}`}
          </Text>
        </View>

        {/* Rooms ScrollView */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roomsContainer}
        >
          {/* Existing Rooms */}
          {floorRooms
            .sort((a, b) => a.position - b.position)
            .map(room => (
              <Room
                key={room.id}
                room={room}
                workers={workers}
                onPress={() => onRoomPress(room)}
                onCollect={() => handleCollect(room.id)}
                pendingRevenue={revenues[room.id] || 0}
              />
            ))}

          {/* Add Room Button */}
          {canAddRoom && (
            <TouchableOpacity
              style={styles.addRoomButton}
              onPress={() => onAddRoom(floorNumber)}
            >
              <Ionicons name="add-circle" size={48} color="#4CAF50" />
              <Text style={styles.addRoomText}>Build Room</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Floor divider */}
        <View style={styles.floorDivider} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Sky background */}
      <View style={styles.sky}>
        <Ionicons name="sunny" size={40} color="#FFD700" style={styles.sun} />
        <Ionicons name="cloud" size={30} color="#fff" style={styles.cloud1} />
        <Ionicons name="cloud" size={24} color="#fff" style={styles.cloud2} />
      </View>

      {/* Building */}
      <ScrollView
        ref={scrollRef}
        style={styles.buildingScroll}
        contentContainerStyle={styles.buildingContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Render floors from top to bottom */}
        {Array.from({ length: MAX_FLOORS }, (_, i) => MAX_FLOORS - 1 - i).map(
          floorNumber => renderFloor(floorNumber)
        )}

        {/* Ground */}
        <View style={styles.ground}>
          <Text style={styles.companyName}>🐛 PestAway Inc.</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
  sky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    zIndex: 0,
  },
  sun: {
    position: 'absolute',
    top: 20,
    right: 30,
  },
  cloud1: {
    position: 'absolute',
    top: 30,
    left: 40,
    opacity: 0.9,
  },
  cloud2: {
    position: 'absolute',
    top: 50,
    left: 150,
    opacity: 0.8,
  },
  buildingScroll: {
    flex: 1,
  },
  buildingContent: {
    paddingTop: 60,
  },
  floor: {
    height: FLOOR_HEIGHT,
    backgroundColor: '#FFF8DC',
    borderLeftWidth: 4,
    borderRightWidth: 4,
    borderColor: '#8B4513',
  },
  floorLabel: {
    position: 'absolute',
    left: 0,
    top: 10,
    backgroundColor: '#8B4513',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    zIndex: 10,
  },
  floorLabelText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  roomsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    minWidth: SCREEN_WIDTH,
  },
  addRoomButton: {
    width: 120,
    height: 140,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  addRoomText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  floorDivider: {
    height: 8,
    backgroundColor: '#8B4513',
  },
  ground: {
    height: 60,
    backgroundColor: '#228B22',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 4,
    borderColor: '#8B4513',
  },
  companyName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
