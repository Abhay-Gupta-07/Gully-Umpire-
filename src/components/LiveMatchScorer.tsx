import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Undo,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle,
  ChevronRight,
  TrendingUp,
  X,
  Plus,
  Users,
  Target,
  ArrowRightLeft,
  Calendar,
  Sparkles,
  Award
} from 'lucide-react';
import { MatchRecord, BallRecord, BallType, MatchSettings } from '../types';

interface LiveMatchScorerProps {
  activeMatch: MatchRecord;
  settings: MatchSettings;
  onRecordBall: (inningIndex: number, ball: BallRecord) => void;
  onUndoBall: (inningIndex: number) => void;
  onCompleteMatch: (winner: string, winDetail: string, finalInnings: any[]) => void;
  onCancelMatch: () => void;
  onUpdateActiveMatch: (updatedMatch: MatchRecord) => void;
}

export default function LiveMatchScorer({
  activeMatch,
  settings,
  onRecordBall,
  onUndoBall,
  onCompleteMatch,
  onCancelMatch,
  onUpdateActiveMatch
}: LiveMatchScorerProps) {
  // We have 2 possible innings. Find the current active inning index.
  const [currentInningIdx, setCurrentInningIdx] = useState(0);

  const team1List = activeMatch.team1.playersList || [];
  const team2List = activeMatch.team2.playersList || [];

  const initialBattingList = activeMatch.team1.isBattingFirst ? team1List : team2List;
  const initialBowlingList = activeMatch.team1.isBattingFirst ? team2List : team1List;

  // Active Batsmen state
  const [striker, setStriker] = useState(() => initialBattingList[0] || 'Batsman 1');
  const [nonStriker, setNonStriker] = useState(() => initialBattingList[1] || 'Batsman 2');
  const [currentBowler, setCurrentBowler] = useState(() => initialBowlingList[0] || 'Bowler 1');

  // Next batsmen numbers for automatic name generations
  const [nextBatsmanNumber, setNextBatsmanNumber] = useState(() => {
    const currentInning = activeMatch.innings[0];
    const wickets = currentInning ? currentInning.wickets || 0 : 0;
    return wickets + 3;
  });
  const [nextBowlerNumber, setNextBowlerNumber] = useState(() => {
    const currentInning = activeMatch.innings[0];
    if (currentInning && currentInning.balls.length > 0) {
      const bowlersUsed = Array.from(new Set(currentInning.balls.map(b => b.bowler)));
      return bowlersUsed.length + 1;
    }
    return 2;
  });

  // Wicket type select state
  const [wTypeSelectorOpen, setWTypeSelectorOpen] = useState(false);

  // Exit trigger custom confirmation
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Match complete celebrate trigger
  const [matchDone, setMatchDone] = useState(false);
  const [matchDoneWinner, setMatchDoneWinner] = useState('');
  const [matchDoneDetail, setMatchDoneDetail] = useState('');

  const currentInning = activeMatch.innings[currentInningIdx];
  const isSecondInnings = currentInningIdx === 1;

  const renamePlayer = (oldName: string, newName: string) => {
    if (!newName || !newName.trim() || oldName === newName.trim()) return;
    const trimmedNewName = newName.trim();

    const updatedMatch = { ...activeMatch };
    let found = false;

    if (updatedMatch.team1.playersList) {
      const idx = updatedMatch.team1.playersList.indexOf(oldName);
      if (idx !== -1) {
        updatedMatch.team1 = {
          ...updatedMatch.team1,
          playersList: [...updatedMatch.team1.playersList]
        };
        updatedMatch.team1.playersList[idx] = trimmedNewName;
        found = true;
      }
    }

    if (!found && updatedMatch.team2.playersList) {
      const idx = updatedMatch.team2.playersList.indexOf(oldName);
      if (idx !== -1) {
        updatedMatch.team2 = {
          ...updatedMatch.team2,
          playersList: [...updatedMatch.team2.playersList]
        };
        updatedMatch.team2.playersList[idx] = trimmedNewName;
      }
    }

    // Rename player in balls recorded so far in all innings
    updatedMatch.innings = updatedMatch.innings.map(inn => {
      const hasPlayer = inn.balls.some(b => b.batsman === oldName || b.bowler === oldName);
      if (!hasPlayer) return inn;
      return {
        ...inn,
        balls: inn.balls.map(b => {
          const updatedBall = { ...b };
          if (b.batsman === oldName) updatedBall.batsman = trimmedNewName;
          if (b.bowler === oldName) updatedBall.bowler = trimmedNewName;
          if (b.wicket && b.wicket.playerOut === oldName) {
            updatedBall.wicket = { ...b.wicket, playerOut: trimmedNewName };
          }
          return updatedBall;
        })
      };
    });

    onUpdateActiveMatch(updatedMatch);

    if (striker === oldName) {
      setStriker(trimmedNewName);
    }
    if (nonStriker === oldName) {
      setNonStriker(trimmedNewName);
    }
    if (currentBowler === oldName) {
      setCurrentBowler(trimmedNewName);
    }
  };

  const addPlayerToSquad = (isBattingTeam: boolean) => {
    const targetTeamName = isBattingTeam ? currentInning.battingTeam : currentInning.bowlingTeam;
    const newPlayerName = prompt(`Enter player name to add to ${targetTeamName} squad:`);
    if (!newPlayerName || !newPlayerName.trim()) return;
    const trimmed = newPlayerName.trim();

    const updatedMatch = { ...activeMatch };

    const isTeam1Batting = activeMatch.team1.name === currentInning.battingTeam;
    const targetTeamKey = isBattingTeam
      ? (isTeam1Batting ? 'team1' : 'team2')
      : (isTeam1Batting ? 'team2' : 'team1');

    const currentSquadList = updatedMatch[targetTeamKey].playersList || [];
    if (currentSquadList.includes(trimmed)) {
      alert("This player already exists in the squad!");
      return;
    }

    const updatedTeam = {
      ...updatedMatch[targetTeamKey],
      playersList: [...currentSquadList, trimmed],
      playersCount: (updatedMatch[targetTeamKey].playersCount || 0) + 1
    };

    updatedMatch[targetTeamKey] = updatedTeam;

    onUpdateActiveMatch(updatedMatch);

    if (isBattingTeam) {
      const role = confirm(`Set ${trimmed} as current active Striker? (Click Cancel for Non-Striker or later substitution)`);
      if (role) {
        setStriker(trimmed);
      } else {
        const setNS = confirm(`Set ${trimmed} as current active Runner (Non-Striker)?`);
        if (setNS) {
          setNonStriker(trimmed);
        }
      }
    } else {
      const setBowler = confirm(`Set ${trimmed} as currently active Bowler?`);
      if (setBowler) {
        setCurrentBowler(trimmed);
      }
    }
  };

  const battingList = currentInningIdx === 0 ? initialBattingList : initialBowlingList;
  const bowlingList = currentInningIdx === 0 ? initialBowlingList : initialBattingList;

  // Track scores for batsmen in the current inning
  const getBatsmanStats = (name: string) => {
    let runs = 0;
    let balls = 0;
    let fours = 0;
    let sixes = 0;

    currentInning.balls.forEach((ball) => {
      if (ball.batsman === name) {
        if (ball.type === 'normal') {
          runs += ball.run;
          balls += 1;
          if (ball.run === 4) fours += 1;
          if (ball.run === 6) sixes += 1;
        } else if (ball.type === 'bye' || ball.type === 'legbye') {
          balls += 1;
        } else if (ball.type === 'noball') {
          runs += ball.run; // runs scored off no-balls count towards batsman
        } else if (ball.type === 'wicket') {
          balls += 1;
        }
      }
    });

    return { runs, balls, fours, sixes };
  };

  const getBowlerStats = (name: string) => {
    let runs = 0;
    let legalBalls = 0;
    let wickets = 0;

    currentInning.balls.forEach((ball) => {
      if (ball.bowler === name) {
        runs += ball.run + ball.extraRun;
        if (ball.type !== 'wide' && ball.type !== 'noball') {
          legalBalls += 1;
        }
        if (ball.type === 'wicket' && ball.wicket && ball.wicket.type !== 'runout') {
          wickets += 1; // run-out is not bowler's wicket
        }
      }
    });

    const overs = Math.floor(legalBalls / 6) + '.' + (legalBalls % 6);
    return { runs, overs, wickets, legalBalls };
  };

  // Helper to determine status labels for Batting squad
  const getPlayerBattingStatus = (playerName: string) => {
    const isCurrentlyStriker = striker === playerName;
    const isCurrentlyNonStriker = activeMatch.strikerMode !== 'single' && nonStriker === playerName;

    if (isCurrentlyStriker) {
      return { status: 'Striker', label: '★ BATTING' };
    }
    if (isCurrentlyNonStriker) {
      return { status: 'Non-Striker', label: 'BATTING' };
    }

    // Check if player got out
    const wicketBall = currentInning.balls.find(
      (b) => b.type === 'wicket' && b.wicket && b.wicket.playerOut === playerName
    );
    if (wicketBall) {
      return { status: 'Out', label: `OUT (${wicketBall.wicket?.type || 'dismissed'})` };
    }

    return { status: 'YetToBat', label: 'YET TO BAT' };
  };

  // Total runs score, wickets, overs for current inning calculated dynamically
  const totalRuns = Math.max(0, currentInning.balls.reduce((sum, b) => sum + b.run + b.extraRun, 0));
  const totalWickets = Math.max(0, currentInning.balls.filter((b) => b.type === 'wicket').length);
  const legalBallsInOver = currentInning.balls.filter(b => b.type !== 'wide' && b.type !== 'noball').length;
  const totalOversCompleted = Math.floor(legalBallsInOver / 6) + '.' + (legalBallsInOver % 6);
  const currentOverBalls = currentInning.balls.slice(Math.floor(legalBallsInOver / 6) * 6);

  // Maximum wickets
  const maxWickets = activeMatch.strikerMode === 'single'
    ? (currentInningIdx === 0 ? activeMatch.team1.playersCount : activeMatch.team2.playersCount)
    : (currentInningIdx === 0 ? activeMatch.team1.playersCount - 1 : activeMatch.team2.playersCount - 1);

  // CRR
  const totalOversFloat = legalBallsInOver / 6;
  const crr = totalOversFloat > 0 ? (totalRuns / totalOversFloat).toFixed(2) : '0.00';

  // Target & Chase calculations for 2nd innings
  const firstInningRuns = isSecondInnings ? activeMatch.innings[0].runs : 0;
  const targetToWin = firstInningRuns + 1;
  const runsNeeded = targetToWin - totalRuns;
  const ballsRemaining = (activeMatch.oversLimit * 6) - legalBallsInOver;
  const rrr = ballsRemaining > 0 ? ((runsNeeded / ballsRemaining) * 6).toFixed(2) : '0.00';

  // check if match / innings should complete on mounting or modifying score
  useEffect(() => {
    // Check 1: TARGET REACHED in 2nd innings
    if (isSecondInnings && totalRuns >= targetToWin) {
      triggerMatchComplete(activeMatch.team2.name, `${activeMatch.team2.name} won by ${activeMatch.team2.playersCount - totalWickets} wickets!`);
    }
    // Check 2: ALL OUT in 2nd innings
    else if (isSecondInnings && totalWickets >= maxWickets) {
      if (totalRuns === firstInningRuns) {
        triggerMatchComplete('Tie', 'Tie Match!');
      } else if (totalRuns < firstInningRuns) {
        triggerMatchComplete(activeMatch.team1.name, `${activeMatch.team1.name} won by ${firstInningRuns - totalRuns} runs!`);
      }
    }
    // Check 3: OVERS FINISHED in 2nd innings
    else if (isSecondInnings && legalBallsInOver >= activeMatch.oversLimit * 6) {
      if (totalRuns === firstInningRuns) {
        triggerMatchComplete('Tie', 'Tie Match!');
      } else if (totalRuns < firstInningRuns) {
        triggerMatchComplete(activeMatch.team1.name, `${activeMatch.team1.name} won by ${firstInningRuns - totalRuns} runs!`);
      }
    }
    // Check 4: ALL OUT in 1st innings
    else if (!isSecondInnings && totalWickets >= maxWickets) {
      transitionToSecondInnings();
    }
    // Check 5: OVERS FINISHED in 1st innings
    else if (!isSecondInnings && legalBallsInOver >= activeMatch.oversLimit * 6) {
      transitionToSecondInnings();
    }
  }, [totalRuns, totalWickets, legalBallsInOver, currentInningIdx]);

  const transitionToSecondInnings = () => {
    // Save first inning complete state
    currentInning.isComplete = true;

    // Create 2nd inning outline inside parent or just toggle index if pre-created
    if (activeMatch.innings.length < 2) {
      activeMatch.innings.push({
        battingTeam: activeMatch.team1.isBattingFirst ? activeMatch.team2.name : activeMatch.team1.name,
        bowlingTeam: activeMatch.team1.isBattingFirst ? activeMatch.team1.name : activeMatch.team2.name,
        runs: 0,
        wickets: 0,
        balls: [],
        isComplete: false
      });
    }

    const nextBattingList = activeMatch.team1.isBattingFirst ? team2List : team1List;
    const nextBowlingList = activeMatch.team1.isBattingFirst ? team1List : team2List;

    // Reset batsman names
    setStriker(nextBattingList[0] || 'Chaser Batsman 1');
    setNonStriker(nextBattingList[1] || 'Chaser Batsman 2');
    setCurrentBowler(nextBowlingList[0] || 'Bowler A');
    setNextBatsmanNumber(3);
    setNextBowlerNumber(2);
    setCurrentInningIdx(1);
  };

  const triggerMatchComplete = (winner: string, detail: string) => {
    setMatchDoneWinner(winner);
    setMatchDoneDetail(detail);
    setMatchDone(true);
  };

  const handleSaveAndExit = () => {
    onCompleteMatch(matchDoneWinner, matchDoneDetail, activeMatch.innings);
  };

  // Helper to append a ball
  const recordBall = (run: number, type: BallType, extraRun: number = 0, wicketType?: any) => {
    const isLegalBall = type !== 'wide' && type !== 'noball';

    let ballWicket = null;
    if (type === 'wicket' && wicketType) {
      ballWicket = {
        type: wicketType,
        playerOut: striker // assume striker gets out by default on legal wicket
      };
    }

    const newBall: BallRecord = {
      run,
      extraRun,
      type,
      wicket: ballWicket,
      batsman: striker,
      bowler: currentBowler
    };

    onRecordBall(currentInningIdx, newBall);

    // Update active inning balls array so that dynamic stats update locally instantly
    currentInning.balls.push(newBall);

    // Force reactive re-render
    setCurrentInningIdx(currentInningIdx);

    // Swap strikers if runs scored is odd (1 or 3 runs off bat)
    if (activeMatch.strikerMode !== 'single' && isLegalBall && (run === 1 || run === 3)) {
      swapStriker();
    }

    // Auto trigger new batsman if out
    if (type === 'wicket') {
      if (totalWickets < maxWickets) {
        const battingList = currentInningIdx === 0
          ? (activeMatch.team1.isBattingFirst ? team1List : team2List)
          : (activeMatch.team1.isBattingFirst ? team2List : team1List);
        const nextPlayerName = battingList[nextBatsmanNumber - 1] || `Batsman ${nextBatsmanNumber}`;
        setStriker(nextPlayerName);
        setNextBatsmanNumber(nextBatsmanNumber + 1);
      }
    }

    // End of over check - prompt user to change bowler if legalBallsInOver % 6 === 5
    const upcomingBalls = currentInning.balls.filter(b => b.type !== 'wide' && b.type !== 'noball').length;
    if (isLegalBall && upcomingBalls % 6 === 0) {
      // Over finished, swap striker/non-striker as they cross over
      if (activeMatch.strikerMode !== 'single') {
        swapStriker();
      }
      
      const bowlingList = currentInningIdx === 0
        ? (activeMatch.team1.isBattingFirst ? team2List : team1List)
        : (activeMatch.team1.isBattingFirst ? team1List : team2List);
      const nextBowlerName = bowlingList[(nextBowlerNumber - 1) % bowlingList.length] || `Bowler ${nextBowlerNumber}`;
      // Auto change bowler name or prompt
      setCurrentBowler(nextBowlerName);
      setNextBowlerNumber(nextBowlerNumber + 1);
    }
  };

  const swapStriker = () => {
    const temp = striker;
    setStriker(nonStriker);
    setNonStriker(temp);
  };

  const handleRunClick = (runs: number) => {
    recordBall(runs, 'normal', 0);
  };

  const handleWideClick = () => {
    // wide gives 1 run penalty + whatever batsman runs (normally 1 extra run total. If settings state custom, we fetch widesValue)
    const widePenalty = settings.widesEnabled ? settings.widesValue : 1;
    recordBall(0, 'wide', widePenalty);
  };

  const handleNoBallClick = () => {
    const nbPenalty = settings.noBallsEnabled ? settings.noBallsValue : 1;
    recordBall(0, 'noball', nbPenalty);
  };

  const handleByeClick = () => {
    // 1 bye run adds to score, counts as a legal ball
    recordBall(1, 'bye', 0);
  };

  const handleLegByeClick = () => {
    // 1 legbye run adds to score, counts as legal ball
    recordBall(1, 'legbye', 0);
  };

  const handleWicketDismiss = (type: any) => {
    setWTypeSelectorOpen(false);
    recordBall(0, 'wicket', 0, type);
  };

  const undoLastBall = () => {
    if (currentInning.balls.length === 0) return;
    
    // pop ball
    const lastBall = currentInning.balls.pop();
    if (!lastBall) return;

    // reverse state elements
    const isLegalBall = lastBall.type !== 'wide' && lastBall.type !== 'noball';
    if (activeMatch.strikerMode !== 'single' && isLegalBall && (lastBall.run === 1 || lastBall.run === 3)) {
      swapStriker();
    }

    if (lastBall.type === 'wicket') {
      setStriker(lastBall.batsman);
      setNextBatsmanNumber(prev => Math.max(3, prev - 1));
    }

    // check if it was over crossover to revert bowler and striker exchange
    const totalLegals = currentInning.balls.filter(b => b.type !== 'wide' && b.type !== 'noball').length;
    if (isLegalBall && (totalLegals + 1) % 6 === 0) {
      if (activeMatch.strikerMode !== 'single') {
        swapStriker();
      }
      setCurrentBowler(lastBall.bowler);
      setNextBowlerNumber(prev => Math.max(2, prev - 1));
    }

    onUndoBall(currentInningIdx);
    setCurrentInningIdx(currentInningIdx); // reactive hack
  };  return (
    <div className="max-w-6xl mx-auto px-4 py-5 space-y-5 pb-24 font-sans text-[#F5F5F5]">
      
      {/* Top Header Row with dynamic details in Bold Typography style */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mt-2">
        <span className="text-xs bg-[#121212] border border-white/10 text-[#f97316] font-black uppercase tracking-widest px-3.5 py-2 rounded-none inline-flex items-center gap-1.5 font-mono">
          <span className="w-2 h-2 bg-[#f97316] rounded-none animate-pulse" />
          {isSecondInnings ? '2nd Innings' : '1st Innings'}
        </span>
         <button
          onClick={() => setShowExitConfirm(true)}
          className="text-xs font-black uppercase tracking-widest text-red-500 hover:text-red-400 px-3.5 py-2 rounded-none border border-red-500/10 hover:border-red-500/35 bg-transparent active:scale-95 transition-all flex items-center gap-1 font-mono"
        >
          <X className="w-4 h-4" /> Exit
        </button>
      </div>

      {/* Responsive dashboard layout with sidebar for scorecard & available bowlers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Column: Recording console & scoreboards. Spans 2/3 space on large screens */}
        <div className="lg:col-span-2 space-y-5">
          
          {/* Main Score Board Screen (Deep Dark Elegant Dashboard) */}
          <div className="bg-[#121212] text-white rounded-none p-5 shadow-none border border-white/10 relative overflow-hidden space-y-4">

            {/* Dynamic Target Chase Details in 2nd Inning */}
            {isSecondInnings && (
              <div className="flex justify-between items-center bg-[#181818] p-3 rounded-none border border-white/10 text-[10px] uppercase font-mono tracking-wider text-neutral-300 font-bold mb-3">
                <span className="flex items-center gap-1">
                  <Target className="w-4 h-4 text-rose-500" /> Target: <b className="text-white text-xs">{targetToWin}</b>
                </span>
                <span className="text-[#f97316] font-mono font-black">
                  Need {runsNeeded} Runs Off {ballsRemaining} Balls
                </span>
              </div>
            )}

            {/* Batting Team and Current Score */}
            <div className="flex justify-between items-baseline pt-2">
              <div>
                <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2 uppercase italic font-sans animate-fade-in">
                  {currentInning.battingTeam}
                </h2>
                <p className="text-[10px] text-neutral-400 font-mono mt-0.5 uppercase tracking-wider">
                  Overs: {totalOversCompleted} / {activeMatch.oversLimit}
                </p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black tracking-tighter font-mono text-[#f97316]">
                  {totalRuns} <span className="text-2xl text-[#F5F5F5] font-light">/</span> {totalWickets}
                </div>
                <p className="text-[9px] text-[#f97316]/85 font-mono font-bold mt-0.5 uppercase tracking-widest">
                  CRR: {crr} {isSecondInnings && ` | RRR: ${rrr}`}
                </p>
              </div>
            </div>

            {/* Active Batsmen and Bowler roster selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/10 pt-4 text-xs font-mono">
              
              {/* Batsmen Selection columns */}
              <div className="space-y-4 sm:border-r sm:border-white/10 sm:pr-4">
                <p className="text-[10px] font-black text-[#f97316] uppercase tracking-widest font-mono pb-1 border-b border-white/5">
                  Select Active Batsmen
                </p>
                
                {(() => {
                  const outPlayers = currentInning.balls
                    .filter(b => b.type === 'wicket' && b.wicket)
                    .map(b => b.wicket!.playerOut);
                  const availableBatsmenForStriker = battingList.filter(p => !outPlayers.includes(p));
                  const availableBatsmenForNonStriker = battingList.filter(p => !outPlayers.includes(p));

                  return (
                    <div className="space-y-4">
                      {/* Striker Selector dropdown */}
                      <div className="space-y-1">
                        <span className="text-[9px] text-[#f97316] uppercase tracking-widest font-bold block">★ Striker (On Strike)</span>
                        <div className="flex gap-1.5 items-center">
                          <select
                            value={striker}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === nonStriker && activeMatch.strikerMode !== 'single') {
                                setNonStriker(striker);
                              }
                              setStriker(val);
                            }}
                            className="bg-[#0A0A0A] text-white border border-white/10 hover:border-white/20 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:border-[#f97316] font-mono uppercase tracking-wider w-full cursor-pointer"
                          >
                            {!availableBatsmenForStriker.includes(striker) && (
                              <option value={striker}>{striker}</option>
                            )}
                            {availableBatsmenForStriker.map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              const newName = prompt("Enter Custom Striker Name:", striker);
                              if (newName && newName.trim()) {
                                renamePlayer(striker, newName);
                              }
                            }}
                            className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-neutral-400 hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-bold shrink-0"
                            title="Rename player"
                          >
                            ✎
                          </button>
                          <button
                            onClick={() => addPlayerToSquad(true)}
                            className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-[#f97316] hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-black shrink-0"
                            title="Add Player to batting squad"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-0.5">
                          <span>Runs scored:</span>
                          <span className="font-bold text-white">
                            {getBatsmanStats(striker).runs} <span className="text-neutral-500">({getBatsmanStats(striker).balls})</span>
                          </span>
                        </div>
                      </div>

                      {/* Non Striker Selector dropdown */}
                      {activeMatch.strikerMode === 'single' ? (
                        <div className="border border-white/5 bg-[#0a0a0a] p-2.5 text-[9px] uppercase tracking-wider text-rose-500 font-mono text-center">
                          ⚡ SINGLE STRIKER ACTIVE
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1 border-t border-white/5">
                          <div className="space-y-1">
                            <span className="text-[9px] text-neutral-400 uppercase tracking-widest font-bold block">Runner (Non-Striker)</span>
                            <div className="flex gap-1.5 items-center">
                              <select
                                value={nonStriker}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === striker) {
                                    setStriker(nonStriker);
                                  }
                                  setNonStriker(val);
                                }}
                                className="bg-[#0A0A0A] text-white border border-white/10 hover:border-white/20 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:border-[#f97316] font-mono uppercase tracking-wider w-full cursor-pointer"
                              >
                                {!availableBatsmenForNonStriker.includes(nonStriker) && (
                                  <option value={nonStriker}>{nonStriker}</option>
                                )}
                                {availableBatsmenForNonStriker.map((p) => (
                                  <option key={p} value={p}>{p}</option>
                                ))}
                              </select>
                              <button
                                onClick={() => {
                                  const newName = prompt("Enter Custom Non-Striker Name:", nonStriker);
                                  if (newName && newName.trim()) {
                                    renamePlayer(nonStriker, newName);
                                  }
                                }}
                                className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-neutral-400 hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-bold shrink-0"
                                title="Rename player"
                              >
                                ✎
                              </button>
                              <button
                                onClick={() => addPlayerToSquad(true)}
                                className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-[#f97316] hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-black shrink-0"
                                title="Add Player to batting squad"
                              >
                                +
                              </button>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-0.5">
                              <span>Runs scored:</span>
                              <span className="font-bold text-neutral-300">
                                {getBatsmanStats(nonStriker).runs} <span className="text-neutral-500">({getBatsmanStats(nonStriker).balls})</span>
                              </span>
                            </div>
                          </div>

                          {/* Swap strikers */}
                          <button
                            onClick={swapStriker}
                            className="flex items-center gap-1.5 text-[10px] text-[#f97316] hover:text-white font-black uppercase tracking-widest bg-transparent hover:bg-neutral-800 border border-white/10 px-2.5 py-1 rounded-none transition-colors mt-1 font-mono w-full justify-center"
                          >
                            <ArrowRightLeft className="w-3 h-3" /> Swap striker
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

              </div>

              {/* Bowler Stats Selection Column */}
              <div className="space-y-4 sm:pl-4">
                <p className="text-[10px] font-black text-[#f97316] uppercase tracking-widest font-mono pb-1 border-b border-white/5">
                  Select Active Bowler
                </p>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-[9px] text-neutral-400 uppercase tracking-widest font-bold block">Active Bowler</span>
                    <div className="flex gap-1.5 items-center">
                      <select
                        value={currentBowler}
                        onChange={(e) => setCurrentBowler(e.target.value)}
                        className="bg-[#0A0A0A] text-white border border-white/10 hover:border-white/20 rounded-none px-2 py-1.5 text-xs focus:outline-none focus:border-[#f97316] font-mono uppercase tracking-wider w-full cursor-pointer"
                      >
                        {!bowlingList.includes(currentBowler) && (
                          <option value={currentBowler}>{currentBowler}</option>
                        )}
                        {bowlingList.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          const newName = prompt("Enter Custom Bowler Name:", currentBowler);
                          if (newName && newName.trim()) {
                            renamePlayer(currentBowler, newName);
                          }
                        }}
                        className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-neutral-400 hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-bold shrink-0"
                        title="Rename Bowler"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => addPlayerToSquad(false)}
                        className="px-2.5 py-1.5 bg-[#181818] border border-white/10 text-[#f97316] hover:text-white hover:border-[#f97316] transition-colors font-mono text-xs font-black shrink-0"
                        title="Add Bowler to bowling squad"
                      >
                        +
                      </button>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-1">
                      <span>Overs bowled:</span>
                      <span className="font-bold text-white">
                        {getBowlerStats(currentBowler).overs}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-neutral-400">
                      <span>Runs & Wickets:</span>
                      <span className="font-bold text-rose-500">
                        {getBowlerStats(currentBowler).wickets}W - {getBowlerStats(currentBowler).runs}R
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Current Over Balls summary */}
            <div className="border-t border-white/10 pt-3 flex items-center justify-between text-xs">
              <span className="text-[10px] text-neutral-400 font-mono font-black uppercase tracking-wider">This Over:</span>
              <div className="flex gap-1.5 flex-wrap justify-end">
                {currentOverBalls.length === 0 ? (
                  <span className="text-[10px] text-slate-600 italic">No balls bowled in this over</span>
                ) : (
                  currentOverBalls.map((b, idx) => {
                    let badgeColor = 'bg-[#1C1C1C] text-neutral-300 border border-white/10';
                    let label = `${b.run}`;

                    if (b.type === 'wicket') {
                      badgeColor = 'bg-red-600 text-white font-bold';
                      label = 'W';
                    } else if (b.type === 'wide') {
                      badgeColor = 'bg-amber-500/20 text-orange-400 border border-orange-500/20';
                      label = b.run > 0 ? `${b.run}Wd` : 'Wd';
                    } else if (b.type === 'noball') {
                      badgeColor = 'bg-pink-500/20 text-pink-400 border border-pink-500/20';
                      label = b.run > 0 ? `${b.run}Nb` : 'NB';
                    } else if (b.type === 'bye') {
                      badgeColor = 'bg-blue-500/20 text-blue-400 border border-blue-500/20';
                      label = `${b.run}B`;
                    } else if (b.type === 'legbye') {
                      badgeColor = 'bg-teal-500/20 text-teal-400 border border-teal-500/20';
                      label = `${b.run}Lb`;
                    } else {
                      if (b.run === 4) badgeColor = 'bg-white text-black font-black';
                      if (b.run === 6) badgeColor = 'bg-[#f97316] text-black font-black';
                    }

                    return (
                      <span
                        key={idx}
                        className={`w-6 h-6 rounded-none flex items-center justify-center text-[10px] font-mono ${badgeColor}`}
                      >
                        {label}
                      </span>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Runs console grid */}
          <div className="bg-[#121212] border border-white/10 rounded-none p-5 shadow-none space-y-5">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#f97316] font-mono">
              Record Run Off Bat
            </h3>
            
            {/* Runs circles list */}
            <div className="grid grid-cols-6 gap-2">
              {[0, 1, 2, 3, 4, 6].map((rValue) => {
                let colorClasses = 'bg-[#0A0A0A] text-white hover:bg-neutral-800';
                if (rValue === 4) colorClasses = 'bg-white text-black font-black border-none hover:bg-[#f97316]';
                if (rValue === 6) colorClasses = 'bg-[#f97316] text-[#0a0a0a] font-black border-none hover:bg-white';

                return (
                  <motion.button
                    key={rValue}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleRunClick(rValue)}
                    className={`aspect-square rounded-none flex flex-col items-center justify-center text-sm font-black shadow-none transition-all border border-white/10 ${colorClasses}`}
                  >
                    <span className="font-mono text-base">{rValue}</span>
                    <span className="text-[7px] text-neutral-500 font-mono tracking-wider uppercase">
                      {rValue === 4 || rValue === 6 ? 'Bd' : 'Runs'}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Extras & Wicket Options console row */}
            <div className="border-t border-white/10 pt-4 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-[#f97316] font-mono">
                Extras & Dismissal
              </h3>

              <div className="flex flex-wrap gap-2 font-mono">
                {/* Wide button */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleWideClick}
                  className="flex-1 min-w-[70px] bg-[#0a0a0a] text-white font-bold py-2.5 px-3 rounded-none border border-white/10 text-xs text-center"
                >
                  WD
                  <p className="text-[8px] text-amber-500 uppercase tracking-widest font-normal mt-0.5">Wide +1</p>
                </motion.button>

                {/* No-ball button */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNoBallClick}
                  className="flex-1 min-w-[70px] bg-[#0a0a0a] text-white font-bold py-2.5 px-3 rounded-none border border-white/10 text-xs text-center"
                >
                  NB
                  <p className="text-[8px] text-pink-500 uppercase tracking-widest font-normal mt-0.5">No-Ball +1</p>
                </motion.button>

                {/* Optional Byes & LegByes */}
                {settings.byesEnabled && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleByeClick}
                    className="flex-1 min-w-[70px] bg-[#0a0a0a] text-white font-bold py-2.5 px-3 rounded-none border border-white/10 text-xs text-center"
                  >
                    BYE
                    <p className="text-[8px] text-blue-500 uppercase tracking-widest font-normal mt-0.5">Bye +1</p>
                  </motion.button>
                )}

                {settings.legByesEnabled && (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLegByeClick}
                    className="flex-1 min-w-[70px] bg-[#0a0a0a] text-white font-bold py-2.5 px-3 rounded-none border border-white/10 text-xs text-center"
                  >
                    LB
                    <p className="text-[8px] text-teal-400 uppercase tracking-widest font-normal mt-0.5">LegBye +1</p>
                  </motion.button>
                )}

                {/* Undo button */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={undoLastBall}
                  disabled={currentInning.balls.length === 0}
                  className="flex-1 min-w-[70px] bg-[#0a0a0a] text-neutral-400 font-bold py-2.5 px-3 rounded-none border border-white/10 text-xs flex flex-col items-center justify-center disabled:opacity-30"
                >
                  <Undo className="w-3.5 h-3.5 text-orange-500" />
                  <p className="text-[8px] text-neutral-500 uppercase tracking-widest font-normal mt-0.5">Undo</p>
                </motion.button>

                {/* WICKET button */}
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setWTypeSelectorOpen(true)}
                  className="w-full bg-red-600 hover:bg-white hover:text-black text-white font-black py-4 px-4 rounded-none text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-none transition-colors"
                >
                  OUT / Dismissal
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Dynamic statistics widgets populated based on squad lists */}
        <div className="space-y-5">
          
          {/* Batting Team Players Scorecard listing */}
          <div className="bg-[#121212] border border-white/10 p-4 space-y-3 font-mono">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-[10px] font-black text-[#f97316] uppercase tracking-widest">
                📋 {currentInning.battingTeam} SCORECARD
              </span>
              <button
                onClick={() => addPlayerToSquad(true)}
                className="text-[9px] border border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316] hover:text-black py-0.5 px-2 font-mono font-bold uppercase transition-all flex items-center gap-1 active:scale-95"
              >
                + ADD BATSMAN
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px] uppercase border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-500 font-bold">
                    <th className="py-1.5">Player</th>
                    <th className="py-1.5 text-center">R(B)</th>
                    <th className="py-1.5 text-center font-normal">4s/6s</th>
                    <th className="py-1.5 text-right font-medium">SR</th>
                  </tr>
                </thead>
                <tbody>
                  {battingList.map((player) => {
                    const stats = getBatsmanStats(player);
                    const statusInfo = getPlayerBattingStatus(player);
                    
                    let statusColor = 'text-neutral-300';
                    let statusLabelColor = 'text-neutral-500';
                    
                    if (statusInfo.status.startsWith('Striker') || statusInfo.status === 'Non-Striker') {
                      statusColor = 'text-[#f97316] font-bold';
                      statusLabelColor = 'text-green-400 font-bold animate-pulse';
                    } else if (statusInfo.status === 'Out') {
                      statusColor = 'text-neutral-500 line-through';
                      statusLabelColor = 'text-red-500 font-bold';
                    } else {
                      statusColor = 'text-neutral-400';
                      statusLabelColor = 'text-neutral-500';
                    }

                    const sr = stats.balls > 0 ? ((stats.runs / stats.balls) * 100).toFixed(1) : '0.0';

                    return (
                      <tr key={player} className="border-b border-white/5 hover:bg-white/5 group">
                        <td className="py-2.5">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-bold tracking-tight ${statusColor}`}>
                                {player}
                              </span>
                              <button
                                onClick={() => {
                                  const newName = prompt(`Rename ${player}:`, player);
                                  if (newName && newName.trim()) {
                                    renamePlayer(player, newName);
                                  }
                                }}
                                className="opacity-0 group-hover:opacity-100 text-[#f97316] transition-opacity cursor-pointer text-[10px]"
                                title={`Rename ${player}`}
                              >
                                ✎
                              </button>
                            </div>
                            <span className={`text-[8px] tracking-wide uppercase ${statusLabelColor}`}>
                              {statusInfo.label}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 text-center text-white font-mono font-bold">
                          {stats.runs} <span className="text-[9px] text-neutral-500 font-normal">({stats.balls})</span>
                        </td>
                        <td className="py-2.5 text-center text-neutral-400 font-mono">
                          {stats.fours} / {stats.sixes}
                        </td>
                        <td className="py-2.5 text-right text-neutral-400 font-mono">
                          {sr}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Opponent Bowling lists of overs completed & runners economizer */}
          <div className="bg-[#121212] border border-white/10 p-4 space-y-3 font-mono border-t-2 border-t-[#f97316]">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-[10px] font-black text-[#f97316] uppercase tracking-widest">
                ⚾ {currentInning.bowlingTeam} BOWLING
              </span>
              <button
                onClick={() => addPlayerToSquad(false)}
                className="text-[9px] border border-[#f97316]/30 text-[#f97316] hover:bg-[#f97316] hover:text-black py-0.5 px-2 font-mono font-bold uppercase transition-all flex items-center gap-1 active:scale-95"
              >
                + ADD BOWLER
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px] uppercase border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-500 font-bold">
                    <th className="py-1.5 overflow-hidden text-ellipsis">Bowler</th>
                    <th className="py-1.5 text-center">Overs</th>
                    <th className="py-1.5 text-center">W-R</th>
                    <th className="py-1.5 text-right font-medium">Econ</th>
                  </tr>
                </thead>
                <tbody>
                  {bowlingList.map((player) => {
                    const stats = getBowlerStats(player);
                    const economy = stats.legalBalls > 0 ? ((stats.runs / (stats.legalBalls / 6))).toFixed(2) : '0.00';
                    const isCurrent = currentBowler === player;

                    return (
                      <tr key={player} className={`border-b border-white/5 hover:bg-white/5 group ${isCurrent ? 'bg-[#f97316]/5 border-l-2 border-[#f97316]' : ''}`}>
                        <td className="py-2.5 pl-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-bold tracking-tight ${isCurrent ? 'text-[#f97316]' : 'text-neutral-100'}`}>
                              {player} {isCurrent && '⚡'}
                            </span>
                            <button
                              onClick={() => {
                                const newName = prompt(`Rename ${player}:`, player);
                                if (newName && newName.trim()) {
                                  renamePlayer(player, newName);
                                }
                              }}
                              className="opacity-0 group-hover:opacity-100 text-[#f97316] transition-opacity cursor-pointer text-[10px]"
                              title={`Rename ${player}`}
                            >
                              ✎
                            </button>
                          </div>
                          <span className="block text-[8px] text-neutral-500 uppercase tracking-widest">
                            {isCurrent ? 'ACTIVE BOWLER' : 'AVAILABLE'}
                          </span>
                        </td>
                        <td className="py-2.5 text-center text-white font-mono font-bold">
                          {stats.overs}
                        </td>
                        <td className="py-2.5 text-center text-rose-500 font-mono font-bold">
                          {stats.wickets}W <span className="text-neutral-500 font-normal">-</span> {stats.runs}R
                        </td>
                        <td className="py-2.5 text-right text-neutral-400 font-mono">
                          {economy}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* DISMISSAL TYPE SELECTOR MODAL */}
      <AnimatePresence>
        {wTypeSelectorOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWTypeSelectorOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 rounded-none p-6 shadow-none z-10 font-mono"
            >
              <h3 className="text-xs font-black text-rose-500 uppercase tracking-widest border-b border-white/10 pb-3 mb-4 flex items-center gap-1.5 font-mono">
                🔴 Dismissal Type : {striker}
              </h3>
              
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'bowled', label: 'Bowled' },
                  { id: 'caught', label: 'Caught' },
                  { id: 'lbw', label: 'LBW' },
                  { id: 'runout', label: 'Run Out' },
                  { id: 'stumped', label: 'Stumped' },
                  { id: 'hitwicket', label: 'Hit Wicket' },
                  { id: 'other', label: 'Other' }
                ].map((dt) => (
                  <button
                    key={dt.id}
                    onClick={() => handleWicketDismiss(dt.id)}
                    className="bg-[#0A0A0A] hover:bg-neutral-800 text-white font-black p-3 rounded-none text-[10px] text-center border border-white/10 font-mono uppercase tracking-wider transition-colors"
                  >
                    {dt.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setWTypeSelectorOpen(false)}
                className="w-full mt-4 py-3 bg-[#1C1C1C] border border-white/10 text-neutral-400 font-bold rounded-none text-xs hover:bg-[#2A2A2A] transition-colors font-mono uppercase tracking-wider"
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GAME COMPLETE SUMMARY / CELEBRATION SCREEN OVERLAY */}
      <AnimatePresence>
        {matchDone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            {/* Celebration Details Card */}
            <motion.div
              initial={{ scale: 0.9, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 rounded-none p-6 shadow-none text-center space-y-6 z-10 font-mono"
            >
              <div className="space-y-4">
                <div className="relative inline-block">
                  <div className="w-14 h-14 bg-amber-500/10 text-amber-500 rounded-none border border-amber-500/20 flex items-center justify-center mx-auto text-2xl font-black">
                    🏆
                  </div>
                  <Sparkles className="absolute -top-1 -right-1 text-yellow-400 w-4 h-4 animate-spin shrink-0" />
                </div>
                <div>
                  <h3 className="text-xs font-black tracking-widest text-[#F5F5F5] uppercase font-mono">Match Completed!</h3>
                  <p className="text-xs text-orange-400 font-black mt-1 font-mono tracking-widest uppercase">
                    {matchDoneWinner === 'Tie' ? 'MATCH TIED' : `${matchDoneWinner} VICTORIOUS`}
                  </p>
                </div>
              </div>

              {/* Score Recap Card */}
              <div className="bg-[#0A0A0A] rounded-none p-4 border border-white/10 space-y-3">
                <p className="text-[9px] text-neutral-500 font-mono font-black uppercase tracking-widest">Score Recap</p>
                
                {/* Score Inning 1 */}
                <div className="flex justify-between items-center text-xs text-neutral-300 font-mono uppercase tracking-wider">
                  <span className="font-bold">{activeMatch.innings[0].battingTeam}</span>
                  <span className="font-mono text-white font-black text-rose-500">
                    {activeMatch.innings[0].runs}/{activeMatch.innings[0].wickets}
                  </span>
                </div>

                {/* Score Inning 2 */}
                {activeMatch.innings[1] && (
                  <div className="flex justify-between items-center text-xs text-neutral-300 font-mono uppercase tracking-wider">
                    <span className="font-bold">{activeMatch.innings[1].battingTeam}</span>
                    <span className="font-mono text-white font-black text-[#f97316]">
                      {activeMatch.innings[1].runs}/{activeMatch.innings[1].wickets}
                    </span>
                  </div>
                )}

                <div className="border-t border-white/10 pt-3 text-[10px] text-[#f97316] font-black uppercase tracking-wider">
                  {matchDoneDetail}
                </div>
              </div>

              {/* Action */}
              <button
                onClick={handleSaveAndExit}
                className="w-full bg-[#f97316] text-black font-black py-4 rounded-none shadow-none text-xs font-mono tracking-widest uppercase hover:bg-white transition-colors"
              >
                SAVE MATCH & CONTINUE
              </button>
            </motion.div>
          </div>
        )}

        {/* Custom Exit Confirmation Modal */}
        {showExitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowExitConfirm(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 p-6 shadow-none z-10 rounded-none text-center space-y-5 font-mono"
            >
              <div className="space-y-2">
                <span className="text-2xl block">⚠️</span>
                <h3 className="text-xs font-black tracking-widest text-[#F5F5F5] uppercase">
                  Exit Current Match?
                </h3>
                <p className="text-[10px] text-neutral-400 leading-relaxed uppercase tracking-wider">
                  Unsaved scoring progress will be lost. Are you absolutely sure you want to exit this game?
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 select-none pt-2">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="text-[10px] font-black uppercase tracking-wider py-3 px-2.5 bg-[#181818] text-neutral-400 border border-white/10 hover:text-white rounded-none transition-colors"
                >
                  No, Continue
                </button>
                <button
                  onClick={() => {
                    setShowExitConfirm(false);
                    onCancelMatch();
                  }}
                  className="text-[10px] font-black uppercase tracking-wider py-3 px-2.5 bg-rose-600 text-white hover:bg-rose-700 rounded-none transition-colors border border-rose-600"
                >
                  Yes, Exit Game
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
