// Mission Gameplay Screen - Interactive pest extermination
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActiveMission, Pest, PestType, PEST_CONFIG, BUILDING_TYPES } from '../types/game';
import { useGameStore } from '../store/gameStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ROOM_WIDTH = SCREEN_WIDTH * 0.85;
const ROOM_HEIGHT = 280;

interface MissionGameplayProps {
  mission: ActiveMission;
  onComplete: (success: boolean, coinsEarned: number) => void;
  onExit: () => void;
}

interface Room {
  id: string;
  name: string;
  pests: Pest[];
  cleared: boolean;
  maxPests: number;
}

interface GamePest extends Pest {
  roomId: string;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const ROOM_NAMES: Record<string, string[]> = {
  house: ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Garage'],
  restaurant: ['Dining Area', 'Kitchen', 'Storage', 'Restrooms', 'Back Alley'],
  warehouse: ['Loading Bay', 'Storage A', 'Storage B', 'Office', 'Basement'],
  office: ['Lobby', 'Open Office', 'Break Room', 'Server Room', 'Restrooms'],
  hospital: ['Reception', 'Ward A', 'Cafeteria', 'Storage', 'Basement'],
  factory: ['Assembly Line', 'Storage', 'Break Room', 'Loading Dock', 'Office'],
};

const createPest = (type: PestType, roomId: string): GamePest => {
  const config = PEST_CONFIG[type];
  return {
    id: generateId(),
    type,
    x: 30 + Math.random() * (ROOM_WIDTH - 100),
    y: 80 + Math.random() * (ROOM_HEIGHT - 160),
    targetX: 30 + Math.random() * (ROOM_WIDTH - 100),
    targetY: 80 + Math.random() * (ROOM_HEIGHT - 160),
    speed: config.speed * 0.3,
    value: config.baseValue,
    health: 1,
    size: config.size * 1.3,
    roomId,
  };
};

export const MissionGameplay: React.FC<MissionGameplayProps> = ({
  mission,
  onComplete,
  onExit,
}) => {
  const insets = useSafeAreaInsets();
  const { tapPower, coinMultiplier } = useGameStore();
  const [currentRoomIndex, setCurrentRoomIndex] = useState(0);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [pestsKilled, setPestsKilled] = useState(0);
  const [totalPests, setTotalPests] = useState(0);
  const [timeLeft, setTimeLeft] = useState(mission.duration);
  const [gameOver, setGameOver] = useState(false);
  const [tapEffects, setTapEffects] = useState<{id: string; x: number; y: number; value: number; opacity: Animated.Value; translateY: Animated.Value}[]>([]);
  const animationRef = useRef<number>();
  const scrollRef = useRef<ScrollView>(null);

  // Initialize rooms
  useEffect(() => {
    const buildingRooms = ROOM_NAMES[mission.buildingType] || ROOM_NAMES.house;
    const numRooms = Math.min(3 + mission.difficulty, buildingRooms.length);
    const pestsPerRoom = 3 + mission.difficulty * 2;
    
    const newRooms: Room[] = [];
    let total = 0;
    
    for (let i = 0; i < numRooms; i++) {
      const roomId = generateId();
      const roomPests: Pest[] = [];
      const numPests = pestsPerRoom + Math.floor(Math.random() * 3);
      
      for (let j = 0; j < numPests; j++) {
        const pestType = mission.pestTypes[Math.floor(Math.random() * mission.pestTypes.length)];
        roomPests.push(createPest(pestType, roomId));
      }
      
      newRooms.push({
        id: roomId,
        name: buildingRooms[i],
        pests: roomPests,
        cleared: false,
        maxPests: numPests,
      });
      total += numPests;
    }
    
    setRooms(newRooms);
    setTotalPests(total);
  }, [mission]);

  // Timer
  useEffect(() => {
    if (gameOver) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [gameOver]);

  // Animate pests in current room
  useEffect(() => {
    const animate = () => {
      setRooms(prevRooms => {
        return prevRooms.map((room, index) => {
          if (index !== currentRoomIndex) return room;
          
          const updatedPests = room.pests.map(pest => {
            const dx = pest.targetX - pest.x;
            const dy = pest.targetY - pest.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // Pick new target if reached
            if (distance < 5) {
              return {
                ...pest,
                targetX: 30 + Math.random() * (ROOM_WIDTH - 100),
                targetY: 80 + Math.random() * (ROOM_HEIGHT - 160),
              };
            }
            
            const vx = (dx / distance) * pest.speed;
            const vy = (dy / distance) * pest.speed;
            
            return {
              ...pest,
              x: pest.x + vx,
              y: pest.y + vy,
            };
          });
          
          return { ...room, pests: updatedPests };
        });
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [currentRoomIndex]);

  // Check for completion
  useEffect(() => {
    if (rooms.length > 0 && rooms.every(r => r.pests.length === 0)) {
      setGameOver(true);
    }
  }, [rooms]);

  const handleTap = useCallback((event: any) => {
    if (gameOver) return;
    
    const { locationX, locationY } = event.nativeEvent;
    const currentRoom = rooms[currentRoomIndex];
    if (!currentRoom) return;
    
    // Find tapped pest
    let tappedIndex = -1;
    let closestDistance = Infinity;
    
    currentRoom.pests.forEach((pest, index) => {
      const dx = locationX - pest.x;
      const dy = locationY - pest.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < pest.size * 1.5 && distance < closestDistance) {
        closestDistance = distance;
        tappedIndex = index;
      }
    });
    
    if (tappedIndex >= 0) {
      const pest = currentRoom.pests[tappedIndex];
      const earned = Math.floor((tapPower + pest.value * 2) * coinMultiplier);
      
      setCoinsEarned(prev => prev + earned);
      setPestsKilled(prev => prev + 1);
      
      // Remove pest
      setRooms(prevRooms => {
        return prevRooms.map((room, index) => {
          if (index !== currentRoomIndex) return room;
          return {
            ...room,
            pests: room.pests.filter((_, i) => i !== tappedIndex),
          };
        });
      });
      
      // Tap effect
      const opacity = new Animated.Value(1);
      const translateY = new Animated.Value(0);
      const effectId = generateId();
      
      setTapEffects(prev => [...prev, {
        id: effectId,
        x: locationX,
        y: locationY,
        value: earned,
        opacity,
        translateY,
      }]);
      
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -50, duration: 600, useNativeDriver: true }),
      ]).start(() => {
        setTapEffects(prev => prev.filter(e => e.id !== effectId));
      });
    }
  }, [rooms, currentRoomIndex, tapPower, coinMultiplier, gameOver]);

  const handleRoomChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentRoomIndex > 0) {
      setCurrentRoomIndex(prev => prev - 1);
    } else if (direction === 'next' && currentRoomIndex < rooms.length - 1) {
      setCurrentRoomIndex(prev => prev + 1);
    }
  };

  const handleComplete = () => {
    const success = pestsKilled >= totalPests * 0.5; // At least 50% to succeed
    const bonus = success ? mission.reward : Math.floor(mission.reward * 0.3);
    onComplete(success, coinsEarned + bonus);
  };

  const currentRoom = rooms[currentRoomIndex];
  const building = BUILDING_TYPES[mission.buildingType];
  const progress = totalPests > 0 ? (pestsKilled / totalPests) * 100 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onExit} style={styles.exitButton}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={styles.buildingName}>{building.emoji} {mission.location}</Text>
          <Text style={styles.roomCounter}>Room {currentRoomIndex + 1}/{rooms.length}</Text>
        </View>
        
        <View style={styles.timerContainer}>
          <Ionicons name="time" size={18} color={timeLeft < 20 ? '#F44336' : '#4CAF50'} />
          <Text style={[styles.timerText, timeLeft < 20 && styles.timerTextLow]}>
            {timeLeft}s
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>🎯 {pestsKilled}/{totalPests} | 💰 ${coinsEarned}</Text>
      </View>

      {/* Room navigation */}
      <View style={styles.roomNav}>
        <TouchableOpacity
          style={[styles.navButton, currentRoomIndex === 0 && styles.navButtonDisabled]}
          onPress={() => handleRoomChange('prev')}
          disabled={currentRoomIndex === 0}
        >
          <Ionicons name="chevron-back" size={28} color={currentRoomIndex === 0 ? '#444' : '#fff'} />
        </TouchableOpacity>
        
        <View style={styles.roomIndicators}>
          {rooms.map((room, index) => (
            <View
              key={room.id}
              style={[
                styles.roomDot,
                index === currentRoomIndex && styles.roomDotActive,
                room.pests.length === 0 && styles.roomDotCleared,
              ]}
            />
          ))}
        </View>
        
        <TouchableOpacity
          style={[styles.navButton, currentRoomIndex >= rooms.length - 1 && styles.navButtonDisabled]}
          onPress={() => handleRoomChange('next')}
          disabled={currentRoomIndex >= rooms.length - 1}
        >
          <Ionicons name="chevron-forward" size={28} color={currentRoomIndex >= rooms.length - 1 ? '#444' : '#fff'} />
        </TouchableOpacity>
      </View>

      {/* Current Room */}
      {currentRoom && (
        <TouchableWithoutFeedback onPress={handleTap}>
          <View style={styles.roomContainer}>
            {/* Room background */}
            <View style={styles.room}>
              <View style={styles.wall} />
              <View style={styles.floor} />
              
              {/* Room name */}
              <View style={styles.roomNameBadge}>
                <Text style={styles.roomName}>{currentRoom.name}</Text>
                {currentRoom.pests.length === 0 && (
                  <Text style={styles.clearedBadge}>✓ CLEARED</Text>
                )}
              </View>
              
              {/* Furniture hints */}
              <View style={styles.furniture1} />
              <View style={styles.furniture2} />
              
              {/* Pests */}
              {currentRoom.pests.map(pest => (
                <View
                  key={pest.id}
                  style={[
                    styles.pest,
                    {
                      left: pest.x - pest.size / 2,
                      top: pest.y - pest.size / 2,
                      width: pest.size,
                      height: pest.size,
                    },
                  ]}
                >
                  <Text style={[styles.pestEmoji, { fontSize: pest.size * 0.8 }]}>
                    {PEST_CONFIG[pest.type].emoji}
                  </Text>
                </View>
              ))}
              
              {/* Tap effects */}
              {tapEffects.map(effect => (
                <Animated.View
                  key={effect.id}
                  style={[
                    styles.tapEffect,
                    {
                      left: effect.x - 30,
                      top: effect.y - 20,
                      opacity: effect.opacity,
                      transform: [{ translateY: effect.translateY }],
                    },
                  ]}
                >
                  <Text style={styles.tapEffectText}>+${effect.value}</Text>
                </Animated.View>
              ))}
              
              {/* Tap hint if pests exist */}
              {currentRoom.pests.length > 0 && (
                <Text style={styles.tapHint}>TAP THE BUGS!</Text>
              )}
            </View>
          </View>
        </TouchableWithoutFeedback>
      )}

      {/* Game Over Modal */}
      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <View style={styles.gameOverModal}>
            <Text style={styles.gameOverEmoji}>
              {pestsKilled >= totalPests ? '🏆' : pestsKilled >= totalPests * 0.5 ? '✅' : '😔'}
            </Text>
            <Text style={styles.gameOverTitle}>
              {pestsKilled >= totalPests ? 'PERFECT!' : pestsKilled >= totalPests * 0.5 ? 'MISSION COMPLETE!' : 'TIME\'S UP!'}
            </Text>
            <Text style={styles.gameOverStats}>
              Pests Killed: {pestsKilled}/{totalPests}
            </Text>
            <Text style={styles.gameOverCoins}>
              💰 ${coinsEarned + (pestsKilled >= totalPests * 0.5 ? mission.reward : Math.floor(mission.reward * 0.3))}
            </Text>
            <TouchableOpacity style={styles.completeButton} onPress={handleComplete}>
              <Text style={styles.completeButtonText}>COLLECT REWARD</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#16213e',
  },
  exitButton: {
    padding: 4,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  buildingName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  roomCounter: {
    fontSize: 12,
    color: '#888',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  timerText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
  },
  timerTextLow: {
    color: '#F44336',
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#888',
    marginTop: 6,
    textAlign: 'center',
  },
  roomNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2a2a4a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    backgroundColor: '#1a1a2a',
  },
  roomIndicators: {
    flexDirection: 'row',
    gap: 8,
  },
  roomDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#444',
  },
  roomDotActive: {
    backgroundColor: '#2196F3',
    transform: [{ scale: 1.3 }],
  },
  roomDotCleared: {
    backgroundColor: '#4CAF50',
  },
  roomContainer: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 10,
  },
  room: {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    backgroundColor: '#FFF8DC',
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#8B4513',
    overflow: 'hidden',
    position: 'relative',
  },
  wall: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#DEB887',
  },
  floor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: '#8B4513',
  },
  roomNameBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roomName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  clearedBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4CAF50',
  },
  furniture1: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    width: 60,
    height: 40,
    backgroundColor: '#A0522D',
    borderRadius: 4,
  },
  furniture2: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    width: 40,
    height: 50,
    backgroundColor: '#8B7355',
    borderRadius: 4,
  },
  pest: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  pestEmoji: {
    textAlign: 'center',
  },
  tapEffect: {
    position: 'absolute',
    width: 60,
    alignItems: 'center',
    zIndex: 20,
  },
  tapEffectText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  tapHint: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.2)',
  },
  gameOverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  gameOverModal: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '85%',
  },
  gameOverEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  gameOverTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 10,
  },
  gameOverStats: {
    fontSize: 16,
    color: '#888',
    marginBottom: 10,
  },
  gameOverCoins: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFD700',
    marginBottom: 20,
  },
  completeButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
