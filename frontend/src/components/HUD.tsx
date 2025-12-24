// HUD Component - Resources Display
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';

interface HUDProps {
  onMenuPress: () => void;
  onStatsPress: () => void;
}

export const HUD: React.FC<HUDProps> = ({ onMenuPress, onStatsPress }) => {
  const insets = useSafeAreaInsets();
  const { money, supplies, workers, completedMissions } = useGameStore();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Top Row - Resources */}
      <View style={styles.topRow}>
        {/* Money */}
        <View style={styles.resourceCard}>
          <Ionicons name="cash" size={20} color="#4CAF50" />
          <Text style={styles.resourceValue}>${money}</Text>
        </View>

        {/* Supplies */}
        <View style={styles.resourceCard}>
          <Ionicons name="cube" size={20} color="#FF9800" />
          <Text style={styles.resourceValue}>{supplies}</Text>
        </View>

        {/* Workers */}
        <View style={styles.resourceCard}>
          <Ionicons name="people" size={20} color="#2196F3" />
          <Text style={styles.resourceValue}>{workers.length}</Text>
        </View>

        {/* Menu Button */}
        <TouchableOpacity style={styles.menuButton} onPress={onMenuPress}>
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      <TouchableOpacity style={styles.statsBar} onPress={onStatsPress}>
        <Ionicons name="trophy" size={16} color="#FFD700" />
        <Text style={styles.statsText}>
          Missions: {completedMissions}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  resourceValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
  },
  menuButton: {
    marginLeft: 'auto',
    backgroundColor: '#333',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    alignSelf: 'flex-start',
    marginTop: 8,
    gap: 6,
  },
  statsText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
