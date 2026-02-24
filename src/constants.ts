import { Language } from './types';

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 500;

export const ROCKET_SPEED_MIN = 0.33;
export const ROCKET_SPEED_MAX = 1.1;
export const INTERCEPTOR_SPEED = 3.5;

export const EXPLOSION_MAX_RADIUS = 35;
export const EXPLOSION_GROW_SPEED = 1.5;
export const EXPLOSION_SHRINK_SPEED = 0.5;

export const SCORE_PER_ROCKET = 20;
export const WINNING_SCORE = 1000;

export const COLORS = {
  bg: '#0a0a0a',
  city: '#10b981', // emerald-500
  turret: '#3b82f6', // blue-500
  rocket: '#ef4444', // red-500
  interceptor: '#f59e0b', // amber-500
  explosion: '#ffffff',
  text: '#ffffff',
  grid: '#1e293b' // slate-800
};

export const LANGUAGES: Record<'zh' | 'en', Language> = {
  zh: {
    title: '瑞拉新星防御',
    score: '得分',
    missiles: '导弹',
    start: '开始游戏',
    gameOver: '游戏结束',
    victory: '任务成功！',
    playAgain: '再玩一次',
    round: '关卡',
    totalScore: '总分',
    objective: '摧毁敌方火箭，保卫城市'
  },
  en: {
    title: 'Ruila Nova Defense',
    score: 'Score',
    missiles: 'Missiles',
    start: 'Start Game',
    gameOver: 'Game Over',
    victory: 'Victory!',
    playAgain: 'Play Again',
    round: 'Round',
    totalScore: 'Total Score',
    objective: 'Destroy enemy rockets, protect your cities'
  }
};
