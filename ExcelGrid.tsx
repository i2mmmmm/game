interface WordEntry {
  word: string;
  player: number;
  player: string;
  isValid: boolean;
}
const COLUMNS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const VISIBLE_ROWS = 20;
interface GameState {
  phase: "setup" | "playing" | "ended";
  players: string[];
  activePlayers: string[];
  eliminatedPlayers: string[];
  currentPlayerIndex: number;
  winner: string | null;
}
const COLUMNS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const MIN_ROWS = 50;
export const ExcelGrid = () => {
  const [words, setWords] = useState<WordEntry[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [gameState, setGameState] = useState<GameState>({
    phase: "setup",
    players: ["", ""],
    activePlayers: [],
    eliminatedPlayers: [],
    currentPlayerIndex: 0,
    winner: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nickname1Ref = useRef<HTMLInputElement>(null);
  const nickname2Ref = useRef<HTMLInputElement>(null);
  const getLastChar = (word: string): string => {
    const trimmedWord = newWord.trim();
    
    if (trimmedWord.length < 2) {
      return { valid: false, message: "2글자 이상 입력해주세요" };
    if (trimmedWord.length !== 3) {
      return { valid: false, message: "3글자만 입력 가능합니다" };
    }
  };
  const getCurrentPlayer = (): string => {
    return gameState.activePlayers[gameState.currentPlayerIndex];
  };
  const eliminateCurrentPlayer = (reason: string) => {
    const eliminatedPlayer = getCurrentPlayer();
    const newActivePlayers = gameState.activePlayers.filter(p => p !== eliminatedPlayer);
    const newEliminatedPlayers = [...gameState.eliminatedPlayers, eliminatedPlayer];
    if (newActivePlayers.length === 1) {
      setGameState(prev => ({
        ...prev,
        activePlayers: newActivePlayers,
        eliminatedPlayers: newEliminatedPlayers,
        phase: "ended",
        winner: newActivePlayers[0],
      }));
      setError(`${eliminatedPlayer} 탈락! (${reason}) - ${newActivePlayers[0]} 승리!`);
    } else {
      const newIndex = gameState.currentPlayerIndex >= newActivePlayers.length ? 0 : gameState.currentPlayerIndex;
      setGameState(prev => ({
        ...prev,
        activePlayers: newActivePlayers,
        eliminatedPlayers: newEliminatedPlayers,
        currentPlayerIndex: newIndex,
      }));
      setError(`${eliminatedPlayer} 탈락! (${reason})`);
    }
    setCurrentInput("");
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (gameState.phase === "ended") return;
    const validation = validateWord(currentInput);
    
    if (!validation.valid) {
      setError(validation.message || "올바르지 않은 단어입니다");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      eliminateCurrentPlayer(validation.message || "올바르지 않은 단어");
      return;
    }
    const newEntry: WordEntry = {
      word: currentInput.trim(),
      player: currentPlayer,
      player: getCurrentPlayer(),
      isValid: true,
    };
    setWords([...words, newEntry]);
    setCurrentInput("");
    setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    setGameState(prev => ({
      ...prev,
      currentPlayerIndex: (prev.currentPlayerIndex + 1) % prev.activePlayers.length,
    }));
    setError(null);
    inputRef.current?.focus();
  };
  const handleStartGame = () => {
    const player1 = gameState.players[0].trim();
    const player2 = gameState.players[1].trim();
    if (!player1 || !player2) {
      setError("두 플레이어의 닉네임을 모두 입력해주세요");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    if (player1 === player2) {
      setError("서로 다른 닉네임을 입력해주세요");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    setGameState(prev => ({
      ...prev,
      phase: "playing",
      activePlayers: [player1, player2],
      eliminatedPlayers: [],
      currentPlayerIndex: 0,
      winner: null,
    }));
    setError(null);
  };
  const handleReset = () => {
    setWords([]);
    setCurrentInput("");
    setCurrentPlayer(1);
    setGameState({
      phase: "setup",
      players: ["", ""],
      activePlayers: [],
      eliminatedPlayers: [],
      currentPlayerIndex: 0,
      winner: null,
    });
    setError(null);
    inputRef.current?.focus();
  };
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
    if (gameState.phase === "setup") {
      nickname1Ref.current?.focus();
    } else if (gameState.phase === "playing") {
      inputRef.current?.focus();
    }
  }, [gameState.phase]);
  const getCellContent = (row: number, col: number): { content: string; player?: number } | null => {
  const getCellContent = (row: number, col: number): { content: string; player?: string } | null => {
    const wordIndex = row;
    if (wordIndex < words.length) {
      if (col === 0) return { content: words[wordIndex].word, player: words[wordIndex].player };
      if (col === 1) return { content: `플레이어 ${words[wordIndex].player}` };
      if (col === 1) return { content: words[wordIndex].player };
    }
    return null;
  };
  const getPlayerIndex = (playerName: string): number => {
    return gameState.players.findIndex(p => p.trim() === playerName);
  };
  return (
    <div className="flex flex-col h-screen bg-excel-bg">
      </div>
      {/* Formula Bar */}
      <div className="flex items-center bg-excel-formula-bg border-b border-excel-border px-2 py-1 gap-2">
        <div className="w-16 text-center text-sm font-medium text-excel-cell-text border-r border-excel-border pr-2">
          {`A${words.length + 1}`}
        </div>
        <div className="text-sm text-muted-foreground">fx</div>
        <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
          <Input
            ref={inputRef}
            value={currentInput}
            onChange={(e) => {
              setCurrentInput(e.target.value);
              setError(null);
            }}
            placeholder={words.length === 0 
              ? "첫 번째 단어를 입력하세요..." 
              : `"${getLastChar(words[words.length - 1].word)}"(으)로 시작하는 단어`}
            className={cn(
              "flex-1 h-7 text-sm border-excel-border focus-visible:ring-excel-selection",
              shake && "animate-shake",
              error && "border-excel-error"
            )}
          />
      {/* Setup Phase - Nickname Input */}
      {gameState.phase === "setup" && (
        <div className="flex items-center bg-excel-formula-bg border-b border-excel-border px-4 py-3 gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-excel-cell-text">플레이어 1:</span>
            <Input
              ref={nickname1Ref}
              value={gameState.players[0]}
              onChange={(e) => {
                setGameState(prev => ({
                  ...prev,
                  players: [e.target.value, prev.players[1]]
                }));
                setError(null);
              }}
              placeholder="닉네임 입력"
              className={cn(
                "w-32 h-8 text-sm border-excel-border",
                shake && "animate-shake"
              )}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  nickname2Ref.current?.focus();
                }
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-excel-cell-text">플레이어 2:</span>
            <Input
              ref={nickname2Ref}
              value={gameState.players[1]}
              onChange={(e) => {
                setGameState(prev => ({
                  ...prev,
                  players: [prev.players[0], e.target.value]
                }));
                setError(null);
              }}
              placeholder="닉네임 입력"
              className={cn(
                "w-32 h-8 text-sm border-excel-border",
                shake && "animate-shake"
              )}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleStartGame();
                }
              }}
            />
          </div>
          <button
            type="submit"
            className="px-4 py-1 text-sm bg-excel-submit hover:bg-excel-submit-hover text-white rounded transition-colors"
            onClick={handleStartGame}
            className="px-4 py-1.5 text-sm bg-excel-submit hover:bg-excel-submit-hover text-excel-header-text rounded transition-colors"
          >
            입력 (Enter)
            게임 시작
          </button>
        </form>
      </div>
      {/* Player Indicator & Error */}
      <div className="flex items-center justify-between bg-excel-info-bg border-b border-excel-border px-4 py-2">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium">
            현재 차례: 
            <span className={cn(
              "ml-2 px-2 py-0.5 rounded",
              currentPlayer === 1 ? "bg-excel-player1 text-white" : "bg-excel-player2 text-white"
            )}>
              플레이어 {currentPlayer}
          {error && (
            <span className="text-sm text-excel-error font-medium animate-fade-in">
              ⚠️ {error}
            </span>
          </span>
          <span className="text-sm text-muted-foreground">
            총 {words.length}개 단어
          </span>
          )}
        </div>
        {error && (
          <span className="text-sm text-excel-error font-medium animate-fade-in">
            ⚠️ {error}
          </span>
        )}
      </div>
      )}
      {/* Playing Phase - Word Input */}
      {gameState.phase === "playing" && (
        <>
          <div className="flex items-center bg-excel-formula-bg border-b border-excel-border px-2 py-1 gap-2">
            <div className="w-12 text-center text-sm font-medium text-excel-cell-text border-r border-excel-border pr-2">
              {`A${words.length + 1}`}
            </div>
            <div className="text-sm text-muted-foreground">fx</div>
            <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
              <Input
                ref={inputRef}
                value={currentInput}
                onChange={(e) => {
                  setCurrentInput(e.target.value);
                  setError(null);
                }}
                placeholder={words.length === 0 
                  ? "첫 번째 단어를 입력하세요 (3글자)" 
                  : `"${getLastChar(words[words.length - 1].word)}"(으)로 시작하는 3글자 단어`}
                className={cn(
                  "flex-1 h-7 text-sm border-excel-border focus-visible:ring-excel-selection",
                  shake && "animate-shake",
                  error && "border-excel-error"
                )}
              />
              <button
                type="submit"
                className="px-4 py-1 text-sm bg-excel-submit hover:bg-excel-submit-hover text-excel-header-text rounded transition-colors"
              >
                입력
              </button>
            </form>
          </div>
          {/* Player Indicator & Error */}
          <div className="flex items-center justify-between bg-excel-info-bg border-b border-excel-border px-4 py-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-excel-cell-text">
                현재 차례: 
                <span className="ml-2 px-2 py-0.5 rounded bg-excel-header-cell text-excel-header-cell-text">
                  {getCurrentPlayer()}
                </span>
              </span>
              <span className="text-sm text-muted-foreground">
                총 {words.length}개 단어
              </span>
              {gameState.eliminatedPlayers.length > 0 && (
                <span className="text-sm text-excel-error">
                  탈락: {gameState.eliminatedPlayers.join(", ")}
                </span>
              )}
            </div>
            {error && (
              <span className="text-sm text-excel-error font-medium animate-fade-in">
                ⚠️ {error}
              </span>
            )}
          </div>
        </>
      )}
      {/* Game Ended */}
      {gameState.phase === "ended" && (
        <div className="flex items-center justify-center bg-excel-info-bg border-b border-excel-border px-4 py-4">
          <div className="text-center">
            <div className="text-lg font-bold text-excel-cell-text mb-2">
              🎉 게임 종료! 🎉
            </div>
            <div className="text-xl font-bold text-excel-submit">
              승리자: {gameState.winner}
            </div>
            {error && (
              <div className="text-sm text-excel-error mt-2">
                {error}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Excel Grid */}
          <thead className="sticky top-0 z-10">
            <tr className="bg-excel-header-row">
              <th className="w-12 min-w-12 border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs font-medium py-1"></th>
              <th className="w-10 min-w-10 border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs font-medium py-1"></th>
              {COLUMNS.map((col) => (
                <th
                  key={col}
                  className="min-w-24 border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs font-medium py-1"
                  className="min-w-16 w-16 border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs font-medium py-1"
                >
                  {col}
          </thead>
          <tbody>
            {Array.from({ length: Math.max(VISIBLE_ROWS, words.length + 5) }).map((_, rowIndex) => (
            {Array.from({ length: Math.max(MIN_ROWS, words.length + 10) }).map((_, rowIndex) => (
              <tr key={rowIndex} className="group">
                <td className="border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs text-center py-1 font-medium">
                <td className="border border-excel-border bg-excel-header-cell text-excel-header-cell-text text-xs text-center py-0.5 font-medium">
                  {rowIndex + 1}
                </td>
                {COLUMNS.map((_, colIndex) => {
                  const cellData = getCellContent(rowIndex, colIndex);
                  const playerIdx = cellData?.player ? getPlayerIndex(cellData.player) : -1;
                  return (
                    <td
                      key={colIndex}
                      className={cn(
                        "border border-excel-border bg-excel-cell text-excel-cell-text text-sm py-1 px-2 transition-colors",
                        "border border-excel-border bg-excel-cell text-excel-cell-text text-sm py-0.5 px-1 transition-colors",
                        "hover:bg-excel-cell-hover",
                        cellData?.player === 1 && colIndex === 0 && "bg-excel-player1-cell",
                        cellData?.player === 2 && colIndex === 0 && "bg-excel-player2-cell",
                        rowIndex === words.length && colIndex === 0 && "bg-excel-selection-light ring-2 ring-excel-selection ring-inset"
                        playerIdx === 0 && colIndex === 0 && "bg-excel-player1-cell",
                        playerIdx === 1 && colIndex === 0 && "bg-excel-player2-cell",
                        gameState.phase === "playing" && rowIndex === words.length && colIndex === 0 && "bg-excel-selection-light ring-1 ring-excel-selection ring-inset"
                      )}
                    >
      {/* Status Bar */}
      <div className="bg-excel-status-bg border-t border-excel-border px-4 py-1 flex justify-between text-xs text-muted-foreground">
        <span>준비</span>
        <span>플레이어 1: {words.filter(w => w.player === 1).length}개 | 플레이어 2: {words.filter(w => w.player === 2).length}개</span>
        <span>{gameState.phase === "setup" ? "닉네임을 입력하세요" : gameState.phase === "ended" ? "게임 종료" : "게임 진행 중"}</span>
        <span>
          {gameState.activePlayers.map((player, idx) => (
            <span key={player}>
              {player}: {words.filter(w => w.player === player).length}개
              {idx < gameState.activePlayers.length - 1 && " | "}
            </span>
          ))}
        </span>
      </div>
    </div>
