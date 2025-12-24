// Pest Control Tycoon - Main Game with Mission Gameplay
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
import { MissionGameplay } from '../src/components/MissionGameplay';
import { useGameStore } from '../src/store/gameStore';
import { Mission, TowerFloor, ActiveMission } from '../src/types/game';

export default function GameScreen() {
  const { loadGame, saveGame, tick, addCoins, activeMissions, completeMission } = useGameStore();
  const [activeTab, setActiveTab] = useState<TabType>('farm');
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [showBuildModal, setShowBuildModal] = useState(false);
  const [playingMission, setPlayingMission] = useState<ActiveMission | null>(null);

  // Load game on mount
  useEffect(() => {
    loadGame();
  }, []);

  // Game tick
  useEffect(() => {
    const tickInterval = setInterval(() => {
      tick();
    }, 1000);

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

  const handleMissionStart = (missionId: string) => {
    // Find the active mission that was just started
    setTimeout(() => {
      const mission = useGameStore.getState().activeMissions.find(m => m.id === missionId);
      if (mission) {
        setPlayingMission(mission);
        setSelectedMission(null);
      }
    }, 100);
  };

  const handleMissionComplete = (success: boolean, coinsEarned: number) => {
    if (playingMission) {
      addCoins(coinsEarned);
      completeMission(playingMission.id);
      setPlayingMission(null);
      setActiveTab('missions');
    }
  };

  const handleMissionExit = () => {
    // Exit without completing - mission continues in background
    setPlayingMission(null);
  };

  const handleFloorPress = (floor: TowerFloor) => {
    console.log('Floor pressed:', floor);
  };

  // If playing a mission, show mission gameplay
  if (playingMission) {
    return (
      <MissionGameplay
        mission={playingMission}
        onComplete={handleMissionComplete}
        onExit={handleMissionExit}
      />
    );
  }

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
      <View style={styles.content}>
        {renderContent()}
      </View>

      <GameHUD />
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <MissionSelectModal
        visible={!!selectedMission}
        mission={selectedMission}
        onClose={() => setSelectedMission(null)}
        onMissionStart={handleMissionStart}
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
    marginTop: 120,
  },
});
