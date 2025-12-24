// Pest Farm - Clicker Area with crawling pests
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableWithoutFeedback,
  Animated,
} from 'react-native';
import { useGameStore } from '../store/gameStore';
import { Pest, PestType, PEST_CONFIG } from '../types/game';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FARM_HEIGHT = SCREEN_HEIGHT * 0.55;

const generateId = () => Math.random().toString(36).substring(2, 9);

const createPest = (spawnRate: number): Pest => {
  const types: PestType[] = ['ant', 'roach', 'spider', 'fly', 'wasp', 'termite', 'rat'];
  const weights = [30, 25, 15, 15, 8, 5, 2]; // Rarity weights
  
  let random = Math.random() * 100;
  let selectedType: PestType = 'ant';
  for (let i = 0; i < types.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      selectedType = types[i];
      break;
    }
  }
  
  const config = PEST_CONFIG[selectedType];
  const side = Math.floor(Math.random() * 4); // 0=top, 1=right, 2=bottom, 3=left
  
  let x, y, targetX, targetY;
  switch (side) {
    case 0: // top
      x = Math.random() * SCREEN_WIDTH;
      y = -config.size;
      targetX = Math.random() * SCREEN_WIDTH;
      targetY = FARM_HEIGHT + config.size;
      break;
    case 1: // right
      x = SCREEN_WIDTH + config.size;
      y = Math.random() * FARM_HEIGHT;
      targetX = -config.size;
      targetY = Math.random() * FARM_HEIGHT;
      break;
    case 2: // bottom
      x = Math.random() * SCREEN_WIDTH;
      y = FARM_HEIGHT + config.size;
      targetX = Math.random() * SCREEN_WIDTH;
      targetY = -config.size;
      break;
    default: // left
      x = -config.size;
      y = Math.random() * FARM_HEIGHT;
      targetX = SCREEN_WIDTH + config.size;
      targetY = Math.random() * FARM_HEIGHT;
  }
  
  return {
    id: generateId(),
    type: selectedType,
    x,
    y,
    targetX,
    targetY,
    speed: config.speed * (0.8 + Math.random() * 0.4),
    value: config.baseValue,
    health: 1,
    size: config.size,
  };
};

interface TapEffect {
  id: string;
  x: number;
  y: number;
  value: number;
  opacity: Animated.Value;
  translateY: Animated.Value;
}

export const PestFarm: React.FC = () => {
  const { tap, tapPower, coinMultiplier, pestSpawnRate, totalPestsKilled } = useGameStore();
  const [pests, setPests] = useState<Pest[]>([]);
  const [tapEffects, setTapEffects] = useState<TapEffect[]>([]);
  const animationRef = useRef<number>();
  const lastSpawnRef = useRef<number>(Date.now());

  // Spawn pests
  useEffect(() => {
    const spawnInterval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastSpawn = now - lastSpawnRef.current;
      const spawnChance = (pestSpawnRate * timeSinceLastSpawn) / 1000;
      
      if (Math.random() < spawnChance) {
        setPests(prev => {
          if (prev.length < 15) {
            return [...prev, createPest(pestSpawnRate)];
          }
          return prev;
        });
        lastSpawnRef.current = now;
      }
    }, 200);

    return () => clearInterval(spawnInterval);
  }, [pestSpawnRate]);

  // Animate pests
  useEffect(() => {
    const animate = () => {
      setPests(prevPests => {
        return prevPests
          .map(pest => {
            const dx = pest.targetX - pest.x;
            const dy = pest.targetY - pest.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 5) return null; // Remove if reached target
            
            const vx = (dx / distance) * pest.speed;
            const vy = (dy / distance) * pest.speed;
            
            return {
              ...pest,
              x: pest.x + vx,
              y: pest.y + vy,
            };
          })
          .filter((p): p is Pest => p !== null);
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const handleTap = useCallback((event: any) => {
    const { locationX, locationY } = event.nativeEvent;
    
    // Check if tapped on a pest
    let tappedPest: Pest | null = null;
    setPests(prevPests => {
      const remaining: Pest[] = [];
      for (const pest of prevPests) {
        const dx = locationX - pest.x;
        const dy = locationY - pest.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (!tappedPest && distance < pest.size) {
          tappedPest = pest;
        } else {
          remaining.push(pest);
        }
      }
      return remaining;
    });

    // Calculate coins earned
    const pestValue = tappedPest ? tappedPest.value : 0;
    const earned = Math.floor((tapPower + pestValue) * coinMultiplier);
    tap(pestValue);

    // Show tap effect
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
      Animated.timing(opacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -50,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTapEffects(prev => prev.filter(e => e.id !== effectId));
    });
  }, [tap, tapPower, coinMultiplier]);

  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <View style={styles.container}>
        {/* Background */}
        <View style={styles.background}>
          <View style={styles.ground} />
          <Text style={styles.tapHint}>TAP TO EXTERMINATE!</Text>
          <Text style={styles.killCount}>🎯 {totalPestsKilled} pests eliminated</Text>
        </View>

        {/* Pests */}
        {pests.map(pest => (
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

        {/* Tap Effects */}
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
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    overflow: 'hidden',
  },
  background: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#2d5a27',
  },
  tapHint: {
    fontSize: 24,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.2)',
    letterSpacing: 2,
  },
  killCount: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 10,
  },
  pest: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pestEmoji: {
    textAlign: 'center',
  },
  tapEffect: {
    position: 'absolute',
    width: 60,
    alignItems: 'center',
  },
  tapEffectText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#4CAF50',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
