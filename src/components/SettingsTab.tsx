import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Moon,
  Sun,
  RotateCcw,
  Accessibility,
  Disc,
  SquarePen,
  Star,
  ShieldAlert,
  X,
  Sparkles
} from 'lucide-react';
import { MatchSettings } from '../types';

interface SettingsTabProps {
  settings: MatchSettings;
  updateSettings: (s: Partial<MatchSettings>) => void;
  onResetDefaults: () => void;
  onClearHistory: () => void;
}

export default function SettingsTab({
  settings,
  updateSettings,
  onResetDefaults,
  onClearHistory
}: SettingsTabProps) {
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);
  
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [rated, setRated] = useState(false);

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackSent(false);
      setFeedbackText('');
      setFeedbackEmail('');
      setShowFeedbackModal(false);
    }, 2000);
  };

  const handleRateSubmit = () => {
    if (rating === 0) return;
    setRated(true);
    setTimeout(() => {
      setRated(false);
      setRating(0);
      setShowRateModal(false);
    }, 2000);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-8 pb-24 text-[#F5F5F5]">
      {/* Header */}
      <div className="border-b border-white/10 pb-4">
        <h1 className="text-3xl font-black uppercase tracking-tight text-white font-sans italic">
          Settings
        </h1>
        <p className="text-xs text-[#f97316] font-black uppercase tracking-widest font-mono mt-1">
          Configure game rules & preferences
        </p>
      </div>

      {/* General Section */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-[#f97316] font-mono">
          General
        </h3>
        <div className="bg-[#121212] border border-white/10 rounded-none p-2 shadow-none space-y-1 font-mono">
          {/* Theme Toggle */}
          <button
            onClick={() => updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })}
            className="w-full flex items-center justify-between p-3 flex-row hover:bg-neutral-800 transition-colors text-left rounded-none border border-transparent hover:border-white/5"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                {settings.theme === 'light' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-indigo-400" />}
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Theme Mode</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">
                  Currently: {settings.theme === 'light' ? 'Light' : 'Dark'}
                </p>
              </div>
            </div>
            <div className="w-12 h-6 flex items-center bg-[#070707] border border-white/10 rounded-none p-1 cursor-pointer">
              <div
                className={`w-4 h-4 rounded-none shadow-none transform transition-transform duration-200 ${
                  settings.theme === 'dark' ? 'translate-x-5 bg-[#f97316]' : 'translate-x-0 bg-white'
                }`}
              />
            </div>
          </button>

          {/* Reset to Defaults */}
          <button
            onClick={onResetDefaults}
            className="w-full flex items-center justify-between p-3 hover:bg-neutral-800 transition-colors text-left rounded-none border border-transparent hover:border-white/5 group"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-orange-400">
                <RotateCcw className="w-5 h-5 group-hover:rotate-45 transition-transform" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Reset to Defaults</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Restore all original values</p>
              </div>
            </div>
          </button>

          {/* Delete Match History */}
          <button
            onClick={onClearHistory}
            className="w-full flex items-center justify-between p-3 hover:bg-red-950/20 transition-colors text-left rounded-none border border-transparent hover:border-red-500/10 text-red-500"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-red-500/10 text-red-500">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-red-500">Clear Logs</p>
                <p className="text-[10px] text-red-400/80 uppercase tracking-wider mt-0.5">Permanently delete saved histories</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Default Runs Section */}
      <div className="space-y-4">
        <div className="flex flex-col">
          <h3 className="text-xs font-black uppercase tracking-widest text-[#f97316] font-mono">
            Default Regulations
          </h3>
          <p className="text-[10px] text-neutral-400 mt-1 uppercase tracking-wider font-mono">
            Adjust active metrics and score extras features
          </p>
        </div>

        <div className="bg-[#121212] border border-white/10 rounded-none p-2 shadow-none space-y-1 font-mono">
          {/* Wides */}
          <div className="flex items-center justify-between p-3 border border-transparent rounded-none">
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <Accessibility className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Wides Option</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">
                  Penalty: {settings.widesValue} Extra Run
                </p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ widesEnabled: !settings.widesEnabled })}
              className={`w-12 h-6 flex items-center border rounded-none p-1 cursor-pointer transition-colors ${
                settings.widesEnabled ? 'bg-[#f97316] border-[#f97316]' : 'bg-[#070707] border-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-none shadow-none transform transition-transform duration-200 ${
                  settings.widesEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>

          {/* No Balls */}
          <div className="flex items-center justify-between p-3 border-t border-white/5 rounded-none">
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <Accessibility className="w-5 h-5 transform rotate-90" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">No-Balls Option</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">
                  Penalty: {settings.noBallsValue} Extra Run
                </p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ noBallsEnabled: !settings.noBallsEnabled })}
              className={`w-12 h-6 flex items-center border rounded-none p-1 cursor-pointer transition-colors ${
                settings.noBallsEnabled ? 'bg-[#f97316] border-[#f97316]' : 'bg-[#070707] border-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-none shadow-none transform transition-transform duration-200 ${
                  settings.noBallsEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>

          {/* Byes */}
          <div className="flex items-center justify-between p-3 border-t border-white/5 rounded-none">
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <Disc className="w-5 h-5 text-[#f97316]" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Track Byes</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Enable Bye score button</p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ byesEnabled: !settings.byesEnabled })}
              className={`w-12 h-6 flex items-center border rounded-none p-1 cursor-pointer transition-colors ${
                settings.byesEnabled ? 'bg-[#f97316] border-[#f97316]' : 'bg-[#070707] border-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-none shadow-none transform transition-transform duration-200 ${
                  settings.byesEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>

          {/* Leg-Byes */}
          <div className="flex items-center justify-between p-3 border-t border-white/5 rounded-none">
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <Disc className="w-5 h-5 text-[#f97316]" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Track Leg-Byes</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Enable Leg bye button</p>
              </div>
            </div>
            <button
              onClick={() => updateSettings({ legByesEnabled: !settings.legByesEnabled })}
              className={`w-12 h-6 flex items-center border rounded-none p-1 cursor-pointer transition-colors ${
                settings.legByesEnabled ? 'bg-[#f97316] border-[#f97316]' : 'bg-[#070707] border-white/10'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-none shadow-none transform transition-transform duration-200 ${
                  settings.legByesEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-[#f97316] font-mono">
          About & Feedback
        </h3>
        <div className="bg-[#121212] border border-white/10 rounded-none p-2 shadow-none space-y-1 font-mono">
          {/* Send Feedback */}
          <button
            onClick={() => {
              setFeedbackSent(false);
              setShowFeedbackModal(true);
            }}
            className="w-full flex items-center justify-between p-3 hover:bg-neutral-800 transition-colors text-left rounded-none border border-transparent"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <SquarePen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Report & Feedback</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Share any issues or bugs</p>
              </div>
            </div>
          </button>

          {/* Rate App */}
          <button
            onClick={() => {
              setRated(false);
              setShowRateModal(true);
            }}
            className="w-full flex items-center justify-between p-3 hover:bg-neutral-800 transition-colors text-left rounded-none border border-transparent"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Rate Scorer</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Submit a quick user score</p>
              </div>
            </div>
          </button>

          {/* Privacy Policy */}
          <button
            onClick={() => setShowPrivacyModal(true)}
            className="w-full flex items-center justify-between p-3 hover:bg-neutral-800 transition-colors text-left rounded-none border border-transparent"
          >
            <div className="flex items-center space-x-3.5">
              <div className="p-2 rounded-none bg-[#0A0A0A] border border-white/10 text-[#f97316]">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-white">Privacy Safety</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Review data processing logs</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {/* Feedback Modal */}
        {showFeedbackModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowFeedbackModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 rounded-none p-6 shadow-none text-left z-10 font-mono"
            >
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wider pb-2 border-b border-white/5 mb-4 font-mono">
                <SquarePen className="w-4 h-4 text-[#f97316]" /> Feedback Submission
              </h3>
              
              {feedbackSent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 text-center space-y-3"
                >
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-none flex items-center justify-center mx-auto text-xl">
                    ✓
                  </div>
                  <p className="font-extrabold text-white text-xs uppercase tracking-widest">Feedback Saved!</p>
                  <p className="text-[10px] text-neutral-400 uppercase tracking-wider">Your thoughts will enhance our gully cricket engine.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSendFeedback} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1 font-mono">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={feedbackEmail}
                      onChange={(e) => setFeedbackEmail(e.target.value)}
                      placeholder="cricketer@domain.com"
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-neutral-400 uppercase tracking-widest mb-1 font-mono">
                      Your Message
                    </label>
                    <textarea
                      required
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Comment on functionality or highlight features..."
                      rows={4}
                      className="w-full bg-[#0A0A0A] border border-white/10 rounded-none px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 resize-none font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#f97316] text-black font-black py-3.5 rounded-none text-xs uppercase tracking-widest hover:bg-white transition-colors"
                  >
                    Submit Report
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}

        {/* Rate Us Modal */}
        {showRateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRateModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 rounded-none p-6 shadow-none text-center z-10 font-mono"
            >
              <button
                onClick={() => setShowRateModal(false)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-white flex items-center justify-center gap-2 uppercase tracking-wider pb-2 border-b border-white/5 mb-2 font-mono">
                <Star className="w-4 h-4 text-amber-500" /> Rate Quick Scorer
              </h3>
              <p className="text-[10px] text-neutral-400 uppercase tracking-wider">
                Support our offline-first gully matches tracker!
              </p>

              {rated ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-12 space-y-3 font-mono"
                >
                  <p className="text-4xl">🌟🛸</p>
                  <p className="font-black text-white text-xs uppercase tracking-widest">Rated {rating} Stars!</p>
                  <p className="text-[10px] text-neutral-400 uppercase tracking-wider">Thank you for rating our tool!</p>
                </motion.div>
              ) : (
                <div className="my-6">
                  <div className="flex justify-center space-x-2">
                    {[1, 2, 3, 4, 5].map((index) => (
                      <button
                        key={index}
                        onClick={() => setRating(index)}
                        onMouseEnter={() => setHoverRating(index)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 focus:outline-none transition-transform active:scale-125"
                      >
                        <Star
                          className={`w-9 h-9 ${
                            index <= (hoverRating || rating)
                              ? 'fill-amber-400 text-amber-400 font-bold scale-110'
                              : 'text-[#0A0A0A] fill-neutral-800'
                          } transition-all duration-150`}
                        />
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleRateSubmit}
                    disabled={rating === 0}
                    className="w-full mt-6 bg-[#f97316] text-black font-black py-3.5 rounded-none text-xs uppercase tracking-widest hover:bg-white transition-colors disabled:opacity-30"
                  >
                    Send Rating
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Privacy Policy Modal */}
        {showPrivacyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPrivacyModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#121212] border border-white/10 rounded-none p-6 shadow-none text-left z-10 font-mono"
            >
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-sm font-black text-white flex items-center gap-2 mb-2 uppercase tracking-wide border-b border-white/5 pb-2 font-mono">
                <ShieldAlert className="w-4 h-4 text-emerald-500" /> Privacy Safety
              </h3>
              
              <div className="text-[10px] text-neutral-400 space-y-3 font-mono uppercase tracking-wider overflow-y-auto max-h-64 pr-2">
                <p><strong>1. Offline First Processing</strong></p>
                <p>Cricket Scorer operates entirely offline inside your browser's local state and localStorage. Your coordinates, match histories, and configured rules are not transmitted to any external servers.</p>
                <p><strong>2. Browser Cache Storage</strong></p>
                <p>When you click "Clear Match History" or "Reset to Defaults", all cached stats are immediately and irreversibly purged from your device.</p>
                <p><strong>3. Open Source & License</strong></p>
                <p>Licensed under Apache License 2.0. Clean, tracking-free, and purely built for gully & street cricket scoring.</p>
              </div>

              <button
                onClick={() => setShowPrivacyModal(false)}
                className="w-full mt-6 bg-[#f97316] text-black font-black py-3.5 rounded-none text-xs uppercase tracking-widest hover:bg-white transition-colors"
              >
                I Understand
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
