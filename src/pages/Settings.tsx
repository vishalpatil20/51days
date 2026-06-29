import React, { useState } from 'react';
import { useChallenge } from '../context/ChallengeContext';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Settings as SettingsIcon, Download, Upload, RefreshCw, AlertTriangle } from 'lucide-react';

export const Settings: React.FC = () => {
  const {
    state,
    updateStats,
    exportJSON,
    exportCSV,
    importJSON,
    resetChallenge
  } = useChallenge();

  const [startingWeight, setStartingWeight] = useState(state.stats.startingWeight.toString());
  const [goalWeight, setGoalWeight] = useState(state.stats.goalWeight.toString());
  const [height, setHeight] = useState(state.stats.height.toString());
  const [age, setAge] = useState(state.stats.age.toString());
  const [gender, setGender] = useState(state.stats.gender);
  const [diet, setDiet] = useState(state.stats.diet);
  const [gymSchedule, setGymSchedule] = useState(state.stats.gymSchedule);
  const [startDate, setStartDate] = useState(state.stats.startDate);
  
  const [proteinGoal, setProteinGoal] = useState(state.stats.proteinGoal.toString());
  const [waterGoal, setWaterGoal] = useState(state.stats.waterGoal.toString());

  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveStats = (e: React.FormEvent) => {
    e.preventDefault();
    updateStats({
      startingWeight: parseFloat(startingWeight) || 103,
      goalWeight: parseFloat(goalWeight) || 91,
      height: parseFloat(height) || 174,
      age: parseInt(age) || 23,
      gender,
      diet,
      gymSchedule,
      startDate,
      proteinGoal: parseInt(proteinGoal) || 80,
      waterGoal: parseFloat(waterGoal) || 3,
    });
    alert("Stats updated successfully!");
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText) return;
    const success = importJSON(importText);
    if (success) {
      setImportStatus('success');
      setImportText('');
    } else {
      setImportStatus('error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100 flex items-center gap-2">
          Settings <SettingsIcon className="h-6 w-6 text-cyan-400" />
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure start parameters, manage dynamic targets, or backup challenge records.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form 1: General Stats */}
        <Card className="p-6">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-2 mb-4">
            Starting Profile Stats
          </h3>
          <form onSubmit={handleSaveStats} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Starting Weight (kg)"
                type="number"
                step="0.1"
                value={startingWeight}
                onChange={(e) => setStartingWeight(e.target.value)}
              />
              <Input
                label="Goal Weight (kg)"
                type="number"
                step="0.1"
                value={goalWeight}
                onChange={(e) => setGoalWeight(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Height (cm)"
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
              <Input
                label="Age"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' },
                ]}
              />
              <Select
                label="Diet"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                options={[
                  { value: 'Vegetarian', label: 'Vegetarian' },
                  { value: 'Vegan', label: 'Vegan' },
                  { value: 'Non-Vegetarian', label: 'Non-Vegetarian' },
                  { value: 'Keto / Low-Carb', label: 'Keto / Low-Carb' },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Start Date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="Gym Schedule"
                value={gymSchedule}
                onChange={(e) => setGymSchedule(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
              <Input
                label="Protein Target (g)"
                type="number"
                value={proteinGoal}
                onChange={(e) => setProteinGoal(e.target.value)}
              />
              <Input
                label="Water Goal (L)"
                type="number"
                step="0.1"
                value={waterGoal}
                onChange={(e) => setWaterGoal(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit">Update Setup Configuration</Button>
            </div>
          </form>
        </Card>

        {/* Column 2: Import / Export / Backup */}
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-2">
              Backup & Export Actions
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Export all files to JSON or pull daily weight metrics as a standard CSV spreadsheet file.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button onClick={exportJSON} variant="outline" className="flex-1 flex items-center justify-center space-x-1.5">
                <Download className="h-4.5 w-4.5" />
                <span>Export JSON</span>
              </Button>
              <Button onClick={exportCSV} variant="outline" className="flex-1 flex items-center justify-center space-x-1.5">
                <Download className="h-4.5 w-4.5" />
                <span>Export CSV Log</span>
              </Button>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest border-b border-white/5 pb-2">
              Restore & Import State
            </h3>
            <form onSubmit={handleImport} className="space-y-3">
              <textarea
                rows={3}
                placeholder="Paste backup JSON data contents directly here..."
                value={importText}
                onChange={(e) => { setImportText(e.target.value); setImportStatus('idle'); }}
                className="w-full glass-input rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <div>
                  {importStatus === 'success' && <span className="text-xs text-emerald-400 font-bold">✓ Data loaded!</span>}
                  {importStatus === 'error' && <span className="text-xs text-rose-400 font-bold">✗ Invalid JSON backup schema</span>}
                </div>
                <Button type="submit" variant="glass" size="sm" className="flex items-center space-x-1">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import Data</span>
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 border-red-500/20 bg-red-950/5 space-y-4">
            <h3 className="text-sm font-bold text-red-400 uppercase tracking-widest border-b border-red-500/10 pb-2 flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-red-500" /> Danger Actions Area
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Resetting will clear out all logs, weights, workouts, and accomplishments back to Day 1. This action is irreversible.
            </p>
            {confirmReset ? (
              <div className="flex items-center space-x-3">
                <Button onClick={() => { resetChallenge(); setConfirmReset(false); }} variant="danger" size="sm">
                  Yes, Wipe Everything
                </Button>
                <Button onClick={() => setConfirmReset(false)} variant="secondary" size="sm">
                  Cancel
                </Button>
              </div>
            ) : (
              <Button onClick={() => setConfirmReset(true)} variant="danger" size="sm" className="w-full flex items-center justify-center space-x-1.5">
                <RefreshCw className="h-4 w-4" />
                <span>Reset Entire Challenge</span>
              </Button>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
