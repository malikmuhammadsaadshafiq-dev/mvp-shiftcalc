import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

export const MeshBackground: React.FC<{children: React.ReactNode}> = ({ children }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#7c3aed', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { top: 0, left: 0, width: '60%', height: '40%' }]}
      />
      <LinearGradient
        colors={['#06b6d4', 'transparent']}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.gradient, { top: 0, right: 0, width: '60%', height: '40%' }]}
      />
      <LinearGradient
        colors={['#f472b6', 'transparent']}
        start={{ x: 1, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={[styles.gradient, { bottom: 0, right: 0, width: '60%', height: '40%' }]}
      />
      <LinearGradient
        colors={['#fbbf24', 'transparent']}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, { bottom: 0, left: 0, width: '60%', height: '40%' }]}
      />
      <View style={styles.overlay} />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  gradient: {
    position: 'absolute',
    opacity: 0.4,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.background,
    opacity: 0.7,
  },
});