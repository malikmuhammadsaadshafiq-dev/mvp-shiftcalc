import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { MeshBackground } from '../components/MeshBackground';
import { Storage } from '../utils/storage';
import { Shift, Settings, PayCalculation } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { RootStackParamList } from '../navigation/AppNavigator';
import Animated, { FadeIn } from 'react-native-reanimated';

type RoutePropType = RouteProp<RootStackParamList, 'ShiftDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ShiftDetailScreen: React.FC = () => {
  const route = useRoute<RoutePropType>();
  const navigation = useNavigation<NavigationProp>();
  const { shift } = route.params;
  const [calculation, setCalculation] = useState<PayCalculation | null>(null);

  useEffect(() => {
    calculatePay();
  }, []);

  const calculatePay = async () => {
    const settings = await Storage.getSettings();
    const shifts = await Storage.getShifts();
    
    let duration = shift.endTime - shift.startTime;
    if (duration < 0) duration += 1440;
    const totalMinutes = duration - shift.breakDuration;
    const totalHours = totalMinutes / 60;

    let nightMinutes = 0;
    const nightStart = 1380;
    const nightEnd = 360;
    
    if (shift.startTime < shift.endTime) {
      if (shift.startTime < nightEnd) {
        nightMinutes += Math.min(shift.endTime, nightEnd) - shift.startTime;
      }
      if (shift.endTime > nightStart) {
        nightMinutes += shift.endTime - Math.max(shift.startTime, nightStart);
      }
    } else {
      nightMinutes += Math.min(shift.endTime, nightEnd);
      nightMinutes += 1440 - Math.max(shift.startTime, nightStart);
    }
    const nightHours = Math.max(0, nightMinutes / 60);

    let regularHours = Math.min(totalHours, settings.dailyOTThreshold);
    let dailyOTHours = Math.max(0, totalHours - settings.dailyOTThreshold);
    
    const weekShifts = shifts.filter(s => {
      const sDate = new Date(s.date);
      const shiftDate = new Date(shift.date);
      const diffTime = Math.abs(shiftDate.getTime() - sDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7 && s.id !== shift.id;
    });
    
    const weeklyHours = weekShifts.reduce((sum, s) => {
      let d = s.endTime - s.startTime;
      if (d < 0) d += 1440;
      return sum + ((d - s.breakDuration) / 60);
    }, 0) + totalHours;

    let weeklyOTHours = 0;
    if (weeklyHours > settings.weeklyOTThreshold) {
      weeklyOTHours = weeklyHours - settings.weeklyOTThreshold;
      if (dailyOTHours >= weeklyOTHours) {
        dailyOTHours -= weeklyOTHours;
      } else {
        weeklyOTHours = dailyOTHours;
        dailyOTHours = 0;
        const remaining = (weeklyHours - settings.weeklyOTThreshold) - weeklyOTHours;
        if (regularHours >= remaining) {
          regularHours -= remaining;
        }
      }
    }

    const base = shift.baseRate;
    const regularPay = regularHours * base;
    const dailyOTPay = dailyOTHours * base * settings.otMultiplier;
    const weeklyOTPay = weeklyOTHours * base * settings.otMultiplier;
    const nightPay = nightHours * (base * (settings.nightDiffPercent / 100));
    const weekendPay = shift.isWeekend ? (totalHours * base * (settings.weekendDiffPercent / 100)) : 0;
    const totalPay = regularPay + dailyOTPay + weeklyOTPay + nightPay + weekendPay;

    setCalculation({
      regularHours,
      dailyOTHours,
      weeklyOTHours,
      nightHours,
      totalPay,
      breakdown: {
        regular: regularPay,
        dailyOT: dailyOTPay,
        weeklyOT: weeklyOTPay,
        nightDiff: nightPay,
        weekendDiff: weekendPay,
      },
    });
  };

  const formatTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    const displayHrs = hrs % 12 || 12;
    return `${displayHrs}:${mins.toString().padStart(2, '0')} ${ampm}`;
  };

  if (!calculation) {
    return (
      <MeshBackground>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Calculating...</Text>
        </View>
      </MeshBackground>
    );
  }

  return (
    <MeshBackground>
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeIn} style={styles.headerCard}>
            <Text style={styles.date}>{format(new Date(shift.date), 'EEEE, MMMM do')}</Text>
            <Text style={styles.totalPay}>${calculation.totalPay.toFixed(2)}</Text>
            <Text style={styles.totalLabel}>Estimated Pay</Text>
          </Animated.View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Time Details</Text>
            <View style={styles.timeRow}>
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>Clock In</Text>
                <Text style={styles.timeValue}>{formatTime(shift.startTime)}</Text>
              </View>
              <Ionicons name="arrow-forward" size={24} color={COLORS.accent} />
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>Clock Out</Text>
                <Text style={styles.timeValue}>{formatTime(shift.endTime)}</Text>
              </View>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Break</Text>
              <Text style={styles.detailValue}>{shift.breakDuration} min</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total Hours</Text>
              <Text style={styles.detailValue}>
                {(calculation.regularHours + calculation.dailyOTHours + calculation.weeklyOTHours).toFixed(1)}h
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pay Breakdown</Text>
            
            <View style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>Regular ({calculation.regularHours.toFixed(1)}h)</Text>
              <Text style={styles.breakdownValue}>${calculation.breakdown.regular.toFixed(2)}</Text>
            </View>
            
            {calculation.dailyOTHours > 0 && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Daily OT ({calculation.dailyOTHours.toFixed(1)}h @ 1.5x)</Text>
                <Text style={styles.breakdownValue}>${calculation.breakdown.dailyOT.toFixed(2)}</Text>
              </View>
            )}
            
            {calculation.weeklyOTHours > 0 && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Weekly OT ({calculation.weeklyOTHours.toFixed(1)}h @ 1.5x)</Text>
                <Text style={styles.breakdownValue}>${calculation.breakdown.weeklyOT.toFixed(2)}</Text>
              </View>
            )}
            
            {calculation.nightHours > 0 && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Night Diff ({calculation.nightHours.toFixed(1)}h)</Text>
                <Text style={styles.breakdownValue}>+${calculation.breakdown.nightDiff.toFixed(2)}</Text>
              </View>
            )}
            
            {shift.isWeekend && (
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Weekend Bonus</Text>
                <Text style={styles.breakdownValue}>+${calculation.breakdown.weekendDiff.toFixed(2)}</Text>
              </View>
            )}

            <View style={[styles.breakdownRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>${calculation.totalPay.toFixed(2)}</Text>
            </View>
          </View>

          {shift.notes && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Notes</Text>
              <Text style={styles.notes}>{shift.notes}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => navigation.navigate('AddShift', { shift })}
          >
            <Text style={styles.editButtonText}>Edit Shift</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </MeshBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.text,
    fontSize: 16,
  },
  content: {
    padding: SPACING.lg,
  },
  headerCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  date: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginBottom: SPACING.sm,
  },
  totalPay: {
    color: COLORS.accent,
    fontSize: 48,
    fontWeight: '800',
  },
  totalLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: SPACING.lg,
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
    fontSize: 24,
    fontWeight: '700',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  detailLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  detailValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  breakdownLabel: {
    color: COLORS.text,
    fontSize: 14,
  },
  breakdownValue: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
  },
  totalAmount: {
    color: COLORS.accent,
    fontSize: 20,
    fontWeight: '700',
  },
  notes: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  editButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  editButtonText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '700',
  },
});