import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Shift } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

interface Props {
  shift: Shift;
  onPress: () => void;
  onDelete: () => void;
}

export const ShiftCard: React.FC<Props> = ({ shift, onPress, onDelete }) => {
  const formatTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hrs}:${mins.toString().padStart(2, '0')}`;
  };

  const duration = shift.endTime > shift.startTime 
    ? shift.endTime - shift.startTime 
    : (1440 - shift.startTime) + shift.endTime;
  
  const hours = (duration - shift.breakDuration) / 60;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <Text style={styles.date}>{format(new Date(shift.date), 'EEE, MMM d')}</Text>
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.timeRow}>
        <View style={styles.timeBlock}>
          <Text style={styles.timeLabel}>Start</Text>
          <Text style={styles.timeValue}>{formatTime(shift.startTime)}</Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color={COLORS.accent} style={styles.arrow} />
        <View style={styles.timeBlock}>
          <Text style={styles.timeLabel}>End</Text>
          <Text style={styles.timeValue}>{formatTime(shift.endTime)}</Text>
        </View>
        <View style={styles.durationBlock}>
          <Text style={styles.durationLabel}>Hours</Text>
          <Text style={styles.durationValue}>{hours.toFixed(1)}h</Text>
        </View>
      </View>

      {shift.isWeekend && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Weekend</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  date: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: SPACING.xs,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeBlock: {
    alignItems: 'center',
  },
  timeLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: SPACING.xs,
  },
  timeValue: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '600',
  },
  arrow: {
    marginHorizontal: SPACING.sm,
  },
  durationBlock: {
    alignItems: 'center',
    backgroundColor: 'rgba(244, 114, 182, 0.1)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  durationLabel: {
    color: COLORS.accent,
    fontSize: 12,
    marginBottom: SPACING.xs,
  },
  durationValue: {
    color: COLORS.accent,
    fontSize: 18,
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.xl + 20,
    backgroundColor: 'rgba(251, 191, 36, 0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  badgeText: {
    color: COLORS.warning,
    fontSize: 10,
    fontWeight: '600',
  },
});