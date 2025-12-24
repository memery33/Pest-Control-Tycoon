// Room Detail Modal
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Room, Worker } from '../types/game';
import { ROOM_CONFIGS } from '../data/gameConfig';

interface RoomDetailModalProps {
  visible: boolean;
  room: Room | null;
  onClose: () => void;
}

const ROOM_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  office: 'call',
  training: 'school',
  storage: 'cube',
};

export const RoomDetailModal: React.FC<RoomDetailModalProps> = ({
  visible,
  room,
  onClose,
}) => {
  const { workers, money, upgradeRoom, assignWorker } = useGameStore();

  if (!room) return null;

  const config = ROOM_CONFIGS[room.type];
  const roomWorkers = workers.filter(w => room.workers.includes(w.id));
  const canUpgrade = room.level < 3;
  const upgradeCost = canUpgrade ? config.upgradeCost[room.level - 1] : 0;
  const canAffordUpgrade = money >= upgradeCost;

  const handleUpgrade = () => {
    if (upgradeRoom(room.id)) {
      Alert.alert('Upgraded!', `${config.name} is now Level ${room.level + 1}!`);
    } else {
      Alert.alert('Cannot Upgrade', 'Not enough money!');
    }
  };

  const handleRemoveWorker = (workerId: string) => {
    assignWorker(workerId, null);
  };

  const getRoomBonus = () => {
    switch (room.type) {
      case 'office':
        return `$${(config.revenuePerWorker || 5) * room.level}/5sec per worker`;
      case 'training':
        return `+${(config.skillBoostPerHour || 5) * room.level} skill/cycle`;
      case 'storage':
        return `${config.storageCapacity?.[room.level - 1] || 50} max capacity`;
      default:
        return '';
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: config.color }]}>
            <Ionicons name={ROOM_ICONS[room.type]} size={28} color="#fff" />
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>{config.name}</Text>
              <Text style={styles.headerLevel}>Level {room.level}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Description */}
            <Text style={styles.description}>{config.description}</Text>

            {/* Current Bonus */}
            <View style={styles.bonusCard}>
              <Ionicons name="flash" size={20} color="#FFD700" />
              <Text style={styles.bonusText}>Current Bonus: {getRoomBonus()}</Text>
            </View>

            {/* Workers */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Workers ({roomWorkers.length}/{room.maxWorkers})
              </Text>
              {roomWorkers.length === 0 ? (
                <Text style={styles.emptyText}>No workers assigned</Text>
              ) : (
                roomWorkers.map(worker => (
                  <View key={worker.id} style={styles.workerRow}>
                    <View
                      style={[
                        styles.workerAvatar,
                        { backgroundColor: worker.color },
                      ]}
                    >
                      <Text style={styles.workerInitial}>{worker.name[0]}</Text>
                    </View>
                    <Text style={styles.workerName}>{worker.name}</Text>
                    <Text style={styles.workerSkill}>Skill: {worker.skill}</Text>
                    <TouchableOpacity
                      onPress={() => handleRemoveWorker(worker.id)}
                    >
                      <Ionicons name="remove-circle" size={24} color="#f44336" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>

            {/* Upgrade */}
            {canUpgrade && (
              <View style={styles.upgradeSection}>
                <Text style={styles.sectionTitle}>Upgrade to Level {room.level + 1}</Text>
                <View style={styles.upgradeInfo}>
                  <Text style={styles.upgradeText}>
                    Max Workers: {config.maxWorkers[room.level]}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.upgradeButton,
                    !canAffordUpgrade && styles.upgradeButtonDisabled,
                  ]}
                  onPress={handleUpgrade}
                  disabled={!canAffordUpgrade}
                >
                  <Ionicons name="arrow-up-circle" size={20} color="#fff" />
                  <Text style={styles.upgradeButtonText}>
                    Upgrade (${upgradeCost})
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {!canUpgrade && (
              <View style={styles.maxLevelBadge}>
                <Ionicons name="star" size={20} color="#FFD700" />
                <Text style={styles.maxLevelText}>Maximum Level Reached!</Text>
              </View>
            )}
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  headerLevel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 16,
  },
  description: {
    color: '#888',
    fontSize: 14,
    marginBottom: 16,
  },
  bonusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,215,0,0.1)',
    padding: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 16,
  },
  bonusText: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 10,
  },
  emptyText: {
    color: '#666',
    fontStyle: 'italic',
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
    gap: 10,
  },
  workerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerInitial: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  workerName: {
    color: '#fff',
    flex: 1,
  },
  workerSkill: {
    color: '#888',
    fontSize: 12,
  },
  upgradeSection: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
  },
  upgradeInfo: {
    marginBottom: 12,
  },
  upgradeText: {
    color: '#ccc',
    fontSize: 13,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingVertical: 12,
    gap: 8,
  },
  upgradeButtonDisabled: {
    backgroundColor: '#444',
  },
  upgradeButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  maxLevelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  maxLevelText: {
    color: '#FFD700',
    fontWeight: '600',
  },
});
