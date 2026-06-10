import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Settings as CogIcon,
  Trash2,
  Dice5,
  Dices,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  History,
  Coins,
  ChevronDown,
  Info
} from 'lucide-react';
import { MatchSettings, MatchRecord, TeamState, InningState } from './types';
import SettingsTab from './components/SettingsTab';
import HistoryTab from './components/HistoryTab';
import LiveMatchScorer from './components/LiveMatchScorer';

// Initial configurations
const DEFAULT_SETTINGS: MatchSettings = {
  widesEnabled: true,
  widesValue: 1,
  noBallsEnabled: true,
  noBallsValue: 1,
  byesEnabled: false,
  legByesEnabled: false,
  theme: 'light'
};

const RANDOM_NAMES = [
  'Vipers', 'Vikings', 'Strikers', 'Panthers', 'Tigers', 'Cyclones',
  'Titans', 'Knights', 'Warriors', 'Hurricanes', 'Thunder', 'Sixers',
  'Raptors', 'Dragons', 'Falcons', 'Gladiators', 'Lions', 'Outlaws'
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'history' | 'match' | 'settings'>('match');
  const [settings, setSettings] = useState<MatchSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<MatchRecord[]>([]);
  
  // Custom states for first screen Setup
  const [team1Name, setTeam1Name] = useState('Vipers');
  const [team2Name, setTeam2Name] = useState('Vikings');
  const [team1Players, setTeam1Players] = useState(5);
  const [team2Players, setTeam2Players] = useState(5);
  const [team1PlayersList, setTeam1PlayersList] = useState<string[]>([]);
  const [team2PlayersList, setTeam2PlayersList] = useState<string[]>([]);
  const [showRosterSetup, setShowRosterSetup] = useState(false);
  const [team1BatsFirst, setTeam1BatsFirst] = useState(true);
  const [oversLimit, setOversLimit] = useState(10);
  const [strikerMode, setStrikerMode] = useState<'single' | 'double'>('double');

  // Active Running Match
  const [activeMatch, setActiveMatch] = useState<MatchRecord | null>(null);

  // advanced settings state inside Setup card
  const [showAdvancedSetupModal, setShowAdvancedSetupModal] = useState(false);
  const [tossResult, setTossResult] = useState<string | null>(null);
  const [isTossing, setIsTossing] = useState(false);
  const [tossWinner, setTossWinner] = useState<string | null>(null);
  const [tossDecisionPending, setTossDecisionPending] = useState<boolean>(false);
  const [coinSide, setCoinSide] = useState<'T1' | 'T2' | null>(null);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('cricket_scorer_settings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }

      const storedHistory = localStorage.getItem('cricket_scorer_history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }

      const storedActive = localStorage.getItem('cricket_scorer_active_match');
      if (storedActive) {
        setActiveMatch(JSON.parse(storedActive));
      }

      const storedT1List = localStorage.getItem('cricket_scorer_t1_list');
      if (storedT1List) {
        setTeam1PlayersList(JSON.parse(storedT1List));
      }
      const storedT2List = localStorage.getItem('cricket_scorer_t2_list');
      if (storedT2List) {
        setTeam2PlayersList(JSON.parse(storedT2List));
      }
    } catch (e) {
      console.error('Error loading data from localStorage', e);
    }
  }, []);

  // Save Settings to localStorage and apply theme
  useEffect(() => {
    localStorage.setItem('cricket_scorer_settings', JSON.stringify(settings));
    
    // Apply Tailwind dark mode class to HTML or body
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings]);

  // Save History
  useEffect(() => {
    localStorage.setItem('cricket_scorer_history', JSON.stringify(history));
  }, [history]);

  // Save Active Match
  useEffect(() => {
    if (activeMatch) {
      localStorage.setItem('cricket_scorer_active_match', JSON.stringify(activeMatch));
    } else {
      localStorage.removeItem('cricket_scorer_active_match');
    }
  }, [activeMatch]);

  // Sync Team 1 Players List with current players count and team name
  useEffect(() => {
    setTeam1PlayersList((prev) => {
      const newList = [...prev];
      if (newList.length < team1Players) {
        for (let i = newList.length; i < team1Players; i++) {
          newList.push(`${team1Name} P${i + 1}`);
        }
      } else if (newList.length > team1Players) {
        newList.splice(team1Players);
      }
      return newList;
    });
  }, [team1Players, team1Name]);

  // Sync Team 2 Players List with current players count and team name
  useEffect(() => {
    setTeam2PlayersList((prev) => {
      const newList = [...prev];
      if (newList.length < team2Players) {
        for (let i = newList.length; i < team2Players; i++) {
          newList.push(`${team2Name} P${i + 1}`);
        }
      } else if (newList.length > team2Players) {
        newList.splice(team2Players);
      }
      return newList;
    });
  }, [team2Players, team2Name]);

  // Save Player lists
  useEffect(() => {
    if (team1PlayersList.length > 0) {
      localStorage.setItem('cricket_scorer_t1_list', JSON.stringify(team1PlayersList));
    }
  }, [team1PlayersList]);

  useEffect(() => {
    if (team2PlayersList.length > 0) {
      localStorage.setItem('cricket_scorer_t2_list', JSON.stringify(team2PlayersList));
    }
  }, [team2PlayersList]);

  const updateSettings = (newSettings: Partial<MatchSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleResetDefaults = () => {
    if (window.confirm('Are you sure you want to restore all settings to their original values?')) {
      setSettings(DEFAULT_SETTINGS);
      // reset team setup defaults
      setTeam1Name('Vipers');
      setTeam2Name('Vikings');
      setTeam1Players(5);
      setTeam2Players(5);
      setTeam1BatsFirst(true);
      setOversLimit(10);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Permanently delete all saved match files and scores? This action cannot be undone.')) {
      setHistory([]);
      setExpandedMatchId(null);
    }
  };

  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const handleDeleteMatch = (id: string) => {
    if (window.confirm('Delete this match record?')) {
      setHistory((prev) => prev.filter((m) => m.id !== id));
    }
  };

  // Setup Card Interactions
  const handleRandomizeTeamNames = () => {
    const list = [...RANDOM_NAMES];
    const randomIndex1 = Math.floor(Math.random() * list.length);
    const name1 = list.splice(randomIndex1, 1)[0];
    const randomIndex2 = Math.floor(Math.random() * list.length);
    const name2 = list[randomIndex2];

    setTeam1Name(name1);
    setTeam2Name(name2);
  };

  const handleCoinTossFlip = () => {
    setIsTossing(true);
    setTossResult(null);
    setTossWinner(null);
    setTossDecisionPending(false);

    // simulate 1.2s flip
    setTimeout(() => {
      const isTeam1Winner = Math.random() < 0.5;
      const winner = isTeam1Winner ? (team1Name.trim() || 'Vipers') : (team2Name.trim() || 'Vikings');
      
      setCoinSide(isTeam1Winner ? 'T1' : 'T2');
      setTossWinner(winner);
      setTossDecisionPending(true);
      setIsTossing(false);
    }, 1200);
  };

  const handleTossDecision = (decision: 'Bat' | 'Bowl') => {
    if (!tossWinner) return;

    if (tossWinner === (team1Name.trim() || 'Vipers')) {
      setTeam1BatsFirst(decision === 'Bat');
    } else {
      setTeam1BatsFirst(decision === 'Bowl');
    }

    setTossResult(`${tossWinner} won the Toss & elected to ${decision === 'Bat' ? 'Bat' : 'Bowl'} first!`);
    setTossDecisionPending(false);
  };

  // Start active game scorer
  const handleStartMatch = () => {
    const freshMatch: MatchRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      team1: {
        name: team1Name.trim() || 'Vipers',
        playersCount: team1Players,
        isBattingFirst: team1BatsFirst,
        playersList: team1PlayersList
      },
      team2: {
        name: team2Name.trim() || 'Vikings',
        playersCount: team2Players,
        isBattingFirst: !team1BatsFirst,
        playersList: team2PlayersList
      },
      oversLimit: oversLimit,
      settings: settings,
      strikerMode: strikerMode,
      innings: [
        {
          battingTeam: team1BatsFirst ? team1Name : team2Name,
          bowlingTeam: team1BatsFirst ? team2Name : team1Name,
          runs: 0,
          wickets: 0,
          balls: [],
          isComplete: false
        }
      ],
      winner: '',
      winDetail: ''
    };

    setActiveMatch(freshMatch);
  };

  // Ball event recorder hook
  const handleRecordBall = (inningIndex: number, ball: any) => {
    if (!activeMatch) return;
    const copied = { ...activeMatch };
    copied.innings = [...copied.innings];
    const previousInning = copied.innings[inningIndex];
    
    // Pure calculation of runs, wickets and adding the ball
    const newBalls = [...previousInning.balls, ball];
    const totalRuns = newBalls.reduce((sum, b) => sum + b.run + b.extraRun, 0);
    const totalWickets = newBalls.filter(b => b.type === 'wicket').length;
    
    copied.innings[inningIndex] = {
      ...previousInning,
      balls: newBalls,
      runs: totalRuns,
      wickets: totalWickets
    };
    // update state through copying to trigger references
    setActiveMatch(copied);
  };

  const handleUndoBall = (inningIndex: number) => {
    if (!activeMatch) return;
    const copied = { ...activeMatch };
    copied.innings = [...copied.innings];
    const previousInning = copied.innings[inningIndex];
    if (previousInning.balls.length === 0) return;
    
    const newBalls = previousInning.balls.slice(0, -1);
    const totalRuns = Math.max(0, newBalls.reduce((sum, b) => sum + b.run + b.extraRun, 0));
    const totalWickets = Math.max(0, newBalls.filter(b => b.type === 'wicket').length);
    
    copied.innings[inningIndex] = {
      ...previousInning,
      balls: newBalls,
      runs: totalRuns,
      wickets: totalWickets
    };
    setActiveMatch(copied);
  };

  // Complete Match & Save history
  const handleCompleteMatch = (winner: string, winDetail: string, finalInnings: InningState[]) => {
    if (!activeMatch) return;

    const completedRecord: MatchRecord = {
      ...activeMatch,
      innings: finalInnings,
      winner: winner,
      winDetail: winDetail
    };

    setHistory((prev) => [completedRecord, ...prev]);
    setActiveMatch(null); // delete active
    setActiveTab('history'); // switch to summary view
  };

  const handleUpdateActiveMatch = (updatedMatch: MatchRecord) => {
    setActiveMatch(updatedMatch);
  };

  const handleCancelMatch = () => {
    setActiveMatch(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] transition-colors flex flex-col justify-between">
      
      {/* Scrollable body content */}
      <div className="flex-1 overflow-y-auto pb-8">
        
        {/* MATCH TIMEOUT SETUP AND MATCH VIEW CONTAINER */}
        {activeTab === 'match' && (
          <>
            {activeMatch ? (
              <LiveMatchScorer
                activeMatch={activeMatch}
                settings={settings}
                onRecordBall={handleRecordBall}
                onUndoBall={handleUndoBall}
                onCompleteMatch={handleCompleteMatch}
                onCancelMatch={handleCancelMatch}
                onUpdateActiveMatch={handleUpdateActiveMatch}
              />
            ) : (
              <div className="max-w-md mx-auto px-4 py-6 space-y-6">
                
                {/* Visual Header inspired by Bold Typography */}
                <div className="text-center md:text-left mt-4 border-b border-white/10 pb-4">
                  <span className="text-[10px] uppercase tracking-[0.4em] text-[#f97316] font-bold mb-1.5 block italic font-mono">
                    Match Initiation
                  </span>
                  <h1 className="text-4xl font-black italic tracking-tighter uppercase text-[#F5F5F5]">
                    Score Card
                  </h1>
                </div>

                {/* Setup Big Interactive Card in Brutalist slate style */}
                <div className="bg-[#121212] border border-white/10 p-5 space-y-5 rounded-none shadow-none">
                  
                  {/* First Row: Avatars & VS Symbol */}
                  <div className="flex items-center justify-between px-2">
                    {/* Left circle avatar replaced by sharp block */}
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="w-16 h-16 bg-[#181818] border border-white/20 text-[#F5F5F5] text-xl font-black rounded-none flex items-center justify-center font-mono shadow-inner"
                    >
                      {team1Name ? team1Name.slice(0, 2).toUpperCase() : 'T1'}
                    </motion.div>

                    {/* VS Center illustration */}
                    <div className="relative">
                      <div className="italic font-black text-[#f97316] text-3xl font-mono select-none tracking-tighter">
                        VS
                      </div>
                    </div>

                    {/* Right circle avatar replaced by sharp block */}
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="w-16 h-16 bg-[#181818] border border-white/20 text-[#F5F5F5] text-xl font-black rounded-none flex items-center justify-center font-mono shadow-inner"
                    >
                      {team2Name ? team2Name.slice(0, 2).toUpperCase() : 'T2'}
                    </motion.div>
                  </div>

                  {/* Second Row: Team Names Inputs & Randomizer Dice */}
                  <div className="grid grid-cols-7 items-center gap-2">
                    <input
                      type="text"
                      value={team1Name}
                      onChange={(e) => setTeam1Name(e.target.value)}
                      placeholder="Home Team"
                      className="col-span-3 bg-[#0A0A0A] border border-white/10 rounded-none px-3 py-3 text-center text-xs text-[#F5F5F5] font-bold tracking-wider uppercase focus:outline-none focus:border-[#f97316] font-mono transition-colors"
                    />
                    
                    <div className="col-span-1 flex justify-center">
                      <button
                        onClick={handleRandomizeTeamNames}
                        title="Randomize team names"
                        className="p-2.5 rounded-none border border-white/20 hover:bg-[#1C1C1C] active:scale-95 transition-all text-[#F5F5F5] bg-transparent shadow-none"
                      >
                        <Dices className="w-5 h-5 text-[#f97316]" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={team2Name}
                      onChange={(e) => setTeam2Name(e.target.value)}
                      placeholder="Away Team"
                      className="col-span-3 bg-[#0A0A0A] border border-white/10 rounded-none px-3 py-3 text-center text-xs text-[#F5F5F5] font-bold tracking-wider uppercase focus:outline-none focus:border-[#f97316] font-mono transition-colors"
                    />
                  </div>

                  {/* Third Row: Players count selectors */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Left Counter */}
                    <div className="bg-[#0A0A0A] rounded-none p-3.5 flex items-center justify-between border border-white/10">
                      <button
                        onClick={() => setTeam1Players((p) => Math.max(1, p - 1))}
                        className="w-8 h-8 rounded-none bg-[#121212] border border-white/10 hover:bg-neutral-800 transition-colors flex items-center justify-center text-white font-bold active:scale-90 select-none font-mono"
                      >
                        -
                      </button>
                      <div className="text-center">
                        <span className="text-sm font-black text-white font-mono">{team1Players}</span>
                        <p className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5 font-mono">Players</p>
                      </div>
                      <button
                        onClick={() => setTeam1Players((p) => Math.min(11, p + 1))}
                        className="w-8 h-8 rounded-none bg-[#121212] border border-white/10 hover:bg-neutral-800 transition-colors flex items-center justify-center text-white font-bold active:scale-90 select-none font-mono"
                      >
                        +
                      </button>
                    </div>

                    {/* Right Counter */}
                    <div className="bg-[#0A0A0A] rounded-none p-3.5 flex items-center justify-between border border-white/10">
                      <button
                        onClick={() => setTeam2Players((p) => Math.max(1, p - 1))}
                        className="w-8 h-8 rounded-none bg-[#121212] border border-white/10 hover:bg-neutral-800 transition-colors flex items-center justify-center text-white font-bold active:scale-90 select-none font-mono"
                      >
                        -
                      </button>
                      <div className="text-center">
                        <span className="text-sm font-black text-white font-mono">{team2Players}</span>
                        <p className="text-[10px] text-neutral-500 uppercase tracking-wider mt-0.5 font-mono">Players</p>
                      </div>
                      <button
                        onClick={() => setTeam2Players((p) => Math.min(11, p + 1))}
                        className="w-8 h-8 rounded-none bg-[#121212] border border-white/10 hover:bg-neutral-800 transition-colors flex items-center justify-center text-white font-bold active:scale-90 select-none font-mono"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  {/* Interactive Toss System */}
                  <div className="space-y-3.5 border-t border-white/5 pt-4 font-mono select-none">
                    <span className="text-[9px] uppercase tracking-[0.3em] text-[#f97316] font-black italic block">
                      🪙 Coin Toss System
                    </span>

                    <div className="bg-[#0A0A0A] p-4 border border-white/5 flex flex-col items-center justify-center space-y-4">
                      {/* Coins Sides Reference labels */}
                      <div className="flex items-center justify-between w-full px-2 text-[9px] uppercase tracking-wider text-neutral-400">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3.5 h-3.5 rounded-none bg-[#f97316] flex items-center justify-center text-black font-black text-[8px]">A</span>
                          <span className="truncate max-w-[80px]">{team1Name}: <strong className="text-white">[{team1Name.charAt(0).toUpperCase() || '1'}]</strong></span>
                        </div>
                        <span className="text-neutral-600 font-bold">VS</span>
                        <div className="flex items-center gap-1.5">
                          <span className="truncate max-w-[80px]">{team2Name}: <strong className="text-white">[{team2Name.charAt(0).toUpperCase() || '2'}]</strong></span>
                          <span className="w-3.5 h-3.5 rounded-none bg-[#1c1c1c] border border-white/10 flex items-center justify-center text-neutral-400 font-bold text-[8px]">B</span>
                        </div>
                      </div>

                      {/* 3D Animated Coin itself */}
                      <div className="relative flex items-center justify-center py-2">
                        <motion.button
                          onClick={handleCoinTossFlip}
                          disabled={isTossing}
                          animate={isTossing ? { rotateY: 360 * 4, scale: [1, 1.15, 1] } : { rotateY: 0 }}
                          transition={{ duration: 1.2, ease: "easeInOut" }}
                          className="w-16 h-16 rounded-full border-2 border-[#f97316] bg-gradient-to-br from-[#1c1c1c] to-[#0a0a0a] flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.15)] focus:outline-none relative hover:border-white transition-all cursor-pointer"
                        >
                          {/* Inner gold concentric circle */}
                          <div className="absolute inset-1 rounded-full border border-[#f97316]/30 flex items-center justify-center">
                            {isTossing ? (
                              <Coins className="w-6 h-6 text-[#f97316] animate-pulse" />
                            ) : coinSide ? (
                              <span className="text-xl font-black text-white tracking-tighter">
                                {coinSide === 'T1' ? (team1Name.charAt(0).toUpperCase() || '1') : (team2Name.charAt(0).toUpperCase() || '2')}
                              </span>
                            ) : (
                              <span className="text-xs font-black text-[#f97316]">TOSS</span>
                            )}
                          </div>
                        </motion.button>
                      </div>

                      {/* Info / Action label */}
                      {!isTossing && !tossDecisionPending && (
                        <button
                          onClick={handleCoinTossFlip}
                          className="text-[9px] font-black uppercase tracking-widest text-[#f97316] hover:text-white px-4 py-1.5 border border-white/10 bg-transparent hover:bg-neutral-900 transition-colors"
                        >
                          {coinSide ? 'Toss Coin Again' : 'Flip Coin To Decide'}
                        </button>
                      )}

                      {isTossing && (
                        <span className="text-[9px] uppercase tracking-widest text-orange-400 font-bold animate-pulse">
                          Coin is flipping...
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Toss Result Banner and Decision Selector */}
                  <AnimatePresence mode="wait">
                    {tossDecisionPending && tossWinner && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="bg-[#1C120C]/90 border border-[#f97316]/40 p-4 space-y-3.5 font-mono text-center rounded-none shadow-none"
                      >
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest text-[#f97316] font-black">
                            🏆 TOSS WINNER
                          </span>
                          <h4 className="text-xs font-black uppercase text-white truncate max-w-full">
                            {tossWinner}
                          </h4>
                          <p className="text-[9px] text-neutral-400 uppercase tracking-widest">
                            Choose decision batting/bowling first:
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 select-none">
                          <button
                            onClick={() => handleTossDecision('Bat')}
                            className="text-[10px] font-black uppercase tracking-wider py-3 px-2 bg-[#f97316] text-black hover:bg-orange-400 transition-all rounded-none"
                          >
                            🏏 Bat First
                          </button>
                          <button
                            onClick={() => handleTossDecision('Bowl')}
                            className="text-[10px] font-black uppercase tracking-wider py-3 px-2 bg-[#181818] text-[#f97316] border border-[#f97316]/30 hover:bg-neutral-900 transition-all rounded-none"
                          >
                            ⚾ Bowl First
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {!tossDecisionPending && tossResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-[#1C120C]/80 border border-[#f97316]/30 text-[10px] text-orange-400 p-3.5 rounded-none flex items-center justify-center gap-1.5 font-bold uppercase tracking-widest text-center select-all font-mono"
                      >
                        <Sparkles className="w-4 h-4 text-[#f97316] shrink-0" />
                        <span>{tossResult}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Manual Bats First Override Selector */}
                  <div className="grid grid-cols-2 gap-2 font-mono text-[9px] bg-[#0d0d0d] p-3 border border-white/5 select-none uppercase tracking-wider">
                    <span className="text-neutral-500 font-bold flex items-center gap-1">
                      📢 Selected Batting First:
                    </span>
                    <div className="flex gap-1 justify-end items-center">
                      <button
                        onClick={() => setTeam1BatsFirst(true)}
                        className={`px-2 py-1 text-[8px] font-black border transition-colors ${
                          team1BatsFirst
                            ? 'bg-[#f97316] text-black border-[#f97316]'
                            : 'bg-transparent text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {team1Name.slice(0, 10) || 'T1'}
                      </button>
                      <button
                        onClick={() => setTeam1BatsFirst(false)}
                        className={`px-2 py-1 text-[8px] font-black border transition-colors ${
                          !team1BatsFirst
                            ? 'bg-[#f97316] text-black border-[#f97316]'
                            : 'bg-transparent text-neutral-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {team2Name.slice(0, 10) || 'T2'}
                      </button>
                    </div>
                  </div>

                  {/* Manual Players Roster Section */}
                  <div className="space-y-2.5 border-t border-white/5 pt-4 font-mono">
                    <button
                      onClick={() => setShowRosterSetup(!showRosterSetup)}
                      className="w-full flex items-center justify-between text-[10px] font-black uppercase tracking-wider py-2.5 px-3 bg-[#181818] text-[#f97316] border border-white/10 hover:bg-neutral-800 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        📝 Manual Squad Rosters ({team1PlayersList.length} vs {team2PlayersList.length})
                      </span>
                      <span className="text-neutral-400 font-sans">{showRosterSetup ? '▲' : '▼'}</span>
                    </button>

                    {showRosterSetup && (
                      <div className="grid grid-cols-2 gap-4 bg-[#0A0A0A] p-3 border border-white/5 max-h-60 overflow-y-auto">
                        {/* Team 1 Squad */}
                        <div className="space-y-2">
                          <span className="text-[9px] uppercase tracking-widest text-[#f97316] font-black italic block">
                            {team1Name || 'Team 1'}
                          </span>
                          <div className="space-y-1.5">
                            {team1PlayersList.map((player, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <span className="text-neutral-500 text-[9px] w-3.5 text-right font-mono">{idx + 1}</span>
                                <input
                                  type="text"
                                  value={player}
                                  onChange={(e) => {
                                    const updated = [...team1PlayersList];
                                    updated[idx] = e.target.value;
                                    setTeam1PlayersList(updated);
                                  }}
                                  placeholder={`Player ${idx + 1}`}
                                  className="bg-[#121212] border border-white/10 rounded-none px-1.5 py-1 text-white focus:outline-none focus:border-[#f97316] text-[10px] uppercase tracking-wide w-full font-mono"
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Team 2 Squad */}
                        <div className="space-y-2">
                          <span className="text-[9px] uppercase tracking-widest text-[#f97316] font-black italic block">
                            {team2Name || 'Team 2'}
                          </span>
                          <div className="space-y-1.5">
                            {team2PlayersList.map((player, idx) => (
                              <div key={idx} className="flex items-center gap-1">
                                <span className="text-neutral-500 text-[9px] w-3.5 text-right font-mono">{idx + 1}</span>
                                <input
                                  type="text"
                                  value={player}
                                  onChange={(e) => {
                                    const updated = [...team2PlayersList];
                                    updated[idx] = e.target.value;
                                    setTeam2PlayersList(updated);
                                  }}
                                  placeholder={`Player ${idx + 1}`}
                                  className="bg-[#121212] border border-white/10 rounded-none px-1.5 py-1 text-white focus:outline-none focus:border-[#f97316] text-[10px] uppercase tracking-wide w-full font-mono"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Striker Mode Options */}
                  <div className="space-y-2.5 border-t border-white/5 pt-4 font-mono">
                    <span className="text-[9px] uppercase tracking-widest text-[#f97316] font-black italic block">
                      Striker System Mode
                    </span>
                    <div className="grid grid-cols-2 gap-2 select-none">
                      <button
                        onClick={() => setStrikerMode('single')}
                        className={`text-[10px] font-black uppercase tracking-wider py-3.5 px-2.5 rounded-none transition-all ${
                          strikerMode === 'single'
                            ? 'bg-[#f97316] text-black font-black'
                            : 'bg-[#181818] text-neutral-400 border border-white/10 hover:text-white'
                        }`}
                      >
                        Single Striker
                      </button>
                      <button
                        onClick={() => setStrikerMode('double')}
                        className={`text-[10px] font-black uppercase tracking-wider py-3.5 px-2.5 rounded-none transition-all ${
                          strikerMode === 'double'
                            ? 'bg-[#f97316] text-black font-black'
                            : 'bg-[#181818] text-neutral-400 border border-white/10 hover:text-white'
                        }`}
                      >
                        Double Striker
                      </button>
                    </div>
                    <p className="text-[9px] text-neutral-500 uppercase tracking-widest leading-relaxed font-mono">
                      {strikerMode === 'single' 
                        ? 'Single: Only one batsman active on pitch. No swapping strikers.' 
                        : 'Double: Traditional two-batsmen system with striker rotations.'}
                    </p>
                  </div>

                </div>

                {/* Overs Selector Section Card in Brutalist slate theme */}
                <div className="bg-[#121212] border border-white/10 rounded-none p-5 shadow-none flex flex-col items-center">
                  <span className="text-[10px] uppercase font-black tracking-[0.4em] text-[#f97316] mb-3 block italic font-mono">
                    Overs
                  </span>
                  
                  <div className="flex items-center justify-between w-full max-w-[240px]">
                    <button
                      onClick={() => setOversLimit((ov) => Math.max(1, ov - 1))}
                      className="w-10 h-10 rounded-none bg-[#0A0A0A] hover:bg-neutral-800 border border-white/10 text-white font-black text-lg flex items-center justify-center active:scale-95 transition-all font-mono"
                    >
                      -
                    </button>
                    <span className="text-3xl font-black text-[#F5F5F5] font-mono">
                      {oversLimit}
                    </span>
                    <button
                      onClick={() => setOversLimit((ov) => Math.min(50, ov + 1))}
                      className="w-10 h-10 rounded-none bg-[#0A0A0A] hover:bg-neutral-800 border border-white/10 text-white font-black text-lg flex items-center justify-center active:scale-95 transition-all font-mono"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Advanced Setting Button & Start Match Panel */}
                <div className="flex items-center justify-between pt-2 gap-4">
                  
                  {/* Advanced settings button */}
                  <button
                    onClick={() => setShowAdvancedSetupModal(true)}
                    className="flex items-center gap-1.5 text-xs text-[#F5F5F5]/80 hover:text-white font-black uppercase tracking-widest focus:outline-none font-mono"
                  >
                    <CogIcon className="w-4 h-4 text-[#f97316]" />
                    Advanced
                  </button>

                  {/* Primary Start match button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartMatch}
                    className="flex-1 max-w-[220px] bg-[#f97316] text-black font-black py-4 px-5 rounded-none flex items-center justify-center gap-2 shadow-none text-xs tracking-widest uppercase hover:bg-white transition-colors"
                  >
                    <Play className="w-4 h-4 fill-black" /> Start Match
                  </motion.button>

                </div>

                 {/* Setup Modal */}
                <AnimatePresence>
                  {showAdvancedSetupModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAdvancedSetupModal(false)}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                      />
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="relative w-full max-w-sm bg-[#121212] border border-white/10 p-6 shadow-none z-10 rounded-none"
                      >
                        <h3 className="text-sm font-black text-[#F5F5F5] uppercase tracking-wider border-b border-white/10 pb-3 mb-4 flex items-center gap-1.5 font-mono">
                          ⚙️ Regulations
                        </h3>

                        {/* Config selectors */}
                        <div className="space-y-4 text-xs font-mono">
                          {/* Wides customized */}
                          <div className="flex justify-between items-center bg-[#0A0A0A] p-3 rounded-none border border-white/5">
                            <div>
                              <p className="font-bold text-neutral-200">Penalty for Wides</p>
                              <p className="text-[9px] text-orange-500 uppercase tracking-wider italic">Score per wide extra</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => updateSettings({ widesValue: Math.max(1, settings.widesValue - 1) })}
                                className="w-7 h-7 bg-[#121212] text-white border border-white/10 rounded-none text-center font-bold font-sans hover:bg-neutral-800"
                              >
                                -
                              </button>
                              <span className="w-6 text-center font-bold font-mono text-white">{settings.widesValue}</span>
                              <button
                                onClick={() => updateSettings({ widesValue: Math.min(5, settings.widesValue + 1) })}
                                className="w-7 h-7 bg-[#121212] text-white border border-white/10 rounded-none text-center font-bold font-sans hover:bg-neutral-800"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* No-Balls customized */}
                          <div className="flex justify-between items-center bg-[#0A0A0A] p-3 rounded-none border border-white/5">
                            <div>
                              <p className="font-bold text-neutral-200">Penalty for No-Balls</p>
                              <p className="text-[9px] text-orange-500 uppercase tracking-wider italic">Score per noball extra</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => updateSettings({ noBallsValue: Math.max(1, settings.noBallsValue - 1) })}
                                className="w-7 h-7 bg-[#121212] text-white border border-white/10 rounded-none text-center font-bold font-sans hover:bg-neutral-800"
                              >
                                -
                              </button>
                              <span className="w-6 text-center font-bold font-mono text-white">{settings.noBallsValue}</span>
                              <button
                                onClick={() => updateSettings({ noBallsValue: Math.min(5, settings.noBallsValue + 1) })}
                                className="w-7 h-7 bg-[#121212] text-white border border-white/10 rounded-none text-center font-bold font-sans hover:bg-neutral-800"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Quick tip text */}
                          <div className="text-[10px] text-neutral-400 leading-relaxed flex gap-1.5 p-1">
                            <Info className="w-4 h-4 text-[#f97316] shrink-0" />
                            <span>These rule changes directly affect run calculations once matches begin. Defaults can be restored inside Settings.</span>
                          </div>
                        </div>

                        <button
                          onClick={() => setShowAdvancedSetupModal(false)}
                          className="w-full mt-6 bg-[#f97316] text-black font-black py-3.5 rounded-none text-xs tracking-widest uppercase hover:bg-white transition-colors"
                        >
                          Confirm & Save
                        </button>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

              </div>
            )}
          </>
        )}

        {/* COMPONENT RENDER PIPELINE */}
        {activeTab === 'history' && (
          <HistoryTab
            history={history}
            onClearAll={handleClearHistory}
            onDeleteMatch={handleDeleteMatch}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            updateSettings={updateSettings}
            onResetDefaults={handleResetDefaults}
            onClearHistory={handleClearHistory}
          />
        )}

      </div>

      {/* SOLID STRIP BOTTOM NAVIGATION DOCK */}
      <div className="fixed bottom-0 left-0 right-0 w-full bg-[#0E0E0E] border-t border-white/10 px-4 z-40">
        <div className="max-w-md mx-auto h-16 flex items-center justify-between select-none relative font-mono">
          
          {/* History Pill Tab */}
          <button
            onClick={() => {
              if (activeMatch) {
                if (window.confirm('A match is currently active! Switch tab to view history?')) {
                  setActiveTab('history');
                }
              } else {
                setActiveTab('history');
              }
            }}
            className="flex-1 h-full flex items-center justify-center relative cursor-pointer"
          >
            {activeTab === 'history' ? (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute inset-y-1 inset-x-2 bg-[#f97316] rounded-none -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            ) : null}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 ${activeTab === 'history' ? 'text-black font-black' : 'text-neutral-400 hover:text-white'}`}>
              <History className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider">History</span>
            </div>
          </button>

          {/* Central Active Scorer Tab Button */}
          <button
            onClick={() => setActiveTab('match')}
            className="flex-1 h-full flex items-center justify-center relative cursor-pointer"
          >
            {activeTab === 'match' ? (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute inset-y-1 inset-x-2 bg-[#f97316] rounded-none -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            ) : null}
            <div className={`flex items-center gap-2 px-3 py-1.5 ${activeTab === 'match' ? 'text-black font-black' : 'text-neutral-400 hover:text-white'}`}>
              <div className="relative shrink-0">
                <Dices className="w-5 h-5" />
                {activeMatch && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-none border border-black animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider">{activeMatch ? 'Live' : 'Start'}</span>
            </div>
          </button>

          {/* Settings Tab Button */}
          <button
            onClick={() => {
              if (activeMatch) {
                if (window.confirm('A match is currently active! Switch tab to config settings?')) {
                  setActiveTab('settings');
                }
              } else {
                setActiveTab('settings');
              }
            }}
            className="flex-1 h-full flex items-center justify-center relative cursor-pointer"
          >
            {activeTab === 'settings' ? (
              <motion.div
                layoutId="active-tab-indicator"
                className="absolute inset-y-1 inset-x-2 bg-[#f97316] rounded-none -z-10"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            ) : null}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 ${activeTab === 'settings' ? 'text-black font-black' : 'text-neutral-400 hover:text-white'}`}>
              <CogIcon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider">Config</span>
            </div>
          </button>

        </div>
      </div>

    </div>
  );
}
