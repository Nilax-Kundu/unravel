import React, { useState, useEffect, useRef } from 'react';
import { Play, BarChart3, Settings, X, RotateCcw, Home, Share2, Moon, Sun, History, Volume2, VolumeX, Music, Gamepad2, TreePine } from 'lucide-react';

const UnravelGame = () => {
  // Game state
  const [gameState, setGameState] = useState('home');
  const [currentGuess, setCurrentGuess] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [secretNumber, setSecretNumber] = useState('');
  const [gameOver, setGameOver] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({});
  const [animatingTiles, setAnimatingTiles] = useState([]);
  
  // Settings - Added theme mode
  const [themeMode, setThemeMode] = useState('light'); // 'light', 'dark', 'season'
  const [currentSeason, setCurrentSeason] = useState('spring'); // 'spring', 'summer', 'rainy', 'autumn', 'winter'
  const [seasonTransitioning, setSeasonTransitioning] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Stats
  const [stats, setStats] = useState({
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    bestScore: null,
    averageGuesses: 0
  });
  
  // Audio refs
  const backgroundMusicRef = useRef(null);
  const seasonTimerRef = useRef(null);
  const seasonStartTimeRef = useRef(Date.now());
  
  // Seasons configuration
  const seasons = {
    spring: {
      name: 'Spring',
      colors: {
        background: 'bg-gradient-to-br from-green-100 via-pink-50 to-yellow-50',
        darkBackground: 'bg-gradient-to-br from-green-900 via-pink-900 to-yellow-900',
        text: 'text-green-900',
        darkText: 'text-green-100',
        accent: 'from-pink-400 to-green-400',
        card: 'bg-white/60 border-pink-200/50',
        darkCard: 'bg-gray-800/60 border-pink-600/50'
      },
      musicFile: '/music/spring.mp3',
      particles: 'petals'
    },
    summer: {
      name: 'Summer',
      colors: {
        background: 'bg-gradient-to-br from-blue-200 via-yellow-100 to-orange-100',
        darkBackground: 'bg-gradient-to-br from-blue-900 via-yellow-900 to-orange-900',
        text: 'text-blue-900',
        darkText: 'text-blue-100',
        accent: 'from-yellow-400 to-orange-400',
        card: 'bg-white/60 border-yellow-200/50',
        darkCard: 'bg-gray-800/60 border-yellow-600/50'
      },
      musicFile: '/music/summer.mp3',
      particles: 'butterflies'
    },
    rainy: {
      name: 'Rainy',
      colors: {
        background: 'bg-gradient-to-br from-slate-300 via-gray-200 to-blue-200',
        darkBackground: 'bg-gradient-to-br from-slate-900 via-gray-900 to-blue-900',
        text: 'text-slate-900',
        darkText: 'text-slate-100',
        accent: 'from-blue-400 to-slate-400',
        card: 'bg-white/40 border-blue-300/50',
        darkCard: 'bg-gray-800/40 border-blue-600/50'
      },
      musicFile: '/music/rainy.mp3',
      particles: 'rain'
    },
    autumn: {
      name: 'Autumn',
      colors: {
        background: 'bg-gradient-to-br from-orange-200 via-red-100 to-yellow-200',
        darkBackground: 'bg-gradient-to-br from-orange-900 via-red-900 to-yellow-900',
        text: 'text-orange-900',
        darkText: 'text-orange-100',
        accent: 'from-orange-400 to-red-400',
        card: 'bg-white/60 border-orange-200/50',
        darkCard: 'bg-gray-800/60 border-orange-600/50'
      },
      musicFile: '/music/autumn.mp3',
      particles: 'leaves'
    },
    winter: {
      name: 'Winter',
      colors: {
        background: 'bg-gradient-to-br from-blue-100 via-purple-50 to-slate-100',
        darkBackground: 'bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900',
        text: 'text-blue-900',
        darkText: 'text-blue-100',
        accent: 'from-blue-400 to-purple-400',
        card: 'bg-white/50 border-blue-200/50',
        darkCard: 'bg-gray-800/50 border-blue-600/50'
      },
      musicFile: '/music/winter.mp3',
      particles: 'snow'
    }
  };
  
  // Get current theme classes
  const getThemeClasses = () => {
    if (themeMode === 'season') {
      const season = seasons[currentSeason];
      const isDark = false; // Season mode uses light variants primarily
      return {
        background: `${season.colors.background} text-gray-900 transition-all duration-1000`,
        text: season.colors.text,
        accent: season.colors.accent,
        card: `${season.colors.card} backdrop-blur-lg`,
        button: `bg-white/70 hover:bg-gray-50/70 border-gray-200/50 backdrop-blur-lg`
      };
    } else if (themeMode === 'dark') {
      return {
        background: 'bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white transition-all duration-500',
        text: 'text-white',
        accent: 'from-violet-500 to-purple-500',
        card: 'bg-gray-800/70 backdrop-blur-lg border-gray-600/50',
        button: 'bg-gray-800/80 hover:bg-gray-700/80 border-gray-600/50 backdrop-blur-lg'
      };
    } else {
      return {
        background: 'bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-100 text-gray-900 transition-all duration-500',
        text: 'text-gray-900',
        accent: 'from-violet-500 to-purple-500',
        card: 'bg-white/70 backdrop-blur-lg border-white/50',
        button: 'bg-white/80 hover:bg-gray-50/80 border-gray-200/50 backdrop-blur-lg'
      };
    }
  };
  
  const theme = getThemeClasses();
  
  // Enhanced season cycling with smoother transitions
  useEffect(() => {
    if (themeMode !== 'season') return;
    
    const seasonOrder = ['spring', 'summer', 'rainy', 'autumn', 'winter'];
    
    const cycleSeason = () => {
      if (seasonTransitioning) return;
      
      setSeasonTransitioning(true);
      
      const currentIndex = seasonOrder.indexOf(currentSeason);
      const nextIndex = (currentIndex + 1) % seasonOrder.length;
      const nextSeason = seasonOrder[nextIndex];
      
      // Step 1: Fade out particles and dim colors (500ms)
      setTimeout(() => {
        // Step 2: Start music crossfade (1000ms overlap)
        if (backgroundMusicRef.current && musicEnabled) {
          const currentVolume = backgroundMusicRef.current.volume;
          const fadeOutDuration = 1000;
          const fadeSteps = 20;
          const volumeStep = currentVolume / fadeSteps;
          let currentStep = 0;
          
          const fadeOut = setInterval(() => {
            if (currentStep < fadeSteps && backgroundMusicRef.current) {
              backgroundMusicRef.current.volume = Math.max(0, currentVolume - (volumeStep * currentStep));
              currentStep++;
            } else {
              if (backgroundMusicRef.current) {
                backgroundMusicRef.current.pause();
              }
              clearInterval(fadeOut);
              
              // Start new music
              if (backgroundMusicRef.current) {
                backgroundMusicRef.current.src = seasons[nextSeason].musicFile;
                backgroundMusicRef.current.volume = 0;
                backgroundMusicRef.current.play().then(() => {
                  // Fade in new music
                  let fadeInStep = 0;
                  const targetVolume = 0.3;
                  const fadeInSteps = 20;
                  const fadeInVolumeStep = targetVolume / fadeInSteps;
                  
                  const fadeIn = setInterval(() => {
                    if (fadeInStep < fadeInSteps && backgroundMusicRef.current) {
                      backgroundMusicRef.current.volume = Math.min(targetVolume, fadeInVolumeStep * fadeInStep);
                      fadeInStep++;
                    } else {
                      clearInterval(fadeIn);
                    }
                  }, 50);
                }).catch(e => console.log('Music play failed:', e));
              }
            }
          }, fadeOutDuration / fadeSteps);
        }
        
        // Step 3: Change season (at 1000ms)
        setTimeout(() => {
          setCurrentSeason(nextSeason);
          seasonStartTimeRef.current = Date.now();
        }, 1000);
        
        // Step 4: Complete transition (at 2000ms)
        setTimeout(() => {
          setSeasonTransitioning(false);
        }, 2000);
        
      }, 500);
    };
    
    // Check if it's time to cycle seasons
    const checkSeasonTimer = () => {
      const elapsed = Date.now() - seasonStartTimeRef.current;
      const duration = musicEnabled ? 180000 : 60000; // 3 minutes if music, 1 minute if not
      
      if (elapsed >= duration) {
        cycleSeason();
      }
    };
    
    seasonTimerRef.current = setInterval(checkSeasonTimer, 1000);
    
    return () => {
      if (seasonTimerRef.current) {
        clearInterval(seasonTimerRef.current);
      }
    };
  }, [themeMode, currentSeason, musicEnabled, seasonTransitioning]);
  
  // Load saved data on mount
  useEffect(() => {
    const savedStats = localStorage.getItem('unravel-stats');
    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }
    
    const savedThemeMode = localStorage.getItem('unravel-theme-mode');
    if (savedThemeMode) {
      setThemeMode(savedThemeMode);
    }
    
    const savedMusicSetting = localStorage.getItem('unravel-music');
    if (savedMusicSetting !== null) {
      setMusicEnabled(JSON.parse(savedMusicSetting));
    }
    
    const savedSoundSetting = localStorage.getItem('unravel-sound');
    if (savedSoundSetting !== null) {
      setSoundEnabled(JSON.parse(savedSoundSetting));
    }
  }, []);
  
  // Save settings
  useEffect(() => {
    localStorage.setItem('unravel-stats', JSON.stringify(stats));
  }, [stats]);
  
  useEffect(() => {
    localStorage.setItem('unravel-theme-mode', themeMode);
  }, [themeMode]);
  
  useEffect(() => {
    localStorage.setItem('unravel-music', JSON.stringify(musicEnabled));
  }, [musicEnabled]);
  
  useEffect(() => {
    localStorage.setItem('unravel-sound', JSON.stringify(soundEnabled));
  }, [soundEnabled]);
  
  // Audio functions
  const playSound = (soundType) => {
    if (!soundEnabled) return;
    
    const audio = new Audio();
    switch(soundType) {
      case 'click':
        audio.src = '/sounds/click.mp3';
        break;
      case 'correct':
        audio.src = '/sounds/correct.mp3';
        break;
      case 'wrong':
        audio.src = '/sounds/wrong.mp3';
        break;
      case 'win':
        audio.src = '/sounds/win.mp3';
        break;
      case 'lose':
        audio.src = '/sounds/lose.mp3';
        break;
      default:
        return;
    }
    audio.volume = 0.5;
    audio.play().catch(e => console.log('Audio play failed:', e));
  };
  
  const playBackgroundMusic = () => {
    if (!musicEnabled || !backgroundMusicRef.current) return;
    
    const musicFile = themeMode === 'season' ? seasons[currentSeason].musicFile : '/music/background.mp3';
    backgroundMusicRef.current.src = musicFile;
    backgroundMusicRef.current.loop = true;
    backgroundMusicRef.current.volume = 0.3;
    backgroundMusicRef.current.play().catch(e => console.log('Music play failed:', e));
  };
  
  const stopBackgroundMusic = () => {
    if (backgroundMusicRef.current) {
      backgroundMusicRef.current.pause();
      backgroundMusicRef.current.currentTime = 0;
    }
  };
  
  // Animated Tree Component
  const AnimatedTree = () => {
    const [currentFrame, setCurrentFrame] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const frameTimerRef = useRef(null);
    
    // Define frame ranges for each season based on the sprite sheet
    const seasonFrames = {
      spring: { start: 0, end: 11, speed: 150 }, // First 12 frames (green to blooming)
      summer: { start: 12, end: 23, speed: 200 }, // Lush green frames
      rainy: { start: 24, end: 27, speed: 300 }, // Wet, drooping frames
      autumn: { start: 28, end: 39, speed: 180 }, // Color change frames
      winter: { start: 40, end: 47, speed: 250 } // Bare branches with snow
    };
    
    // Animate frames within current season
    useEffect(() => {
      if (themeMode !== 'season') return;
      
      const frames = seasonFrames[currentSeason];
      if (!frames) return;
      
      const animateFrames = () => {
        setCurrentFrame(prev => {
          const nextFrame = prev + 1;
          if (nextFrame > frames.end) {
            return frames.start; // Loop back to start of season
          }
          return nextFrame;
        });
      };
      
      frameTimerRef.current = setInterval(animateFrames, frames.speed);
      
      return () => {
        if (frameTimerRef.current) {
          clearInterval(frameTimerRef.current);
        }
      };
    }, [currentSeason, themeMode]);
    
    // Smooth transition between seasons
    useEffect(() => {
      if (seasonTransitioning) {
        setIsTransitioning(true);
        
        // Transition to the start frame of the new season
        const newSeasonFrames = seasonFrames[currentSeason];
        if (newSeasonFrames) {
          // Smooth transition over 1 second
          const transitionSteps = 10;
          const stepDelay = 100;
          let step = 0;
          
          const transitionInterval = setInterval(() => {
            if (step < transitionSteps) {
              // Gradually move to new season's start frame
              const progress = step / transitionSteps;
              const targetFrame = newSeasonFrames.start;
              setCurrentFrame(Math.floor(currentFrame + (targetFrame - currentFrame) * progress));
              step++;
            } else {
              setCurrentFrame(newSeasonFrames.start);
              setIsTransitioning(false);
              clearInterval(transitionInterval);
            }
          }, stepDelay);
          
          return () => clearInterval(transitionInterval);
        }
      }
    }, [seasonTransitioning, currentSeason]);
    
    if (themeMode !== 'season') return null;
    
    return (
      <div className="absolute bottom-0 right-8 opacity-80">
        <div 
          className={`w-32 h-40 bg-contain bg-no-repeat transition-all duration-300 ${
            isTransitioning ? 'scale-110 brightness-110' : 'scale-100'
          }`}
          style={{
            backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><style>.tree-trunk{fill:%23654321}.tree-foliage{fill:${
              currentFrame <= 11 ? '%2332CD32' : // Spring green
              currentFrame <= 23 ? '%2300FF00' : // Summer bright green
              currentFrame <= 27 ? '%23228B22' : // Rainy dark green
              currentFrame <= 39 ? '%23FF4500' : // Autumn orange-red
              '%23D3D3D3' // Winter bare
            }}</style></defs><rect class="tree-trunk" x="28" y="45" width="8" height="15"/><circle class="tree-foliage" cx="32" cy="35" r="${
              currentFrame <= 27 ? '15' : currentFrame <= 39 ? '12' : '0'
            }"/></svg>')`,
            backgroundPosition: 'center bottom',
            filter: `${
              currentSeason === 'rainy' ? 'brightness(0.8) contrast(1.1)' :
              currentSeason === 'winter' ? 'brightness(1.2) contrast(0.9)' :
              'brightness(1) contrast(1)'
            }`
          }}
        />
      </div>
    );
  };

  // Enhanced Seasonal particle components with smoother transitions
  const SeasonalParticles = () => {
    if (themeMode !== 'season') return null;
    
    const particleType = seasons[currentSeason].particles;
    
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Animated Tree Component */}
        <AnimatedTree />
        
        {/* Enhanced Background Elements */}
        <div className={`absolute inset-0 transition-all duration-2000 ${
          currentSeason === 'rainy' ? 'bg-gradient-to-b from-gray-400/10 to-gray-600/20' :
          currentSeason === 'winter' ? 'bg-gradient-to-b from-blue-100/10 to-blue-200/20' :
          currentSeason === 'autumn' ? 'bg-gradient-to-b from-orange-100/10 to-red-100/20' :
          currentSeason === 'summer' ? 'bg-gradient-to-b from-yellow-100/10 to-orange-100/20' :
          'bg-gradient-to-b from-green-100/10 to-pink-100/20'
        }`} />
        
        {/* Seasonal Particles with improved animations */}
        {particleType === 'petals' && (
          <>
            {[...Array(25)].map((_, i) => (
              <div
                key={`petal-${i}`}
                className={`absolute w-3 h-3 rounded-full transition-all duration-1000 ${
                  seasonTransitioning ? 'opacity-0 scale-0' : 'opacity-70 scale-100'
                }`}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-20px`,
                  background: `linear-gradient(45deg, #FFB6C1, #FFC0CB, #FFE4E1)`,
                  animation: `petalsfall ${3 + Math.random() * 4}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 3}s`,
                  transform: `rotate(${Math.random() * 360}deg)`
                }}
              />
            ))}
          </>
        )}
        
        {particleType === 'butterflies' && (
          <>
            {[...Array(12)].map((_, i) => (
              <div
                key={`butterfly-${i}`}
                className={`absolute text-2xl transition-all duration-1000 ${
                  seasonTransitioning ? 'opacity-0 scale-0' : 'opacity-60 scale-100'
                }`}
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${20 + Math.random() * 40}%`,
                  animation: `butterflyFloat ${4 + Math.random() * 3}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 2}s`
                }}
              >
                🦋
              </div>
            ))}
          </>
        )}
        
        {particleType === 'rain' && (
          <>
            {/* Rain droplets */}
            {[...Array(150)].map((_, i) => (
              <div
                key={`rain-${i}`}
                className={`absolute bg-blue-400 transition-all duration-1000 ${
                  seasonTransitioning ? 'opacity-0' : 'opacity-40'
                }`}
                style={{
                  width: '2px',
                  height: `${8 + Math.random() * 12}px`,
                  left: `${Math.random() * 100}%`,
                  top: `-30px`,
                  animation: `rainFall ${0.3 + Math.random() * 0.4}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                  borderRadius: '1px'
                }}
              />
            ))}
            {/* Lightning flash effect */}
            {Math.random() > 0.98 && (
              <div className="absolute inset-0 bg-white opacity-30 animate-ping" 
                   style={{animationDuration: '0.1s'}} />
            )}
          </>
        )}
        
        {particleType === 'leaves' && (
          <>
            {[...Array(20)].map((_, i) => (
              <div
                key={`leaf-${i}`}
                className={`absolute text-xl transition-all duration-1000 ${
                  seasonTransitioning ? 'opacity-0 scale-0' : 'opacity-70 scale-100'
                }`}
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `-20px`,
                  animation: `leafDrift ${4 + Math.random() * 4}s ease-in-out infinite`,
                  animationDelay: `${Math.random() * 3}s`
                }}
              >
                {['🍂', '🍁', '🟤'][Math.floor(Math.random() * 3)]}
              </div>
            ))}
          </>
        )}
        
        {particleType === 'snow' && (
          <>
            {[...Array(80)].map((_, i) => (
              <div
                key={`snow-${i}`}
                className={`absolute bg-white rounded-full transition-all duration-1000 ${
                  seasonTransitioning ? 'opacity-0 scale-0' : 'opacity-90 scale-100'
                }`}
                style={{
                  width: `${2 + Math.random() * 4}px`,
                  height: `${2 + Math.random() * 4}px`,
                  left: `${Math.random() * 100}%`,
                  top: `-20px`,
                  animation: `snowFall ${3 + Math.random() * 5}s linear infinite`,
                  animationDelay: `${Math.random() * 3}s`,
                  boxShadow: '0 0 6px rgba(255,255,255,0.8)'
                }}
              />
            ))}
          </>
        )}
        
        {/* Enhanced CSS animations */}
        <style jsx>{`
          @keyframes petalsfall {
            0% { 
              transform: translateY(-20px) rotate(0deg) scale(1);
              opacity: 0;
            }
            10% { opacity: 0.8; }
            90% { opacity: 0.8; }
            100% { 
              transform: translateY(100vh) rotate(360deg) scale(0.5);
              opacity: 0;
            }
          }
          
          @keyframes butterflyFloat {
            0%, 100% { 
              transform: translateY(0px) translateX(0px) rotate(0deg);
            }
            25% { 
              transform: translateY(-30px) translateX(20px) rotate(5deg);
            }
            50% { 
              transform: translateY(-10px) translateX(-15px) rotate(-5deg);
            }
            75% { 
              transform: translateY(-25px) translateX(25px) rotate(3deg);
            }
          }
          
          @keyframes rainFall {
            to {
              transform: translateY(100vh) translateX(15px);
              opacity: 0;
            }
          }
          
          @keyframes leafDrift {
            0% { 
              transform: translateY(-20px) rotate(0deg);
              opacity: 0;
            }
            10% { opacity: 0.8; }
            25% { transform: translateY(20vh) rotate(90deg) translateX(20px); }
            50% { transform: translateY(40vh) rotate(180deg) translateX(-15px); }
            75% { transform: translateY(60vh) rotate(270deg) translateX(30px); }
            100% { 
              transform: translateY(100vh) rotate(360deg) translateX(-10px);
              opacity: 0;
            }
          }
          
          @keyframes snowFall {
            0% {
              transform: translateY(-20px) translateX(0px);
              opacity: 0;
            }
            10% { opacity: 1; }
            100% {
              transform: translateY(100vh) translateX(30px);
              opacity: 0.3;
            }
          }
        `}</style>
      </div>
    );
  };
  
  // Game logic functions remain the same...
  const generateSecretNumber = () => {
    const digits = [];
    while (digits.length < 4) {
      const digit = Math.floor(Math.random() * 10).toString();
      if (!digits.includes(digit)) {
        digits.push(digit);
      }
    }
    return digits.join('');
  };
  
  const calculateFameDots = (guess, secret) => {
    let fame = 0;
    let dots = 0;
    
    for (let i = 0; i < 4; i++) {
      if (guess[i] === secret[i]) {
        fame++;
      } else if (secret.includes(guess[i])) {
        dots++;
      }
    }
    
    return { fame, dots };
  };
  
  const startNewGame = () => {
    const secret = generateSecretNumber();
    setSecretNumber(secret);
    setCurrentGuess('');
    setGuesses([]);
    setGameOver(false);
    setShowModal(false);
    setGameState('playing');
    setAnimatingTiles([]);
    playSound('click');
    playBackgroundMusic();
  };
  
  const handleDigitInput = (digit) => {
    if (gameOver || currentGuess.length >= 4) return;
    
    if (!currentGuess.includes(digit)) {
      setCurrentGuess(prev => prev + digit);
      playSound('click');
    }
  };
  
  const handleDelete = () => {
    if (gameOver) return;
    setCurrentGuess(prev => prev.slice(0, -1));
    playSound('click');
  };
  
  const validateGuess = (guess) => {
    if (guess.length !== 4) {
      return { valid: false, message: "Please enter exactly 4 digits" };
    }
    
    const uniqueDigits = new Set(guess.split(''));
    if (uniqueDigits.size !== 4) {
      return { valid: false, message: "No duplicate digits allowed" };
    }
    
    if (guesses.some(g => g.guess === guess)) {
      return { valid: false, message: "You already tried this number" };
    }
    
    return { valid: true };
  };
  
  const makeGuess = () => {
    if (gameOver || currentGuess.length !== 4) return;
    
    const validation = validateGuess(currentGuess);
    if (!validation.valid) {
      setModalContent({
        title: "Invalid Guess",
        message: validation.message,
        type: "error"
      });
      setShowModal(true);
      playSound('wrong');
      return;
    }
    
    const { fame, dots } = calculateFameDots(currentGuess, secretNumber);
    const newGuess = { guess: currentGuess, fame, dots };
    const newGuesses = [...guesses, newGuess];
    
    setAnimatingTiles([fame, dots]);
    setTimeout(() => setAnimatingTiles([]), 2000);
    
    setGuesses(newGuesses);
    setCurrentGuess('');
    
    if (fame > 0) {
      playSound('correct');
    } else {
      playSound('wrong');
    }
    
    if (fame === 4) {
      setGameOver(true);
      updateStats(true, newGuesses.length);
      stopBackgroundMusic();
      setTimeout(() => {
        setModalContent({
          title: "🎉 Victory!",
          message: `You cracked the number! ${secretNumber} in ${newGuesses.length} rounds.`,
          type: "win"
        });
        setShowModal(true);
        playSound('win');
      }, 2500);
    } else if (newGuesses.length >= 6) {
      setGameOver(true);
      updateStats(false, 6);
      stopBackgroundMusic();
      setTimeout(() => {
        setModalContent({
          title: "💀 Game Over",
          message: `You failed to unravel. The number was ${secretNumber}.`,
          type: "lose"
        });
        setShowModal(true);
        playSound('lose');
      }, 2500);
    }
  };
  
  const updateStats = (won, guessCount) => {
    setStats(prev => {
      const newStats = {
        gamesPlayed: prev.gamesPlayed + 1,
        wins: won ? prev.wins + 1 : prev.wins,
        losses: won ? prev.losses : prev.losses + 1,
        bestScore: won ? (prev.bestScore ? Math.min(prev.bestScore, guessCount) : guessCount) : prev.bestScore,
        averageGuesses: 0
      };
      
      if (newStats.wins > 0) {
        newStats.averageGuesses = Math.round((prev.averageGuesses * prev.wins + (won ? guessCount : 0)) / newStats.wins * 10) / 10;
      }
      
      return newStats;
    });
  };
  
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameState !== 'playing') return;
      
      if (e.key >= '0' && e.key <= '9') {
        handleDigitInput(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Enter') {
        makeGuess();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, currentGuess, gameOver, guesses]);
  
  const shareResult = () => {
    if (guesses.length === 0) return;
    
    const result = `🔢 Unravel ${gameOver ? (guesses[guesses.length - 1].fame === 4 ? `${guesses.length}/6` : 'X/6') : `${guesses.length}/6`}\n\n${
      guesses.map((g, i) => 
        `${i + 1}. ${g.guess} → ${g.fame}🟢 ${g.dots}🟡`
      ).join('\n')
    }${gameOver && guesses[guesses.length - 1].fame === 4 ? `\n\n✨ Cracked: ${secretNumber}` : ''}`;
    
    navigator.clipboard.writeText(result).then(() => {
      alert('Result copied to clipboard!');
    });
    playSound('click');
  };
  
  // Settings Screen
  if (gameState === 'settings') {
    return (
      <div className={`min-h-screen ${theme.background} relative`}>
        <SeasonalParticles />
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-3xl font-bold bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
              Settings
            </h2>
            <button
              onClick={() => {
                setGameState('home');
                playSound('click');
              }}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105`}
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
          
          <div className="max-w-md mx-auto space-y-6">
            {/* Theme Settings */}
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl`}>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                {themeMode === 'season' ? <TreePine className="w-5 h-5" /> : themeMode === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                Theme
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Light Mode</span>
                  <input
                    type="radio"
                    name="theme"
                    checked={themeMode === 'light'}
                    onChange={() => {
                      setThemeMode('light');
                      playSound('click');
                    }}
                    className="w-5 h-5"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Dark Mode</span>
                  <input
                    type="radio"
                    name="theme"
                    checked={themeMode === 'dark'}
                    onChange={() => {
                      setThemeMode('dark');
                      playSound('click');
                    }}
                    className="w-5 h-5"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Season Mode</span>
                  <input
                    type="radio"
                    name="theme"
                    checked={themeMode === 'season'}
                    onChange={() => {
                      setThemeMode('season');
                      seasonStartTimeRef.current = Date.now();
                      playSound('click');
                      if (musicEnabled) {
                        playBackgroundMusic();
                      }
                    }}
                    className="w-5 h-5"
                  />
                </div>
                
                {themeMode === 'season' && (
                  <div className="mt-4 p-3 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg">
                    <div className="text-sm font-medium mb-1">Current Season</div>
                    <div className="text-lg font-bold capitalize">{seasons[currentSeason].name}</div>
                    <div className="text-xs text-gray-600 mt-1">
                      Auto-cycles every {musicEnabled ? '3 minutes' : '1 minute'}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Audio Settings */}
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl`}>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Music className="w-5 h-5" />
                Audio
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Background Music</span>
                  <button
                    onClick={() => {
                      setMusicEnabled(!musicEnabled);
                      playSound('click');
                      if (!musicEnabled) {
                        playBackgroundMusic();
                      } else {
                        stopBackgroundMusic();
                      }
                    }}
                    className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                      musicEnabled 
                        ? `bg-gradient-to-r ${theme.accent}` 
                        : 'bg-gray-300'
                    }`}
                  >
                    <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                      musicEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}>
                      {musicEnabled ? 
                        <Volume2 className="w-4 h-4 text-violet-500 m-1" /> : 
                        <VolumeX className="w-4 h-4 text-gray-400 m-1" />
                      }
                    </div>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="font-medium">Game Sounds</span>
                  <button
                    onClick={() => {
                      setSoundEnabled(!soundEnabled);
                      playSound('click');
                    }}
                    className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                      soundEnabled 
                        ? `bg-gradient-to-r ${theme.accent}` 
                        : 'bg-gray-300'
                    }`}
                  >
                    <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg transform transition-transform duration-300 ${
                      soundEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}>
                      {soundEnabled ? 
                        <Gamepad2 className="w-4 h-4 text-violet-500 m-1" /> : 
                        <VolumeX className="w-4 h-4 text-gray-400 m-1" />
                      }
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Home Screen
  if (gameState === 'home') {
    return (
      <div className={`min-h-screen ${theme.background} relative`}>
        <SeasonalParticles />
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen relative z-10">
          <div className="text-center mb-12">
            <h1 className={`text-7xl font-black mb-6 bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent animate-pulse`}>
              Unravel
            </h1>
            <p className={`text-2xl font-light ${themeMode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              Crack the 4-digit mystery
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`w-8 h-8 rounded-lg bg-gradient-to-r ${theme.accent} opacity-60 animate-bounce`} 
                     style={{animationDelay: `${i * 0.1}s`}}></div>
              ))}
            </div>
            
            {themeMode === 'season' && (
              <div className="mt-6 text-sm font-medium opacity-75">
                Current Season: {seasons[currentSeason].name}
              </div>
            )}
          </div>
          
          <div className="flex flex-col gap-5 w-full max-w-xs">
            <button
              onClick={() => {
                startNewGame();
                playSound('click');
              }}
              className={`group flex items-center justify-center gap-3 bg-gradient-to-r ${theme.accent} hover:shadow-lg text-white px-8 py-5 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-2xl shadow-lg`}
            >
              <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
              Start Game
            </button>
            
            <button
              onClick={() => {
                setGameState('analytics');
                playSound('click');
              }}
              className={`flex items-center justify-center gap-3 ${theme.card} border-2 px-8 py-5 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-md`}
            >
              <BarChart3 className="w-6 h-6" />
              Analytics
            </button>
            
            <button
              onClick={() => {
                setGameState('history');
                playSound('click');
              }}
              className={`flex items-center justify-center gap-3 ${theme.card} border-2 px-8 py-5 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-md`}
            >
              <History className="w-6 h-6" />
              History
            </button>
            
            <button
              onClick={() => {
                setGameState('settings');
                playSound('click');
              }}
              className={`flex items-center justify-center gap-3 ${theme.card} border-2 px-8 py-5 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl shadow-md`}
            >
              <Settings className="w-6 h-6" />
              Settings
            </button>
          </div>
        </div>
        
        <audio ref={backgroundMusicRef} loop />
      </div>
    );
  }
  
  // Analytics Screen
  if (gameState === 'analytics') {
    return (
      <div className={`min-h-screen ${theme.background} relative`}>
        <SeasonalParticles />
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-3xl font-bold bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
              Analytics
            </h2>
            <button
              onClick={() => {
                setGameState('home');
                playSound('click');
              }}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105`}
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl transform hover:scale-105 transition-all duration-300`}>
              <h3 className="text-lg font-semibold mb-2 text-violet-600">Games Played</h3>
              <p className="text-4xl font-bold text-violet-500">{stats.gamesPlayed}</p>
            </div>
            
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl transform hover:scale-105 transition-all duration-300`}>
              <h3 className="text-lg font-semibold mb-2 text-green-600">Wins</h3>
              <p className="text-4xl font-bold text-green-500">{stats.wins}</p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.gamesPlayed > 0 ? Math.round((stats.wins / stats.gamesPlayed) * 100) : 0}% win rate
              </p>
            </div>
            
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl transform hover:scale-105 transition-all duration-300`}>
              <h3 className="text-lg font-semibold mb-2 text-red-600">Losses</h3>
              <p className="text-4xl font-bold text-red-500">{stats.losses}</p>
            </div>
            
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl transform hover:scale-105 transition-all duration-300`}>
              <h3 className="text-lg font-semibold mb-2 text-purple-600">Best Score</h3>
              <p className="text-4xl font-bold text-purple-500">
                {stats.bestScore ? `${stats.bestScore}` : 'N/A'}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {stats.bestScore ? 'guesses' : 'No wins yet'}
              </p>
            </div>
            
            <div className={`p-6 rounded-2xl ${theme.card} border-2 shadow-xl transform hover:scale-105 transition-all duration-300`}>
              <h3 className="text-lg font-semibold mb-2 text-orange-600">Average Guesses</h3>
              <p className="text-4xl font-bold text-orange-500">
                {stats.wins > 0 ? stats.averageGuesses : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // History Screen
  if (gameState === 'history') {
    return (
      <div className={`min-h-screen ${theme.background} relative`}>
        <SeasonalParticles />
        <div className="container mx-auto px-4 py-8 relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-3xl font-bold bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
              Game History
            </h2>
            <button
              onClick={() => {
                setGameState('home');
                playSound('click');
              }}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105`}
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
          
          <div className={`text-center py-16 ${themeMode === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="relative">
              <History className="w-16 h-16 mx-auto mb-6 opacity-30" />
              <div className={`absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r ${theme.accent} rounded-full animate-ping opacity-50`}></div>
            </div>
            <p className="text-xl font-medium mb-2">Game history coming soon!</p>
            <p className="text-sm">Your epic victories and defeats will be chronicled here.</p>
          </div>
        </div>
      </div>
    );
  }
  
  // Game Screen
  return (
    <div className={`min-h-screen ${theme.background} relative`}>
      <SeasonalParticles />
      <div className="container mx-auto px-4 py-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className={`text-3xl font-bold bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
            Unravel
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => {
                shareResult();
                playSound('click');
              }}
              disabled={guesses.length === 0}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100`}
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                setGameState('settings');
                playSound('click');
              }}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105`}
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={() => {
                setGameState('home');
                playSound('click');
              }}
              className={`p-3 rounded-xl ${theme.button} border-2 transition-all duration-300 transform hover:scale-105`}
            >
              <Home className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Game Board - Centered */}
        <div className="max-w-lg mx-auto mb-8">
          <div className="space-y-3">
            {/* Previous guesses */}
            {guesses.map((guess, index) => (
              <div key={index} className="flex gap-3 justify-center items-center">
                {/* Digit tiles */}
                <div className="flex gap-2">
                  {guess.guess.split('').map((digit, i) => (
                    <div
                      key={i}
                      className={`w-14 h-14 border-2 ${themeMode === 'dark' ? 'border-gray-600 bg-gray-800/80' : themeMode === 'season' ? `${theme.card} border-2` : 'border-gray-300 bg-white/80'} backdrop-blur-lg rounded-xl flex items-center justify-center text-2xl font-bold transition-all duration-300 shadow-lg`}
                      style={{
                        animationDelay: `${i * 0.1}s`
                      }}
                    >
                      {digit}
                    </div>
                  ))}
                </div>
                
                <div className={`w-px h-12 bg-gradient-to-b ${theme.accent} opacity-30`}></div>
                
                {/* Fame and Dots tiles */}
                <div className="flex gap-2">
                  <div
                    className={`w-12 h-12 border-2 border-green-400 bg-green-100/90 backdrop-blur-lg rounded-xl flex items-center justify-center text-lg font-bold text-green-700 transition-all duration-500 shadow-lg ${
                      animatingTiles.length > 0 && index === guesses.length - 1 ? 'animate-bounce scale-110' : ''
                    }`}
                  >
                    {guess.fame}
                  </div>
                  
                  <div
                    className={`w-12 h-12 border-2 border-yellow-400 bg-yellow-100/90 backdrop-blur-lg rounded-xl flex items-center justify-center text-lg font-bold text-yellow-700 transition-all duration-500 shadow-lg ${
                      animatingTiles.length > 0 && index === guesses.length - 1 ? 'animate-bounce scale-110' : ''
                    }`}
                  >
                    {guess.dots}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Current guess row */}
            {!gameOver && guesses.length < 6 && (
              <div className="flex gap-3 justify-center items-center">
                {/* Current guess digits */}
                <div className="flex gap-2">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-14 h-14 border-2 ${
                        i < currentGuess.length 
                          ? (themeMode === 'season' ? `${theme.card} border-2 border-opacity-80` : themeMode === 'dark' ? 'border-violet-400 bg-violet-900/50' : 'border-violet-400 bg-violet-50/80')
                          : (themeMode === 'season' ? `${theme.card} opacity-60` : themeMode === 'dark' ? 'border-gray-600 bg-gray-800/50' : 'border-gray-300 bg-white/50')
                      } backdrop-blur-lg rounded-xl flex items-center justify-center text-2xl font-bold transition-all duration-300 shadow-lg`}
                    >
                      {currentGuess[i] || ''}
                    </div>
                  ))}
                </div>
                
                <div className={`w-px h-12 bg-gradient-to-b ${theme.accent} opacity-20`}></div>
                
                {/* Empty fame/dots tiles */}
                <div className="flex gap-2">
                  <div className={`w-12 h-12 border-2 ${themeMode === 'season' ? `${theme.card} opacity-40` : themeMode === 'dark' ? 'border-gray-700 bg-gray-800/30' : 'border-gray-200 bg-gray-100/50'} backdrop-blur-lg rounded-xl shadow-lg`}></div>
                  <div className={`w-12 h-12 border-2 ${themeMode === 'season' ? `${theme.card} opacity-40` : themeMode === 'dark' ? 'border-gray-700 bg-gray-800/30' : 'border-gray-200 bg-gray-100/50'} backdrop-blur-lg rounded-xl shadow-lg`}></div>
                </div>
              </div>
            )}
            
            {/* Empty rows */}
            {[...Array(Math.max(0, 6 - guesses.length - (gameOver ? 0 : 1)))].map((_, index) => (
              <div key={`empty-${index}`} className="flex gap-3 justify-center items-center">
                <div className="flex gap-2">
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-14 h-14 border-2 ${themeMode === 'season' ? `${theme.card} opacity-20` : themeMode === 'dark' ? 'border-gray-800 bg-gray-900/30' : 'border-gray-100 bg-gray-50/30'} backdrop-blur-lg rounded-xl shadow-lg`}
                    ></div>
                  ))}
                </div>
                
                <div className={`w-px h-12 bg-gradient-to-b ${theme.accent} opacity-10`}></div>
                
                <div className="flex gap-2">
                  <div className={`w-12 h-12 border-2 ${themeMode === 'season' ? `${theme.card} opacity-20` : themeMode === 'dark' ? 'border-gray-800 bg-gray-900/30' : 'border-gray-100 bg-gray-50/30'} backdrop-blur-lg rounded-xl shadow-lg`}></div>
                  <div className={`w-12 h-12 border-2 ${themeMode === 'season' ? `${theme.card} opacity-20` : themeMode === 'dark' ? 'border-gray-800 bg-gray-900/30' : 'border-gray-100 bg-gray-50/30'} backdrop-blur-lg rounded-xl shadow-lg`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* On-screen Keyboard */}
        <div className="max-w-sm mx-auto">
          <div className="space-y-4">
            {/* Top row: 0-4 */}
            <div className="flex gap-2 justify-center">
              {[0, 1, 2, 3, 4].map(digit => (
                <button
                  key={digit}
                  onClick={() => {
                    handleDigitInput(digit.toString());
                    playSound('click');
                  }}
                  disabled={gameOver || currentGuess.includes(digit.toString())}
                  className={`w-12 h-12 border-2 ${theme.button} rounded-xl font-bold transition-all duration-200 transform active:scale-95 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg`}
                >
                  {digit}
                </button>
              ))}
            </div>
            
            {/* Bottom row: 5-9 */}
            <div className="flex gap-2 justify-center">
              {[5, 6, 7, 8, 9].map(digit => (
                <button
                  key={digit}
                  onClick={() => {
                    handleDigitInput(digit.toString());
                    playSound('click');
                  }}
                  disabled={gameOver || currentGuess.includes(digit.toString())}
                  className={`w-12 h-12 border-2 ${theme.button} rounded-xl font-bold transition-all duration-200 transform active:scale-95 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg`}
                >
                  {digit}
                </button>
              ))}
            </div>
            
            {/* Action buttons */}
            <div className="flex gap-3 justify-center mt-6">
              <button
                onClick={() => {
                  handleDelete();
                  playSound('click');
                }}
                disabled={gameOver || currentGuess.length === 0}
                className={`px-8 py-4 border-2 ${theme.button} rounded-xl font-semibold transition-all duration-200 transform active:scale-95 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg`}
              >
                Delete
              </button>
              <button
                onClick={() => {
                  makeGuess();
                  playSound('click');
                }}
                disabled={gameOver || currentGuess.length !== 4}
                className={`px-8 py-4 bg-gradient-to-r ${theme.accent} text-white rounded-xl font-semibold transition-all duration-200 transform active:scale-95 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-lg`}
              >
                Guess
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`${theme.card} border-2 rounded-2xl p-8 max-w-sm w-full transform transition-all duration-300 scale-100 shadow-2xl`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-2xl font-bold bg-gradient-to-r ${theme.accent} bg-clip-text text-transparent`}>
                {modalContent.title}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  playSound('click');
                }}
                className={`p-2 rounded-lg ${themeMode === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-all duration-200`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className={`mb-8 text-lg ${themeMode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              {modalContent.message}
            </p>
            
            {(modalContent.type === 'win' || modalContent.type === 'lose') && (
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    startNewGame();
                    playSound('click');
                  }}
                  className={`flex-1 bg-gradient-to-r ${theme.accent} text-white px-6 py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg transform hover:scale-105`}
                >
                  <RotateCcw className="w-5 h-5" />
                  Replay
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setGameState('home');
                    playSound('click');
                  }}
                  className={`flex-1 border-2 ${theme.button} px-6 py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg transform hover:scale-105`}
                >
                  <Home className="w-5 h-5" />
                  Exit
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UnravelGame;