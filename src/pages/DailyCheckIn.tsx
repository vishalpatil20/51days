import React, { useState, useEffect } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sparkles, Calendar, Heart, Zap, Dumbbell } from 'lucide-react';

export const DailyCheckIn: React.FC = () => {
  const { state, updateDailyLog } = useChallenge();
  
  const [selectedDate, setSelectedDate] = useState(formatDateString(new Date()));

  // Local log state
  const [morningWeight, setMorningWeight] = useState('');
  const [caloriesConsumed, setCaloriesConsumed] = useState('');
  const [proteinConsumed, setProteinConsumed] = useState('');
  const [waterIntake, setWaterIntake] = useState('');
  const [steps, setSteps] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [gymDone, setGymDone] = useState(false);
  const [workoutDuration, setWorkoutDuration] = useState('');
  const [workoutType, setWorkoutType] = useState('Push');
  const [notes, setNotes] = useState('');
  const [mood, setMood] = useState<'Excellent' | 'Good' | 'Normal' | 'Tired' | 'Stressed'>('Good');
  const [energyLevel, setEnergyLevel] = useState(3);
  const [hungerLevel, setHungerLevel] = useState(3);

  const [saveStatus, setSaveStatus] = useState<'Saved' | 'Saving...' | 'Unsaved'>('Saved');

  // Load existing log when date changes
  useEffect(() => {
    const existingLog = state.dailyLogs.find(log => log.date === selectedDate);
    if (existingLog) {
      setMorningWeight(existingLog.morningWeight !== null ? String(existingLog.morningWeight) : '');
      setCaloriesConsumed(String(existingLog.caloriesConsumed));
      setProteinConsumed(String(existingLog.proteinConsumed));
      setWaterIntake(String(existingLog.waterIntake));
      setSteps(String(existingLog.steps));
      setSleepHours(String(existingLog.sleepHours));
      setGymDone(existingLog.gymDone);
      setWorkoutDuration(existingLog.workoutDuration > 0 ? String(existingLog.workoutDuration) : '');
      setWorkoutType(existingLog.workoutType || 'Push');
      setNotes(existingLog.notes || '');
      setMood(existingLog.mood || 'Good');
      setEnergyLevel(existingLog.energyLevel || 3);
      setHungerLevel(existingLog.hungerLevel || 3);
    } else {
      // Clear fields
      setMorningWeight('');
      setCaloriesConsumed('');
      setProteinConsumed('');
      setWaterIntake('');
      setSteps('');
      setSleepHours('');
      setGymDone(false);
      setWorkoutDuration('');
      setWorkoutType('Push');
      setNotes('');
      setMood('Good');
      setEnergyLevel(3);
      setHungerLevel(3);
    }
    setSaveStatus('Saved');
  }, [selectedDate, state.dailyLogs]);

  // Debounced auto-save effect
  useEffect(() => {
    if (saveStatus === 'Saved') return;

    const delayDebounceFn = setTimeout(() => {
      handleSave();
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [
    morningWeight,
    caloriesConsumed,
    proteinConsumed,
    waterIntake,
    steps,
    sleepHours,
    gymDone,
    workoutDuration,
    workoutType,
    notes,
    mood,
    energyLevel,
    hungerLevel
  ]);

  const triggerChange = () => {
    setSaveStatus('Saving...');
  };

  const handleSave = () => {
    updateDailyLog(selectedDate, {
      morningWeight: morningWeight ? parseFloat(morningWeight) : null,
      caloriesConsumed: caloriesConsumed ? parseInt(caloriesConsumed) : 0,
      proteinConsumed: proteinConsumed ? parseInt(proteinConsumed) : 0,
      waterIntake: waterIntake ? parseFloat(waterIntake) : 0,
      steps: steps ? parseInt(steps) : 0,
      sleepHours: sleepHours ? parseFloat(sleepHours) : 0,
      gymDone,
      workoutDuration: workoutDuration ? parseInt(workoutDuration) : 0,
      workoutType: gymDone ? workoutType : '',
      notes,
      mood,
      energyLevel,
      hungerLevel
    });
    setSaveStatus('Saved');
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    handleSave();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header and Date selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            Daily Check-in <Calendar className="h-6 w-6 text-cyan-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Log your stats every morning. All modifications save automatically.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Select Date:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
            }}
            className="glass-input rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
          />
        </div>
      </div>

      <form onSubmit={handleManualSave} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Physical stats */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 mb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400" /> Core Log
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Weight (kg)"
                type="number"
                step="0.1"
                placeholder="Morning Weight"
                value={morningWeight}
                onChange={(e) => { setMorningWeight(e.target.value); triggerChange(); }}
              />
              <Input
                label="Sleep Hours"
                type="number"
                step="0.5"
                placeholder="Hours slept"
                value={sleepHours}
                onChange={(e) => { setSleepHours(e.target.value); triggerChange(); }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Steps"
                type="number"
                placeholder="Steps taken"
                value={steps}
                onChange={(e) => { setSteps(e.target.value); triggerChange(); }}
              />
              <Input
                label="Water Intake (L)"
                type="number"
                step="0.1"
                placeholder="Liters consumed"
                value={waterIntake}
                onChange={(e) => { setWaterIntake(e.target.value); triggerChange(); }}
              />
            </div>
          </Card>

          {/* Section 2: Nutrition stats */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" /> Nutrition Overview
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Calories Consumed"
                type="number"
                placeholder="kcal"
                value={caloriesConsumed}
                onChange={(e) => { setCaloriesConsumed(e.target.value); triggerChange(); }}
              />
              <Input
                label="Protein (g)"
                type="number"
                placeholder="Protein consumed"
                value={proteinConsumed}
                onChange={(e) => { setProteinConsumed(e.target.value); triggerChange(); }}
              />
            </div>
            <p className="text-xs text-slate-500 italic mt-2">
              To add individual food logs, use the dedicated "Calories" tracker tab.
            </p>
          </Card>

          {/* Section 3: Gym Workout */}
          <Card className="col-span-1 md:col-span-2 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-cyan-400" /> Training Details
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-slate-400">Did you workout?</span>
                <button
                  type="button"
                  onClick={() => { setGymDone(!gymDone); triggerChange(); }}
                  className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all ${
                    gymDone ? 'bg-cyan-500' : 'bg-slate-800'
                  }`}
                >
                  <div
                    className={`bg-slate-900 w-4 h-4 rounded-full shadow-md transform duration-200 ${
                      gymDone ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {gymDone && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                <Select
                  label="Workout Type"
                  value={workoutType}
                  onChange={(e) => { setWorkoutType(e.target.value); triggerChange(); }}
                  options={[
                    { value: 'Push', label: 'Push (Chest/Shoulders/Triceps)' },
                    { value: 'Pull', label: 'Pull (Back/Biceps)' },
                    { value: 'Legs', label: 'Legs (Quads/Hamstrings/Calves)' },
                    { value: 'Upper', label: 'Upper Body' },
                    { value: 'Full Body', label: 'Full Body' },
                    { value: 'Cardio', label: 'Cardio Workout' },
                  ]}
                />
                <Input
                  label="Workout Duration (minutes)"
                  type="number"
                  placeholder="Minutes active"
                  value={workoutDuration}
                  onChange={(e) => { setWorkoutDuration(e.target.value); triggerChange(); }}
                />
              </div>
            )}
          </Card>

          {/* Section 4: Mood & Wellness */}
          <Card className="col-span-1 md:col-span-2 space-y-6">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 mb-2 flex items-center gap-2">
              <Heart className="h-4 w-4 text-cyan-400" /> Biofeedback & Mental State
            </h3>

            {/* Mood selector buttons */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mood Today</label>
              <div className="grid grid-cols-5 gap-2">
                {(['Stressed', 'Tired', 'Normal', 'Good', 'Excellent'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setMood(m); triggerChange(); }}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      mood === m
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_8px_rgba(6,182,212,0.15)]'
                        : 'bg-slate-900/30 text-slate-400 border-white/5 hover:bg-slate-800'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Energy and Hunger range sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Energy Level</label>
                  <span className="text-xs font-bold text-cyan-400">{energyLevel} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={energyLevel}
                  onChange={(e) => { setEnergyLevel(parseInt(e.target.value)); triggerChange(); }}
                  className="w-full accent-cyan-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
                  <span>EXHAUSTED</span>
                  <span>CHARGED</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hunger Level</label>
                  <span className="text-xs font-bold text-cyan-400">{hungerLevel} / 5</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={hungerLevel}
                  onChange={(e) => { setHungerLevel(parseInt(e.target.value)); triggerChange(); }}
                  className="w-full accent-cyan-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-semibold">
                  <span>FULL / SATISFIED</span>
                  <span>STARVING</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Notes & Comments</label>
              <textarea
                rows={3}
                placeholder="Log physical feelings, workout remarks, meals feedback or general thoughts..."
                value={notes}
                onChange={(e) => { setNotes(e.target.value); triggerChange(); }}
                className="w-full glass-input rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </Card>
        </div>

        {/* Action Button & Status Bar */}
        <div className="flex items-center justify-between p-4 bg-slate-900/30 rounded-2xl border border-white/5">
          <span className={`text-xs font-bold ${saveStatus === 'Saved' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`}>
            ● Status: {saveStatus}
          </span>
          <Button type="submit">Manual Save Sync</Button>
        </div>
      </form>
    </div>
  );
};
