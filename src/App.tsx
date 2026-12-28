import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutView } from './components/AboutView';
import { BottomNav } from './components/BottomNav';
import { DailyRewardModal } from './components/DailyRewardModal';
import { GameScreen } from './components/GameScreen';
import { HomeView } from './components/HomeView';
import { OfflineAdNotice } from './components/OfflineAdNotice';
import { OnlineView } from './components/OnlineView';
import { PreGameSetupModal } from './components/PreGameSetupModal';
import { ShopView } from './components/ShopView';
import { SplashScreen } from './components/SplashScreen';
import { StatsView } from './components/StatsView';
import { useOnlineSocket } from './hooks/useOnlineSocket';
import { useOnlineVoice } from './hooks/useOnlineVoice';
import {
  AD_COIN_REWARD,
  type AiDifficulty,
  type GameId,
  type MatchRecord,
  type NavTab,
  type PieceThemeId,
  type PlayMode,
} from './types/games';
import type { PlayerAvatar, SavedOfflineMatch } from './utils/storage';
import type { LudoPlayerNum } from './games/ludo';
import { getGameSkinPrice, type GameSkin } from './data/skins';
import {
  setHapticsEnabled,
  setSoundMuted,
  setTauntMuted,
  sfx,
} from './utils/sound';
import {
  requestWortisePrivacyChoices,
  showWortiseInterstitialAd,
  showWortiseRewardedAd,
} from './utils/wortiseAds';
import {
  appendMatchRecord,
  canClaimDailyReward,
  clearMatchHistory,
  equipGameSkin,
  getNextDailyRewardDay,
  incrementRoundsCompleted,
  getOrCreateInviteCode,
  loadLastInterstitialAt,
  loadAiDifficulty,
  loadCoins,
  loadCompletedLevels,
  loadEquippedSkins,
  loadHints,
  loadHapticsEnabled,
  loadIs3DView,
  loadLastOfflineMode,
  loadMatchStake,
  loadMatchHistory,
  loadMuted,
  loadPieceTheme,
  loadPlayerAvatar,
  loadPlayerName,
  loadSavedOfflineMatch,
  loadSelectedLevel,
  loadTauntMuted,
  loadUnlockedSkins,
  markDailyRewardClaimed,
  markLevelCompleted,
  saveAiDifficulty,
  saveCoins,
  saveHints,
  saveHapticsEnabled,
  saveLastInterstitialAt,
  saveIs3DView,
  saveLastOfflineMode,
  saveMatchStake,
  saveMuted,
  savePieceTheme,
  savePlayerAvatar,
  savePlayerName,
  clearSavedOfflineMatch,
  saveSelectedLevel,
  saveTauntMuted,
  unlockGameSkin,
  redeemInviteCode,
} from './utils/storage';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('games');
  const [offlineMode, setOfflineMode] = useState<'ai' | 'local'>(() => loadLastOfflineMode());
  const [ludoPlayerCount, setLudoPlayerCount] = useState<2 | 3 | 4>(() => {
    try {
      const saved = window.localStorage.getItem('majlis_ludo_players');
      if (saved === '3') return 3;
      if (saved === '4') return 4;
      return 2;
    } catch {
      return 2;
    }
  });
  const [ludoPlayerColor, setLudoPlayerColor] = useState<LudoPlayerNum>(() => {
    try {
      const saved = window.localStorage.getItem('majlis_ludo_color');
      if (saved === '2') return 2;
      if (saved === '3') return 3;
      if (saved === '4') return 4;
      return 1;
    } catch {
      return 1;
    }
  });
  const [setupGameId, setSetupGameId] = useState<GameId | null>(null);
  const [activeOfflineGame, setActiveOfflineGame] = useState<GameId | null>(null);
  const [inOnlineMatch, setInOnlineMatch] = useState(false);
  const [onlineSelectedGameId, setOnlineSelectedGameId] = useState<GameId | null>(null);
  const [matchPlayerNames, setMatchPlayerNames] = useState<string[]>([]);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showExitToast, setShowExitToast] = useState(false);

  const [pieceThemeId, setPieceThemeId] = useState<PieceThemeId>(() => loadPieceTheme());
  const [is3DView, setIs3DView] = useState<boolean>(() => loadIs3DView());
  const [aiDifficulty, setAiDifficulty] = useState<AiDifficulty>(() => loadAiDifficulty());
  const [aiTimerEnabled, setAiTimerEnabled] = useState(false);
  const [selectedLevels, setSelectedLevels] = useState<Record<string, number>>(() => {
    const ids: GameId[] = ['seega','safarjat','kalb_tafar','chess','dama','ludo','connect4','backgammon','hareeg'];
    return Object.fromEntries(ids.map((id) => [id, loadSelectedLevel(id)]));
  });
  const [completedLevels, setCompletedLevels] = useState<Record<string, number[]>>(() => {
    const ids: GameId[] = ['seega','safarjat','kalb_tafar','chess','dama','ludo','connect4','backgammon','hareeg'];
    return Object.fromEntries(ids.map((id) => [id, loadCompletedLevels(id)]));
  });
  const [coins, setCoins] = useState<number>(() => loadCoins());
  const [selectedStake, setSelectedStake] = useState<number>(() => loadMatchStake());
  const [matchStake, setMatchStake] = useState(0);
  const [hints, setHints] = useState<number>(() => loadHints());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    setSoundMuted(m);
    return m;
  });
  const [hapticsEnabled, setHapticsEnabledState] = useState<boolean>(() => {
    const enabled = loadHapticsEnabled();
    setHapticsEnabled(enabled);
    return enabled;
  });
  const [tauntMuted, setTauntMutedState] = useState<boolean>(() => {
    const tm = loadTauntMuted();
    setTauntMuted(tm);
    return tm;
  });
  const [playerName, setPlayerName] = useState<string>(() => loadPlayerName());
  const [playerAvatar, setPlayerAvatar] = useState<PlayerAvatar>(() => loadPlayerAvatar());
  const [savedMatch, setSavedMatch] = useState<SavedOfflineMatch | null>(() => loadSavedOfflineMatch());
  const [inviteCode] = useState<string>(() => getOrCreateInviteCode());
  const [history, setHistory] = useState<MatchRecord[]>(() => loadMatchHistory());
  const [unlockedSkins, setUnlockedSkins] = useState<Record<GameId, string[]>>(() =>
    loadUnlockedSkins(),
  );
  const [equippedSkins, setEquippedSkins] = useState<Record<GameId, string>>(() =>
    loadEquippedSkins(),
  );
  const [offlineAdMsg, setOfflineAdMsg] = useState<string | null>(null);
  const onlineEnabled = true;
  const socket = useOnlineSocket(onlineEnabled);
  const voice = useOnlineVoice({
    onlineActive: onlineEnabled,
    connState: socket.connState,
    activeRoom: socket.activeRoom,
    muted,
    incomingRtcSignal: socket.incomingRtcSignal,
    onSendRtcSignal: socket.sendRtcSignal,
    onClearRtcSignal: socket.clearRtcSignal,
  });

  // Refs for reading fresh state inside popstate handler
  const stateRef = useRef({
    activeTab,
    setupGameId,
    activeOfflineGame,
    inOnlineMatch,
    showExitConfirm,
  });
  stateRef.current = {
    activeTab,
    setupGameId,
    activeOfflineGame,
    inOnlineMatch,
    showExitConfirm,
  };

  const ignoreNextPopRef = useRef(false);
  const exitPressedAtRef = useRef(0);
  const exitToastTimerRef = useRef<number | null>(null);
  const leaveRoomRef = useRef(socket.leaveRoom);
  leaveRoomRef.current = socket.leaveRoom;

  // Initialize a history guard state at app boot for Android Back button interception
  useEffect(() => {
    window.history.replaceState({ majlis: 'root' }, '');
    window.history.pushState({ majlis: 'home' }, '');

    const onPopState = () => {
      if (ignoreNextPopRef.current) {
        ignoreNextPopRef.current = false;
        return;
      }

      const curr = stateRef.current;

      // 1. If exit modal is open, cancel it and keep player on Home
      if (curr.showExitConfirm) {
        setShowExitConfirm(false);
        window.history.pushState({ majlis: 'home' }, '');
        return;
      }

      // 2. Confirm before leaving an online match for the home screen.
      if (curr.inOnlineMatch) {
        setShowExitConfirm(true);
        window.history.pushState({ majlis: 'home' }, '');
        return;
      }

      // 3. Confirm before leaving an offline game for the home screen.
      if (curr.activeOfflineGame) {
        setShowExitConfirm(true);
        window.history.pushState({ majlis: 'home' }, '');
        return;
      }

      // 3.5 If Pre-Game Setup is open, dismiss it
      if (curr.setupGameId) {
        setSetupGameId(null);
        window.history.pushState({ majlis: 'home' }, '');
        return;
      }

      // 4. If in another bottom-nav tab (online / stats), return to Home
      if (curr.activeTab !== 'games') {
        const previousScreen = window.history.state?.majlis;
        const previousTab = (
          typeof previousScreen === 'string' && previousScreen.startsWith('tab:')
            ? previousScreen.slice(4)
            : 'games'
        ) as NavTab;
        setActiveTab(previousTab);
        return;
      }

      const previousScreen = window.history.state?.majlis;
      if (typeof previousScreen === 'string' && previousScreen.startsWith('tab:')) {
        setActiveTab(previousScreen.slice(4) as NavTab);
        return;
      }

      // 5. Require a second Back press at the home screen before leaving.
      const now = Date.now();
      if (now - exitPressedAtRef.current < 2000) {
        exitPressedAtRef.current = 0;
        setShowExitToast(false);
        if (exitToastTimerRef.current !== null) {
          window.clearTimeout(exitToastTimerRef.current);
          exitToastTimerRef.current = null;
        }
        window.history.back();
        return;
      }

      exitPressedAtRef.current = now;
      setShowExitToast(true);
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
      }
      exitToastTimerRef.current = window.setTimeout(() => {
        exitPressedAtRef.current = 0;
        exitToastTimerRef.current = null;
        setShowExitToast(false);
      }, 2000);
      window.history.pushState({ majlis: 'home' }, '');
    };

    window.addEventListener('popstate', onPopState);
        document.addEventListener('backbutton', onPopState, false);
    
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
      }
    };
  }, []);

  const resetExitPrompt = useCallback(() => {
    exitPressedAtRef.current = 0;
    setShowExitToast(false);
    if (exitToastTimerRef.current !== null) {
      window.clearTimeout(exitToastTimerRef.current);
      exitToastTimerRef.current = null;
    }
  }, []);

  // Push history entry whenever player navigates forward into a tab or game
  const navigateToTab = useCallback(
    (tab: NavTab) => {
      if (tab === activeTab) return;
      resetExitPrompt();
      window.history.pushState({ majlis: `tab:${tab}` }, '');
      setActiveTab(tab);
    },
    [activeTab, resetExitPrompt],
  );

  const openOfflineGame = useCallback(
    (id: GameId) => {
      resetExitPrompt();
      window.history.pushState({ majlis: `game:${id}` }, '');
      setActiveOfflineGame(id);
    },
    [resetExitPrompt],
  );

  const closeOfflineGame = useCallback(() => {
    setSavedMatch(loadSavedOfflineMatch());
    setActiveOfflineGame(null);
    setActiveTab('games');
    if (window.history.state?.majlis?.startsWith?.('game:')) {
      ignoreNextPopRef.current = true;
      window.history.back();
    }
  }, []);

  useEffect(() => {
    if (socket.activeRoom?.status === 'playing' && activeTab === 'online' && !inOnlineMatch) {
      window.history.pushState({ majlis: 'online_match' }, '');
      setInOnlineMatch(true);
    }
    if (!socket.activeRoom && inOnlineMatch) {
      setInOnlineMatch(false);
    }
  }, [socket.activeRoom?.status, socket.activeRoom?.code, activeTab, inOnlineMatch]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    if (canClaimDailyReward()) {
      setShowDailyReward(true);
    }
  }, []);

  const handleModeChange = useCallback((mode: 'ai' | 'local') => {
    setOfflineMode(mode);
    saveLastOfflineMode(mode);
  }, []);

  const handleLudoPlayerCountChange = useCallback((count: 2 | 3 | 4) => {
    setLudoPlayerCount(count);
    try {
      window.localStorage.setItem('majlis_ludo_players', String(count));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleLudoPlayerColorChange = useCallback((color: LudoPlayerNum) => {
    setLudoPlayerColor(color);
    try {
      window.localStorage.setItem('majlis_ludo_color', String(color));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleThemeChange = useCallback((themeId: PieceThemeId) => {
    setPieceThemeId(themeId);
    savePieceTheme(themeId);
  }, []);

  const handleToggle3D = useCallback((value: boolean) => {
    setIs3DView(value);
    saveIs3DView(value);
  }, []);

  const handleDifficultyChange = useCallback((diff: AiDifficulty) => {
    setAiDifficulty(diff);
    saveAiDifficulty(diff);
  }, []);

  const handleSelectLevel = useCallback((gId: GameId, level: number) => {
    saveSelectedLevel(gId, level);
    setSelectedLevels((prev) => ({ ...prev, [gId]: level }));
  }, []);

  const handleCompleteLevel = useCallback((gId: GameId, level: number) => {
    const next = markLevelCompleted(gId, level);
    setCompletedLevels((prev) => ({ ...prev, [gId]: next }));
  }, []);

  const handleAwardCoins = useCallback((amount: number) => {
    setCoins((prev) => {
      const next = prev + amount;
      saveCoins(next);
      return next;
    });
  }, []);

  const handleRequestRewardedAd = useCallback((
    onGranted: (coinsAdded: number) => void,
    rewardAmount = AD_COIN_REWARD,
  ) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setOfflineAdMsg(
        rewardAmount > 0
          ? `لا يوجد اتصال بالإنترنت حالياً. اتصل بالشبكة لمشاهدة الإعلان والحصول على +${rewardAmount} كوينز.`
          : 'لا يوجد اتصال بالإنترنت حالياً لمشاهدة الإعلان وإكمال هذه الميزة.',
      );
      return;
    }
    const nativeAd = showWortiseRewardedAd();
    if (nativeAd) {
      void nativeAd.then((earned) => {
        if (earned) onGranted(rewardAmount);
        else setOfflineAdMsg('الإعلان غير متاح حالياً أو لم يكتمل؛ لم تتم إضافة أي مكافأة.');
      }).catch((error: unknown) => {
        console.error('Wortise rewarded ad failed', error);
        setOfflineAdMsg('تعذر تشغيل الإعلان حالياً. حاول مرة أخرى لاحقاً.');
      });
      return;
    }
    setOfflineAdMsg('إعلان Wortise غير متاح على هذا الجهاز؛ لم تتم إضافة أي كوينز.');
  }, []);

  const handleEquipSkin = useCallback((gameId: GameId, skinId: string) => {
    setEquippedSkins(equipGameSkin(gameId, skinId));
  }, []);

  const handleRequestSkinUnlockAd = useCallback((gameId: GameId, skin: GameSkin) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setOfflineAdMsg(
        `لا يوجد اتصال بالإنترنت حالياً. يرجى الاتصال بالشبكة لمشاهدة الإعلان وفتح تشكيلة «${skin.name}».`,
      );
      return;
    }
    const nativeAd = showWortiseRewardedAd();
    if (nativeAd) {
      void nativeAd.then((earned) => {
        if (earned) {
          sfx.coin();
          setUnlockedSkins(unlockGameSkin(gameId, skin.id));
          setEquippedSkins(equipGameSkin(gameId, skin.id));
        } else {
          setOfflineAdMsg('الإعلان غير متاح حالياً أو لم يكتمل؛ لم تُفتح التشكيلة.');
        }
      }).catch((error: unknown) => {
        console.error('Wortise skin unlock ad failed', error);
        setOfflineAdMsg('تعذر تشغيل الإعلان حالياً. حاول مرة أخرى لاحقاً.');
      });
      return;
    }
    setOfflineAdMsg(`إعلان Wortise غير متاح على هذا الجهاز؛ لم تُفتح تشكيلة «${skin.name}».`);
  }, []);

  const handleRoundCompleted = useCallback(() => {
    const completedMatches = incrementRoundsCompleted();
    if (
      completedMatches % 3 !== 0 ||
      Date.now() - loadLastInterstitialAt() < 3 * 60 * 1000
    ) {
      return;
    }

    const interstitial = showWortiseInterstitialAd();
    if (!interstitial) return;
    void interstitial.then((shown) => {
      if (shown) saveLastInterstitialAt(Date.now());
    });
  }, []);

  const handleRedeemInvite = useCallback(
    (code: string) => {
      const result = redeemInviteCode(code);
      if (result === 'success') handleAwardCoins(500);
      return result;
    },
    [handleAwardCoins],
  );

  const handleConsumeHint = useCallback((): boolean => {
    if (hints <= 0) return false;
    const next = Math.max(0, hints - 1);
    saveHints(next);
    setHints(next);
    return true;
  }, [hints]);

  const handleBuyHints = useCallback(
    (amount: number, cost: number): boolean => {
      if (coins < cost) return false;
      setCoins((prev) => {
        const next = Math.max(0, prev - cost);
        saveCoins(next);
        return next;
      });
      setHints((prev) => {
        const next = prev + amount;
        saveHints(next);
        return next;
      });
      return true;
    },
    [coins],
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      saveMuted(next);
      return next;
    });
  }, []);

  const handleToggleHaptics = useCallback(() => {
    setHapticsEnabledState((prev) => {
      const next = !prev;
      setHapticsEnabled(next);
      saveHapticsEnabled(next);
      return next;
    });
  }, []);

  const handlePrivacyChoices = useCallback(() => {
    if (!requestWortisePrivacyChoices()) {
      setOfflineAdMsg('خيارات الخصوصية متاحة في تطبيق أندرويد فقط.');
    }
  }, []);

  const handleToggleTauntMute = useCallback(() => {
    setTauntMutedState((prev) => {
      const next = !prev;
      setTauntMuted(next);
      saveTauntMuted(next);
      return next;
    });
  }, []);

  const handlePlayerNameChange = useCallback((name: string) => {
    setPlayerName(name);
    savePlayerName(name);
  }, []);

  const handlePlayerAvatarChange = useCallback((avatar: PlayerAvatar) => {
    setPlayerAvatar(avatar);
    savePlayerAvatar(avatar);
  }, []);

  const handleResumeSavedMatch = useCallback(() => {
    const saved = loadSavedOfflineMatch();
    if (!saved) {
      setSavedMatch(null);
      return;
    }
    setOfflineMode(saved.mode);
    saveLastOfflineMode(saved.mode);
    setMatchPlayerNames(saved.playerNames);
    handleLudoPlayerCountChange(saved.ludoPlayerCount);
    handleLudoPlayerColorChange(saved.ludoPlayerColor);
    handleDifficultyChange(saved.difficulty);
    handleSelectLevel(saved.gameId, saved.selectedLevel);
    setAiTimerEnabled(saved.aiTimerEnabled);
    setMatchStake(saved.stake);
    resetExitPrompt();
    window.history.pushState({ majlis: `game:${saved.gameId}` }, '');
    setActiveOfflineGame(saved.gameId);
  }, [
    resetExitPrompt,
    handleLudoPlayerCountChange,
    handleLudoPlayerColorChange,
    handleDifficultyChange,
    handleSelectLevel,
  ]);

  const handleMatchEnd = useCallback(
    (gameId: GameId, mode: PlayMode, result: 'win' | 'loss' | 'draw' | 'p1' | 'p2') => {
      if (mode !== 'online') {
        clearSavedOfflineMatch();
        setSavedMatch(null);
      }
      setHistory(appendMatchRecord({ gameId, mode, result }));
      if (mode === 'online' || matchStake === 0) return;
      const payout = result === 'draw'
        ? matchStake
        : result === 'win' || result === 'p1'
          ? matchStake * 2
          : 0;
      if (payout > 0) {
        setCoins((previous) => {
          const next = previous + payout;
          saveCoins(next);
          return next;
        });
      }
      setMatchStake(0);
    },
    [matchStake],
  );

  const handleClearHistory = useCallback(() => {
    clearMatchHistory();
    setHistory([]);
  }, []);

  const handleConfirmBack = useCallback(() => {
    setShowExitConfirm(false);
    setSavedMatch(loadSavedOfflineMatch());
    if (stateRef.current.inOnlineMatch) leaveRoomRef.current();
    setInOnlineMatch(false);
    setActiveOfflineGame(null);
    setSetupGameId(null);
    setActiveTab('games');
    window.history.pushState({ majlis: 'home' }, '');
  }, []);

  const isPlayingOnline = inOnlineMatch && socket.activeRoom !== null;
  const isPlayingOffline = activeOfflineGame !== null;

  return (
    <div className="min-h-full bg-[#071F16] text-[#F5EFE0]">
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      {!isPlayingOffline && !isPlayingOnline && (
        <>
          {activeTab === 'games' && (
            <HomeView
              coins={coins}
              inviteCode={inviteCode}
              savedMatch={savedMatch}
              onResumeSavedMatch={handleResumeSavedMatch}
              onOpenShop={() => navigateToTab('shop')}
              onSelectGame={(id) => {
                resetExitPrompt();
                setSetupGameId(id);
              }}
              onRedeemInvite={handleRedeemInvite}
            />
          )}

          {activeTab === 'online' && (
            <OnlineView
              initialGameId={onlineSelectedGameId}
              playerName={playerName}
              connState={socket.connState}
              onRetryConnection={socket.retryConnection}
              publicRooms={socket.publicRooms}
              activeRoom={socket.activeRoom}
              errorMsg={socket.errorMsg}
              onCreateRoom={socket.createRoom}
              onJoinRoom={socket.joinRoom}
              onLeaveRoom={socket.leaveRoom}
              onSelectGame={setOnlineSelectedGameId}
              onBackToGames={() => navigateToTab('games')}
            />
          )}

          {activeTab === 'shop' && (
            <ShopView
              coins={coins}
              hints={hints}
              pieceThemeId={pieceThemeId}
              unlockedSkins={unlockedSkins}
              equippedSkins={equippedSkins}
              onAddCoins={handleAwardCoins}
              onRequestRewardedAd={(onDone) => {
                handleRequestRewardedAd(onDone);
              }}
              onBuyHints={handleBuyHints}
              onBuySkin={(gameId, skin) => {
                const price = getGameSkinPrice(skin);
                if (coins < price || unlockedSkins[gameId]?.includes(skin.id)) return false;
                setCoins((prev) => {
                  const next = Math.max(0, prev - price);
                  saveCoins(next);
                  return next;
                });
                setUnlockedSkins(unlockGameSkin(gameId, skin.id));
                setEquippedSkins(equipGameSkin(gameId, skin.id));
                return true;
              }}
              onSelectTheme={handleThemeChange}
              onEquipSkin={handleEquipSkin}
              onRequestSkinUnlockAd={handleRequestSkinUnlockAd}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView history={history} onClear={handleClearHistory} />
          )}

          {activeTab === 'about' && (
            <AboutView
              playerName={playerName}
              playerAvatar={playerAvatar}
              onPlayerNameChange={handlePlayerNameChange}
              onPlayerAvatarChange={handlePlayerAvatarChange}
              onSelectGame={(id) => {
                resetExitPrompt();
                setSetupGameId(id);
              }}
            />
          )}

          <BottomNav
            activeTab={activeTab}
            onChange={navigateToTab}
            hasActiveRoom={Boolean(socket.activeRoom)}
          />

          <PreGameSetupModal
            gameId={setupGameId}
            coins={coins}
            initialStake={selectedStake}
            initialDifficulty={aiDifficulty}
            initialSelectedLevel={
              setupGameId ? (selectedLevels[setupGameId] ?? 1) : 1
            }
            initialLudoPlayerCount={ludoPlayerCount}
            initialLudoPlayerColor={ludoPlayerColor}
            initialPlayerName={playerName}
            initialPieceThemeId={pieceThemeId}
            onClose={() => setSetupGameId(null)}
            onOpenOnline={(id) => {
              setOnlineSelectedGameId(id);
              setSetupGameId(null);
              navigateToTab('online');
            }}
            onStartGame={({
              gameId: chosenId,
              mode: chosenMode,
              difficulty,
              ludoPlayerCount: cnt,
              ludoPlayerColor: col,
              playerNames,
              pieceThemeId: selectedPieceTheme,
              selectedLevel,
              stake,
              aiTimerEnabled: aiTimerEnabledForMatch,
            }) => {
              if (coins < stake) {
                setOfflineAdMsg('رصيدك غير كافٍ لطاولة الرهان المحددة.');
                return;
              }
              setCoins((previous) => {
                const next = Math.max(0, previous - stake);
                saveCoins(next);
                return next;
              });
              clearSavedOfflineMatch();
              setSavedMatch(null);
              setMatchStake(stake);
              setSelectedStake(stake);
              saveMatchStake(stake);
              handleModeChange(chosenMode);
              handleDifficultyChange(difficulty);
              handleLudoPlayerCountChange(cnt);
              handleLudoPlayerColorChange(col);
              setMatchPlayerNames(playerNames);
              handlePlayerNameChange(playerNames[0] || playerName);
              handleThemeChange(selectedPieceTheme);
              handleSelectLevel(chosenId, selectedLevel);
              setAiTimerEnabled(aiTimerEnabledForMatch);
              setSetupGameId(null);
              openOfflineGame(chosenId);
            }}
          />
        </>
      )}

      {isPlayingOffline && (
        <GameScreen
          gameId={activeOfflineGame}
          mode={offlineMode}
          aiDifficulty={aiDifficulty}
          playerNames={matchPlayerNames}
          ludoPlayerCount={ludoPlayerCount}
          ludoPlayerColor={ludoPlayerColor}
          selectedLevel={selectedLevels[activeOfflineGame] ?? 1}
          completedLevels={completedLevels[activeOfflineGame] ?? []}
          coins={coins}
          hints={hints}
          pieceThemeId={pieceThemeId}
          unlockedSkinIds={unlockedSkins[activeOfflineGame] ?? []}
          equippedSkinId={equippedSkins[activeOfflineGame] ?? ''}
          is3DView={is3DView}
          muted={muted}
          hapticsEnabled={hapticsEnabled}
          tauntMuted={tauntMuted}
          playerAvatar={playerAvatar}
          matchStake={matchStake}
          aiTimerEnabled={aiTimerEnabled}
          onModeChange={handleModeChange}
          onDifficultyChange={handleDifficultyChange}
          onSelectLevel={handleSelectLevel}
          onCompleteLevel={handleCompleteLevel}
          onThemeChange={handleThemeChange}
          onEquipSkin={(skinId) => handleEquipSkin(activeOfflineGame, skinId)}
          onRequestSkinUnlockAd={(skin) => handleRequestSkinUnlockAd(activeOfflineGame, skin)}
          onToggle3D={handleToggle3D}
          onToggleMute={handleToggleMute}
          onToggleHaptics={handleToggleHaptics}
          onToggleTauntMute={handleToggleTauntMute}
          onBack={closeOfflineGame}
          onAwardCoins={handleAwardCoins}
          onRequestRewardedAd={(onDone, rewardAmount) => {
            handleRequestRewardedAd(onDone, rewardAmount);
          }}
          onRequestPrivacyChoices={handlePrivacyChoices}
          onRoundCompleted={handleRoundCompleted}
          onConsumeHint={handleConsumeHint}
          onBuyHints={handleBuyHints}
          onMatchEnd={handleMatchEnd}
        />
      )}

      {isPlayingOnline && socket.activeRoom && (
        <GameScreen
          gameId={socket.activeRoom.gameId}
          mode="online"
          aiDifficulty={aiDifficulty}
          selectedLevel={selectedLevels[socket.activeRoom.gameId] ?? 1}
          completedLevels={completedLevels[socket.activeRoom.gameId] ?? []}
          coins={coins}
          hints={hints}
          pieceThemeId={pieceThemeId}
          unlockedSkinIds={unlockedSkins[socket.activeRoom.gameId] ?? []}
          equippedSkinId={equippedSkins[socket.activeRoom.gameId] ?? ''}
          is3DView={is3DView}
          muted={muted}
          hapticsEnabled={hapticsEnabled}
          tauntMuted={tauntMuted}
          playerAvatar={playerAvatar}
          onlineRoom={socket.activeRoom}
          incomingTaunt={socket.incomingTaunt}
          incomingVoice={socket.incomingVoice}
          onThemeChange={handleThemeChange}
          onEquipSkin={(skinId) => handleEquipSkin(socket.activeRoom!.gameId, skinId)}
          onRequestSkinUnlockAd={(skin) =>
            handleRequestSkinUnlockAd(socket.activeRoom!.gameId, skin)
          }
          onToggle3D={handleToggle3D}
          onToggleMute={handleToggleMute}
          onToggleHaptics={handleToggleHaptics}
          onToggleTauntMute={handleToggleTauntMute}
          onBack={() => {
            socket.leaveRoom();
            setInOnlineMatch(false);
            if (window.history.state?.majlis === 'online_match') {
              ignoreNextPopRef.current = true;
              window.history.back();
            }
          }}
          onAwardCoins={handleAwardCoins}
          onRequestRewardedAd={(onDone, rewardAmount) => {
            handleRequestRewardedAd(onDone, rewardAmount);
          }}
          onRequestPrivacyChoices={handlePrivacyChoices}
          onRoundCompleted={handleRoundCompleted}
          onConsumeHint={handleConsumeHint}
          onBuyHints={handleBuyHints}
          onMatchEnd={handleMatchEnd}
          onOnlineStatePush={socket.pushState}
          onOnlineTaunt={socket.sendTaunt}
          onOnlineVoice={socket.sendVoice}
          onClearOnlineTaunt={socket.clearTaunt}
          onClearOnlineVoice={socket.clearVoice}
          onOnlineRestart={socket.restartRoom}
          onlineVoice={{
            isNetworkOnline: voice.isNetworkOnline,
            micEnabled: voice.micEnabled,
            isSpeaking: voice.isSpeaking,
            isRemoteSpeaking: voice.isRemoteSpeaking,
            offlineAlert: voice.offlineAlert,
            onToggleMic: voice.toggleMic,
            onClearOfflineAlert: voice.clearOfflineAlert,
          }}
        />
      )}

      {showExitToast && (
        <div
          role="status"
          className="fixed bottom-8 left-1/2 z-[110] -translate-x-1/2 rounded-full border border-[#D4AF37]/60 bg-[#0D3627]/95 px-5 py-3 text-sm font-extrabold text-[#F5DC84] shadow-xl"
        >
          اضغط مرة أخرى للخروج
        </div>
      )}

      {/* Confirm phone Back navigation before leaving an active match. */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
          onClick={() => {
            setShowExitConfirm(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="exit-dialog-title"
            className="flex w-full max-w-xs flex-col items-center gap-5 rounded-3xl bg-[#0D3627] border border-[#D4AF37]/45 p-6 text-center shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="exit-dialog-title" className="text-lg font-extrabold text-[#F5EFE0]">
              هل تريد الانسحاب من المباراة الحالية؟
            </h2>
            <div className="grid w-full grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  setShowExitConfirm(false);
                }}
                className="rounded-xl bg-[#082419] py-2.5 text-sm font-bold text-[#F5EFE0] border border-[#D4AF37]/30"
              >
                البقاء في المباراة
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  handleConfirmBack();
                }}
                className="rounded-xl bg-[#D4AF37] py-2.5 text-sm font-extrabold text-[#0A2E20]"
              >
                الانسحاب
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Daily Reward Popup (appears once every 24 hours on launch) */}
      <DailyRewardModal
        open={!showSplash && showDailyReward}
        day={getNextDailyRewardDay()}
        onClaimFree={(amount) => {
          markDailyRewardClaimed();
          handleAwardCoins(amount);
        }}
        onClaimBonus={(freeAmount, bonusAmount) => {
          markDailyRewardClaimed();
          handleAwardCoins(freeAmount + bonusAmount);
        }}
        onRequestBonusAd={(onGranted) => {
          handleRequestRewardedAd(onGranted);
        }}
        onClose={() => setShowDailyReward(false)}
      />

      <OfflineAdNotice message={offlineAdMsg} onClose={() => setOfflineAdMsg(null)} />
    </div>
  );
}
