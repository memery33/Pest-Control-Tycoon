// Upgrade Shop
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../store/gameStore';
import { Upgrade } from '../types/game';

const CATEGORY_CONFIG: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; name: string }> = {
  tap: { icon: 'finger-print', color: '#FFD700', name: 'Tap Power' },
  auto: { icon: 'flash', color: '#4CAF50', name: 'Auto Income' },
  special: { icon: 'star', color: '#9C27B0', name: 'Special' },
};

export const UpgradeShop: React.FC = () => {
  const { coins, upgrades, purchaseUpgrade, workers, hireWorker, maxWorkers } = useGameStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('tap');

  const formatNumber = (num: number): string => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return Math.floor(num).toString();
  };

  const getUpgradeCost = (upgrade: Upgrade) => {
    return Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level));
  };

  const filteredUpgrades = upgrades.filter(u => u.category === selectedCategory || selectedCategory === 'all');
  const hireCost = Math.floor(100 * Math.pow(1.5, workers.length));
  const canHire = coins >= hireCost && workers.length < maxWorkers;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🛒</Text>
        <Text style={styles.headerTitle}>Upgrade Shop</Text>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceIcon}>💰</Text>
          <Text style={styles.balanceText}>{formatNumber(coins)}</Text>
        </View>
      </View>

      {/* Category tabs */}
      <View style={styles.tabs}>
        {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.tab,
              selectedCategory === key && { backgroundColor: config.color },
            ]}
            onPress={() => setSelectedCategory(key)}
          >
            <Ionicons
              name={config.icon}
              size={18}
              color={selectedCategory === key ? '#fff' : config.color}
            />
            <Text
              style={[
                styles.tabText,
                selectedCategory === key && styles.tabTextActive,
              ]}
            >
              {config.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hire Workers Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👷 Hire Workers ({workers.length}/{maxWorkers})</Text>
          <TouchableOpacity
            style={[styles.hireCard, !canHire && styles.cardDisabled]}
            onPress={hireWorker}
            disabled={!canHire}
          >
            <View style={styles.hireIcon}>
              <Text style={styles.hireEmoji}>🧑‍🔧</Text>
            </View>
            <View style={styles.hireInfo}>
              <Text style={styles.hireName}>Hire New Tech</Text>
              <Text style={styles.hireDesc}>
                {workers.length >= maxWorkers
                  ? 'Build more Tech Bays to hire more workers'
                  : 'Send techs on missions or assign to tower floors'}
              </Text>
            </View>
            <View style={styles.costContainer}>
              <Text style={[styles.costText, coins < hireCost && styles.costTextRed]}>
                ${formatNumber(hireCost)}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Upgrades */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⬆️ Upgrades</Text>
          {filteredUpgrades.map(upgrade => {
            const cost = getUpgradeCost(upgrade);
            const canAfford = coins >= cost;
            const isMaxed = upgrade.level >= upgrade.maxLevel;
            const categoryConfig = CATEGORY_CONFIG[upgrade.category];

            return (
              <TouchableOpacity
                key={upgrade.id}
                style={[
                  styles.upgradeCard,
                  (!canAfford || isMaxed) && styles.cardDisabled,
                ]}
                onPress={() => purchaseUpgrade(upgrade.id)}
                disabled={!canAfford || isMaxed}
              >
                <View
                  style={[
                    styles.upgradeIcon,
                    { backgroundColor: categoryConfig.color },
                  ]}
                >
                  <Ionicons name={categoryConfig.icon} size={24} color="#fff" />
                </View>

                <View style={styles.upgradeInfo}>
                  <Text style={styles.upgradeName}>{upgrade.name}</Text>
                  <Text style={styles.upgradeDesc}>{upgrade.description}</Text>
                  <View style={styles.levelBar}>
                    <View
                      style={[
                        styles.levelFill,
                        {
                          width: `${(upgrade.level / upgrade.maxLevel) * 100}%`,
                          backgroundColor: categoryConfig.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.levelText}>
                    Level {upgrade.level}/{upgrade.maxLevel}
                  </Text>
                </View>

                <View style={styles.costContainer}>
                  {isMaxed ? (
                    <Text style={styles.maxedText}>MAXED</Text>
                  ) : (
                    <Text
                      style={[
                        styles.costText,
                        !canAfford && styles.costTextRed,
                      ]}
                    >
                      ${formatNumber(cost)}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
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
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(255,215,0,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  balanceIcon: {
    fontSize: 20,
  },
  balanceText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFD700',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#2a2a4a',
    gap: 6,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
  },
  tabTextActive: {
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#888',
    marginBottom: 12,
  },
  hireCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  hireIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hireEmoji: {
    fontSize: 28,
  },
  hireInfo: {
    flex: 1,
    marginLeft: 12,
  },
  hireName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  hireDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  upgradeCard: {
    backgroundColor: '#2a2a4a',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  upgradeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  upgradeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  upgradeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  upgradeDesc: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  levelBar: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    borderRadius: 2,
  },
  levelText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
  },
  costContainer: {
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
  maxedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFD700',
  },
});
