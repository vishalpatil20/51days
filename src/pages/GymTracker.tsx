import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import type { Exercise } from '../context/ChallengeContext';
import { formatDateString } from '../utils/defaultData';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Plus, Trash2, Dumbbell, Calendar, Search, Trophy, Sparkles } from 'lucide-react';

export const GymTracker: React.FC = () => {
  const { state, addWorkout, deleteWorkout } = useChallenge();
  
  const [selectedDate, setSelectedDate] = useState(formatDateString(new Date()));
  const [showLogModal, setShowLogModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Workout Form States
  const [workoutName, setWorkoutName] = useState('');
  const [workoutType, setWorkoutType] = useState<'Push' | 'Pull' | 'Legs' | 'Upper' | 'Full Body' | 'Cardio'>('Push');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);

  // Current exercise being added
  const [currentExerciseName, setCurrentExerciseName] = useState('');
  const [exerciseSets, setExerciseSets] = useState<{ reps: string; weight: string }[]>([{ reps: '', weight: '' }]);

  // Stats
  const totalWorkouts = state.workouts.length;
  
  // Weekly sessions (last 7 days)
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 7);
  const weeklySessions = state.workouts.filter(w => new Date(w.date) >= sevenDaysAgo).length;

  // Streak calculation (continuous workout frequency)
  let gymStreak = 0;
  const gymDates = new Set(state.workouts.map(w => w.date));
  let checkDate = new Date();
  
  while (true) {
    const dateStr = formatDateString(checkDate);
    if (gymDates.has(dateStr)) {
      gymStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      // If today is not a gym day, check if yesterday was. If yesterday was, streak is alive.
      if (gymStreak === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
        const yesterdayStr = formatDateString(checkDate);
        if (gymDates.has(yesterdayStr)) {
          gymStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  // Filtered workouts list
  const filteredWorkouts = [...state.workouts]
    .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter(w => {
      const q = searchQuery.toLowerCase();
      return (
        w.name.toLowerCase().includes(q) ||
        w.type.toLowerCase().includes(q) ||
        w.notes.toLowerCase().includes(q) ||
        w.exercises.some(e => e.name.toLowerCase().includes(q))
      );
    });

  const handleAddSetField = () => {
    setExerciseSets([...exerciseSets, { reps: '', weight: '' }]);
  };

  const handleRemoveSetField = (index: number) => {
    setExerciseSets(exerciseSets.filter((_, idx) => idx !== index));
  };

  const handleSetFieldChange = (index: number, field: 'reps' | 'weight', val: string) => {
    const updated = [...exerciseSets];
    updated[index][field] = val;
    setExerciseSets(updated);
  };

  const handleAddExercise = () => {
    if (!currentExerciseName) return;
    
    const sets = exerciseSets
      .filter(s => s.reps && s.weight)
      .map(s => ({
        reps: parseInt(s.reps),
        weight: parseFloat(s.weight),
      }));

    if (sets.length === 0) return;

    setExercises([...exercises, { name: currentExerciseName, sets }]);
    setCurrentExerciseName('');
    setExerciseSets([{ reps: '', weight: '' }]);
  };

  const handleRemoveExercise = (idx: number) => {
    setExercises(exercises.filter((_, index) => index !== idx));
  };

  const handleSaveWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workoutName || !duration) return;

    addWorkout({
      date: selectedDate,
      name: workoutName,
      type: workoutType,
      duration: parseInt(duration),
      exercises,
      notes,
    });

    // Reset fields
    setWorkoutName('');
    setWorkoutType('Push');
    setDuration('');
    setNotes('');
    setExercises([]);
    setShowLogModal(false);
  };

  // Workout calendar representation for all 51 days of challenge
  const renderCalendar = () => {
    const challengeDays = [];
    const start = new Date(state.stats.startDate);
    const gymDatesSet = new Set(state.workouts.map(w => w.date));

    for (let d = 1; d <= 51; d++) {
      const targetDate = new Date(start);
      targetDate.setDate(start.getDate() + (d - 1));
      const targetDateStr = formatDateString(targetDate);
      const wasGym = gymDatesSet.has(targetDateStr);

      challengeDays.push({
        dayNum: d,
        dateStr: targetDateStr,
        completed: wasGym,
      });
    }

    return (
      <div className="grid grid-cols-7 gap-2.5">
        {challengeDays.map((cd) => (
          <div
            key={cd.dayNum}
            title={`${cd.dateStr} - Day ${cd.dayNum}`}
            className={`aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-bold border transition-all ${
              cd.completed
                ? 'calendar-day-active text-cyan-400 text-glow-cyan'
                : 'bg-slate-950/20 text-slate-600 border-white/5'
            }`}
          >
            <span>D{cd.dayNum}</span>
            {cd.completed && <div className="h-1 w-1 rounded-full bg-cyan-400 mt-0.5" />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
            Gym Tracker <Dumbbell className="h-6 w-6 text-cyan-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Log sets, reps, and weights. Keep your workout consistency high throughout the 51 days.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="glass-input rounded-xl px-4 py-2 text-sm text-slate-200 focus:outline-none"
          />
          <Button onClick={() => setShowLogModal(true)} className="flex items-center space-x-1.5 font-bold">
            <Plus className="h-4 w-4" />
            <span>Log Workout</span>
          </Button>
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Gym Streak</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{gymStreak} Days</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-2xl text-blue-400">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Weekly Sessions</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{weeklySessions} / 4</div>
          </div>
        </Card>

        <Card className="flex items-center space-x-4 py-5">
          <div className="p-3.5 bg-purple-500/10 border border-purple-500/20 rounded-2xl text-purple-400">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Workouts</div>
            <div className="text-2xl font-black text-slate-100 mt-0.5">{totalWorkouts} sessions</div>
          </div>
        </Card>
      </div>

      {/* Main Splits: Search & Workout List / Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workouts History List */}
        <div className="col-span-1 lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search exercises, workout types, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full glass-input pl-10 pr-4 py-3 rounded-2xl text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
            {filteredWorkouts.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl text-sm text-slate-500 italic">
                No matching workouts found.
              </div>
            ) : (
              filteredWorkouts.map((workout) => (
                <Card key={workout.id} className="p-5 group">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3.5">
                    <div>
                      <h4 className="font-bold text-slate-200 text-base">{workout.name}</h4>
                      <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">
                        {workout.type}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="text-xs text-slate-400 font-semibold">{workout.date}</div>
                        <div className="text-xs text-slate-500 font-medium mt-0.5">{workout.duration} mins</div>
                      </div>
                      <button
                        onClick={() => deleteWorkout(workout.id)}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {workout.exercises.length > 0 && (
                    <div className="space-y-3">
                      {workout.exercises.map((ex, exIdx) => (
                        <div key={exIdx} className="bg-slate-950/20 p-3 rounded-xl border border-white/5 text-xs">
                          <div className="font-bold text-slate-300 pb-1.5 border-b border-white/5 mb-1.5">{ex.name}</div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {ex.sets.map((set, sIdx) => (
                              <span key={sIdx} className="text-slate-400">
                                Set {sIdx + 1}: <strong className="text-slate-200">{set.reps} reps</strong> @ <strong className="text-cyan-400">{set.weight} kg</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {workout.notes && (
                    <p className="text-xs text-slate-400 italic mt-3 bg-white/5 p-2 rounded-lg">{workout.notes}</p>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>

        {/* 51-Day Grid Calendar */}
        <Card className="h-fit">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-2.5 mb-4">
            Workout Calendar
          </h3>
          {renderCalendar()}
          <p className="text-[10px] text-slate-500 font-medium mt-4 text-center">
            Highlighted days represent workouts completed on the timeline.
          </p>
        </Card>
      </div>

      {/* Log Workout Dialog */}
      <Dialog isOpen={showLogModal} onClose={() => setShowLogModal(false)} title="Log Workout Session" size="lg">
        <form onSubmit={handleSaveWorkout} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Workout Name / Split"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="e.g. Upper Body Hypertrophy"
              required
              autoFocus
            />
            <Input
              label="Workout Duration (minutes)"
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 50"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Split Category"
              value={workoutType}
              onChange={(e) => setWorkoutType(e.target.value as any)}
              options={[
                { value: 'Push', label: 'Push (Chest/Shoulders/Triceps)' },
                { value: 'Pull', label: 'Pull (Back/Biceps)' },
                { value: 'Legs', label: 'Legs (Quads/Glutes/Calves)' },
                { value: 'Upper', label: 'Upper Body Split' },
                { value: 'Full Body', label: 'Full Body Work' },
                { value: 'Cardio', label: 'Cardio Split' },
              ]}
            />
            <Input
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Felt powerful, progressive overload met."
            />
          </div>

          {/* Exercise Builder */}
          <div className="border-t border-white/5 pt-4 mt-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Add Exercises</h4>
            
            <div className="bg-slate-950/30 p-4 rounded-xl border border-white/5 space-y-4">
              <Input
                label="Exercise Name"
                value={currentExerciseName}
                onChange={(e) => setCurrentExerciseName(e.target.value)}
                placeholder="e.g. Incline DB Press"
              />

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sets & Reps Configuration</label>
                {exerciseSets.map((set, setIdx) => (
                  <div key={setIdx} className="flex items-center space-x-3">
                    <span className="text-xs text-slate-500 font-bold w-12">Set {setIdx + 1}</span>
                    <Input
                      type="number"
                      placeholder="Reps"
                      value={set.reps}
                      onChange={(e) => handleSetFieldChange(setIdx, 'reps', e.target.value)}
                    />
                    <Input
                      type="number"
                      step="0.5"
                      placeholder="Weight (kg)"
                      value={set.weight}
                      onChange={(e) => handleSetFieldChange(setIdx, 'weight', e.target.value)}
                    />
                    {exerciseSets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSetField(setIdx)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-white/5 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-2">
                <Button type="button" variant="outline" size="sm" onClick={handleAddSetField}>
                  Add Set
                </Button>
                <Button type="button" size="sm" onClick={handleAddExercise}>
                  Save Exercise
                </Button>
              </div>
            </div>
          </div>

          {/* Temporary exercises stack */}
          {exercises.length > 0 && (
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Current Workout Exercises</span>
              <div className="space-y-2">
                {exercises.map((ex, exIdx) => (
                  <div key={exIdx} className="flex items-center justify-between bg-slate-900/40 p-2 rounded-lg text-xs">
                    <span>
                      <strong className="text-slate-200">{ex.name}</strong> - {ex.sets.length} sets
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExercise(exIdx)}
                      className="text-slate-500 hover:text-red-400 p-1 hover:bg-white/5 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4 border-t border-white/5">
            <Button type="button" variant="ghost" onClick={() => setShowLogModal(false)}>Cancel</Button>
            <Button type="submit">Finish Workout Log</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
