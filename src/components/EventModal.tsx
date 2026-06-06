/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameEvent, PlayerState, GovernmentType } from '../types';
import { audio } from '../utils/audio';
import { HelpCircle, AlertTriangle, ArrowRight, CheckCircle, Sparkles } from 'lucide-react';

interface EventModalProps {
  event: GameEvent;
  player: PlayerState;
  inflacao: number;
  governo: GovernmentType;
  onResolve: (updatedPlayer: PlayerState, outcomeLog: string) => void;
}

export default function EventModal({ event, player, inflacao, governo, onResolve }: EventModalProps) {
  const [stage, setStage] = useState<'dilemma' | 'result'>('dilemma');
  const [chosenOption, setChosenOption] = useState<'A' | 'B' | null>(null);
  const [resultLog, setResultLog] = useState('');
  const [modifiedPlayer, setModifiedPlayer] = useState<PlayerState | null>(null);

  const handleSelectOption = (option: 'A' | 'B') => {
    audio.playClick();
    setChosenOption(option);
    
    const resolveFunc = option === 'A' ? event.opcaoA.efeito : event.opcaoB.efeito;
    const { player: nextPlayer, log } = resolveFunc(player, inflacao, governo);
    
    // Bounds check player values
    const boundedPlayer = {
      ...nextPlayer,
      fome: Math.max(0, Math.min(100, nextPlayer.fome)),
      energia: Math.max(0, Math.min(100, nextPlayer.energia)),
      sanidade: Math.max(0, Math.min(100, nextPlayer.sanidade)),
      estresse: Math.max(0, Math.min(100, nextPlayer.estresse)),
      inteligencia: Math.max(0, Math.min(100, nextPlayer.inteligencia)),
      reputacao: Math.max(0, Math.min(100, nextPlayer.reputacao))
    };

    setModifiedPlayer(boundedPlayer);
    setResultLog(log);
    setStage('result');
    audio.playNotification();
  };

  const handleFinish = () => {
    audio.playClick();
    if (modifiedPlayer) {
      onResolve(modifiedPlayer, resultLog);
    }
  };

  // Helper to calculate stat changes to display in results screen
  const getChanges = () => {
    if (!modifiedPlayer) return [];
    
    const changes = [];
    const dm = modifiedPlayer.dinheiro - player.dinheiro;
    const df = modifiedPlayer.fome - player.fome;
    const de = modifiedPlayer.energia - player.energia;
    const ds = modifiedPlayer.sanidade - player.sanidade;
    const dest = modifiedPlayer.estresse - player.estresse;
    const di = modifiedPlayer.inteligencia - player.inteligencia;
    const dre = modifiedPlayer.reputacao - player.reputacao;

    if (dm !== 0) changes.push({ name: 'Dinheiro', val: dm, isGood: dm > 0, suffix: 'R$' });
    if (df !== 0) changes.push({ name: 'Saciedade', val: df, isGood: df > 0, suffix: '%' });
    if (de !== 0) changes.push({ name: 'Energia', val: de, isGood: de > 0, suffix: '%' });
    if (ds !== 0) changes.push({ name: 'Sanidade', val: ds, isGood: ds > 0, suffix: '%' });
    if (dest !== 0) changes.push({ name: 'Estresse', val: dest, isGood: dest < 0, suffix: '%' }); // Estresse dropping is good!
    if (di !== 0) changes.push({ name: 'Inteligência', val: di, isGood: di > 0, suffix: '%' });
    if (dre !== 0) changes.push({ name: 'Reputação', val: dre, isGood: dre > 0, suffix: '%' });

    return changes;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-sans">
      <div className="w-full max-w-md bg-[#121212] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-2xl relative">
        
        {/* Dynamic header light */}
        <div className={`h-1.5 w-full ${stage === 'dilemma' ? 'bg-yellow-500' : 'bg-[#2e7d32]'}`} />

        <div className="p-6 flex flex-col gap-5">
          
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${stage === 'dilemma' ? 'bg-yellow-950/40 border border-yellow-800/40 text-yellow-500' : 'bg-[#2e7d32]/20 border border-[#2e7d32]/40 text-emerald-400'}`}>
              {stage === 'dilemma' ? <HelpCircle className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">
                {stage === 'dilemma' ? 'DILEMA DO MÊS' : 'REPERCUSSÕES'}
              </span>
              <h3 className="font-bold text-white text-base flex items-center gap-1.5 font-sans">
                <span>{event.emoji}</span>
                <span>{event.titulo}</span>
              </h3>
            </div>
          </div>

          {stage === 'dilemma' ? (
            /* DILEMMA STAGE */
            <div className="flex flex-col gap-5">
              <div className="p-4 bg-[#0E0E0E] border border-[#2A2A2A] rounded-xl">
                <p className="text-zinc-350 text-gray-300 text-sm leading-relaxed font-sans">
                  {event.descricao}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {/* Option A */}
                <button
                  type="button"
                  onClick={() => handleSelectOption('A')}
                  className="w-full text-left p-3.5 bg-[#0E0E0E] hover:bg-gray-800/80 border border-[#2A2A2A] hover:border-gray-600 rounded-xl transition-all flex items-start gap-3 group cursor-pointer"
                >
                  <span className="font-mono text-xs font-bold px-2 py-1 bg-yellow-500/15 border border-yellow-500/30 text-yellow-500 rounded group-hover:bg-yellow-500 group-hover:text-black transition-all">
                    A
                  </span>
                  <div className="flex-1">
                    <p className="text-white text-sm font-semibold">{event.opcaoA.texto}</p>
                    <span className="text-[10px] text-gray-500 font-mono italic block mt-1">
                      Consequência imprevisível...
                    </span>
                  </div>
                </button>

                {/* Option B */}
                <button
                  type="button"
                  onClick={() => handleSelectOption('B')}
                  className="w-full text-left p-3.5 bg-[#0E0E0E] hover:bg-gray-800/80 border border-[#2A2A2A] hover:border-gray-600 rounded-xl transition-all flex items-start gap-3 group cursor-pointer"
                >
                  <span className="font-mono text-xs font-bold px-2 py-1 bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 rounded group-hover:bg-cyan-500 group-hover:text-black transition-all">
                    B
                  </span>
                  <div className="flex-1">
                    <p className="text-white text-sm font-semibold">{event.opcaoB.texto}</p>
                    <span className="text-[10px] text-gray-500 font-mono italic block mt-1">
                      Consequência imprevisível...
                    </span>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            /* RESULTS STAGE */
            <div className="flex flex-col gap-5">
              {/* Narrative outcome text */}
              <div className="p-4 bg-[#0E0E0E] border border-[#2A2A2A] rounded-xl border-l-4 border-l-[#2e7d32]">
                <p className="text-gray-300 text-sm leading-relaxed font-sans">
                  {resultLog}
                </p>
              </div>

              {/* Exact changes display */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-mono text-gray-500 font-semibold mb-1">
                  IMPACTOS NOS ATRIBUTOS:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {getChanges().length === 0 ? (
                    <div className="col-span-2 text-xs text-gray-500 py-1 font-mono italic">
                      Nenhum atributo foi alterado de forma dramática.
                    </div>
                  ) : (
                    getChanges().map((chg, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between p-2 rounded-lg border text-xs font-mono ${
                          chg.isGood
                            ? 'bg-[#2e7d32]/10 border-[#2e7d32]/30 text-emerald-400'
                            : 'bg-red-950/20 border-red-900/40 text-red-400'
                        }`}
                      >
                        <span className="text-gray-400 font-sans">{chg.name}</span>
                        <span className="font-bold">
                          {chg.val > 0 ? '+' : ''}
                          {chg.suffix === 'R$' ? `R$ ${chg.val}` : `${chg.val}${chg.suffix}`}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Finish Event Dialog */}
              <button
                type="button"
                onClick={handleFinish}
                className="w-full mt-2 py-3 bg-[#2e7d32] hover:bg-[#388e3c] active:bg-[#1b5e20] text-white font-bold rounded-xl text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#2e7d32]/25"
              >
                <span>CONTINUAR A JORNADA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
