import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Progress } from '../components/ui/progress';
import { Plus, Trash2, Utensils } from 'lucide-react';

export const CalorieTracker: React.FC = () => {
  const { state, addMeal, deleteMeal, calorieTarget } = useChallenge();
  const [selectedDate, setSelectedDate] = useState(formatDateString(new Date()));
  const [showAddModal, setShowAddModal] = useState(false);

  // Meal Form States
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [time, setTime] = useState('');
  const [type, setType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks'>('Breakfast');

  const mealsToday = state.meals.filter(m => m.date === selectedDate);

  // Group meals
  const mealSections = {
    Breakfast: mealsToday.filter(m => m.type === 'Breakfast'),
    Lunch: mealsToday.filter(m => m.type === 'Lunch'),
    Dinner: mealsToday.filter(m => m.type === 'Dinner'),
    Snacks: mealsToday.filter(m => m.type === 'Snacks'),
  };

  // Macro sum
  const totalCalories = mealsToday.reduce((s, m) => s + m.calories, 0);
  const totalProtein = mealsToday.reduce((s, m) => s + m.protein, 0);
  const totalCarbs = mealsToday.reduce((s, m) => s + (m.carbs || 0), 0);
  const totalFat = mealsToday.reduce((s, m) => s + (m.fat || 0), 0);

  const caloriePercentage = Math.round((totalCalories / calorieTarget) * 100);

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !calories) return;

    addMeal({
      name,
      calories: parseInt(calories),
      protein: protein ? parseInt(protein) : 0,
      carbs: carbs ? parseInt(carbs) : 0,
      fat: fat ? parseInt(fat) : 0,
      time: time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      type,
      date: selectedDate,
    });

    // Reset Form
    setName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setTime('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            Calorie Tracker <Utensils className="h-6 w-6 text-cyan-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Log your daily meals, track macronutrient targets, and stay under your calorie threshold.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="glass-input rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
          />
          <Button onClick={() => setShowAddModal(true)} className="flex items-center space-x-1.5 font-bold">
            <Plus className="h-4 w-4" />
            <span>Add Meal</span>
          </Button>
        </div>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Calories Ring / Target */}
        <Card className="flex flex-col justify-between py-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Calorie Budget</span>
              <span className="text-xs font-bold text-cyan-400">{caloriePercentage}%</span>
            </div>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-black text-slate-100">{totalCalories}</span>
              <span className="text-xs text-slate-400 font-semibold">/ {calorieTarget} kcal</span>
            </div>
          </div>
          <div className="mt-6">
            <Progress value={caloriePercentage} />
          </div>
        </Card>

        {/* Protein target */}
        <Card className="flex flex-col justify-between py-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Protein Target</span>
              <span className="text-xs font-bold text-cyan-400">{Math.round((totalProtein / state.stats.proteinGoal) * 100)}%</span>
            </div>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-black text-slate-100">{totalProtein}g</span>
              <span className="text-xs text-slate-400 font-semibold">/ {state.stats.proteinGoal}g</span>
            </div>
          </div>
          <div className="mt-6">
            <Progress value={(totalProtein / state.stats.proteinGoal) * 100} />
          </div>
        </Card>

        {/* Other Macros Breakdown */}
        <Card className="py-6 flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Carbs & Fats Estimate</span>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col bg-slate-950/30 p-3 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Carbohydrates</span>
              <span className="text-lg font-extrabold text-slate-200 mt-1">{totalCarbs}g</span>
            </div>
            <div className="flex flex-col bg-slate-950/30 p-3 rounded-xl border border-white/5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Healthy Fats</span>
              <span className="text-lg font-extrabold text-slate-200 mt-1">{totalFat}g</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Meal Lists by Type */}
      <div className="space-y-4">
        {(['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const).map((category) => {
          const list = mealSections[category];
          const catCalories = list.reduce((sum, m) => sum + m.calories, 0);

          return (
            <Card key={category} className="p-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-4">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-200 text-base">{category}</span>
                  <span className="text-xs text-slate-400 bg-white/5 px-2 py-0.5 rounded-md font-semibold">
                    {list.length} {list.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <span className="text-xs font-bold text-cyan-400">{catCalories} kcal</span>
              </div>

              {list.length === 0 ? (
                <div className="text-center py-6 text-sm text-slate-500 italic">No food logged for {category.toLowerCase()} yet.</div>
              ) : (
                <div className="divide-y divide-white/5">
                  {list.map((meal) => (
                    <div key={meal.id} className="py-3 flex items-center justify-between group first:pt-0 last:pb-0">
                      <div className="flex items-center space-x-4">
                        <span className="text-xs text-slate-500 font-bold">{meal.time}</span>
                        <div>
                          <p className="text-sm font-semibold text-slate-200">{meal.name}</p>
                          <div className="flex items-center space-x-3 text-xs text-slate-400 mt-0.5">
                            {meal.protein > 0 && <span>P: {meal.protein}g</span>}
                            {meal.carbs > 0 && <span>C: {meal.carbs}g</span>}
                            {meal.fat > 0 && <span>F: {meal.fat}g</span>}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className="text-sm font-bold text-slate-300">{meal.calories} kcal</span>
                        <button
                          onClick={() => deleteMeal(meal.id)}
                          className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Add Meal Dialog */}
      <Dialog isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Log Custom Meal">
        <form onSubmit={handleAddMeal} className="space-y-4">
          <Input
            label="Meal / Food Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tofu scrambled paneer"
            required
            autoFocus
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Calories (kcal)"
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="e.g. 520"
              required
            />
            <Input
              label="Protein (g)"
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="e.g. 35"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Carbohydrates (g)"
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              placeholder="e.g. 45"
            />
            <Input
              label="Fats (g)"
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder="e.g. 15"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Meal Type Category"
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              options={[
                { value: 'Breakfast', label: 'Breakfast' },
                { value: 'Lunch', label: 'Lunch' },
                { value: 'Dinner', label: 'Dinner' },
                { value: 'Snacks', label: 'Snacks' },
              ]}
            />
            <Input
              label="Meal Time (Optional)"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          <div className="flex justify-end space-x-2 pt-2 border-t border-white/5">
            <Button type="button" variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit">Log Food Item</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
