// Mission Map - Send techs to external buildings
import React, { useEffect } from 'react';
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
import { Mission, ActiveMission, BUILDING_TYPES, PEST_CONFIG } from '../types/game';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MissionMapProps {
  onSelectMission: (mission: Mission) => void;
}

export const MissionMap: React.FC<MissionMapProps> = ({ onSelectMission }) => {
  const {
    missions,
    activeMissions,
    workers,
    completedMissions,
    refreshMissions,
  } = useGameStore();

  useEffect(() => {
    refreshMissions();
    const interval = setInterval(refreshMissions, 30000);
    return () => clearInterval(interval);
  }, []);

  const availableWorkers = workers.filter(w => w.assignedTo === 'idle');

  const getMissionProgress = (mission: ActiveMission) => {
    const elapsed = (Date.now() - mission.startedAt) / 1000;
    return Math.min(100, (elapsed / mission.duration) * 100);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🗺️</Text>
        <Text style={styles.headerTitle}>Mission Map</Text>
        <Text style={styles.headerSubtitle}>
          {completedMissions} missions completed | {availableWorkers.length} techs available
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Missions */}
        {activeMissions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🚐 Active Missions</Text>
            {activeMissions.map(mission => {
              const worker = workers.find(w => w.id === mission.assignedWorkerId);
              const progress = getMissionProgress(mission);
              const building = BUILDING_TYPES[mission.buildingType];

              return (
                <View key={mission.id} style={styles.activeMissionCard}>
                  <View style={styles.missionHeader}>
                    <Text style={styles.buildingEmoji}>{building.emoji}</Text>
                    <View style={styles.missionInfo}>
                      <Text style={styles.missionName}>{mission.name}</Text>
                      <Text style={styles.missionWorker}>
                        {worker?.avatar} {worker?.name} is working...
                      </Text>
                    </View>
                    <Text style={styles.missionReward}>+${mission.reward}</Text>
                  </View>
                  
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${progress}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.floor(mission.duration - (Date.now() - mission.startedAt) / 1000)}s remaining
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Available Missions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Available Jobs</Text>
          
          {missions.length === 0 ? (
            <Text style={styles.noMissionsText}>No missions available. Check back soon!</Text>
          ) : (
            missions.map(mission => {
              const building = BUILDING_TYPES[mission.buildingType];
              const canAccept = availableWorkers.some(w => w.level >= mission.requiredLevel);

              return (
                <TouchableOpacity
                  key={mission.id}
                  style={[
                    styles.missionCard,
                    !canAccept && styles.missionCardDisabled,
                  ]}
                  onPress={() => canAccept && onSelectMission(mission)}
                  disabled={!canAccept}
                  activeOpacity={0.8}
                >
                  {/* Building visual */}
                  <View style={styles.buildingVisual}>
                    <Text style={styles.buildingEmoji}>{building.emoji}</Text>
                    <View style={styles.pestIcons}>
                      {mission.pestTypes.slice(0, 3).map((pest, i) => (
                        <Text key={i} style={styles.pestIcon}>
                          {PEST_CONFIG[pest].emoji}
                        </Text>
                      ))}
                    </View>
                  </View>

                  {/* Mission info */}
                  <View style={styles.missionDetails}>
                    <Text style={styles.missionName}>{mission.name}</Text>
                    <Text style={styles.missionLocation}>{building.name}</Text>
                    
                    <View style={styles.missionStats}>
                      <View style={styles.statBadge}>
                        <Ionicons name="cash" size={12} color="#4CAF50" />
                        <Text style={styles.statText}>${mission.reward}</Text>
                      </View>
                      <View style={styles.statBadge}>
                        <Ionicons name="time" size={12} color="#2196F3" />
                        <Text style={styles.statText}>{mission.duration}s</Text>
                      </View>
                      <View style={styles.statBadge}>
                        <Ionicons name="star" size={12} color="#FFD700" />
                        <Text style={styles.statText}>Lv.{mission.requiredLevel}+</Text>
                      </View>
                    </View>
                  </View>

                  {/* Difficulty */}
                  <View style={styles.difficultyContainer}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Ionicons
                        key={i}
                        name="skull"
                        size={14}
                        color={i < mission.difficulty ? '#F44336' : '#333'}
                      />
                    ))}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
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
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  activeMissionCard: {
    backgroundColor: '#2a4a2a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  missionCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  missionCardDisabled: {
    opacity: 0.5,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buildingVisual: {
    alignItems: 'center',
    marginRight: 12,
  },
  buildingEmoji: {
    fontSize: 36,
  },
  pestIcons: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 2,
  },
  pestIcon: {
    fontSize: 12,
  },
  missionInfo: {
    flex: 1,
  },
  missionDetails: {
    flex: 1,
  },
  missionName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  missionLocation: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  missionWorker: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
  },
  missionReward: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
  missionStats: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  statText: {
    fontSize: 11,
    color: '#ccc',
  },
  difficultyContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#1a1a2e',
    borderRadius: 4,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
    textAlign: 'right',
  },
  noMissionsText: {
    color: '#666',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 20,
  },
});
