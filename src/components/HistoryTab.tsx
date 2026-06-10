import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ChevronDown, ChevronUp, Calendar, Trash, Activity } from 'lucide-react';
import { MatchRecord } from '../types';
import UmpireIllustration from './UmpireIllustration';

interface HistoryTabProps {
  history: MatchRecord[];
  onClearAll: () => void;
  onDeleteMatch: (id: string) => void;
}

export default function HistoryTab({ history, onClearAll, onDeleteMatch }: HistoryTabProps) {
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedMatchId(expandedMatchId === id ? null : id);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6 pb-24 text-[#F5F5F5]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white font-sans italic">
            History
          </h1>
          <p className="text-xs text-[#f97316] font-black uppercase tracking-widest font-mono mt-1">
            {history.length} Match{history.length !== 1 ? 'es' : ''} saved
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClearAll}
            title="Clear all matches"
            className="p-2.5 rounded-none text-neutral-400 hover:text-red-500 hover:bg-[#1C1C1C] border border-white/10 active:scale-95 transition-all"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* History List */}
      <AnimatePresence mode="popLayout">
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center pt-16 pb-8 px-4"
          >
            <UmpireIllustration />
            <p className="text-xs font-black uppercase tracking-widest text-[#f97316] mt-6 font-mono">
              No matches logged.
            </p>
            <p className="text-[10px] text-neutral-400 font-mono mt-2 max-w-xs leading-relaxed uppercase tracking-wider">
              Start scoring a new cricket match to preserve historic stats!
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {history.map((match) => {
              const isExpanded = expandedMatchId === match.id;
              
              // Extract initials
              const initials1 = match.team1.name.slice(0, 2).toUpperCase() || 'T1';
              const initials2 = match.team2.name.slice(0, 2).toUpperCase() || 'T2';

              // Calculate runs/overs/wickets for easy displaying
              const inning1 = match.innings[0];
              const inning2 = match.innings[1];

              const totalBallsInning1 = inning1?.balls.length || 0;
              const oversInning1 = Math.floor(totalBallsInning1 / 6) + '.' + (totalBallsInning1 % 6);
              
              const totalBallsInning2 = inning2?.balls.length || 0;
              const oversInning2 = Math.floor(totalBallsInning2 / 6) + '.' + (totalBallsInning2 % 6);

              return (
                <motion.div
                  key={match.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-[#121212] rounded-none border border-white/10 shadow-none overflow-hidden text-[#F5F5F5]"
                >
                  {/* Card Main Info */}
                  <div className="p-4 space-y-4">
                    {/* Top Row: Date, Overs info, and single delete */}
                    <div className="flex items-center justify-between text-xs text-neutral-400 font-mono">
                      <span className="flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                        <Calendar className="w-3.5 h-3.5 text-[#f97316]" />
                        {match.date}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded-none bg-[#0a0a09] border border-white/10 text-neutral-300 text-[9px] uppercase tracking-widest font-black">
                          {match.oversLimit} Overs
                        </span>
                        <button
                          onClick={() => onDeleteMatch(match.id)}
                          className="text-neutral-500 hover:text-red-500 transition-colors"
                          title="Delete match"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Team Versus Row */}
                    <div className="grid grid-cols-7 items-center gap-2">
                      {/* Team 1 Info */}
                      <div className="col-span-3 text-center space-y-2">
                        <div className="w-11 h-11 bg-neutral-900 text-white font-black rounded-none border border-white/10 flex items-center justify-center mx-auto text-xs font-mono">
                          {isFinite(parseInt(initials1)) ? 'T1' : initials1}
                        </div>
                        <p className="text-xs font-black text-white truncate font-mono uppercase tracking-wide" title={match.team1.name}>
                          {match.team1.name}
                        </p>
                        {inning1 && (
                          <div className="font-mono">
                            <span className="text-base font-black text-[#f97316]">
                              {inning1.runs}/{inning1.wickets}
                            </span>
                            <p className="text-[9px] uppercase text-neutral-500 tracking-wider">
                              ({oversInning1} Ov)
                            </p>
                          </div>
                        )}
                      </div>

                      {/* VS Sign */}
                      <div className="col-span-1 text-center justify-center flex">
                        <div className="italic font-black text-[#f97316] text-xs font-mono py-1">
                          VS
                        </div>
                      </div>

                      {/* Team 2 Info */}
                      <div className="col-span-3 text-center space-y-2">
                        <div className="w-11 h-11 bg-neutral-900 text-white font-black rounded-none border border-white/10 flex items-center justify-center mx-auto text-xs font-mono">
                          {isFinite(parseInt(initials2)) ? 'T2' : initials2}
                        </div>
                        <p className="text-xs font-black text-white truncate font-mono uppercase tracking-wide" title={match.team2.name}>
                          {match.team2.name}
                        </p>
                        {inning2 ? (
                          <div className="font-mono">
                            <span className="text-base font-black text-[#f97316]">
                              {inning2.runs}/{inning2.wickets}
                            </span>
                            <p className="text-[9px] uppercase text-neutral-500 tracking-wider">
                              ({oversInning2} Ov)
                            </p>
                          </div>
                        ) : (
                          <div className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">DNB</div>
                        )}
                      </div>
                    </div>

                    {/* Result and Toggle Expand */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-3">
                      <div className="bg-[#181818] border border-white/10 text-emerald-400 font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-none flex items-center gap-1.5 font-mono">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-none animate-pulse" />
                        {match.winner === 'Tie' ? 'Match Tied!' : match.winDetail}
                      </div>

                      <button
                        onClick={() => toggleExpand(match.id)}
                        className="text-xs text-orange-400 font-black uppercase tracking-widest flex items-center gap-1 hover:text-white transition-colors focus:outline-none font-mono"
                      >
                        {isExpanded ? (
                          <>Hide <ChevronUp className="w-3.5 h-3.5" /></>
                        ) : (
                          <>Logs <ChevronDown className="w-3.5 h-3.5" /></>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Ball-by-ball log */}
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="bg-[#0A0A0A] border-t border-white/10 overflow-hidden text-xs"
                    >
                      <div className="p-4 space-y-4">
                        <h4 className="font-black text-neutral-300 flex items-center gap-1.5 uppercase tracking-widest text-[10px] font-mono">
                          <Activity className="w-4 h-4 text-[#f97316]" /> Ball-by-Ball Summary
                        </h4>

                        {/* Innings Loops */}
                        {match.innings.map((inning, idx) => {
                          if (inning.balls.length === 0) return null;
                          return (
                            <div key={idx} className="space-y-2">
                              <p className="font-black text-[#f97316] font-mono text-[9px] uppercase tracking-widest">
                                Inning {idx + 1}: {inning.battingTeam}
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {inning.balls.map((ball, bIdx) => {
                                  // Color coding or tag text
                                  let bgClass = 'bg-[#1C1C1C] text-neutral-300 border border-white/10';
                                  let label = `${ball.run}`;
                                  
                                  if (ball.type === 'wicket') {
                                    bgClass = 'bg-red-600 text-white font-black';
                                    label = 'W';
                                  } else if (ball.type === 'wide') {
                                    bgClass = 'bg-amber-500/20 text-orange-400 border border-orange-500/20';
                                    label = ball.run > 0 ? `${ball.run}Wd` : 'Wd';
                                  } else if (ball.type === 'noball') {
                                    bgClass = 'bg-pink-500/20 text-pink-400 border border-pink-500/20';
                                    label = ball.run > 0 ? `${ball.run}Nb` : 'NB';
                                  } else if (ball.type === 'bye') {
                                    bgClass = 'bg-blue-500/20 text-blue-400 border border-blue-500/20';
                                    label = `${ball.run}B`;
                                  } else if (ball.type === 'legbye') {
                                    bgClass = 'bg-teal-500/20 text-teal-400 border border-teal-500/20';
                                    label = `${ball.run}Lb`;
                                  } else {
                                    if (ball.run === 4) bgClass = 'bg-white text-black font-black';
                                    if (ball.run === 6) bgClass = 'bg-[#f97316] text-black font-black';
                                  }

                                  return (
                                    <div
                                      key={bIdx}
                                      className="group relative flex flex-col items-center"
                                    >
                                      <span
                                        className={`w-7 h-7 rounded-none flex items-center justify-center font-mono text-[10px] cursor-help ${bgClass}`}
                                        title={`Batsman: ${ball.batsman}, Bowler: ${ball.bowler}`}
                                      >
                                        {label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
