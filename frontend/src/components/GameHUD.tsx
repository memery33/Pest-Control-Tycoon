// Game HUD - Top bar with stats
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGameStore } from '../store/gameStore';
import { Ionicons } from '@expo/vector-icons';

export const GameHUD: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    coins,
    tapPower,
    autoExterminate,
    coinMultiplier,
    workers,
    activeMissions,
  } = useGameStore();

  const formatNumber = (num: number): string => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Main coin display */}
      <View style={styles.coinContainer}>
        <Text style={styles.coinIcon}>💰</Text>
        <Text style={styles.coinAmount}>{formatNumber(coins)}</Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Ionicons name="finger-print" size={16} color="#FFD700" />
          <Text style={styles.statText}>{tapPower}/tap</Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="flash" size={16} color="#4CAF50" />
          <Text style={styles.statText}>{autoExterminate.toFixed(1)}/s</Text>
        </View>
        
        <View style={styles.statItem}>
          <Ionicons name="trending-up" size={16} color="#2196F3" />
          <Text style={styles.statText}>x{coinMultiplier.toFixed(1)}</Text>
        </View>

        <View style={styles.statItem}>
          <Ionicons name="people" size={16} color="#FF9800" />
          <Text style={styles.statText}>{workers.length}</Text>
        </View>

        {activeMissions.length > 0 && (
          <View style={styles.missionBadge}>
            <Ionicons name="navigate" size={14} color="#fff" />
            <Text style={styles.missionBadgeText}>{activeMissions.length}</Text>
          </View>
        )}
      </View>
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  coinContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  coinIcon: {
    fontSize: 32,
  },
  coinAmount: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  missionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E91E63',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  missionBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
});
