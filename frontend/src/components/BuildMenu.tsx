// Build Menu Component
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { ROOM_CONFIGS } from '../data/gameConfig';
import { RoomType } from '../types/game';

interface BuildMenuProps {
  visible: boolean;
  floor: number;
  onClose: () => void;
}

const ROOM_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  office: 'call',
  training: 'school',
  storage: 'cube',
};

export const BuildMenu: React.FC<BuildMenuProps> = ({ visible, floor, onClose }) => {
  const { money, buildRoom } = useGameStore();

  const handleBuild = (type: RoomType) => {
    const success = buildRoom(type, floor);
    if (success) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="construct" size={24} color="#fff" />
            <Text style={styles.headerTitle}>Build Room</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text style={styles.floorText}>Building on: Floor {floor === 0 ? 'Ground' : floor}</Text>

          {/* Room Options */}
          <View style={styles.roomsGrid}>
            {Object.entries(ROOM_CONFIGS).map(([type, config]) => {
              const canAfford = money >= config.baseCost;
              
              return (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.roomCard,
                    { borderColor: config.color },
                    !canAfford && styles.roomCardDisabled,
                  ]}
                  onPress={() => handleBuild(type as RoomType)}
                  disabled={!canAfford}
                >
                  <View style={[styles.iconContainer, { backgroundColor: config.color }]}>
                    <Ionicons name={ROOM_ICONS[type]} size={32} color="#fff" />
                  </View>
                  <Text style={styles.roomName}>{config.name}</Text>
                  <Text style={styles.roomDesc} numberOfLines={2}>{config.description}</Text>
                  
                  <View style={styles.costContainer}>
                    <Ionicons name="cash" size={16} color={canAfford ? '#4CAF50' : '#f44336'} />
                    <Text style={[styles.costText, !canAfford && styles.costTextRed]}>
                      ${config.baseCost}
                    </Text>
                  </View>

                  <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                      <Ionicons name="people" size={12} color="#888" />
                      <Text style={styles.statText}>{config.maxWorkers[0]} workers</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Current Balance */}
          <View style={styles.balanceContainer}>
            <Text style={styles.balanceLabel}>Your Balance:</Text>
            <Text style={styles.balanceAmount}>${money}</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  floorText: {
    color: '#888',
    fontSize: 14,
    marginBottom: 16,
  },
  roomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  roomCard: {
    width: '48%',
    backgroundColor: '#2a2a4a',
    borderRadius: 16,
    padding: 14,
    borderWidth: 2,
  },
  roomCardDisabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  roomName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  roomDesc: {
    fontSize: 11,
    color: '#888',
    marginBottom: 10,
    lineHeight: 15,
  },
  costContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  costText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
  costTextRed: {
    color: '#f44336',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 11,
    color: '#888',
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(76,175,80,0.1)',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  balanceLabel: {
    color: '#888',
    fontSize: 14,
  },
  balanceAmount: {
    color: '#4CAF50',
    fontSize: 20,
    fontWeight: '700',
  },
});
