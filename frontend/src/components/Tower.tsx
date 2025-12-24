// Tower - Vertical homebase view
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { TowerFloor } from '../types/game';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FLOOR_HEIGHT = 100;

const FLOOR_CONFIGS: Record<TowerFloor['type'], {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  description: string;
}> = {
  techBay: {
    name: 'Tech Bay',
    icon: 'car',
    color: '#4CAF50',
    description: '+1 worker capacity',
  },
  storage: {
    name: 'Storage',
    icon: 'cube',
    color: '#FF9800',
    description: '+10% mission rewards',
  },
  training: {
    name: 'Training',
    icon: 'school',
    color: '#2196F3',
    description: '+10% worker efficiency',
  },
  research: {
    name: 'Research Lab',
    icon: 'flask',
    color: '#9C27B0',
    description: '+10% tap power',
  },
  autoExterminator: {
    name: 'Auto Zapper',
    icon: 'flash',
    color: '#F44336',
    description: '+5 auto coins/sec',
  },
};

interface TowerProps {
  onBuildFloor: () => void;
  onFloorPress: (floor: TowerFloor) => void;
}

export const Tower: React.FC<TowerProps> = ({ onBuildFloor, onFloorPress }) => {
  const { towerFloors, workers, coins } = useGameStore();

  const sortedFloors = [...towerFloors].sort((a, b) => b.position - a.position);
  const buildCost = Math.floor(500 * Math.pow(1.5, towerFloors.length));
  const canBuild = coins >= buildCost;

  return (
    <View style={styles.container}>
      {/* Tower header */}
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🏗️</Text>
        <Text style={styles.headerTitle}>PestAway HQ</Text>
        <Text style={styles.headerSubtitle}>{towerFloors.length} floors</Text>
      </View>

      <ScrollView
        style={styles.towerScroll}
        contentContainerStyle={styles.towerContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Roof */}
        <View style={styles.roof}>
          <Text style={styles.roofIcon}>🚩</Text>
        </View>

        {/* Floors */}
        {sortedFloors.map((floor, index) => {
          const config = FLOOR_CONFIGS[floor.type];
          const worker = workers.find(w => floor.workerId === w.id);

          return (
            <TouchableOpacity
              key={floor.id}
              style={[styles.floor, { borderColor: config.color }]}
              onPress={() => onFloorPress(floor)}
              activeOpacity={0.8}
            >
              <View style={[styles.floorIcon, { backgroundColor: config.color }]}>
                <Ionicons name={config.icon} size={24} color="#fff" />
              </View>
              
              <View style={styles.floorInfo}>
                <Text style={styles.floorName}>{config.name}</Text>
                <Text style={styles.floorLevel}>Level {floor.level}</Text>
                {worker && (
                  <View style={styles.workerBadge}>
                    <Text style={styles.workerAvatar}>{worker.avatar}</Text>
                    <Text style={styles.workerName}>{worker.name}</Text>
                  </View>
                )}
              </View>

              <View style={styles.floorBonus}>
                <Text style={styles.bonusText}>+{floor.bonus}%</Text>
              </View>

              {/* Windows */}
              <View style={styles.windows}>
                <View style={[styles.window, { backgroundColor: worker ? '#FFD700' : '#333' }]} />
                <View style={[styles.window, { backgroundColor: '#333' }]} />
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Build new floor button */}
        <TouchableOpacity
          style={[styles.buildButton, !canBuild && styles.buildButtonDisabled]}
          onPress={onBuildFloor}
          disabled={!canBuild}
        >
          <Ionicons name="add-circle" size={32} color={canBuild ? '#4CAF50' : '#666'} />
          <Text style={[styles.buildText, !canBuild && styles.buildTextDisabled]}>
            Build Floor (${buildCost})
          </Text>
        </TouchableOpacity>

        {/* Foundation */}
        <View style={styles.foundation}>
          <Text style={styles.foundationText}>🪨 FOUNDATION 🪨</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#16213e',
  },
  headerIcon: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
  },
  towerScroll: {
    flex: 1,
  },
  towerContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  roof: {
    width: SCREEN_WIDTH * 0.7,
    height: 60,
    backgroundColor: '#8B4513',
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: -5,
  },
  roofIcon: {
    fontSize: 24,
  },
  floor: {
    width: SCREEN_WIDTH * 0.85,
    height: FLOOR_HEIGHT,
    backgroundColor: '#2a2a4a',
    borderWidth: 2,
    borderRadius: 8,
    marginVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    position: 'relative',
  },
  floorIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  floorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  floorName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  floorLevel: {
    fontSize: 12,
    color: '#888',
  },
  workerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  workerAvatar: {
    fontSize: 16,
  },
  workerName: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  floorBonus: {
    backgroundColor: 'rgba(76,175,80,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  bonusText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4CAF50',
  },
  windows: {
    position: 'absolute',
    right: 60,
    top: 10,
    flexDirection: 'row',
    gap: 8,
  },
  window: {
    width: 16,
    height: 20,
    borderRadius: 2,
  },
  buildButton: {
    width: SCREEN_WIDTH * 0.85,
    height: 80,
    backgroundColor: 'rgba(76,175,80,0.1)',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#4CAF50',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 8,
  },
  buildButtonDisabled: {
    borderColor: '#444',
    backgroundColor: 'rgba(100,100,100,0.1)',
  },
  buildText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginTop: 4,
  },
  buildTextDisabled: {
    color: '#666',
  },
  foundation: {
    width: SCREEN_WIDTH * 0.9,
    height: 40,
    backgroundColor: '#555',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    borderRadius: 4,
  },
  foundationText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
  },
});
