/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlayerState, Job } from '../types';
import { JOBS } from '../data';
import { audio } from '../utils/audio';
import { Briefcase, Brain, BookOpen, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

interface JobsAndStudyProps {
  player: PlayerState;
  onSelectJob: (job: Job, successLog: string) => void;
  onStudy: (updatedPlayer: PlayerState, studyLog: string) => void;
  onTriggerQuiz: () => void;
}

export default function JobsAndStudy({ player, onSelectJob, onStudy, onTriggerQuiz }: JobsAndStudyProps) {
  
  const handleStudy = () => {
    if (player.energia < 20 || player.fome < 20) {
      audio.playBoletoPay();
      alert('Você está exausto ou faminto demais para estudar! Coma algo ou durma antes.');
      return;
    }

    audio.playClick();

    const novoEstresse = Math.min(100, player.estresse + 8);
    const novaEnergia = Math.max(0, player.energia - 15);
    const novaFome = Math.max(0, player.fome - 15);
    const novaInteligencia = Math.min(100, player.inteligencia + 7);

    const updated = {
      ...player,
      estresse: novoEstresse,
      energia: novaEnergia,
      fome: novaFome,
      inteligencia: novaInteligencia
    };

    onStudy(updated, '📚 Estudei! Passei a noite revisando leis tributárias e crase. Inteligência +7, mas que cansaço!');
  };

  const handleApplyJob = (job: Job) => {
    if (player.profissao === job.nome) {
      audio.playBoletoPay();
      alert('Você já trabalha nesta ocupação!');
      return;
    }

    if (!job.podeContratar(player)) {
      audio.playBoletoPay();
      alert(`Você não cumpre os requisitos para este cargo! Requisito: ${job.requisitoText}`);
      return;
    }

    audio.playSuccess();
    onSelectJob(job, `💼 Mudança de Ocupação! Você agora trabalha como ${job.nome}. Prepare-se pro batente.`);
  };

  return (
    <div className="flex flex-col gap-5 font-sans">
      
      {/* Educational Center - Study section */}
      <div className="bg-[#121212] border border-[#2A2A2A] p-4 rounded-xl flex flex-col gap-3.5 shadow-lg shadow-[#000000]/30">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 bg-[#1A1A1A] border border-[#2A2A2A] text-purple-400 rounded-lg">
            <BookOpen className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-sm">Biblioteca e Cursinhos</h4>
            <p className="text-xs text-gray-400 mt-0.5 leading-relaxed font-sans select-none">
              Aumente sua inteligência para se qualificar a cargos melhores ou passar em concursos de prestígio.
            </p>
          </div>
        </div>

        {/* Intelligence stats marker */}
        <div className="flex items-center justify-between border-t border-[#2A2A2A]/40 pt-2.5 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-purple-400">
            <Brain className="w-4 h-4" />
            <span>Inteligência Atual: {player.inteligencia}%</span>
          </div>

          <button
            type="button"
            onClick={handleStudy}
            className="px-3.5 py-1.5 bg-purple-700 hover:bg-purple-600 active:bg-purple-800 text-white font-bold rounded-lg transition-all text-xs cursor-pointer shadow-md shadow-[#000000]/50"
          >
            ESTUDAR BASTANTE (-15 Ener/Fome)
          </button>
        </div>

        {/* Concurso exam trigger */}
        <div className="border-t border-[#2A2A2A]/40 pt-3 flex flex-col gap-2">
          <div className="flex justify-between text-[11px] font-mono text-gray-500">
            <span>QUALIFICAÇÃO PRO CONCURSO</span>
            <span>{player.inteligencia >= 80 ? 'QUALIFICADO!' : 'REQUER 80% INTEL'}</span>
          </div>
          <div className="w-full bg-[#0A0A0A] h-2 rounded-full overflow-hidden border border-[#2A2A2A]">
            <div
              className={`h-full transition-all duration-300 ${player.inteligencia >= 80 ? 'bg-cyan-500' : 'bg-purple-600'}`}
              style={{ width: `${player.inteligencia}%` }}
            />
          </div>

          {player.isConcursadoApproved ? (
            <div className="flex items-center gap-1.5 p-2 bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-emerald-400 rounded-lg text-[11px] font-mono justify-center mt-1">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>APROVADO NO DIÁRIO OFICIAL! Pode assumir a vaga estável.</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={player.inteligencia < 80}
              onClick={onTriggerQuiz}
              className={`w-full py-2.5 font-bold rounded-lg transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer border ${
                player.inteligencia >= 80
                  ? 'bg-cyan-700 hover:bg-cyan-600 active:bg-cyan-800 text-white border-[#2A2A2A]'
                  : 'bg-[#1A1A1A] text-gray-500 border-[#2A2A2A] cursor-not-allowed'
              }`}
            >
              <span>PRESTAR PROVA DO CONCURSO</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Grid containing job lists */}
      <div className="flex flex-col gap-2.5">
        <span className="text-[10px] font-semibold font-mono text-gray-500 uppercase tracking-wider block">
          OCUPAÇÕES E CORRES DISPONÍVEIS:
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
          {JOBS.map((job) => {
            const isCurrent = player.profissao === job.nome;
            const allowed = job.podeContratar(player);
            
            return (
              <div
                key={job.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all ${
                  isCurrent
                    ? 'bg-[#2e7d32]/10 border-[#2e7d32] shadow-md shadow-[#2e7d32]/10'
                    : 'bg-[#0E0E0E] border-[#2A2A2A] hover:border-gray-700'
                }`}
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-2.5">
                      <span className="text-2xl p-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl flex items-center justify-center shrink-0 w-11 h-11 select-none">
                        {job.emoji}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h5 className="font-bold text-gray-100 text-sm font-sans">{job.nome}</h5>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 bg-[#2e7d32]/20 border border-[#2e7d32]/40 text-emerald-400 font-mono text-[9px] rounded uppercase font-bold">
                              Atual
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed font-sans mr-2 select-text">{job.descricao}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 font-sans">
                      <span className="text-[10px] text-gray-500 font-mono">Retorno Mensal</span>
                      <span className="text-sm font-bold font-mono text-emerald-400">
                        R$ {job.id === 'coach_vendedor' ? 'Variável' : `${job.rendaBase}`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Requirement details footer and job selector button */}
                <div className="grid grid-cols-2 gap-2 border-t border-[#2A2A2A]/50 pt-2.5 text-[10px] font-mono text-gray-400 mt-auto">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-gray-500 uppercase font-semibold">REQUISITO</span>
                    <span className={allowed ? 'text-gray-300' : 'text-red-400 flex items-center gap-0.5'}>
                      {!allowed && <AlertCircle className="w-3 h-3 shrink-0" />}
                      <span>{job.requisitoText}</span>
                    </span>
                  </div>

                  <div className="flex justify-end items-center">
                    {isCurrent ? (
                      <span className="text-emerald-400 font-bold block py-1">OCUPADO</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyJob(job)}
                        className={`px-3 py-1.5 font-bold rounded-lg transition-all text-xs cursor-pointer ${
                          allowed
                            ? 'bg-[#1A1A1A] hover:bg-gray-800 hover:text-white border border-[#2A2A2A] text-gray-200'
                            : 'bg-[#0A0A0A] border border-[#2A2A2A]/40 text-gray-600 cursor-not-allowed'
                        }`}
                      >
                        CANDIDATAR
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
