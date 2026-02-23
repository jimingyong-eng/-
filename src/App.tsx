/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { GameState, Language } from './types';
import { LANGUAGES, WINNING_SCORE } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Target, Trophy, RotateCcw, Globe } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [lang, setLang] = useState<'zh' | 'en'>('zh');
  const t = LANGUAGES[lang];

  const handleScoreChange = useCallback((newScore: number) => {
    setScore(newScore);
    if (newScore >= WINNING_SCORE) {
      setGameState(GameState.VICTORY);
    }
  }, []);

  const handleGameOver = useCallback(() => {
    setGameState(GameState.GAME_OVER);
  }, []);

  const startGame = () => {
    setScore(0);
    setGameState(GameState.PLAYING);
  };

  const toggleLang = () => {
    setLang(prev => prev === 'zh' ? 'en' : 'zh');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500/30 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-4 flex justify-between items-center border-b border-white/10 bg-black/50 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight uppercase">{t.title}</h1>
            <p className="text-[10px] text-white/40 font-mono tracking-widest uppercase">{t.objective}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-white/40 font-mono uppercase">{t.score}</span>
            <span className="text-2xl font-bold font-mono text-blue-400 tabular-nums">
              {score.toString().padStart(5, '0')}
            </span>
          </div>
          <button 
            onClick={toggleLang}
            className="p-2 hover:bg-white/5 rounded-full transition-colors border border-white/10"
          >
            <Globe className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Game Area */}
      <main className="flex-1 relative flex items-center justify-center p-4">
        <div className="w-full max-w-4xl aspect-[4/3] relative bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
          <GameCanvas 
            gameState={gameState} 
            onScoreChange={handleScoreChange}
            onGameOver={handleGameOver}
          />

          {/* Overlays */}
          <AnimatePresence>
            {gameState !== GameState.PLAYING && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-20"
              >
                <div className="text-center p-8 max-w-md">
                  {gameState === GameState.MENU && (
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                    >
                      <h2 className="text-5xl font-black mb-4 tracking-tighter uppercase italic">
                        {t.title}
                      </h2>
                      <p className="text-white/60 mb-8 leading-relaxed">
                        {t.objective}
                      </p>
                      <button 
                        onClick={startGame}
                        className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-xl shadow-blue-600/20 flex items-center gap-3 mx-auto"
                      >
                        <Target className="w-5 h-5 group-hover:rotate-45 transition-transform" />
                        {t.start}
                      </button>
                    </motion.div>
                  )}

                  {gameState === GameState.GAME_OVER && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/50">
                        <Shield className="w-10 h-10 text-red-500" />
                      </div>
                      <h2 className="text-4xl font-black mb-2 text-red-500 uppercase italic">{t.gameOver}</h2>
                      <p className="text-white/40 font-mono mb-8">{t.totalScore}: {score}</p>
                      <button 
                        onClick={startGame}
                        className="px-8 py-4 bg-white text-black font-bold rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto"
                      >
                        <RotateCcw className="w-5 h-5" />
                        {t.playAgain}
                      </button>
                    </motion.div>
                  )}

                  {gameState === GameState.VICTORY && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-yellow-500/50">
                        <Trophy className="w-10 h-10 text-yellow-500" />
                      </div>
                      <h2 className="text-4xl font-black mb-2 text-yellow-400 uppercase italic">{t.victory}</h2>
                      <p className="text-white/40 font-mono mb-8">{t.totalScore}: {score}</p>
                      <button 
                        onClick={startGame}
                        className="px-8 py-4 bg-yellow-500 text-black font-bold rounded-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto"
                      >
                        <RotateCcw className="w-5 h-5" />
                        {t.playAgain}
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer / Instructions */}
      <footer className="p-4 border-t border-white/10 bg-black/50 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8 text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span>{lang === 'zh' ? '点击发射拦截导弹' : 'Click to fire interceptors'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span>{lang === 'zh' ? '拦截敌方红色火箭' : 'Intercept enemy rockets'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>{lang === 'zh' ? '保护城市免受摧毁' : 'Protect cities from destruction'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
