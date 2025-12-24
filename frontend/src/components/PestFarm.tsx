// Pest Farm - Improved clicker with better hit detection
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FARM_HEIGHT = 450;

const generateId = () => Math.random().toString(36).substring(2, 9);

const createPest = (): Pest => {
  const types: PestType[] = ['ant', 'roach', 'spider', 'fly', 'wasp', 'termite', 'rat'];
  const weights = [30, 25, 15, 15, 8, 5, 2];
  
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
  const side = Math.floor(Math.random() * 4);
  
  let x, y, targetX, targetY;
  const padding = 50;
  
  switch (side) {
    case 0: // top
      x = padding + Math.random() * (SCREEN_WIDTH - padding * 2);
      y = -config.size;
      targetX = padding + Math.random() * (SCREEN_WIDTH - padding * 2);
      targetY = FARM_HEIGHT + config.size;
      break;
    case 1: // right
      x = SCREEN_WIDTH + config.size;
      y = padding + Math.random() * (FARM_HEIGHT - padding * 2);
      targetX = -config.size;
      targetY = padding + Math.random() * (FARM_HEIGHT - padding * 2);
      break;
    case 2: // bottom
      x = padding + Math.random() * (SCREEN_WIDTH - padding * 2);
      y = FARM_HEIGHT + config.size;
      targetX = padding + Math.random() * (SCREEN_WIDTH - padding * 2);
      targetY = -config.size;
      break;
    default: // left
      x = -config.size;
      y = padding + Math.random() * (FARM_HEIGHT - padding * 2);
      targetX = SCREEN_WIDTH + config.size;
      targetY = padding + Math.random() * (FARM_HEIGHT - padding * 2);
  }
  
  return {
    id: generateId(),
    type: selectedType,
    x,
    y,
    targetX,
    targetY,
    speed: config.speed * (0.5 + Math.random() * 0.5),
    value: config.baseValue,
    health: 1,
    size: config.size * 1.5, // Bigger hit area
  };
};

interface TapEffect {
  id: string;
  x: number;
  y: number;
  value: number;
  opacity: Animated.Value;
  translateY: Animated.Value;
  scale: Animated.Value;
  isPestKill: boolean;
}

interface DeathEffect {
  id: string;
  x: number;
  y: number;
  emoji: string;
  opacity: Animated.Value;
  scale: Animated.Value;
}

export const PestFarm: React.FC = () => {
  const { tap, tapPower, coinMultiplier, pestSpawnRate, totalPestsKilled } = useGameStore();
  const [pests, setPests] = useState<Pest[]>([]);
  const [tapEffects, setTapEffects] = useState<TapEffect[]>([]);
  const [deathEffects, setDeathEffects] = useState<DeathEffect[]>([]);
  const animationRef = useRef<number>();

  // Spawn pests
  useEffect(() => {
    const spawnInterval = setInterval(() => {
      if (Math.random() < pestSpawnRate * 0.3) {
        setPests(prev => {
          if (prev.length < 12) {
            return [...prev, createPest()];
          }
          return prev;
        });
      }
    }, 300);

    return () => clearInterval(spawnInterval);
  }, [pestSpawnRate]);

  // Animate pests
  useEffect(() => {
    let lastTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 16; // Normalize to ~60fps
      lastTime = now;
      
      setPests(prevPests => {
        return prevPests
          .map(pest => {
            const dx = pest.targetX - pest.x;
            const dy = pest.targetY - pest.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 10) return null;
            
            const vx = (dx / distance) * pest.speed * delta;
            const vy = (dy / distance) * pest.speed * delta;
            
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
    
    // Check if tapped on a pest - improved hit detection
    let tappedPest: Pest | null = null;
    let tappedIndex = -1;
    
    // Check all pests, prioritize closest to tap
    let closestDistance = Infinity;
    
    pests.forEach((pest, index) => {
      const dx = locationX - pest.x;
      const dy = locationY - pest.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const hitRadius = pest.size * 1.2; // Generous hit area
      
      if (distance < hitRadius && distance < closestDistance) {
        closestDistance = distance;
        tappedPest = pest;
        tappedIndex = index;
      }
    });

    // Remove tapped pest
    if (tappedPest && tappedIndex >= 0) {
      setPests(prev => prev.filter((_, i) => i !== tappedIndex));
      
      // Death effect
      const deathOpacity = new Animated.Value(1);
      const deathScale = new Animated.Value(1);
      const deathId = generateId();
      
      setDeathEffects(prev => [...prev, {
        id: deathId,
        x: tappedPest!.x,
        y: tappedPest!.y,
        emoji: PEST_CONFIG[tappedPest!.type].emoji,
        opacity: deathOpacity,
        scale: deathScale,
      }]);
      
      Animated.parallel([
        Animated.timing(deathOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(deathScale, {
            toValue: 1.5,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(deathScale, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        setDeathEffects(prev => prev.filter(e => e.id !== deathId));
      });
    }

    // Calculate coins earned
    const pestValue = tappedPest ? tappedPest.value : 0;
    const earned = Math.floor((tapPower + pestValue) * coinMultiplier);
    tap(pestValue);

    // Show coin effect
    const opacity = new Animated.Value(1);
    const translateY = new Animated.Value(0);
    const scale = new Animated.Value(tappedPest ? 1.5 : 1);
    const effectId = generateId();
    
    setTapEffects(prev => [...prev, {
      id: effectId,
      x: locationX,
      y: locationY,
      value: earned,
      opacity,
      translateY,
      scale,
      isPestKill: !!tappedPest,
    }]);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -60,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scale, {
          toValue: tappedPest ? 1.8 : 1.2,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setTapEffects(prev => prev.filter(e => e.id !== effectId));
    });
  }, [tap, tapPower, coinMultiplier, pests]);

  return (
    <TouchableWithoutFeedback onPress={handleTap}>
      <View style={styles.container}>
        {/* Background */}
        <View style={styles.background}>
          <View style={styles.ground} />
          <Text style={styles.tapHint}>TAP THE BUGS!</Text>
          <Text style={styles.killCount}>🎯 {totalPestsKilled} eliminated</Text>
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
            <Text style={[styles.pestEmoji, { fontSize: pest.size * 0.7 }]}>
              {PEST_CONFIG[pest.type].emoji}
            </Text>
          </View>
        ))}

        {/* Death Effects */}
        {deathEffects.map(effect => (
          <Animated.View
            key={effect.id}
            style={[
              styles.deathEffect,
              {
                left: effect.x - 25,
                top: effect.y - 25,
                opacity: effect.opacity,
                transform: [{ scale: effect.scale }],
              },
            ]}
          >
            <Text style={styles.deathEmoji}>💥</Text>
          </Animated.View>
        ))}

        {/* Tap/Coin Effects */}
        {tapEffects.map(effect => (
          <Animated.View
            key={effect.id}
            style={[
              styles.tapEffect,
              {
                left: effect.x - 40,
                top: effect.y - 25,
                opacity: effect.opacity,
                transform: [
                  { translateY: effect.translateY },
                  { scale: effect.scale },
                ],
              },
            ]}
          >
            <Text style={[
              styles.tapEffectText,
              effect.isPestKill && styles.tapEffectTextBonus,
            ]}>
              +${effect.value}
            </Text>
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
    fontSize: 28,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.15)',
    letterSpacing: 3,
  },
  killCount: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.3)',
    marginTop: 10,
    fontWeight: '600',
  },
  pest: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pestEmoji: {
    textAlign: 'center',
  },
  deathEffect: {
    position: 'absolute',
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deathEmoji: {
    fontSize: 40,
  },
  tapEffect: {
    position: 'absolute',
    width: 80,
    alignItems: 'center',
  },
  tapEffectText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#4CAF50',
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  tapEffectTextBonus: {
    fontSize: 28,
    color: '#FFD700',
  },
});
