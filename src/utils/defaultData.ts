import type { DailyLog, Workout, Meal, Habits, UserStats } from '../context/ChallengeContext';

// Helper to format date as YYYY-MM-DD in local time
export const formatDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getInitialData = () => {
  const today = new Date();
  
  // Set start date to exactly 13 days ago so today is Day 14
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 13);
  
  const startDateStr = formatDateString(startDate);

  const stats: UserStats = {
    startingWeight: 103,
    currentWeight: 99.4,
    goalWeight: 91,
    height: 174,
    age: 23,
    gender: 'Male',
    diet: 'Vegetarian',
    gymSchedule: 'Strength Training 2-4 days/week',
    startDate: startDateStr,
    proteinGoal: 80,
    waterGoal: 3,
  };

  const dailyLogs: DailyLog[] = [];
  const meals: Meal[] = [];
  const workouts: Workout[] = [];
  const habits: Habits[] = [];

  const moods: ('Excellent' | 'Good' | 'Normal' | 'Tired' | 'Stressed')[] = [
    'Good', 'Excellent', 'Normal', 'Good', 'Tired', 'Good', 'Excellent', 
    'Normal', 'Good', 'Good', 'Stressed', 'Excellent', 'Good'
  ];

  // Helper to get goals based on challenge day
  const getGoalsForDay = (day: number) => {
    let calorieGoal = 2200;
    let stepGoal = 10000;
    if (day > 10 && day <= 20) {
      calorieGoal = 2100;
      stepGoal = 12000;
    } else if (day > 20 && day <= 30) {
      calorieGoal = 2000;
      stepGoal = 14000;
    } else if (day > 30 && day <= 40) {
      calorieGoal = 1900;
      stepGoal = 15000;
    } else if (day > 40) {
      calorieGoal = 1800;
      stepGoal = 15000;
    }
    return { calorieGoal, stepGoal };
  };

  // Generate logs for Days 1 to 13
  for (let i = 0; i < 13; i++) {
    const logDate = new Date(startDate);
    logDate.setDate(startDate.getDate() + i);
    const dateStr = formatDateString(logDate);
    const dayNum = i + 1;
    const goals = getGoalsForDay(dayNum);

    // Realistic weight loss progression (103kg down to ~99.4kg)
    const weightLoss = (i * 0.28) + (Math.sin(i) * 0.15);
    const weight = Math.round((103 - weightLoss) * 10) / 10;

    // Gym toggle & workout details
    const isGymDay = [1, 3, 5, 8, 10, 12].includes(dayNum);
    const workoutType = isGymDay 
      ? (dayNum % 3 === 0 ? 'Legs' : (dayNum % 2 === 0 ? 'Pull' : 'Push')) 
      : '';
    const workoutDuration = isGymDay ? 55 : 0;

    // Averages
    const calories = goals.calorieGoal - 50 + Math.floor(Math.sin(i * 2) * 80);
    const protein = 82 + Math.floor(Math.sin(i) * 6);
    const steps = goals.stepGoal + Math.floor(Math.cos(i) * 800);
    const water = 3 + (i % 3) * 0.5;
    const sleep = 7 + (i % 2 === 0 ? 0.5 : -0.5);

    dailyLogs.push({
      date: dateStr,
      morningWeight: weight,
      caloriesConsumed: calories,
      proteinConsumed: protein,
      waterIntake: water,
      steps: steps,
      sleepHours: sleep,
      gymDone: isGymDay,
      workoutDuration,
      workoutType,
      notes: `Day ${dayNum} log completed. Feeling strong.`,
      mood: moods[i % moods.length],
      energyLevel: 3 + (i % 3 === 0 ? 1 : 0),
      hungerLevel: 2 + (i % 2 === 0 ? 1 : 0),
    });

    // Generate Habits
    habits.push({
      date: dateStr,
      caloriesUnderGoal: calories <= goals.calorieGoal,
      proteinGoalMet: protein >= 80,
      steps10k: steps >= 10000,
      workoutDone: isGymDay,
      sleep7Plus: sleep >= 7,
      waterGoal: water >= 3,
      noJunkFood: i % 4 !== 0,
      sugarAvoided: i % 5 !== 0,
    });

    // Gym Workout detailed entries
    if (isGymDay) {
      workouts.push({
        id: `w-${dayNum}`,
        date: dateStr,
        name: `${workoutType} Focus`,
        type: workoutType as any,
        duration: workoutDuration,
        notes: `Solid execution on all exercises. Progression felt clean.`,
        exercises: [
          {
            name: workoutType === 'Push' ? 'Dumbbell Bench Press' : (workoutType === 'Pull' ? 'Lat Pulldowns' : 'Squats'),
            sets: [
              { reps: 10, weight: workoutType === 'Push' ? 24 : (workoutType === 'Pull' ? 50 : 70) },
              { reps: 10, weight: workoutType === 'Push' ? 26 : (workoutType === 'Pull' ? 55 : 75) },
              { reps: 8, weight: workoutType === 'Push' ? 28 : (workoutType === 'Pull' ? 60 : 80) },
            ],
          },
          {
            name: workoutType === 'Push' ? 'Overhead Press' : (workoutType === 'Pull' ? 'Seated Cable Rows' : 'Leg Press'),
            sets: [
              { reps: 12, weight: workoutType === 'Push' ? 12 : (workoutType === 'Pull' ? 40 : 120) },
              { reps: 10, weight: workoutType === 'Push' ? 14 : (workoutType === 'Pull' ? 45 : 140) },
            ],
          },
        ],
      });
    }

    // Add meals for yesterday (Day 13) and today (Day 14, partially)
    if (dayNum === 13) {
      meals.push(
        { id: 'm13-1', name: 'Oatmeal & Protein Shake', calories: 550, protein: 42, carbs: 65, fat: 12, time: '08:30', type: 'Breakfast', date: dateStr },
        { id: 'm13-2', name: 'Paneer Wrap & Salad', calories: 650, protein: 28, carbs: 55, fat: 22, time: '13:15', type: 'Lunch', date: dateStr },
        { id: 'm13-3', name: 'Greek Yogurt & Almonds', calories: 250, protein: 15, carbs: 15, fat: 10, time: '17:00', type: 'Snacks', date: dateStr },
        { id: 'm13-4', name: 'Tofu stir-fry with Quinoa', calories: 600, protein: 25, carbs: 70, fat: 14, time: '20:30', type: 'Dinner', date: dateStr }
      );
    }
  }

  // Prepopulate today's partial meals (Day 14)
  const todayStr = formatDateString(today);
  meals.push(
    { id: 'm14-1', name: 'Protein Oats & Banana', calories: 580, protein: 35, carbs: 72, fat: 11, time: '09:00', type: 'Breakfast', date: todayStr },
    { id: 'm14-2', name: 'Soya Chunk Biryani', calories: 620, protein: 32, carbs: 68, fat: 15, time: '13:30', type: 'Lunch', date: todayStr }
  );

  // Prepopulate today's logs partially
  dailyLogs.push({
    date: todayStr,
    morningWeight: 99.4,
    caloriesConsumed: 1200, // Partial
    proteinConsumed: 67, // Partial
    waterIntake: 2, // Partial
    steps: 7200, // Partial
    sleepHours: 7.5,
    gymDone: false, // Let user toggle today
    workoutDuration: 0,
    workoutType: '',
    notes: '',
    mood: 'Good',
    energyLevel: 4,
    hungerLevel: 2,
  });

  habits.push({
    date: todayStr,
    caloriesUnderGoal: false, // will update
    proteinGoalMet: false,
    steps10k: false,
    workoutDone: false,
    sleep7Plus: true,
    waterGoal: false,
    noJunkFood: true,
    sugarAvoided: true,
  });

  return { stats, dailyLogs, meals, workouts, habits };
};
