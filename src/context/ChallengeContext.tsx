import React, { createContext, useContext, useState, useEffect } from 'react';
import { getInitialData, formatDateString } from '../utils/defaultData';
import confetti from 'canvas-confetti';

export interface Set {
  reps: number;
  weight: number;
}

export interface Exercise {
  name: string;
  sets: Set[];
}

export interface Workout {
  id: string;
  date: string;
  name: string;
  type: 'Push' | 'Pull' | 'Legs' | 'Upper' | 'Full Body' | 'Cardio';
  duration: number;
  exercises: Exercise[];
  notes: string;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  date: string;
}

export interface DailyLog {
  date: string;
  morningWeight: number | null;
  caloriesConsumed: number;
  proteinConsumed: number;
  waterIntake: number;
  steps: number;
  sleepHours: number;
  gymDone: boolean;
  workoutDuration: number;
  workoutType: string;
  notes: string;
  mood: 'Excellent' | 'Good' | 'Normal' | 'Tired' | 'Stressed';
  energyLevel: number;
  hungerLevel: number;
}

export interface Habits {
  date: string;
  caloriesUnderGoal: boolean;
  proteinGoalMet: boolean;
  steps10k: boolean;
  workoutDone: boolean;
  sleep7Plus: boolean;
  waterGoal: boolean;
  noJunkFood: boolean;
  sugarAvoided: boolean;
}

export interface UserStats {
  startingWeight: number;
  currentWeight: number;
  goalWeight: number;
  height: number;
  age: number;
  gender: string;
  diet: string;
  gymSchedule: string;
  startDate: string;
  proteinGoal: number;
  waterGoal: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

interface AppState {
  stats: UserStats;
  dailyLogs: DailyLog[];
  meals: Meal[];
  workouts: Workout[];
  habits: Habits[];
}

interface ChallengeContextType {
  state: AppState;
  currentDay: number;
  calorieTarget: number;
  stepTarget: number;
  weightLost: number;
  weightRemaining: number;
  bmi: number;
  todayProgress: number;
  undoStack: AppState[];
  achievements: Achievement[];
  updateStats: (newStats: Partial<UserStats>) => void;
  updateDailyLog: (date: string, log: Partial<DailyLog>) => void;
  addMeal: (meal: Omit<Meal, 'id'>) => void;
  deleteMeal: (id: string) => void;
  addWorkout: (workout: Omit<Workout, 'id'>) => void;
  deleteWorkout: (id: string) => void;
  toggleHabit: (date: string, key: keyof Omit<Habits, 'date'>) => void;
  undoLastAction: () => void;
  exportJSON: () => void;
  exportCSV: () => void;
  importJSON: (jsonData: string) => boolean;
  resetChallenge: () => void;
}

const ChallengeContext = createContext<ChallengeContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = '51_days_app_state';

export const ChallengeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved state, loading default mock", e);
      }
    }
    return getInitialData();
  });

  const [undoStack, setUndoStack] = useState<AppState[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // Auto save to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Compute stats metrics
  const todayStr = formatDateString(new Date());
  
  // Day logic
  const start = new Date(state.stats.startDate);
  const today = new Date();
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const currentDay = Math.min(51, Math.max(1, diffDays + 1));

  // Auto target calculations
  const getCalorieTarget = (day: number) => {
    if (day <= 10) return 2200;
    if (day <= 20) return 2100;
    if (day <= 30) return 2000;
    if (day <= 40) return 1900;
    return 1800;
  };

  const getStepTarget = (day: number) => {
    if (day <= 10) return 10000;
    if (day <= 20) return 12000;
    if (day <= 30) return 14000;
    return 15000;
  };

  const calorieTarget = getCalorieTarget(currentDay);
  const stepTarget = getStepTarget(currentDay);

  // Latest logged weight
  const latestWeightLog = [...state.dailyLogs]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .find(log => log.morningWeight !== null);
  
  const currentWeight = latestWeightLog?.morningWeight ?? state.stats.startingWeight;
  const weightLost = Math.max(0, Math.round((state.stats.startingWeight - currentWeight) * 10) / 10);
  const weightRemaining = Math.max(0, Math.round((currentWeight - state.stats.goalWeight) * 10) / 10);

  // BMI = kg / m^2
  const heightMeters = state.stats.height / 100;
  const bmi = Math.round((currentWeight / (heightMeters * heightMeters)) * 10) / 10;

  // Daily checklist %
  const todayHabit = state.habits.find(h => h.date === todayStr);
  
  let todayProgress = 0;
  if (todayHabit) {
    const keys: (keyof Omit<Habits, 'date'>)[] = [
      'caloriesUnderGoal', 'proteinGoalMet', 'steps10k', 'workoutDone',
      'sleep7Plus', 'waterGoal', 'noJunkFood', 'sugarAvoided'
    ];
    const completedCount = keys.filter(k => todayHabit[k]).length;
    todayProgress = Math.round((completedCount / keys.length) * 100);
  }

  // Push state snapshot to undo stack before editing
  const pushToUndo = (previousState: AppState) => {
    setUndoStack(prev => [...prev.slice(-19), JSON.parse(JSON.stringify(previousState))]);
  };

  // State update functions
  const updateStats = (newStats: Partial<UserStats>) => {
    pushToUndo(state);
    setState(prev => ({
      ...prev,
      stats: { ...prev.stats, ...newStats }
    }));
  };

  const updateDailyLog = (date: string, logUpdate: Partial<DailyLog>) => {
    pushToUndo(state);
    setState(prev => {
      const logs = [...prev.dailyLogs];
      const index = logs.findIndex(l => l.date === date);

      const oldLog = index !== -1 ? logs[index] : {
        date, morningWeight: null, caloriesConsumed: 0, proteinConsumed: 0,
        waterIntake: 0, steps: 0, sleepHours: 0, gymDone: false,
        workoutDuration: 0, workoutType: '', notes: '', mood: 'Good' as const,
        energyLevel: 3, hungerLevel: 3
      };

      const updatedLog = { ...oldLog, ...logUpdate };

      if (index !== -1) {
        logs[index] = updatedLog;
      } else {
        logs.push(updatedLog);
      }

      // Automatically recalculate today's corresponding habit checked states
      const dayIndex = Math.floor((new Date(date).getTime() - new Date(prev.stats.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const calTarget = getCalorieTarget(dayIndex);
      const stTarget = getStepTarget(dayIndex);

      const habitsList = [...prev.habits];
      const hIndex = habitsList.findIndex(h => h.date === date);
      const oldHabit = hIndex !== -1 ? habitsList[hIndex] : {
        date, caloriesUnderGoal: false, proteinGoalMet: false, steps10k: false,
        workoutDone: false, sleep7Plus: false, waterGoal: false, noJunkFood: true, sugarAvoided: true
      };

      const updatedHabit: Habits = {
        ...oldHabit,
        caloriesUnderGoal: updatedLog.caloriesConsumed > 0 && updatedLog.caloriesConsumed <= calTarget,
        proteinGoalMet: updatedLog.proteinConsumed >= prev.stats.proteinGoal,
        steps10k: updatedLog.steps >= stTarget,
        workoutDone: updatedLog.gymDone,
        sleep7Plus: updatedLog.sleepHours >= 7,
        waterGoal: updatedLog.waterIntake >= prev.stats.waterGoal,
      };

      if (hIndex !== -1) {
        habitsList[hIndex] = updatedHabit;
      } else {
        habitsList.push(updatedHabit);
      }

      return { ...prev, dailyLogs: logs, habits: habitsList };
    });
  };

  const addMeal = (newMeal: Omit<Meal, 'id'>) => {
    pushToUndo(state);
    const id = `m-${Date.now()}`;
    const meal: Meal = { ...newMeal, id };
    
    setState(prev => {
      const updatedMeals = [...prev.meals, meal];
      
      // Update calorie count in log
      const dayMeals = updatedMeals.filter(m => m.date === meal.date);
      const totalCal = dayMeals.reduce((sum, m) => sum + m.calories, 0);
      const totalProt = dayMeals.reduce((sum, m) => sum + m.protein, 0);

      // Trigger daily log update without infinite loops
      const logs = [...prev.dailyLogs];
      const logIdx = logs.findIndex(l => l.date === meal.date);
      if (logIdx !== -1) {
        logs[logIdx].caloriesConsumed = totalCal;
        logs[logIdx].proteinConsumed = totalProt;
      } else {
        logs.push({
          date: meal.date, morningWeight: null, caloriesConsumed: totalCal, proteinConsumed: totalProt,
          waterIntake: 0, steps: 0, sleepHours: 0, gymDone: false, workoutDuration: 0, workoutType: '',
          notes: '', mood: 'Good', energyLevel: 3, hungerLevel: 3
        });
      }

      // Habits recalculation
      const dayIndex = Math.floor((new Date(meal.date).getTime() - new Date(prev.stats.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const calTarget = getCalorieTarget(dayIndex);
      
      const habitsList = [...prev.habits];
      const hIdx = habitsList.findIndex(h => h.date === meal.date);
      const oldHabit = hIdx !== -1 ? habitsList[hIdx] : {
        date: meal.date, caloriesUnderGoal: false, proteinGoalMet: false, steps10k: false,
        workoutDone: false, sleep7Plus: false, waterGoal: false, noJunkFood: true, sugarAvoided: true
      };

      const updatedHabit = {
        ...oldHabit,
        caloriesUnderGoal: totalCal > 0 && totalCal <= calTarget,
        proteinGoalMet: totalProt >= prev.stats.proteinGoal,
      };

      if (hIdx !== -1) {
        habitsList[hIdx] = updatedHabit;
      } else {
        habitsList.push(updatedHabit);
      }

      return { ...prev, meals: updatedMeals, dailyLogs: logs, habits: habitsList };
    });
  };

  const deleteMeal = (id: string) => {
    pushToUndo(state);
    const mealToDelete = state.meals.find(m => m.id === id);
    if (!mealToDelete) return;

    setState(prev => {
      const updatedMeals = prev.meals.filter(m => m.id !== id);
      const dayMeals = updatedMeals.filter(m => m.date === mealToDelete.date);
      const totalCal = dayMeals.reduce((sum, m) => sum + m.calories, 0);
      const totalProt = dayMeals.reduce((sum, m) => sum + m.protein, 0);

      const logs = [...prev.dailyLogs];
      const logIdx = logs.findIndex(l => l.date === mealToDelete.date);
      if (logIdx !== -1) {
        logs[logIdx].caloriesConsumed = totalCal;
        logs[logIdx].proteinConsumed = totalProt;
      }

      // Habits recalculation
      const dayIndex = Math.floor((new Date(mealToDelete.date).getTime() - new Date(prev.stats.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const calTarget = getCalorieTarget(dayIndex);

      const habitsList = [...prev.habits];
      const hIdx = habitsList.findIndex(h => h.date === mealToDelete.date);
      if (hIdx !== -1) {
        habitsList[hIdx].caloriesUnderGoal = totalCal > 0 && totalCal <= calTarget;
        habitsList[hIdx].proteinGoalMet = totalProt >= prev.stats.proteinGoal;
      }

      return { ...prev, meals: updatedMeals, dailyLogs: logs, habits: habitsList };
    });
  };

  const addWorkout = (newWorkout: Omit<Workout, 'id'>) => {
    pushToUndo(state);
    const id = `w-${Date.now()}`;
    const workout: Workout = { ...newWorkout, id };

    setState(prev => {
      const updatedWorkouts = [...prev.workouts, workout];

      // Update gymDone in daily logs
      const logs = [...prev.dailyLogs];
      const logIdx = logs.findIndex(l => l.date === workout.date);
      if (logIdx !== -1) {
        logs[logIdx].gymDone = true;
        logs[logIdx].workoutDuration = workout.duration;
        logs[logIdx].workoutType = workout.type;
      } else {
        logs.push({
          date: workout.date, morningWeight: null, caloriesConsumed: 0, proteinConsumed: 0,
          waterIntake: 0, steps: 0, sleepHours: 0, gymDone: true, workoutDuration: workout.duration,
          workoutType: workout.type, notes: '', mood: 'Good', energyLevel: 3, hungerLevel: 3
        });
      }

      // Update habits checklist
      const habitsList = [...prev.habits];
      const hIdx = habitsList.findIndex(h => h.date === workout.date);
      if (hIdx !== -1) {
        habitsList[hIdx].workoutDone = true;
      } else {
        habitsList.push({
          date: workout.date, caloriesUnderGoal: false, proteinGoalMet: false, steps10k: false,
          workoutDone: true, sleep7Plus: false, waterGoal: false, noJunkFood: true, sugarAvoided: true
        });
      }

      return { ...prev, workouts: updatedWorkouts, dailyLogs: logs, habits: habitsList };
    });
  };

  const deleteWorkout = (id: string) => {
    pushToUndo(state);
    const workoutToDelete = state.workouts.find(w => w.id === id);
    if (!workoutToDelete) return;

    setState(prev => {
      const updatedWorkouts = prev.workouts.filter(w => w.id !== id);
      
      const dayWorkouts = updatedWorkouts.filter(w => w.date === workoutToDelete.date);
      const isGymDone = dayWorkouts.length > 0;
      
      const logs = [...prev.dailyLogs];
      const logIdx = logs.findIndex(l => l.date === workoutToDelete.date);
      if (logIdx !== -1) {
        logs[logIdx].gymDone = isGymDone;
        logs[logIdx].workoutDuration = isGymDone ? dayWorkouts[0].duration : 0;
        logs[logIdx].workoutType = isGymDone ? dayWorkouts[0].type : '';
      }

      const habitsList = [...prev.habits];
      const hIdx = habitsList.findIndex(h => h.date === workoutToDelete.date);
      if (hIdx !== -1) {
        habitsList[hIdx].workoutDone = isGymDone;
      }

      return { ...prev, workouts: updatedWorkouts, dailyLogs: logs, habits: habitsList };
    });
  };

  const toggleHabit = (date: string, key: keyof Omit<Habits, 'date'>) => {
    pushToUndo(state);
    setState(prev => {
      const habitsList = [...prev.habits];
      const index = habitsList.findIndex(h => h.date === date);

      const oldHabit = index !== -1 ? habitsList[index] : {
        date, caloriesUnderGoal: false, proteinGoalMet: false, steps10k: false,
        workoutDone: false, sleep7Plus: false, waterGoal: false, noJunkFood: true, sugarAvoided: true
      };

      const updatedHabit = {
        ...oldHabit,
        [key]: !oldHabit[key]
      };

      if (index !== -1) {
        habitsList[index] = updatedHabit;
      } else {
        habitsList.push(updatedHabit);
      }

      return { ...prev, habits: habitsList };
    });
  };

  const undoLastAction = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    setState(previous);
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `51_days_challenge_export_${formatDateString(new Date())}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportCSV = () => {
    // Generate simple daily check-in summary CSV
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Date,Morning Weight (kg),Calories Consumed (kcal),Protein Consumed (g),Water Intake (L),Steps,Sleep Hours,Gym Completed\n";

    state.dailyLogs.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).forEach(log => {
      csvContent += `${log.date},${log.morningWeight ?? ''},${log.caloriesConsumed},${log.proteinConsumed},${log.waterIntake},${log.steps},${log.sleepHours},${log.gymDone ? 'Yes' : 'No'}\n`;
    });

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", encodeURI(csvContent));
    downloadAnchor.setAttribute("download", `51_days_weight_log_${formatDateString(new Date())}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importJSON = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.stats && parsed.dailyLogs && parsed.meals && parsed.workouts && parsed.habits) {
        pushToUndo(state);
        setState(parsed);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const resetChallenge = () => {
    pushToUndo(state);
    const cleanData = getInitialData();
    // Set starting date to today for a fresh clean slate
    cleanData.stats.startDate = formatDateString(new Date());
    cleanData.dailyLogs = [{
      date: cleanData.stats.startDate, morningWeight: 103, caloriesConsumed: 0, proteinConsumed: 0,
      waterIntake: 0, steps: 0, sleepHours: 0, gymDone: false, workoutDuration: 0, workoutType: '',
      notes: '', mood: 'Good', energyLevel: 3, hungerLevel: 3
    }];
    cleanData.meals = [];
    cleanData.workouts = [];
    cleanData.habits = [{
      date: cleanData.stats.startDate, caloriesUnderGoal: false, proteinGoalMet: false, steps10k: false,
      workoutDone: false, sleep7Plus: false, waterGoal: false, noJunkFood: true, sugarAvoided: true
    }];
    setState(cleanData);
  };

  // Achievements validation engine
  useEffect(() => {
    const list: Achievement[] = [
      { id: 'lose-2', title: 'First Milestones', description: 'Lose 2 kg from your starting weight', unlocked: weightLost >= 2, unlockedAt: null },
      { id: 'lose-5', title: 'Halfway There', description: 'Lose 5 kg from your starting weight', unlocked: weightLost >= 5, unlockedAt: null },
      { id: 'lose-8', title: 'Transformation Master', description: 'Lose 8 kg from your starting weight', unlocked: weightLost >= 8, unlockedAt: null },
      { id: 'lose-10', title: 'Ultimate Weight Crusher', description: 'Lose 10 kg from your starting weight', unlocked: weightLost >= 10, unlockedAt: null },
      { id: 'days-7', title: 'One Week Down', description: 'Complete 7 days of the challenge', unlocked: currentDay >= 7, unlockedAt: null },
      { id: 'days-14', title: 'Consistency Builder', description: 'Complete 14 days of the challenge', unlocked: currentDay >= 14, unlockedAt: null },
      { id: 'days-30', title: 'Over the Hump', description: 'Complete 30 days of the challenge', unlocked: currentDay >= 30, unlockedAt: null },
      { id: 'days-51', title: 'Challenge Champion', description: 'Complete all 51 days of the challenge!', unlocked: currentDay >= 51, unlockedAt: null },
      { id: 'gym-20', title: 'Iron Warrior', description: 'Complete 20 gym workouts', unlocked: state.workouts.length >= 20, unlockedAt: null },
      { id: 'steps-100k', title: 'Centurion Walker', description: 'Accumulate 100,000 steps', unlocked: state.dailyLogs.reduce((sum, l) => sum + l.steps, 0) >= 100000, unlockedAt: null },
      { id: 'steps-500k', title: 'Road Warrior', description: 'Accumulate 500,000 steps', unlocked: state.dailyLogs.reduce((sum, l) => sum + l.steps, 0) >= 500000, unlockedAt: null },
    ];

    // Trigger visual confetti when an achievement state flips
    let unlockedNew = false;
    const savedUnlocked = localStorage.getItem('51_days_unlocked_achievements');
    const unlockedIds = savedUnlocked ? JSON.parse(savedUnlocked) : [];

    const updatedList = list.map(item => {
      if (item.unlocked) {
        if (!unlockedIds.includes(item.id)) {
          unlockedIds.push(item.id);
          unlockedNew = true;
          item.unlockedAt = new Date().toLocaleDateString();
        }
      }
      return item;
    });

    if (unlockedNew) {
      localStorage.setItem('51_days_unlocked_achievements', JSON.stringify(unlockedIds));
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
    }

    setAchievements(updatedList);
  }, [state, currentDay, weightLost]);

  return (
    <ChallengeContext.Provider value={{
      state, currentDay, calorieTarget, stepTarget, weightLost, weightRemaining, bmi, todayProgress, undoStack, achievements,
      updateStats, updateDailyLog, addMeal, deleteMeal, addWorkout, deleteWorkout, toggleHabit, undoLastAction, exportJSON, exportCSV, importJSON, resetChallenge
    }}>
      {children}
    </ChallengeContext.Provider>
  );
};

export const useChallenge = () => {
  const context = useContext(ChallengeContext);
  if (!context) throw new Error('useChallenge must be used within a ChallengeProvider');
  return context;
};
