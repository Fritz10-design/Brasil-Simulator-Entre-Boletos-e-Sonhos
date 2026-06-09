/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SOCIAL_ORIGINS } from '../data';
import { SocialOriginId } from '../types';
import { audio } from '../utils/audio';
import { User, Sparkles, Trophy, ShieldAlert, CheckCircle, Coins } from 'lucide-react';

interface CreatePlayerProps {
  onStartGame: (nome: string, origemId: SocialOriginId) => void;
}

export default function CreatePlayer({ onStartGame }: CreatePlayerProps) {
  const [nome, setNome] = useState('');
  const [origem, setOrigem] = useState<SocialOriginId>('classe_media');
  const [erro, setErro] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      audio.playBoletoPay(); // sad rejection noise
      setErro('Por favor, digite seu nome de cidadão brasileiro pagador de impostos!');
      return;
    }
    audio.playSuccess();
    onStartGame(nome.trim(), origem);
  };

  const handleSelectOrigin = (id: SocialOriginId) => {
    audio.playClick();
    setOrigem(id);
    setErro('');
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 bg-[#0A0A0A] text-gray-100 font-sans">
      {/* Responsive layout boundary cards - fluid and adaptable to mobile/tablet/desktop */}
      <div className="w-full max-w-md md:max-w-4xl bg-[#121212] border border-[#2A2A2A] rounded-3xl p-5 md:p-8 shadow-2xl relative overflow-hidden flex flex-col gap-6">
        
        {/* Top ambient highlight */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2e7d32] via-yellow-500 to-red-500" />
        
        {/* Header Title with Satire */}
        <div className="text-center mt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-full text-xs text-yellow-500 font-mono mb-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>VERSÃO 1.2 BETA JOGÁVEL</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Brasil Simulator
          </h1>
          <p className="text-xs md:text-sm text-gray-400 mt-1">
            Entre boletos e sonhos, qual será o seu destino?
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Character Name Input */}
          <div className="flex flex-col gap-2 max-w-md mx-auto w-full">
            <label className="text-xs font-semibold text-gray-300 font-mono flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-gray-500" />
              NOME DO TRABALHADOR(A)
            </label>
            <div className="relative">
              <input
                type="text"
                value={nome}
                onChange={(e) => {
                  setNome(e.target.value);
                  if (erro) setErro('');
                }}
                maxLength={20}
                placeholder="Ex: Cleyton, Jussara, Devson"
                className="w-full px-4 py-3 bg-[#0A0A0A] border border-[#2A2A2A] rounded-xl text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-[#2e7d32] focus:ring-1 focus:ring-[#2e7d32] transition-colors font-sans"
              />
            </div>
            {erro && (
              <p className="text-xs text-red-500 font-mono flex items-center gap-1">
                ⚠️ {erro}
              </p>
            )}
          </div>

          {/* Character Social Origin Selection */}
          <div className="flex flex-col gap-3">
            <label className="text-xs font-semibold text-center md:text-left text-gray-300 font-mono">
              SELECIONE A SUA CLASSE SOCIAL DE ORIGEM
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.values(SOCIAL_ORIGINS).map((origin) => {
                const isSelected = origem === origin.id;
                return (
                  <button
                    key={origin.id}
                    type="button"
                    onClick={() => handleSelectOrigin(origin.id as SocialOriginId)}
                    className={`text-left p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[190px] relative ${
                      isSelected
                        ? 'bg-[#0E0E0E] border-[#2e7d32] shadow-lg shadow-[#2e7d32]/10 scale-[1.01]'
                        : 'bg-[#0E0E0E]/40 border-[#2A2A2A] hover:border-gray-700'
                    }`}
                  >
                    {/* Tick overlay if selected */}
                    {isSelected && (
                      <div className="absolute top-3 right-3 bg-[#2e7d32] text-white rounded-full p-0.5">
                        <CheckCircle className="w-4 h-4 fill-[#2e7d32] text-zinc-900" />
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{origin.emoji}</span>
                        <div>
                          <span className="text-sm font-bold text-white block">
                            {origin.nome}
                          </span>
                          <span className={`text-[10px] font-mono font-bold uppercase ${
                            origin.dificuldade === 'Hardcore'
                              ? 'text-red-500'
                              : origin.dificuldade === 'Média'
                              ? 'text-yellow-500'
                              : 'text-emerald-500'
                          }`}>
                            Dificuldade: {origin.dificuldade}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-400 font-sans leading-relaxed mt-1">
                        {origin.descricao}
                      </p>
                    </div>

                    {/* Difficulty and stats preview wrapper */}
                    <div className="grid grid-cols-3 gap-1.5 mt-3 border-t border-[#2A2A2A]/40 pt-2 text-[10px] text-gray-400 font-mono">
                      <div className="flex items-center gap-1">
                        <Coins className="w-3 h-3 text-yellow-500 shrink-0" />
                        <span>R$ {origin.dinheiroInicial}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-cyan-500 shrink-0" />
                        <span>Intel {origin.inteligenciaInicial}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-red-500 shrink-0" />
                        <span>Boleto: R$ {origin.boletosIniciais}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Disclaimer & Start Button */}
          <div className="mt-2 max-w-xl mx-auto w-full">
            <p className="text-[10px] text-gray-500 text-center leading-relaxed">
              *Este simulador contém altas doses de ironia, sarcasmo corporativo, inflação abusiva e taxa absurda de cheque especial. Jogue por sua conta e risco mental!
            </p>
            <button
              type="submit"
              className="w-full mt-4 py-4 bg-[#2e7d32] hover:bg-[#388e3c] active:bg-[#1b5e20] text-white font-bold rounded-xl text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#2e7d32]/20"
            >
              <span>INICIAR VIDA ADULTA (SOFRIMENTO)</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
