// Bottom Bar Component - Quick Actions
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

interface BottomBarProps {
  onMissionsPress: () => void;
  onWorkersPress: () => void;
}

export const BottomBar: React.FC<BottomBarProps> = ({
  onMissionsPress,
  onWorkersPress,
}) => {
  const insets = useSafeAreaInsets();
  const { activeMissions, workers } = useGameStore();

  const unassignedWorkers = workers.filter(w => !w.assignedRoomId).length;

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 8 }]}>
      {/* Missions Button */}
      <TouchableOpacity style={styles.button} onPress={onMissionsPress}>
        <View style={styles.iconWrapper}>
          <Ionicons name="briefcase" size={26} color="#fff" />
          {activeMissions.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{activeMissions.length}</Text>
            </View>
          )}
        </View>
        <Text style={styles.buttonText}>Missions</Text>
      </TouchableOpacity>

      {/* Workers Button */}
      <TouchableOpacity style={styles.button} onPress={onWorkersPress}>
        <View style={styles.iconWrapper}>
          <Ionicons name="people" size={26} color="#fff" />
          {unassignedWorkers > 0 && (
            <View style={[styles.badge, styles.badgeOrange]}>
              <Text style={styles.badgeText}>{unassignedWorkers}</Text>
            </View>
          )}
        </View>
        <Text style={styles.buttonText}>Workers</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingTop: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  button: {
    alignItems: 'center',
    backgroundColor: '#2a2a4a',
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 16,
  },
  iconWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#f44336',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeOrange: {
    backgroundColor: '#FF9800',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
