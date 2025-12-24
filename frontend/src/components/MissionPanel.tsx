// Mission Panel Component
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Mission, Worker } from '../types/game';
import { PEST_TYPES } from '../data/gameConfig';

interface MissionPanelProps {
  visible: boolean;
  onClose: () => void;
}

export const MissionPanel: React.FC<MissionPanelProps> = ({ visible, onClose }) => {
  const { missions, activeMissions, workers, supplies, acceptMission, completeMission } = useGameStore();

  const availableWorkers = workers.filter(w => !w.assignedRoomId);
  const [selectedWorker, setSelectedWorker] = React.useState<string | null>(null);

  // Check for completed missions
  React.useEffect(() => {
    const interval = setInterval(() => {
      activeMissions.forEach(mission => {
        if (mission.startedAt && Date.now() - mission.startedAt >= mission.duration) {
          completeMission(mission.id);
        }
      });
    }, 500);

    return () => clearInterval(interval);
  }, [activeMissions, completeMission]);

  const handleAcceptMission = (mission: Mission) => {
    if (selectedWorker) {
      acceptMission(mission.id, selectedWorker);
      setSelectedWorker(null);
    }
  };

  const getMissionProgress = (mission: Mission) => {
    if (!mission.startedAt) return 0;
    const elapsed = Date.now() - mission.startedAt;
    return Math.min(100, (elapsed / mission.duration) * 100);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="briefcase" size={24} color="#fff" />
            <Text style={styles.headerTitle}>Missions</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Active Missions */}
            {activeMissions.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Active Missions</Text>
                {activeMissions.map(mission => {
                  const progress = getMissionProgress(mission);
                  const pest = PEST_TYPES[mission.pestType];
                  const worker = workers.find(w => w.id === mission.assignedWorkerId);
                  
                  return (
                    <View key={mission.id} style={styles.activeMissionCard}>
                      <View style={styles.missionHeader}>
                        <Text style={styles.pestIcon}>{pest.icon}</Text>
                        <View style={styles.missionInfo}>
                          <Text style={styles.missionTitle}>{mission.title}</Text>
                          {worker && (
                            <Text style={styles.workerAssigned}>
                              {worker.name} is working...
                            </Text>
                          )}
                        </View>
                        <Text style={styles.rewardText}>+${mission.reward}</Text>
                      </View>
                      <View style={styles.progressBarBg}>
                        <View 
                          style={[
                            styles.progressBarFill, 
                            { width: `${progress}%` }
                          ]} 
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Available Workers */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Worker</Text>
              {availableWorkers.length === 0 ? (
                <Text style={styles.noWorkersText}>No available workers</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {availableWorkers.map(worker => (
                    <TouchableOpacity
                      key={worker.id}
                      style={[
                        styles.workerChip,
                        selectedWorker === worker.id && styles.workerChipSelected,
                      ]}
                      onPress={() => setSelectedWorker(worker.id)}
                    >
                      <View style={[styles.workerAvatar, { backgroundColor: worker.color }]}>
                        <Text style={styles.workerInitial}>{worker.name[0]}</Text>
                      </View>
                      <Text style={styles.workerName}>{worker.name}</Text>
                      <Text style={styles.workerSkill}>Skill: {worker.skill}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            {/* Available Missions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available Jobs</Text>
              {missions.map(mission => {
                const pest = PEST_TYPES[mission.pestType];
                const canAccept = selectedWorker && supplies >= mission.supplyCost;
                
                return (
                  <View key={mission.id} style={styles.missionCard}>
                    <View style={styles.missionHeader}>
                      <Text style={styles.pestIcon}>{pest.icon}</Text>
                      <View style={styles.missionInfo}>
                        <Text style={styles.missionTitle}>{mission.title}</Text>
                        <Text style={styles.missionDesc}>{mission.description}</Text>
                      </View>
                    </View>
                    
                    <View style={styles.missionDetails}>
                      <View style={styles.detailItem}>
                        <Ionicons name="cash" size={14} color="#4CAF50" />
                        <Text style={styles.detailText}>+${mission.reward}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Ionicons name="cube" size={14} color="#FF9800" />
                        <Text style={styles.detailText}>-{mission.supplyCost}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <Ionicons name="star" size={14} color="#9C27B0" />
                        <Text style={styles.detailText}>Skill {mission.requiredSkill}+</Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={[styles.acceptButton, !canAccept && styles.acceptButtonDisabled]}
                      onPress={() => handleAcceptMission(mission)}
                      disabled={!canAccept}
                    >
                      <Text style={styles.acceptButtonText}>
                        {!selectedWorker ? 'Select Worker' : supplies < mission.supplyCost ? 'Need Supplies' : 'Accept'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </ScrollView>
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
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#16213e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
  },
  noWorkersText: {
    color: '#666',
    fontStyle: 'italic',
  },
  workerChip: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 10,
    marginRight: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  workerChipSelected: {
    borderColor: '#4CAF50',
  },
  workerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  workerInitial: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  workerName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  workerSkill: {
    color: '#888',
    fontSize: 10,
  },
  missionCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  activeMissionCard: {
    backgroundColor: '#2a4a2a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pestIcon: {
    fontSize: 28,
  },
  missionInfo: {
    flex: 1,
  },
  missionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  missionDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  workerAssigned: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
  },
  rewardText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
  },
  missionDetails: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: '#ccc',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#1a1a2e',
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  acceptButtonDisabled: {
    backgroundColor: '#444',
  },
  acceptButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});
