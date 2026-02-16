import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { MeshBackground } from '../components/MeshBackground';
import { ShiftCard } from '../components/ShiftCard';
import { Storage } from '../utils/storage';
import { Shift } from '../types';
import { COLORS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { RootStackParamList } from '../navigation/AppNavigator';
import Animated, { FadeInUp } from 'react-native-reanimated';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DEMO_SHIFTS: Shift[] = [
  {
    id: '1',
    date: '2024-01-15',
    startTime: 420,
    endTime: 960,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: 'Regular day shift - ICU rotation',
  },
  {
    id: '2',
    date: '2024-01-16',
    startTime: 1320,
    endTime: 480,
    breakDuration: 60,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: 'Night shift - Emergency coverage',
  },
  {
    id: '3',
    date: '2024-01-17',
    startTime: 420,
    endTime: 1140,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: '10 hour shift with OT',
  },
  {
    id: '4',
    date: '2024-01-20',
    startTime: 540,
    endTime: 1020,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: true,
    notes: 'Saturday retail management',
  },
  {
    id: '5',
    date: '2024-01-21',
    startTime: 540,
    endTime: 1020,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: true,
    notes: 'Sunday opening shift',
  },
  {
    id: '6',
    date: '2024-01-22',
    startTime: 360,
    endTime: 1080,
    breakDuration: 60,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: '12 hour factory overtime',
  },
  {
    id: '7',
    date: '2024-01-23',
    startTime: 1380,
    endTime: 420,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: 'Late night security detail',
  },
  {
    id: '8',
    date: '2024-01-24',
    startTime: 480,
    endTime: 960,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: false,
    notes: 'Standard nursing shift',
  },
  {
    id: '9',
    date: '2024-01-27',
    startTime: 600,
    endTime: 1200,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: true,
    notes: 'Weekend contractor work',
  },
  {
    id: '10',
    date: '2024-01-28',
    startTime: 420,
    endTime: 1140,
    breakDuration: 30,
    baseRate: 25,
    nightDiffRate: 5,
    weekendDiffRate: 3.75,
    isWeekend: true,
    notes: 'Sunday double time shift',
  },
];

export const HomeScreen: React.FC = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  const loadShifts = async () => {
    const data = await Storage.getShifts();
    if (data.length === 0) {
      await Storage.saveShifts(DEMO_SHIFTS);
      setShifts(DEMO_SHIFTS);
    } else {
      setShifts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadShifts();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadShifts();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadShifts();
    setRefreshing(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Shift',
      'Are you sure you want to delete this shift?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updated = shifts.filter(s => s.id !== id);
            await Storage.saveShifts(updated);
            setShifts(updated);
          },
        },
      ]
    );
  };

  const calculateWeeklyTotal = () => {
    return shifts.reduce((total, shift) => {
      const duration = shift.endTime > shift.startTime 
        ? shift.endTime - shift.startTime 
        : (1440 - shift.startTime) + shift.endTime;
      const hours = (duration - shift.breakDuration) / 60;
      return total + hours;
    }, 0);
  };

  const renderItem = ({ item, index }: { item: Shift; index: number }) => (
    <Animated.View entering={FadeInUp.delay(index * 100)}>
      <ShiftCard
        shift={item}
        onPress={() => navigation.navigate('ShiftDetail', { shift: item })}
        onDelete={() => handleDelete(item.id)}
      />
    </Animated.View>
  );

  if (loading) {
    return (
      <MeshBackground>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      </MeshBackground>
    );
  }

  return (
    <MeshBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>ShiftCalc</Text>
            <Text style={styles.subtitle}>
              {calculateWeeklyTotal().toFixed(1)} hrs this week
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={shifts}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={64} color={COLORS.textSecondary} />
              <Text style={styles.emptyText}>No shifts yet</Text>
              <Text style={styles.emptySubtext}>Add your first shift to calculate pay</Text>
            </View>
          }
        />

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddShift', {})}
        >
          <Ionicons name="add" size={32} color={COLORS.text} />
        </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.accent,
    fontWeight: '600',
  },
  settingsBtn: {
    padding: SPACING.sm,
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  list: {
    padding: SPACING.lg,
    paddingBottom: 100,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '600',
    marginTop: SPACING.lg,
  },
  emptySubtext: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: SPACING.xs,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.xxl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});