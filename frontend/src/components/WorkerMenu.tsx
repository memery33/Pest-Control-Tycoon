// Worker Menu Component
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { WORKER_HIRE_COST, ROOM_CONFIGS } from '../data/gameConfig';
import { Worker, Room } from '../types/game';

interface WorkerMenuProps {
  visible: boolean;
  onClose: () => void;
  selectedRoom?: Room | null;
}

export const WorkerMenu: React.FC<WorkerMenuProps> = ({ visible, onClose, selectedRoom }) => {
  const { money, workers, rooms, hireWorker, assignWorker } = useGameStore();
  const [tab, setTab] = useState<'hire' | 'assign'>('hire');

  const handleHire = () => {
    hireWorker();
  };

  const handleAssign = (workerId: string, roomId: string | null) => {
    assignWorker(workerId, roomId);
  };

  const unassignedWorkers = workers.filter(w => !w.assignedRoomId);
  const canHire = money >= WORKER_HIRE_COST && workers.length < 12;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="people" size={24} color="#fff" />
            <Text style={styles.headerTitle}>Workers</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, tab === 'hire' && styles.tabActive]}
              onPress={() => setTab('hire')}
            >
              <Text style={[styles.tabText, tab === 'hire' && styles.tabTextActive]}>
                Hire New
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'assign' && styles.tabActive]}
              onPress={() => setTab('assign')}
            >
              <Text style={[styles.tabText, tab === 'assign' && styles.tabTextActive]}>
                Assign ({unassignedWorkers.length})
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {tab === 'hire' ? (
              // Hire Tab
              <View style={styles.hireSection}>
                <View style={styles.hireCard}>
                  <Ionicons name="person-add" size={48} color="#4CAF50" />
                  <Text style={styles.hireTitle}>Hire New Worker</Text>
                  <Text style={styles.hireDesc}>
                    New workers start with 10-30 skill level.
                    Train them to improve their abilities!
                  </Text>
                  
                  <View style={styles.costRow}>
                    <Ionicons name="cash" size={20} color="#4CAF50" />
                    <Text style={styles.hireCost}>${WORKER_HIRE_COST}</Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.hireButton, !canHire && styles.hireButtonDisabled]}
                    onPress={handleHire}
                    disabled={!canHire}
                  >
                    <Text style={styles.hireButtonText}>
                      {workers.length >= 12 ? 'Max Workers' : canHire ? 'Hire' : 'Not Enough Money'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.workerCount}>
                  Workers: {workers.length}/12
                </Text>
              </View>
            ) : (
              // Assign Tab
              <View style={styles.assignSection}>
                {unassignedWorkers.length === 0 ? (
                  <Text style={styles.noWorkersText}>
                    No unassigned workers. Hire more or unassign from rooms.
                  </Text>
                ) : (
                  unassignedWorkers.map(worker => (
                    <View key={worker.id} style={styles.workerCard}>
                      <View style={[styles.workerAvatar, { backgroundColor: worker.color }]}>
                        <Text style={styles.workerInitial}>{worker.name[0]}</Text>
                      </View>
                      <View style={styles.workerInfo}>
                        <Text style={styles.workerName}>{worker.name}</Text>
                        <View style={styles.workerStats}>
                          <View style={styles.statItem}>
                            <Ionicons name="star" size={12} color="#FFD700" />
                            <Text style={styles.statText}>Skill: {worker.skill}</Text>
                          </View>
                          <View style={styles.statItem}>
                            <Ionicons name="happy" size={12} color="#4CAF50" />
                            <Text style={styles.statText}>Happy: {worker.happiness}%</Text>
                          </View>
                        </View>
                      </View>
                      
                      {/* Room Assignment */}
                      <View style={styles.assignOptions}>
                        {rooms.filter(r => r.workers.length < r.maxWorkers).map(room => {
                          const config = ROOM_CONFIGS[room.type];
                          return (
                            <TouchableOpacity
                              key={room.id}
                              style={[styles.assignButton, { borderColor: config.color }]}
                              onPress={() => handleAssign(worker.id, room.id)}
                            >
                              <Text style={[styles.assignButtonText, { color: config.color }]}>
                                {config.name.substring(0, 3)}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  ))
                )}

                {/* All Workers List */}
                <Text style={styles.sectionTitle}>All Workers</Text>
                {workers.map(worker => {
                  const room = rooms.find(r => r.id === worker.assignedRoomId);
                  const roomConfig = room ? ROOM_CONFIGS[room.type] : null;
                  
                  return (
                    <View key={worker.id} style={styles.workerListItem}>
                      <View style={[styles.workerAvatarSmall, { backgroundColor: worker.color }]}>
                        <Text style={styles.workerInitialSmall}>{worker.name[0]}</Text>
                      </View>
                      <Text style={styles.workerListName}>{worker.name}</Text>
                      <Text style={styles.workerListSkill}>Skill: {worker.skill}</Text>
                      {room ? (
                        <View style={styles.assignedBadge}>
                          <Text style={[styles.assignedText, { color: roomConfig?.color }]}>
                            {roomConfig?.name}
                          </Text>
                          <TouchableOpacity onPress={() => handleAssign(worker.id, null)}>
                            <Ionicons name="close-circle" size={18} color="#f44336" />
                          </TouchableOpacity>
                        </View>
                      ) : worker.assignedRoomId === 'mission' ? (
                        <Text style={styles.onMissionText}>On Mission</Text>
                      ) : (
                        <Text style={styles.idleText}>Idle</Text>
                      )}
                    </View>
                  );
                })}
              </View>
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
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#4CAF50',
  },
  tabText: {
    color: '#888',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#4CAF50',
  },
  content: {
    padding: 16,
  },
  hireSection: {
    alignItems: 'center',
  },
  hireCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '100%',
  },
  hireTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 12,
  },
  hireDesc: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  hireCost: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4CAF50',
  },
  hireButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  hireButtonDisabled: {
    backgroundColor: '#444',
  },
  hireButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  workerCount: {
    color: '#888',
    marginTop: 16,
  },
  assignSection: {},
  noWorkersText: {
    color: '#888',
    textAlign: 'center',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  workerCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  workerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerInitial: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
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
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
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
  assignOptions: {
    flexDirection: 'row',
    gap: 6,
  },
  assignButton: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  assignButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginTop: 20,
    marginBottom: 12,
  },
  workerListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a4a',
    gap: 10,
  },
  workerAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  workerInitialSmall: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  workerListName: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
  },
  workerListSkill: {
    color: '#888',
    fontSize: 12,
  },
  assignedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  assignedText: {
    fontSize: 11,
    fontWeight: '600',
  },
  onMissionText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '600',
  },
  idleText: {
    color: '#666',
    fontSize: 11,
  },
});
