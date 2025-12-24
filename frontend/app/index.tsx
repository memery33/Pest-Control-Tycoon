// Pest Control Tycoon - Main Game Screen
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Building } from '../src/components/Building';
import { HUD } from '../src/components/HUD';
import { BottomBar } from '../src/components/BottomBar';
import { MissionPanel } from '../src/components/MissionPanel';
import { WorkerMenu } from '../src/components/WorkerMenu';
import { BuildMenu } from '../src/components/BuildMenu';
import { GameMenu } from '../src/components/GameMenu';
import { RoomDetailModal } from '../src/components/RoomDetailModal';
import { useGameStore } from '../src/store/gameStore';
import { Room } from '../src/types/game';

export default function GameScreen() {
  const { loadGame, refreshMissions, trainWorkers, saveGame } = useGameStore();
  
  // Modal states
  const [showMissions, setShowMissions] = useState(false);
  const [showWorkers, setShowWorkers] = useState(false);
  const [showBuildMenu, setShowBuildMenu] = useState(false);
  const [showGameMenu, setShowGameMenu] = useState(false);
  const [showRoomDetail, setShowRoomDetail] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [buildFloor, setBuildFloor] = useState(0);

  // Load game on start
  useEffect(() => {
    loadGame();
  }, []);

  // Game loop - refresh missions and train workers
  useEffect(() => {
    const missionInterval = setInterval(() => {
      refreshMissions();
    }, 30000); // Every 30 seconds

    const trainingInterval = setInterval(() => {
      trainWorkers();
    }, 10000); // Every 10 seconds

    // Auto-save every minute
    const saveInterval = setInterval(() => {
      saveGame();
    }, 60000);

    return () => {
      clearInterval(missionInterval);
      clearInterval(trainingInterval);
      clearInterval(saveInterval);
    };
  }, []);

  const handleRoomPress = (room: Room) => {
    setSelectedRoom(room);
    setShowRoomDetail(true);
  };

  const handleAddRoom = (floor: number) => {
    setBuildFloor(floor);
    setShowBuildMenu(true);
  };

  return (
    <View style={styles.container}>
      {/* Main Building View */}
      <Building
        onRoomPress={handleRoomPress}
        onAddRoom={handleAddRoom}
      />

      {/* HUD - Top Resources */}
      <HUD
        onMenuPress={() => setShowGameMenu(true)}
        onStatsPress={() => setShowGameMenu(true)}
      />

      {/* Bottom Action Bar */}
      <BottomBar
        onMissionsPress={() => setShowMissions(true)}
        onWorkersPress={() => setShowWorkers(true)}
      />

      {/* Modals */}
      <MissionPanel
        visible={showMissions}
        onClose={() => setShowMissions(false)}
      />

      <WorkerMenu
        visible={showWorkers}
        onClose={() => setShowWorkers(false)}
        selectedRoom={selectedRoom}
      />

      <BuildMenu
        visible={showBuildMenu}
        floor={buildFloor}
        onClose={() => setShowBuildMenu(false)}
      />

      <GameMenu
        visible={showGameMenu}
        onClose={() => setShowGameMenu(false)}
      />

      <RoomDetailModal
        visible={showRoomDetail}
        room={selectedRoom}
        onClose={() => {
          setShowRoomDetail(false);
          setSelectedRoom(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
});
