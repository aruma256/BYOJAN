import { useEffect, useState } from "react";
import { Board3D } from "./board/Board3D";
import { MyArea, type MyTurn } from "./components/MyHand";
import { ResultModal } from "./components/ResultModal";
import { RulesModal } from "./components/RulesModal";
import { cpuChoice, cpuRon, type CpuLevel } from "./game/cpu";
import { applyChoices, applyRons, phaseOf, ronTargets, startRound, tsumoYaku, type Choice, type Round } from "./game/round";
import { LEVEL_NAMES, SEAT_NAMES } from "./labels";

const HUMAN = 0;
const AUTO_STEP_MS = 700;
const RESULT_DELAY_MS = 1400;

export function App() {
  const [level, setLevel] = useState<CpuLevel | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [round, setRound] = useState<Round>(() => startRound(Math.random));
  const [showResult, setShowResult] = useState(false);
  const [gameNumber, setGameNumber] = useState(0);

  const phase = phaseOf(round);
  const me = round.players[HUMAN];
  const myRonTargets = phase === "ron" ? ronTargets(round, HUMAN) : [];

  const choose = (choice: Choice) =>
    setRound(applyChoices(round, round.players.map((_, seat) => (seat === HUMAN ? choice : cpuChoice(round, seat, level!, Math.random)))));
  const ron = (target: number | null) =>
    setRound(applyRons(round, round.players.map((_, seat) => (seat === HUMAN ? target : cpuRon(round, seat)))));

  const myTurn: MyTurn =
    phase === "choose" && level
      ? { phase: "choose", onChoose: choose }
      : phase === "ron"
        ? { phase: "ron", targets: myRonTargets, onRon: ron }
        : { phase: "idle" };

  const autoDiscard = phase === "choose" && me.riichi && !tsumoYaku(me);
  const autoPass = phase === "ron" && myRonTargets.length === 0;
  useEffect(() => {
    if (!level || showRules) return;
    if (autoDiscard) {
      const timer = setTimeout(() => choose({ type: "discard", tileId: me.drawn!.id, riichi: false }), AUTO_STEP_MS);
      return () => clearTimeout(timer);
    }
    if (autoPass) {
      const timer = setTimeout(() => ron(null), AUTO_STEP_MS);
      return () => clearTimeout(timer);
    }
    if (phase === "over") {
      const timer = setTimeout(() => setShowResult(true), RESULT_DELAY_MS);
      return () => clearTimeout(timer);
    }
  });

  const restart = (nextLevel: CpuLevel) => {
    setLevel(nextLevel);
    setRound(startRound(Math.random));
    setShowResult(false);
    setShowRules(false);
    setGameNumber((n) => n + 1);
  };

  return (
    <div className="game">
      <header>
        <span className="logo">秒雀</span>
        {level && <span className="level">CPU {LEVEL_NAMES[level]}</span>}
        <button type="button" className="help" onClick={() => setShowRules(true)} aria-label="ルール">
          ?
        </button>
      </header>
      <Board3D key={gameNumber} round={round} ronnable={myRonTargets} winners={round.result?.wins.map((win) => win.seat) ?? []} />
      <section className={`me ${me.riichi ? "is-riichi" : ""}`}>
        <div className="name">
          {SEAT_NAMES[HUMAN]}
          {me.riichi && <span className="riichi-badge">リーチ</span>}
        </div>
        <MyArea key={gameNumber} player={me} turn={myTurn} />
      </section>
      {phase === "over" && !showResult && <Announcement round={round} />}
      {(level === null || showRules) && (
        <RulesModal onStart={restart} onClose={level ? () => setShowRules(false) : undefined} />
      )}
      {showResult && round.result && level && (
        <ResultModal result={round.result} onRetry={() => restart(level)} onChangeLevel={() => setLevel(null)} />
      )}
    </div>
  );
}

function Announcement({ round }: { round: Round }) {
  const wins = round.result!.wins;
  return (
    <div className="announcement">
      {wins.length === 0
        ? "終了"
        : wins.map((w) => (
            <div key={w.seat}>
              {SEAT_NAMES[w.seat]}　<strong>{w.discarder === null ? "ツモ！" : "ロン！"}</strong>
            </div>
          ))}
    </div>
  );
}
