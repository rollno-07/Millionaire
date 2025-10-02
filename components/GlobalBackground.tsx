import React from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

const GlobalBackground: React.FC = () => {
  return (
    <View pointerEvents="none" style={styles.container}>
      <LottieView
        source={require('../assets/animations/growth.json')}
        autoPlay
        loop
        resizeMode="cover"
        style={styles.lottie}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  lottie: {
    width,
    height,
  },
});

export default GlobalBackground;


