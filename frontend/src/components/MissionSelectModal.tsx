// Mission Select Modal - Updated to start gameplay
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Mission, BUILDING_TYPES, PEST_CONFIG } from '../types/game';

interface MissionSelectModalProps {
  visible: boolean;
  mission: Mission | null;
  onClose: () => void;
  onMissionStart?: (missionId: string) => void;
}

export const MissionSelectModal: React.FC<MissionSelectModalProps> = ({
  visible,
  mission,
  onClose,
  onMissionStart,
}) => {
  const { workers, startMission } = useGameStore();

  if (!mission) return null;

  const availableWorkers = workers.filter(
    w => w.assignedTo === 'idle' && w.level >= mission.requiredLevel
  );
  const building = BUILDING_TYPES[mission.buildingType];

  const handleSelectWorker = (workerId: string) => {
    if (startMission(mission.id, workerId)) {
      onClose();
      // Trigger mission gameplay
      if (onMissionStart) {
        onMissionStart(mission.id);
      }
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.buildingEmoji}>{building.emoji}</Text>
            <View style={styles.headerInfo}>
              <Text style={styles.missionName}>{mission.name}</Text>
              <Text style={styles.missionLocation}>{building.name}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Mission details */}
          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Ionicons name="cash" size={20} color="#4CAF50" />
              <Text style={styles.detailValue}>${mission.reward}</Text>
              <Text style={styles.detailLabel}>Reward</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time" size={20} color="#2196F3" />
              <Text style={styles.detailValue}>{mission.duration}s</Text>
              <Text style={styles.detailLabel}>Time Limit</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="star" size={20} color="#FFD700" />
              <Text style={styles.detailValue}>Lv.{mission.requiredLevel}+</Text>
              <Text style={styles.detailLabel}>Required</Text>
            </View>
          </View>

          {/* Info banner */}
          <View style={styles.infoBanner}>
            <Ionicons name="game-controller" size={20} color="#4CAF50" />
            <Text style={styles.infoText}>
              Enter the building and exterminate all pests!
            </Text>
          </View>

          {/* Pest types */}
          <View style={styles.pestsSection}>
            <Text style={styles.pestsLabel}>Target Pests:</Text>
            <View style={styles.pestIcons}>
              {mission.pestTypes.map((pest, i) => (
                <View key={i} style={styles.pestBadge}>
                  <Text style={styles.pestEmoji}>{PEST_CONFIG[pest].emoji}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Worker selection */}
          <Text style={styles.selectTitle}>Select a Tech to Deploy:</Text>
          <ScrollView style={styles.workerList}>
            {availableWorkers.length === 0 ? (
              <Text style={styles.noWorkersText}>
                No available workers meet the level requirement (Lv.{mission.requiredLevel}+)
              </Text>
            ) : (
              availableWorkers.map(worker => (
                <TouchableOpacity
                  key={worker.id}
                  style={styles.workerCard}
                  onPress={() => handleSelectWorker(worker.id)}
                >
                  <View style={[styles.workerAvatar, { backgroundColor: worker.color }]}>
                    <Text style={styles.workerEmoji}>{worker.avatar}</Text>
                  </View>
                  <View style={styles.workerInfo}>
                    <Text style={styles.workerName}>{worker.name}</Text>
                    <Text style={styles.workerStats}>
                      Level {worker.level} | x{worker.efficiency.toFixed(2)} efficiency
                    </Text>
                  </View>
                  <View style={styles.goButton}>
                    <Text style={styles.goButtonText}>GO!</Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#1a1a2e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#16213e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  buildingEmoji: {
    fontSize: 40,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  missionName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  missionLocation: {
    fontSize: 14,
    color: '#888',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginTop: 4,
  },
  detailLabel: {
    fontSize: 11,
    color: '#888',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76,175,80,0.15)',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '600',
  },
  pestsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  pestsLabel: {
    fontSize: 14,
    color: '#888',
  },
  pestIcons: {
    flexDirection: 'row',
    gap: 8,
  },
  pestBadge: {
    backgroundColor: '#2a2a4a',
    padding: 8,
    borderRadius: 8,
  },
  pestEmoji: {
    fontSize: 24,
  },
  selectTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  workerList: {
    paddingHorizontal: 16,
  },
  noWorkersText: {
    color: '#888',
    textAlign: 'center',
    paddingVertical: 20,
    fontStyle: 'italic',
  },
  workerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  workerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerEmoji: {
    fontSize: 28,
  },
  workerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  workerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  workerStats: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  goButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  goButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
});
