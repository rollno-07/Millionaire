import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

interface MoneySymbol {
  id: number;
  symbol: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  size: number;
  delay: number;
  duration: number;
}

const moneySymbols: MoneySymbol[] = [
  { id: 1, symbol: '💎', icon: 'diamond-outline', color: '#FFD700', size: 40, delay: 0, duration: 5000 },
  { id: 2, symbol: '💰', icon: 'wallet-outline', color: '#B87333', size: 38, delay: 300, duration: 5200 },
  { id: 3, symbol: '🏆', icon: 'trophy-outline', color: '#CD7F32', size: 42, delay: 600, duration: 4800 },
  { id: 4, symbol: '💵', icon: 'cash', color: '#FFD700', size: 44, delay: 900, duration: 5500 },
  { id: 5, symbol: '💎', icon: 'diamond-outline', color: '#B87333', size: 41, delay: 1200, duration: 5100 },
  { id: 6, symbol: '🏅', icon: 'medal-outline', color: '#FFD700', size: 36, delay: 1500, duration: 4900 },
  { id: 7, symbol: '💸', icon: 'cash', color: '#CD7F32', size: 39, delay: 1800, duration: 5300 },
  { id: 8, symbol: '💍', icon: 'diamond-outline', color: '#B87333', size: 43, delay: 2100, duration: 5000 },
  { id: 9, symbol: '🎯', icon: 'radio-button-on', color: '#FFD700', size: 40, delay: 2400, duration: 5400 },
  { id: 10, symbol: '💎', icon: 'diamond-outline', color: '#CD7F32', size: 42, delay: 2700, duration: 5200 },
  { id: 11, symbol: '💰', icon: 'wallet-outline', color: '#CD7F32', size: 41, delay: 3000, duration: 5100 },
  { id: 12, symbol: '🏆', icon: 'trophy-outline', color: '#B87333', size: 37, delay: 3300, duration: 5000 },
  { id: 13, symbol: '💵', icon: 'cash', color: '#00D4FF', size: 44, delay: 3600, duration: 5300 },
  { id: 14, symbol: '🏅', icon: 'medal-outline', color: '#FFD700', size: 39, delay: 3900, duration: 4900 },
  { id: 15, symbol: '💸', icon: 'cash', color: '#FF00FF', size: 43, delay: 4200, duration: 5100 },
  { id: 16, symbol: '💍', icon: 'diamond-outline', color: '#FFD700', size: 38, delay: 4500, duration: 4800 },
  { id: 17, symbol: '🎯', icon: 'radio-button-on', color: '#B87333', size: 40, delay: 4800, duration: 5200 },
  { id: 18, symbol: '💎', icon: 'diamond-outline', color: '#FFD700', size: 42, delay: 5100, duration: 5000 },
  { id: 19, symbol: '💰', icon: 'wallet-outline', color: '#B87333', size: 44, delay: 5400, duration: 5500 },
  { id: 20, symbol: '🏆', icon: 'trophy-outline', color: '#CD7F32', size: 41, delay: 5700, duration: 5100 },
  { id: 21, symbol: '💵', icon: 'cash', color: '#00FF00', size: 36, delay: 6000, duration: 4900 },
  { id: 22, symbol: '🏅', icon: 'medal-outline', color: '#B87333', size: 39, delay: 6300, duration: 5300 },
  { id: 23, symbol: '💸', icon: 'cash', color: '#00D4FF', size: 43, delay: 6600, duration: 5000 },
  { id: 24, symbol: '💍', icon: 'diamond-outline', color: '#FFD700', size: 40, delay: 6900, duration: 5400 },
  { id: 25, symbol: '🎯', icon: 'radio-button-on', color: '#CD7F32', size: 42, delay: 7200, duration: 5200 },
  { id: 26, symbol: '💎', icon: 'diamond-outline', color: '#FFD700', size: 38, delay: 7500, duration: 4800 },
  { id: 27, symbol: '💰', icon: 'wallet-outline', color: '#CD7F32', size: 40, delay: 7800, duration: 5200 },
  { id: 28, symbol: '🏆', icon: 'trophy-outline', color: '#FFD700', size: 42, delay: 8100, duration: 5000 },
  { id: 29, symbol: '💵', icon: 'cash', color: '#FF4500', size: 44, delay: 8400, duration: 5500 },
  { id: 30, symbol: '🏅', icon: 'medal-outline', color: '#CD7F32', size: 41, delay: 8700, duration: 5100 },
];

interface AnimatedSplashScreenProps {
  onAnimationComplete: () => void;
}

const AnimatedMoneySymbol: React.FC<{ symbol: MoneySymbol }> = ({ symbol }) => {
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const startAnimation = () => {
      // Reset values
      translateY.setValue(-100);
      opacity.setValue(0);
      scale.setValue(0.5);
      rotation.setValue(0);

      // Start animations with delay
      setTimeout(() => {
        // Falling animation
        Animated.loop(
          Animated.sequence([
            Animated.timing(translateY, {
              toValue: height + 100,
              duration: symbol.duration,
              useNativeDriver: true,
            }),
            Animated.timing(translateY, {
              toValue: -100,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        ).start();

        // Opacity animation
        Animated.loop(
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 1,
              duration: symbol.duration - 1000,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();

        // Scale animation
        Animated.loop(
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1.2,
              duration: 200,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 1,
              duration: symbol.duration - 1000,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 0.8,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();

        // Rotation animation
        Animated.loop(
          Animated.timing(rotation, {
            toValue: 1,
            duration: symbol.duration,
            useNativeDriver: true,
          })
        ).start();
      }, symbol.delay);
    };

    startAnimation();
  }, [symbol.delay, symbol.duration]);

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const xPosition = useRef(Math.random() * (width - 50)).current;

  return (
    <Animated.View
      style={[
        styles.moneySymbol,
        {
          left: xPosition,
          top: -50,
          transform: [
            { translateY },
            { scale },
            { rotate: rotateInterpolate },
          ],
          opacity,
        },
      ]}
    >
      <Ionicons
        name={symbol.icon}
        size={symbol.size}
        color={symbol.color}
        style={styles.symbolIcon}
      />
      <Text style={[styles.symbolText, { color: symbol.color, fontSize: symbol.size }]}>
        {symbol.symbol}
      </Text>
    </Animated.View>
  );
};

const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({ onAnimationComplete }) => {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Logo animation with pulsing effect
    Animated.sequence([
      Animated.timing(logoScale, {
        toValue: 1.3,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous pulsing effect
    Animated.loop(
      Animated.sequence([
        Animated.timing(logoScale, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.timing(logoOpacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Title animation
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    }, 500);

    // Complete animation after 4 seconds
    const timer = setTimeout(() => {
      onAnimationComplete();
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const logoAnimatedStyle = {
    transform: [{ scale: logoScale }],
    opacity: logoOpacity,
  };

  const titleAnimatedStyle = {
    opacity: titleOpacity,
    transform: [{ translateY: titleTranslateY }],
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      
      {/* Background gradient effect */}
      <View style={styles.backgroundGradient} />
      
      {/* Animated background particles */}
      <View style={styles.particleContainer}>
        {Array.from({ length: 40 }).map((_, index) => (
          <Animated.View
            key={index}
            style={[
              styles.particle,
              {
                left: Math.random() * width,
                top: Math.random() * height,
                opacity: Math.random() * 0.6 + 0.3,
              },
            ]}
          />
        ))}
      </View>
      
      {/* Raining money symbols */}
      <View style={styles.moneyContainer}>
        {moneySymbols.map((symbol) => (
          <AnimatedMoneySymbol key={symbol.id} symbol={symbol} />
        ))}
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Logo */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <View style={styles.logoBackground}>
            <Text style={styles.logoText}>M</Text>
          </View>
        </Animated.View>

        {/* App title */}
        <Animated.View style={[styles.titleContainer, titleAnimatedStyle]}>
          <Text style={styles.title}>MILLIONAIRE</Text>
          <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">Your Path to Consistency</Text>
        </Animated.View>

        {/* Loading indicator */}
        <View style={styles.loadingContainer}>
          <View style={styles.loadingDots}>
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
    opacity: 0.9,
  },
  moneyContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  moneySymbol: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolIcon: {
    position: 'absolute',
  },
  symbolText: {
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logoBackground: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 30,
    borderWidth: 6,
    borderColor: '#FFD700',
  },
  logoText: {
    fontSize: 100,
    fontWeight: '900',
    color: '#FFD700',
    textShadowColor: 'rgba(255, 215, 0, 0.9)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 25,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#B87333',
    letterSpacing: 3,
    textShadowColor: 'rgba(184, 115, 51, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    marginBottom: 20,
    textAlign: 'center',
    numberOfLines: 1,
    flexWrap: 'nowrap',
  },
  subtitle: {
    fontSize: 18,
    color: '#CD7F32',
    fontWeight: '700',
    letterSpacing: 1,
    textShadowColor: 'rgba(205, 127, 50, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    textAlign: 'center',
    maxWidth: '90%',
    alignSelf: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFD700',
    marginHorizontal: 8,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  dot1: {
    animationDelay: '0s',
  },
  dot2: {
    animationDelay: '0.2s',
  },
  dot3: {
    animationDelay: '0.4s',
  },
  particleContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  particle: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default AnimatedSplashScreen;
