// Pest Control Tycoon - Incremental Clicker
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { PestFarm } from '../src/components/PestFarm';
import { GameHUD } from '../src/components/GameHUD';
import { Tower } from '../src/components/Tower';
import { MissionMap } from '../src/components/MissionMap';
import { UpgradeShop } from '../src/components/UpgradeShop';
import { BottomNav, TabType } from '../src/components/BottomNav';
import { MissionSelectModal } from '../src/components/MissionSelectModal';
import { BuildFloorModal } from '../src/components/BuildFloorModal';
import { useGameStore } from '../src/store/gameStore';
import { Mission, TowerFloor } from '../src/types/game';

export default function GameScreen() {
  const { loadGame, saveGame, tick } = useGameStore();
  const [activeTab, setActiveTab] = useState<TabType>('farm');
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [showBuildModal, setShowBuildModal] = useState(false);

  // Load game on mount
  useEffect(() => {
    loadGame();
  }, []);

  // Game tick - auto income and mission progress
  useEffect(() => {
    const tickInterval = setInterval(() => {
      tick();
    }, 1000);

    // Auto-save every 30 seconds
    const saveInterval = setInterval(() => {
      saveGame();
    }, 30000);

    return () => {
      clearInterval(tickInterval);
      clearInterval(saveInterval);
    };
  }, []);

  const handleMissionSelect = (mission: Mission) => {
    setSelectedMission(mission);
  };

  const handleFloorPress = (floor: TowerFloor) => {
    // Could open floor detail modal in future
    console.log('Floor pressed:', floor);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'farm':
        return <PestFarm />;
      case 'tower':
        return (
          <Tower
            onBuildFloor={() => setShowBuildModal(true)}
            onFloorPress={handleFloorPress}
          />
        );
      case 'missions':
        return <MissionMap onSelectMission={handleMissionSelect} />;
      case 'shop':
        return <UpgradeShop />;
      default:
        return <PestFarm />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Main Content */}
      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* HUD - Always visible */}
      <GameHUD />

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals */}
      <MissionSelectModal
        visible={!!selectedMission}
        mission={selectedMission}
        onClose={() => setSelectedMission(null)}
      />

      <BuildFloorModal
        visible={showBuildModal}
        onClose={() => setShowBuildModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  content: {
    flex: 1,
    marginTop: 120, // Space for HUD
  },
});
