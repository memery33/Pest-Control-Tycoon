// Game Menu Component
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
import { SUPPLY_PURCHASE_COST } from '../data/gameConfig';

interface GameMenuProps {
  visible: boolean;
  onClose: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ visible, onClose }) => {
  const {
    money,
    supplies,
    completedMissions,
    totalEarnings,
    workers,
    rooms,
    buySupplies,
    saveGame,
    resetGame,
  } = useGameStore();

  const handleBuySupplies = (amount: number) => {
    const success = buySupplies(amount);
    if (!success) {
      Alert.alert('Cannot Buy', 'Not enough money or storage capacity!');
    }
  };

  const handleSave = async () => {
    await saveGame();
    Alert.alert('Saved!', 'Your game has been saved.');
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Game?',
      'This will delete all your progress. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetGame();
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Game Menu</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Statistics</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="cash" size={24} color="#4CAF50" />
                <Text style={styles.statValue}>${totalEarnings}</Text>
                <Text style={styles.statLabel}>Total Earned</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
                <Text style={styles.statValue}>{completedMissions}</Text>
                <Text style={styles.statLabel}>Missions Done</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="people" size={24} color="#FF9800" />
                <Text style={styles.statValue}>{workers.length}</Text>
                <Text style={styles.statLabel}>Workers</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="business" size={24} color="#9C27B0" />
                <Text style={styles.statValue}>{rooms.length}</Text>
                <Text style={styles.statLabel}>Rooms</Text>
              </View>
            </View>
          </View>

          {/* Buy Supplies */}
          <View style={styles.supplySection}>
            <Text style={styles.sectionTitle}>Buy Supplies</Text>
            <Text style={styles.supplyInfo}>
              Current: {supplies} | Price: ${SUPPLY_PURCHASE_COST}/unit
            </Text>
            <View style={styles.supplyButtons}>
              <TouchableOpacity
                style={styles.supplyButton}
                onPress={() => handleBuySupplies(10)}
              >
                <Text style={styles.supplyButtonText}>+10 ($20)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.supplyButton}
                onPress={() => handleBuySupplies(25)}
              >
                <Text style={styles.supplyButtonText}>+25 ($50)</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.supplyButton}
                onPress={() => handleBuySupplies(50)}
              >
                <Text style={styles.supplyButtonText}>+50 ($100)</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsSection}>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="save" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>Save Game</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.resetButtonText}>Reset Game</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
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
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#16213e',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  statsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  supplySection: {
    padding: 16,
    paddingTop: 0,
  },
  supplyInfo: {
    color: '#888',
    fontSize: 12,
    marginBottom: 10,
  },
  supplyButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  supplyButton: {
    flex: 1,
    backgroundColor: '#FF9800',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  supplyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  actionsSection: {
    padding: 16,
    gap: 10,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f44336',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  resetButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
});
