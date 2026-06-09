/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlayerState } from '../types';
import { audio } from '../utils/audio';
import { SOCIAL_ORIGINS } from '../data';
import { RefreshCw, Coins, Calendar, HelpCircle, Activity, Award, ShieldAlert, Trophy } from 'lucide-react';

interface GameOverProps {
  player: PlayerState;
  finalType: 'falencia' | 'burnout' | 'vitoria' | 'starve';
  onRestart: () => void;
}

interface LeaderboardEntry {
  id: string;
  nome: string;
  origem: string;
  patrimonio: number;
  meses: number;
  profissao: string;
  finalType: string;
  data: string;
}

export default function GameOver({ player, finalType, onRestart }: GameOverProps) {
  const [leaderboard, setLeaderboard] = React.useState<LeaderboardEntry[]>([]);
  const [hasSaved, setHasSaved] = React.useState(false);

  React.useEffect(() => {
    if (finalType === 'vitoria') {
      audio.playSuccess();
    } else {
      audio.playGameOver();
    }
  }, [finalType]);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('brasil_simulator_leaderboard');
      const scores: LeaderboardEntry[] = stored ? JSON.parse(stored) : [];
      
      if (!hasSaved) {
        const newEntry: LeaderboardEntry = {
          id: `score-${Date.now()}-${Math.random()}`,
          nome: player.nome || 'Anônimo',
          origem: player.origem,
          patrimonio: player.dinheiro,
          meses: player.mes,
          profissao: player.profissao,
          finalType: finalType,
          data: new Date().toLocaleDateString('pt-BR')
        };
        
        const exists = scores.some(
          (s) =>
            s.nome === newEntry.nome &&
            s.origem === newEntry.origem &&
            s.patrimonio === newEntry.patrimonio &&
            s.meses === newEntry.meses &&
            s.profissao === newEntry.profissao &&
            s.finalType === newEntry.finalType
        );

        if (!exists) {
          scores.push(newEntry);
        }
        
        scores.sort((a, b) => b.patrimonio - a.patrimonio);
        
        localStorage.setItem('brasil_simulator_leaderboard', JSON.stringify(scores));
        setLeaderboard(scores.slice(0, 5));
        setHasSaved(true);
      } else {
        scores.sort((a, b) => b.patrimonio - a.patrimonio);
        setLeaderboard(scores.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    }
  }, [player, finalType, hasSaved]);

  const getEndingDetails = () => {
    switch (finalType) {
      case 'vitoria':
        return {
          title: '🏆 VENCEU A VIDA ADULTA!',
          emoji: '🐯✨',
          color: 'from-yellow-500 via-amber-500 to-emerald-500 border-yellow-500',
          textColor: 'text-yellow-400',
          buttonColor: 'bg-yellow-600 hover:bg-yellow-500 active:bg-yellow-700 shadow-yellow-950/40',
          text: 'Você acumulou R$ 100.000 líquidos e quebrou o sistema! Imediatamente você gravou um Story de terno de linho alugado na frente de uma Mercedes em balneário e virou palestrante internacional. Agora você vende mentoria de reprogramação vibracional celular e cobra R$ 5.000 por uma chamada de Zoom de 15 minutos ensinando como acordar às 4h18 da manhã faz chover Pix.'
        };
      case 'burnout':
        return {
          title: '🧠 BURNOUT EXTREMO!',
          emoji: '💥🤒',
          color: 'from-indigo-600 via-purple-600 to-pink-600 border-purple-500',
          textColor: 'text-purple-400',
          buttonColor: 'bg-purple-600 hover:bg-purple-505 bg-purple-600 hover:bg-purple-500 active:bg-purple-700 shadow-purple-950/40',
          text: 'Sua Sanidade Mental bateu no absoluto zero! Sua mente explodiu no meio do expediente após o chefe enviar um link do Jira cobrando o prazo da semana passada às 23h54 de uma sexta-feira. Você apagou o banco de dados de produção sem querer, montou uma cabana de cobertores debaixo da mesa e agora vive numa comunidade alternativa no interior de Minas, fabricando sabonete de arruda e meditando abraçado a capivaras.'
        };
      case 'falencia':
        return {
          title: '💸 FALÊNCIA NO SPC!',
          emoji: '🧾🚨',
          color: 'from-orange-600 via-red-600 to-rose-600 border-red-500',
          textColor: 'text-red-400',
          buttonColor: 'bg-red-650 bg-red-600 hover:bg-red-500 active:bg-red-700 shadow-red-950/40',
          text: 'Seu saldo esteve negativo abaixo de -R$ 3.000 por 2 meses consecutivos! O gerente do banco acionou a força de segurança nacional, o Serasa bloqueou até o seu acesso ao Wi-fi público e oficiais confiscaram suas panelas antiaderentes. Com o nome mais sujo que lama de represa, você foi obrigado a fugir e viver vendendo miçangas em praias paradisíacas onde a receita não consegue rastrear seu Pix.'
        };
      case 'starve':
        return {
          title: '💀 FOME ACUMULADA!',
          emoji: '🦴🍽️',
          color: 'from-red-650 via-rose-700 to-zinc-800 border-red-700',
          textColor: 'text-rose-500',
          buttonColor: 'bg-zinc-805 bg-zinc-700 hover:bg-zinc-600 active:bg-zinc-800 border border-zinc-600',
          text: 'Sua saciedade alimentar zerou! Você passou meses bebendo água da torneira e acreditando em "jejum intermitente purificador quântico" para economizar o dinheiro dos boletos. Seu estômago protestou e virou do avesso. Agora você está internado em uma enfermaria de posto de saúde tomando soro glicosado e jurando amor eterno a um prato de arroz com ovo fresco!'
        };
    }
  };

  const details = getEndingDetails();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 bg-[#0A0A0A] text-gray-100 font-sans">
      <div className={`w-full max-w-md md:max-w-4xl bg-[#121212] border border-[#2A2A2A] border-t-[8px] rounded-3xl p-5 md:p-8 shadow-2xl relative overflow-hidden flex flex-col gap-6 ${details.color}`}>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left panel of the grid */}
          <div className="flex flex-col gap-5">
            {/* Satirical End Character Card */}
            <div className="text-center mt-2">
              <span className="text-5xl block animate-bounce" role="img" aria-label="ending-emoji">
                {details.emoji}
              </span>
              <h2 className={`text-2xl font-black mt-3 uppercase tracking-tight ${details.textColor}`}>
                {details.title}
              </h2>
              <p className="text-xs text-gray-500 font-mono mt-1">
                REGISTRO GERAL DE SOBREVIVÊNCIA
              </p>
            </div>

            {/* Narrative Box */}
            <div className="p-4 bg-[#0E0E0E]/60 border border-[#2A2A2A] rounded-xl leading-relaxed text-gray-300 text-sm font-sans">
              {details.text}
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                onRestart();
              }}
              className={`w-full py-4 text-white font-bold rounded-xl text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-lg mt-2 ${details.buttonColor}`}
            >
              <RefreshCw className="w-4 h-4 animate-spin-slow" />
              <span>RECOMEÇAR A SOFRER (VOLTAR À OUTRA CLASSE)</span>
            </button>
          </div>

          {/* Right panel of the grid */}
          <div className="flex flex-col gap-6">
            {/* Stats Grid */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block">
                ESTATÍSTICAS DA SUA FICHA:
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {/* Survival Time */}
                <div className="bg-[#0E0E0E] border border-[#2A2A2A] p-3 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Meses Sobrevividos</span>
                  </div>
                  <span className="text-white text-base font-bold font-mono">
                    {player.mes} meses
                    <span className="text-[10px] text-gray-500 block font-normal font-sans">
                      ({Math.floor(player.mes / 12)} anos e {player.mes % 12} meses)
                    </span>
                  </span>
                </div>

                {/* Final Money */}
                <div className="bg-[#0E0E0E] border border-[#2A2A2A] p-3 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Coins className="w-3.5 h-3.5 text-yellow-500" />
                    <span>Patrimônio Final</span>
                  </div>
                  <span className={`text-base font-bold font-mono ${player.dinheiro >= 0 ? 'text-[#2e7d32]' : 'text-red-500'}`}>
                    R$ {player.dinheiro}
                  </span>
                </div>

                {/* Career Track info */}
                <div className="bg-[#0E0E0E] border border-[#2A2A2A] p-3 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <Award className="w-3.5 h-3.5 text-rose-500" />
                    <span>Profissão Final</span>
                  </div>
                  <span className="text-white text-xs font-bold truncate">
                    {player.profissao}
                  </span>
                </div>

                {/* Credit Status Info */}
                <div className="bg-[#0E0E0E] border border-[#2A2A2A] p-3 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-gray-400 text-xs">
                    <ShieldAlert className="w-3.5 h-3.5 text-gray-400" />
                    <span>Ficha Financeira</span>
                  </div>
                  <span className={`text-xs font-bold ${player.serasa ? 'text-red-400' : 'text-emerald-400'}`}>
                    {player.serasa ? 'Nome Sujo (SPC/Serasa)' : 'Nome Limpo (Ficha Limpa)'}
                  </span>
                </div>
              </div>
            </div>

            {/* High Score List (Leaderboard) */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-yellow-500 animate-pulse" />
                <span className="text-[10px] font-semibold text-gray-500 font-mono uppercase tracking-wider block">
                  RANKING: OS 5 MAIORES REIS DO CORRE:
                </span>
              </div>
              <div className="bg-[#0E0E0E]/80 border border-[#2A2A2A] rounded-xl overflow-hidden divide-y divide-[#2A2A2A]/40 font-mono">
                {leaderboard.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500 italic font-sans animate-pulse">
                    Nenhum corre registrado ainda. Complete o jogo para ver seu recorde!
                  </div>
                ) : (
                  leaderboard.map((item, index) => {
                    const originDetail = SOCIAL_ORIGINS[item.origem];
                    const isCurrentRun =
                      item.nome === player.nome &&
                      item.origem === player.origem &&
                      item.patrimonio === player.dinheiro &&
                      item.meses === player.mes &&
                      item.profissao === player.profissao &&
                      item.finalType === finalType;

                    return (
                      <div
                        key={item.id || index}
                        className={`p-3 flex items-center justify-between text-xs transition-all ${
                          isCurrentRun ? 'bg-yellow-500/10 border-l-2 border-l-yellow-500' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-center min-w-[20px] ${
                            index === 0
                              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 font-extrabold'
                              : index === 1
                              ? 'bg-gray-300/15 text-gray-300 border border-gray-500/20'
                              : index === 2
                              ? 'bg-amber-700/20 text-amber-500 border border-amber-700/20'
                              : 'bg-[#1A1A1A] border border-[#2A2A2A] text-gray-400'
                          }`}>
                            #{index + 1}
                          </span>
                          <div className="flex flex-col">
                            <span className="font-bold text-white flex items-center gap-1.5 font-sans">
                              {item.nome}
                              {isCurrentRun && (
                                <span className="text-[9px] font-mono px-1 py-0.2 bg-yellow-500/15 border border-yellow-500/30 text-yellow-500 rounded uppercase font-bold tracking-tight">
                                  Seu Corre
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-gray-500 flex items-center gap-1 font-sans">
                              <span>{originDetail?.emoji || '💼'}</span>
                              <span className="truncate max-w-[120px]">{originDetail?.nome || 'Desconhecida'}</span>
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className={`font-black tracking-tight ${item.patrimonio >= 0 ? 'text-[#2e7d32]' : 'text-rose-500'}`}>
                            R$ {item.patrimonio.toLocaleString('pt-BR')}
                          </span>
                          <span className="text-[9px] text-gray-400 font-sans text-right">
                            {item.meses} {item.meses === 1 ? 'mês' : 'meses'} ({item.finalType === 'vitoria' ? 'Ganhou' : 'Faliu'})
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
