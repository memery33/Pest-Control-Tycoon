// Build Floor Modal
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
import { TowerFloor } from '../types/game';

interface BuildFloorModalProps {
  visible: boolean;
  onClose: () => void;
}

const FLOOR_OPTIONS: {
  type: TowerFloor['type'];
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  description: string;
  baseCost: number;
}[] = [
  {
    type: 'techBay',
    name: 'Tech Bay',
    icon: 'car',
    color: '#4CAF50',
    description: 'Garage for technicians. +1 max worker capacity.',
    baseCost: 500,
  },
  {
    type: 'storage',
    name: 'Storage Room',
    icon: 'cube',
    color: '#FF9800',
    description: 'Store equipment. +10% mission rewards.',
    baseCost: 300,
  },
  {
    type: 'training',
    name: 'Training Room',
    icon: 'school',
    color: '#2196F3',
    description: 'Train workers. +10% worker efficiency.',
    baseCost: 800,
  },
  {
    type: 'research',
    name: 'Research Lab',
    icon: 'flask',
    color: '#9C27B0',
    description: 'Research new methods. +10% tap power.',
    baseCost: 1500,
  },
  {
    type: 'autoExterminator',
    name: 'Auto Zapper',
    icon: 'flash',
    color: '#F44336',
    description: 'Automated pest control. +5 passive income/sec.',
    baseCost: 2000,
  },
];

export const BuildFloorModal: React.FC<BuildFloorModalProps> = ({
  visible,
  onClose,
}) => {
  const { coins, towerFloors, buildFloor } = useGameStore();

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  };

  const handleBuild = (type: TowerFloor['type']) => {
    if (buildFloor(type)) {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons name="construct" size={28} color="#fff" />
            <Text style={styles.headerTitle}>Build New Floor</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.balanceRow}>
            <Text style={styles.balanceLabel}>Your Balance:</Text>
            <Text style={styles.balanceValue}>💰 {formatNumber(coins)}</Text>
          </View>

          <ScrollView style={styles.optionsList}>
            {FLOOR_OPTIONS.map(option => {
              const cost = Math.floor(option.baseCost * Math.pow(1.5, towerFloors.length));
              const canAfford = coins >= cost;

              return (
                <TouchableOpacity
                  key={option.type}
                  style={[
                    styles.optionCard,
                    { borderColor: option.color },
                    !canAfford && styles.optionCardDisabled,
                  ]}
                  onPress={() => handleBuild(option.type)}
                  disabled={!canAfford}
                >
                  <View style={[styles.optionIcon, { backgroundColor: option.color }]}>
                    <Ionicons name={option.icon} size={28} color="#fff" />
                  </View>
                  
                  <View style={styles.optionInfo}>
                    <Text style={styles.optionName}>{option.name}</Text>
                    <Text style={styles.optionDesc}>{option.description}</Text>
                  </View>

                  <View style={styles.costBadge}>
                    <Text style={[styles.costText, !canAfford && styles.costTextRed]}>
                      ${formatNumber(cost)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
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
    maxHeight: '80%',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#16213e',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
    backgroundColor: 'rgba(255,215,0,0.1)',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#888',
  },
  balanceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFD700',
  },
  optionsList: {
    padding: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    borderWidth: 2,
    padding: 14,
    marginBottom: 12,
  },
  optionCardDisabled: {
    opacity: 0.5,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  optionDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  costBadge: {
    marginLeft: 12,
  },
  costText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
  },
  costTextRed: {
    color: '#F44336',
  },
});
