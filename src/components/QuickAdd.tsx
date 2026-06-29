import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Utensils, Droplet, Dumbbell, TrendingDown } from 'lucide-react';
import { Dialog } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Select } from './ui/select';

export const QuickAdd: React.FC = () => {
  const { addMeal, addWorkout, updateDailyLog, state } = useChallenge();
  const [openModal, setOpenModal] = useState<'weight' | 'water' | 'calorie' | 'workout' | null>(null);

  // Form states
  const [weight, setWeight] = useState('');
  const [water, setWater] = useState('0.5');
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [mealProtein, setMealProtein] = useState('');
  const [mealType, setMealType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'>('Breakfast');
  const [workoutType, setWorkoutType] = useState<'Push' | 'Pull' | 'Legs' | 'Upper' | 'Full Body' | 'Cardio'>('Push');
  const [workoutDuration, setWorkoutDuration] = useState('');

  const todayStr = formatDateString(new Date());

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    updateDailyLog(todayStr, { morningWeight: parseFloat(weight) });
    setWeight('');
    setOpenModal(null);
  };

  const handleAddWater = (e: React.FormEvent) => {
    e.preventDefault();
    const todayLog = state.dailyLogs.find(l => l.date === todayStr);
    const currentWater = todayLog?.waterIntake ?? 0;
    updateDailyLog(todayStr, { waterIntake: currentWater + parseFloat(water) });
    setOpenModal(null);
  };

  const handleAddCalorie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName || !mealCalories) return;
    addMeal({
      name: mealName,
      calories: parseInt(mealCalories),
      protein: mealProtein ? parseInt(mealProtein) : 0,
      carbs: 0,
      fat: 0,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      type: mealType,
      date: todayStr,
    });
    setMealName('');
    setMealCalories('');
    setMealProtein('');
    setOpenModal(null);
  };

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutDuration) return;
    addWorkout({
      date: todayStr,
      name: `${workoutType} Focus`,
      type: workoutType,
      duration: parseInt(workoutDuration),
      exercises: [],
      notes: 'Quick added workout log.',
    });
    setWorkoutDuration('');
    setOpenModal(null);
  };

  return (
    <>
      {/* Floating Buttons Bar */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end space-y-3">
        <div className="flex flex-row md:flex-col items-center md:items-end space-x-3 md:space-x-0 md:space-y-3 bg-[#0d1324]/85 border border-white/5 p-2 rounded-2xl backdrop-blur-md shadow-2xl">
          <button
            onClick={() => setOpenModal('weight')}
            title="Log Weight"
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-cyan-400 rounded-xl transition-all border border-slate-700/50"
          >
            <TrendingDown className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => setOpenModal('water')}
            title="Log Water"
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-cyan-400 rounded-xl transition-all border border-slate-700/50"
          >
            <Droplet className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => setOpenModal('calorie')}
            title="Log Meal"
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-cyan-400 rounded-xl transition-all border border-slate-700/50"
          >
            <Utensils className="h-4.5 w-4.5" />
          </button>
          <button
            onClick={() => setOpenModal('workout')}
            title="Log Workout"
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-100 hover:text-cyan-400 rounded-xl transition-all border border-slate-700/50"
          >
            <Dumbbell className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>

      {/* Quick Add Weight Dialog */}
      <Dialog isOpen={openModal === 'weight'} onClose={() => setOpenModal(null)} title="Quick Log Weight">
        <form onSubmit={handleAddWeight} className="space-y-4">
          <Input
            label="Morning Weight (kg)"
            type="number"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 99.4"
            required
            autoFocus
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpenModal(null)}>Cancel</Button>
            <Button type="submit">Save Weight</Button>
          </div>
        </form>
      </Dialog>

      {/* Quick Add Water Dialog */}
      <Dialog isOpen={openModal === 'water'} onClose={() => setOpenModal(null)} title="Quick Log Water">
        <form onSubmit={handleAddWater} className="space-y-4">
          <Select
            label="Select Water Volume"
            value={water}
            onChange={(e) => setWater(e.target.value)}
            options={[
              { value: '0.25', label: '250 ml (Glass)' },
              { value: '0.5', label: '500 ml (Small Bottle)' },
              { value: '1.0', label: '1.0 Liter (Large Bottle)' },
              { value: '1.5', label: '1.5 Liters' },
            ]}
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpenModal(null)}>Cancel</Button>
            <Button type="submit">Add Water</Button>
          </div>
        </form>
      </Dialog>

      {/* Quick Add Calorie Dialog */}
      <Dialog isOpen={openModal === 'calorie'} onClose={() => setOpenModal(null)} title="Quick Log Meal">
        <form onSubmit={handleAddCalorie} className="space-y-4">
          <Input
            label="Meal Name"
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
            placeholder="e.g. Protein Shake & Nuts"
            required
            autoFocus
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Calories (kcal)"
              type="number"
              value={mealCalories}
              onChange={(e) => setMealCalories(e.target.value)}
              placeholder="e.g. 450"
              required
            />
            <Input
              label="Protein (g)"
              type="number"
              value={mealProtein}
              onChange={(e) => setMealProtein(e.target.value)}
              placeholder="e.g. 30"
            />
          </div>
          <Select
            label="Meal Time Category"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as any)}
            options={[
              { value: 'Breakfast', label: 'Breakfast' },
              { value: 'Lunch', label: 'Lunch' },
              { value: 'Dinner', label: 'Dinner' },
              { value: 'Snacks', label: 'Snacks' },
            ]}
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpenModal(null)}>Cancel</Button>
            <Button type="submit">Log Meal</Button>
          </div>
        </form>
      </Dialog>

      {/* Quick Add Workout Dialog */}
      <Dialog isOpen={openModal === 'workout'} onClose={() => setOpenModal(null)} title="Quick Log Workout">
        <form onSubmit={handleAddWorkout} className="space-y-4">
          <Select
            label="Workout Type"
            value={workoutType}
            onChange={(e) => setWorkoutType(e.target.value as any)}
            options={[
              { value: 'Push', label: 'Push (Chest/Shoulders/Triceps)' },
              { value: 'Pull', label: 'Pull (Back/Biceps)' },
              { value: 'Legs', label: 'Legs (Quads/Hamstrings/Calves)' },
              { value: 'Upper', label: 'Upper Body' },
              { value: 'Full Body', label: 'Full Body Work' },
              { value: 'Cardio', label: 'Cardio / Aerobics' },
            ]}
          />
          <Input
            label="Duration (minutes)"
            type="number"
            value={workoutDuration}
            onChange={(e) => setWorkoutDuration(e.target.value)}
            placeholder="e.g. 45"
            required
            autoFocus
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpenModal(null)}>Cancel</Button>
            <Button type="submit">Log Workout</Button>
          </div>
        </form>
      </Dialog>
    </>
  );
};
