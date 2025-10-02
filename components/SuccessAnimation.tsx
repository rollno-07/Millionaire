import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

interface SuccessAnimationProps {
  onAnimationComplete: () => void;
}

const SuccessAnimation: React.FC<SuccessAnimationProps> = ({
  onAnimationComplete,
}) => {
  useEffect(() => {
    // Auto complete after animation duration (2.5 seconds)
    const timer = setTimeout(() => {
      onAnimationComplete();
    }, 2500);

    return () => clearTimeout(timer);
  }, [onAnimationComplete]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Success Animation */}
      <View style={styles.animationContainer}>
        <LottieView
          source={require('../assets/animations/Success.json')}
          autoPlay
          loop={false}
          style={styles.lottieAnimation}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  animationContainer: {
    width: width * 0.8,
    height: height * 0.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottieAnimation: {
    width: '100%',
    height: '100%',
  },
});

export default SuccessAnimation;
