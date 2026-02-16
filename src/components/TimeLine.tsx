import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';

const { width } = Dimensions.get('window');
const TIMELINE_WIDTH = width - 64;
const HOURS = 24;
const HOUR_WIDTH = TIMELINE_WIDTH / HOURS;

interface Props {
  startTime: number;
  endTime: number;
  onStartChange: (minutes: number) => void;
  onEndChange: (minutes: number) => void;
}

export const TimeLine: React.FC<Props> = ({ startTime, endTime, onStartChange, onEndChange }) => {
  const startX = useSharedValue((startTime / 60) * HOUR_WIDTH);
  const endX = useSharedValue((endTime / 60) * HOUR_WIDTH);

  const updateStartTime = useCallback((x: number) => {
    const hour = Math.max(0, Math.min(23, Math.round(x / HOUR_WIDTH)));
    const minutes = hour * 60;
    onStartChange(minutes);
  }, [onStartChange]);

  const updateEndTime = useCallback((x: number) => {
    const hour = Math.max(0, Math.min(23, Math.round(x / HOUR_WIDTH)));
    const minutes = hour * 60;
    onEndChange(minutes);
  }, [onEndChange]);

  const startGesture = Gesture.Pan()
    .onUpdate((e) => {
      startX.value = Math.max(0, Math.min(endX.value - HOUR_WIDTH, e.translationX + (startTime / 60) * HOUR_WIDTH));
    })
    .onEnd(() => {
      const hour = Math.round(startX.value / HOUR_WIDTH);
      startX.value = withSpring(hour * HOUR_WIDTH);
      runOnJS(updateStartTime)(hour * HOUR_WIDTH);
    });

  const endGesture = Gesture.Pan()
    .onUpdate((e) => {
      endX.value = Math.max(startX.value + HOUR_WIDTH, Math.min(TIMELINE_WIDTH, e.translationX + (endTime / 60) * HOUR_WIDTH));
    })
    .onEnd(() => {
      const hour = Math.round(endX.value / HOUR_WIDTH);
      endX.value = withSpring(hour * HOUR_WIDTH);
      runOnJS(updateEndTime)(hour * HOUR_WIDTH);
    });

  const startStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: startX.value }],
  }));

  const endStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: endX.value }],
  }));

  const selectionStyle = useAnimatedStyle(() => ({
    left: startX.value,
    width: endX.value - startX.value,
  }));

  const formatTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    const displayHrs = hrs % 12 || 12;
    return `${displayHrs}:${mins.toString().padStart(2, '0')} ${ampm}`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Drag handles to set shift times</Text>
      
      <View style={styles.timelineContainer}>
        <View style={styles.timeline}>
          {[...Array(25)].map((_, i) => (
            <View key={i} style={[styles.hourMarker, { left: i * HOUR_WIDTH }]} />
          ))}
          
          <Animated.View style={[styles.selection, selectionStyle]} />
          
          <GestureDetector gesture={startGesture}>
            <Animated.View style={[styles.handle, styles.startHandle, startStyle]}>
              <View style={styles.handleKnob} />
            </Animated.View>
          </GestureDetector>

          <GestureDetector gesture={endGesture}>
            <Animated.View style={[styles.handle, styles.endHandle, endStyle]}>
              <View style={styles.handleKnob} />
            </Animated.View>
          </GestureDetector>
        </View>

        <View style={styles.labelsContainer}>
          <Text style={styles.timeLabel}>{formatTime(startTime)}</Text>
          <Text style={styles.timeLabel}>{formatTime(endTime)}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.lg,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  timelineContainer: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  timeline: {
    height: 60,
    position: 'relative',
    justifyContent: 'center',
  },
  hourMarker: {
    position: 'absolute',
    width: 1,
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    top: 25,
  },
  selection: {
    position: 'absolute',
    height: 30,
    backgroundColor: 'rgba(244, 114, 182, 0.3)',
    borderRadius: BORDER_RADIUS.sm,
    top: 15,
  },
  handle: {
    position: 'absolute',
    height: 60,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -20,
  },
  handleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    borderWidth: 3,
    borderColor: COLORS.text,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5,
  },
  startHandle: {
    left: 0,
  },
  endHandle: {
    left: 0,
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.md,
  },
  timeLabel: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
});