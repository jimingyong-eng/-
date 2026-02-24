import React, { useRef, useEffect, useState, useCallback } from 'react';
import { GameState, Point, Rocket, Interceptor, Explosion, City, Turret } from '../types';
import { 
  GAME_WIDTH, 
  GAME_HEIGHT, 
  COLORS, 
  ROCKET_SPEED_MIN, 
  ROCKET_SPEED_MAX, 
  INTERCEPTOR_SPEED, 
  EXPLOSION_MAX_RADIUS, 
  EXPLOSION_GROW_SPEED, 
  EXPLOSION_SHRINK_SPEED,
  SCORE_PER_ROCKET
} from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  onScoreChange: (score: number) => void;
  onGameOver: () => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onScoreChange, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Game State Refs (to avoid closure issues in loop)
  const scoreRef = useRef(0);
  const rocketsRef = useRef<Rocket[]>([]);
  const interceptorsRef = useRef<Interceptor[]>([]);
  const explosionsRef = useRef<Explosion[]>([]);
  const citiesRef = useRef<City[]>([]);
  const turretsRef = useRef<Turret[]>([]);
  const lastSpawnTimeRef = useRef(0);
  const spawnIntervalRef = useRef(2000);

  const [round, setRound] = useState(1);
  const rocketsToSpawnRef = useRef(10);
  const rocketsSpawnedRef = useRef(0);
  const isRoundTransitionRef = useRef(false);

  // Initialize Game
  const initGame = useCallback(() => {
    scoreRef.current = 0;
    onScoreChange(0);
    setRound(1);
    rocketsToSpawnRef.current = 11;
    rocketsSpawnedRef.current = 0;
    isRoundTransitionRef.current = false;
    rocketsRef.current = [];
    interceptorsRef.current = [];
    explosionsRef.current = [];
    
    // 6 Cities
    const cityWidth = 40;
    const citySpacing = (GAME_WIDTH - (6 * cityWidth + 3 * 60)) / 7;
    const cities: City[] = [];
    for (let i = 0; i < 6; i++) {
        let x;
        if (i < 2) x = citySpacing + i * (cityWidth + citySpacing) + 40;
        else if (i < 4) x = GAME_WIDTH / 2 - cityWidth - citySpacing/2 + (i-2) * (cityWidth + citySpacing);
        else x = GAME_WIDTH - 2 * (cityWidth + citySpacing) + (i-4) * (cityWidth + citySpacing) - 40;

        cities.push({
            id: `city-${i}`,
            pos: { x, y: GAME_HEIGHT - 20 },
            active: true
        });
    }
    citiesRef.current = cities;

    // 3 Turrets
    turretsRef.current = [
      { id: 'turret-0', pos: { x: 60, y: GAME_HEIGHT - 30 }, active: true, missiles: 30, maxMissiles: 30 },
      { id: 'turret-1', pos: { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 30 }, active: true, missiles: 60, maxMissiles: 60 },
      { id: 'turret-2', pos: { x: GAME_WIDTH - 60, y: GAME_HEIGHT - 30 }, active: true, missiles: 30, maxMissiles: 30 },
    ];
    
    lastSpawnTimeRef.current = performance.now();
    spawnIntervalRef.current = 1800;
  }, [onScoreChange]);

  const startNextRound = useCallback(() => {
    isRoundTransitionRef.current = true;
    
    // Bonus for remaining missiles
    let bonus = 0;
    turretsRef.current.forEach(t => {
      if (t.active) bonus += t.missiles * 5;
      t.missiles = t.maxMissiles; // Replenish
    });
    scoreRef.current += bonus;
    onScoreChange(scoreRef.current);

    setTimeout(() => {
      setRound(prev => prev + 1);
      rocketsSpawnedRef.current = 0;
      rocketsToSpawnRef.current += 6;
      spawnIntervalRef.current = Math.max(350, 1800 - (round * 165));
      isRoundTransitionRef.current = false;
    }, 2000);
  }, [onScoreChange, round]);

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      initGame();
    }
  }, [gameState, initGame]);

  const spawnRocket = useCallback(() => {
    if (rocketsSpawnedRef.current >= rocketsToSpawnRef.current) return;

    const startX = Math.random() * GAME_WIDTH;
    const targets = [...citiesRef.current.filter(c => c.active), ...turretsRef.current.filter(t => t.active)];
    
    if (targets.length === 0) return;
    
    const target = targets[Math.floor(Math.random() * targets.length)].pos;
    const speedMultiplier = 1 + (round - 1) * 0.22;
    const speed = (ROCKET_SPEED_MIN + Math.random() * (ROCKET_SPEED_MAX - ROCKET_SPEED_MIN)) * speedMultiplier;
    
    rocketsRef.current.push({
      id: `rocket-${Date.now()}-${Math.random()}`,
      start: { x: startX, y: 0 },
      pos: { x: startX, y: 0 },
      target: { ...target },
      speed,
      progress: 0
    });
    rocketsSpawnedRef.current++;
  }, [round]);

  const fireInterceptor = useCallback((targetX: number, targetY: number) => {
    if (gameState !== GameState.PLAYING || isRoundTransitionRef.current) return;

    // Find nearest active turret with missiles
    let nearestTurretIndex = -1;
    let minDistance = Infinity;

    turretsRef.current.forEach((turret, index) => {
      if (turret.active && turret.missiles > 0) {
        const dist = Math.sqrt(Math.pow(turret.pos.x - targetX, 2) + Math.pow(turret.pos.y - targetY, 2));
        if (dist < minDistance) {
          minDistance = dist;
          nearestTurretIndex = index;
        }
      }
    });

    if (nearestTurretIndex !== -1) {
      const turret = turretsRef.current[nearestTurretIndex];
      turret.missiles--;
      
      interceptorsRef.current.push({
        id: `interceptor-${Date.now()}-${Math.random()}`,
        start: { ...turret.pos },
        pos: { ...turret.pos },
        target: { x: targetX, y: targetY },
        speed: INTERCEPTOR_SPEED,
        progress: 0,
        turretIndex: nearestTurretIndex
      });
    }
  }, [gameState]);

  const update = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;

    // Spawn rockets
    if (time - lastSpawnTimeRef.current > spawnIntervalRef.current) {
      spawnRocket();
      lastSpawnTimeRef.current = time;
      // Gradually increase difficulty
      spawnIntervalRef.current = Math.max(500, spawnIntervalRef.current * 0.98);
    }

    // Update Rockets
    rocketsRef.current.forEach((rocket, index) => {
      const dx = rocket.target.x - rocket.start.x;
      const dy = rocket.target.y - rocket.start.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      rocket.progress += rocket.speed / distance;
      rocket.pos.x = rocket.start.x + dx * rocket.progress;
      rocket.pos.y = rocket.start.y + dy * rocket.progress;

      // Check if hit target
      if (rocket.progress >= 1) {
        // Check what it hit
        citiesRef.current.forEach(city => {
          if (city.active && Math.abs(city.pos.x - rocket.pos.x) < 20 && Math.abs(city.pos.y - rocket.pos.y) < 20) {
            city.active = false;
          }
        });
        turretsRef.current.forEach(turret => {
          if (turret.active && Math.abs(turret.pos.x - rocket.pos.x) < 30 && Math.abs(turret.pos.y - rocket.pos.y) < 30) {
            turret.active = false;
          }
        });
        
        // Create small explosion
        explosionsRef.current.push({
          id: `exp-hit-${Date.now()}`,
          pos: { ...rocket.pos },
          radius: 0,
          maxRadius: 20,
          growing: true,
          alpha: 1
        });
        
        rocketsRef.current.splice(index, 1);
        
        // Check Game Over
        if (turretsRef.current.every(t => !t.active)) {
          onGameOver();
        }
      }
    });

    // Update Interceptors
    interceptorsRef.current.forEach((inter, index) => {
      const dx = inter.target.x - inter.start.x;
      const dy = inter.target.y - inter.start.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      inter.progress += inter.speed / distance;
      inter.pos.x = inter.start.x + dx * inter.progress;
      inter.pos.y = inter.start.y + dy * inter.progress;

      if (inter.progress >= 1) {
        // Create explosion
        explosionsRef.current.push({
          id: `exp-${Date.now()}`,
          pos: { ...inter.target },
          radius: 0,
          maxRadius: EXPLOSION_MAX_RADIUS,
          growing: true,
          alpha: 1
        });
        interceptorsRef.current.splice(index, 1);
      }
    });

    // Update Explosions
    explosionsRef.current.forEach((exp, index) => {
      if (exp.growing) {
        exp.radius += EXPLOSION_GROW_SPEED;
        if (exp.radius >= exp.maxRadius) {
          exp.growing = false;
        }
      } else {
        exp.radius -= EXPLOSION_SHRINK_SPEED;
        exp.alpha -= 0.02;
        if (exp.radius <= 0 || exp.alpha <= 0) {
          explosionsRef.current.splice(index, 1);
        }
      }

      // Check collision with rockets
      rocketsRef.current.forEach((rocket, rIndex) => {
        const dist = Math.sqrt(Math.pow(rocket.pos.x - exp.pos.x, 2) + Math.pow(rocket.pos.y - exp.pos.y, 2));
        if (dist < exp.radius) {
          rocketsRef.current.splice(rIndex, 1);
          scoreRef.current += SCORE_PER_ROCKET;
          onScoreChange(scoreRef.current);
          
          // Secondary explosion
          explosionsRef.current.push({
            id: `exp-chain-${Date.now()}-${Math.random()}`,
            pos: { ...rocket.pos },
            radius: 0,
            maxRadius: EXPLOSION_MAX_RADIUS * 0.8,
            growing: true,
            alpha: 1
          });
        }
      });
    });
    // Check for round end
    if (!isRoundTransitionRef.current && 
        rocketsSpawnedRef.current >= rocketsToSpawnRef.current && 
        rocketsRef.current.length === 0) {
      startNextRound();
    }
  }, [gameState, onGameOver, onScoreChange, spawnRocket, startNextRound]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Background Grid
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < GAME_WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GAME_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < GAME_HEIGHT; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
      ctx.stroke();
    }

    // Draw Cities
    citiesRef.current.forEach(city => {
      if (city.active) {
        ctx.fillStyle = COLORS.city;
        ctx.beginPath();
        ctx.roundRect(city.pos.x - 15, city.pos.y - 10, 30, 20, 4);
        ctx.fill();
        // Windows
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(city.pos.x - 10, city.pos.y - 5, 5, 5);
        ctx.fillRect(city.pos.x + 5, city.pos.y - 5, 5, 5);
      }
    });

    // Draw Turrets
    turretsRef.current.forEach(turret => {
      if (turret.active) {
        ctx.fillStyle = COLORS.turret;
        ctx.beginPath();
        ctx.moveTo(turret.pos.x - 20, turret.pos.y + 10);
        ctx.lineTo(turret.pos.x + 20, turret.pos.y + 10);
        ctx.lineTo(turret.pos.x, turret.pos.y - 20);
        ctx.closePath();
        ctx.fill();

        // Missile count
        ctx.fillStyle = COLORS.text;
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(turret.missiles.toString(), turret.pos.x, turret.pos.y + 25);
      }
    });

    // Draw Rockets (Bombs)
    rocketsRef.current.forEach(rocket => {
      ctx.save();
      ctx.translate(rocket.pos.x, rocket.pos.y);
      const angle = Math.atan2(rocket.target.y - rocket.start.y, rocket.target.x - rocket.start.x);
      ctx.rotate(angle + Math.PI / 2);

      // Trail
      ctx.strokeStyle = COLORS.rocket;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bomb Body
      ctx.fillStyle = COLORS.rocket;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Fins
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.lineTo(-7, 8);
      ctx.lineTo(0, 5);
      ctx.lineTo(7, 8);
      ctx.lineTo(4, 4);
      ctx.fill();

      ctx.restore();
    });

    // Draw Interceptors (Missiles)
    interceptorsRef.current.forEach(inter => {
      ctx.save();
      ctx.translate(inter.pos.x, inter.pos.y);
      const angle = Math.atan2(inter.target.y - inter.start.y, inter.target.x - inter.start.x);
      ctx.rotate(angle + Math.PI / 2);

      // Trail
      ctx.strokeStyle = COLORS.interceptor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 15);
      ctx.stroke();

      // Missile Body
      ctx.fillStyle = COLORS.interceptor;
      ctx.beginPath();
      ctx.moveTo(0, -8); // Nose
      ctx.lineTo(-3, 2);
      ctx.lineTo(-3, 8);
      ctx.lineTo(3, 8);
      ctx.lineTo(3, 2);
      ctx.closePath();
      ctx.fill();

      // Fins
      ctx.fillStyle = '#ef4444'; // Red fins for contrast
      ctx.beginPath();
      ctx.moveTo(-3, 5);
      ctx.lineTo(-6, 9);
      ctx.lineTo(-3, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(3, 5);
      ctx.lineTo(6, 9);
      ctx.lineTo(3, 8);
      ctx.fill();

      ctx.restore();

      // Target X
      ctx.strokeStyle = COLORS.interceptor;
      ctx.lineWidth = 2;
      const s = 6;
      ctx.beginPath();
      ctx.moveTo(inter.target.x - s, inter.target.y - s);
      ctx.lineTo(inter.target.x + s, inter.target.y + s);
      ctx.moveTo(inter.target.x + s, inter.target.y - s);
      ctx.lineTo(inter.target.x - s, inter.target.y + s);
      ctx.stroke();
    });

    // Draw Explosions
    explosionsRef.current.forEach(exp => {
      ctx.fillStyle = `rgba(255, 255, 255, ${exp.alpha * 0.4})`;
      ctx.beginPath();
      ctx.arc(exp.pos.x, exp.pos.y, exp.radius, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = `rgba(255, 255, 255, ${exp.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(exp.pos.x, exp.pos.y, exp.radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Draw Round Info
    if (isRoundTransitionRef.current) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = 'bold 32px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`ROUND ${round} COMPLETE`, GAME_WIDTH / 2, GAME_HEIGHT / 2);
      ctx.font = '16px monospace';
      ctx.fillText('REPLENISHING MISSILES...', GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40);
    }
  }, [round]);

  const loop = useCallback((time: number) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      update(time);
      draw(ctx);
    }
    requestRef.current = requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_WIDTH / rect.width;
    const scaleY = GAME_HEIGHT / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    fireInterceptor(x, y);
  };

  return (
    <canvas
      ref={canvasRef}
      width={GAME_WIDTH}
      height={GAME_HEIGHT}
      onClick={handleCanvasClick}
      className="w-full h-full cursor-crosshair touch-none"
    />
  );
};
