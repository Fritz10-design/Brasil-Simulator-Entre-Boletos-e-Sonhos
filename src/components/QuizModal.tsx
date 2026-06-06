/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { audio } from '../utils/audio';
import { FileText, Trophy, AlertTriangle, ArrowRight, Check, X } from 'lucide-react';

interface QuizQuestion {
  id: number;
  pergunta: string;
  opcoes: string[];
  respostaCorreta: number; // Index of correct option
  justificativaSativa: string;
}

const CONCURSO_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    pergunta: 'Conforme a Lei de Sobrevivência Urbana da Burocracia Federal, se o sistema ficar offline bem na sua vez após 3 horas na fila do Poupatempo, o procedimento padrão é:',
    opcoes: [
      'Respirar fundo, ler as diretrizes de conduta cidadã e abrir um chamado técnico ouvidor.',
      'Ouvir um "Volte amanhã, o sistema caiu de vez" do funcionário que já está guardando o crachá às 16h40.',
      'Tentar reiniciar o gerador de energia e hackear o mainframe com um clipe de papel.'
    ],
    respostaCorreta: 1,
    justificativaSativa: 'Correto! O verdadeiro funcionário público compreende que o colapso sistêmico programado perto do fim do expediente é uma lei natural incontornável!'
  },
  {
    id: 2,
    pergunta: 'Complete a frase axiomática de recepção e triagem em qualquer autarquia municipal brasileira: "Senhor, infelizmente esse documento só é válido se estiver..."',
    opcoes: [
      '...reconhecido firma em três cartórios diferentes com carimbo de autenticidade holográfico.',
      '...impresso em papel canson colorido, acompanhado de certidão de nascimento de duas testemunhas.',
      '...no verso de um comprovante de residência atualizado que tenha o seu nome escrito à mão.'
    ],
    respostaCorreta: 0,
    justificativaSativa: 'Perfeito! Reconhecer firma da própria alma em cartórios distintos é o pilar absoluto que sustenta a paz jurídica da nação!'
  },
  {
    id: 3,
    pergunta: 'Qual o cardápio oficial de quarta-feira que confere ao servidor estável o direito adquirido de tirar um cochilo de 1h30 após o almoço sem ser julgado?',
    opcoes: [
      'Alface americana com peito de frango seco e chá verde termogênico.',
      'Uma feijoada pesadíssima com couve, torresmo e caipirinha cortesia de R$ 38 na esquina.',
      'Miojo com salsicha cozida comido correndo na mesa do computador.'
    ],
    respostaCorreta: 1,
    justificativaSativa: 'Exato! A feijoada de quarta-feira gera aquela letargia regulamentar amparada pelas tradições estatais!'
  },
  {
    id: 4,
    pergunta: 'Se um cidadão impaciente começar a bater palmas ritmadas no guichê pedindo atendimento imediato, qual a reação oficial aprovada pela guilda dos servidores?',
    opcoes: [
      'Atender imediatamente com presteza e um belo sorriso no rosto.',
      'Mandar ele protocolar o requerimento no site que está fora do ar desde 2018.',
      'Diminuir a velocidade de digitação de um dedo para um caractere a cada 30 segundos, enquanto toma café.'
    ],
    respostaCorreta: 2,
    justificativaSativa: 'Gênio! A lentidão corretiva ensina ao cidadão apressado as virtudes divinas da paciência e da humildade perante o guichê.'
  }
];

interface QuizModalProps {
  onClose: (passed: boolean) => void;
}

export default function QuizModal({ onClose }: QuizModalProps) {
  const [selectedQuestion] = useState<QuizQuestion>(() => {
    const idx = Math.floor(Math.random() * CONCURSO_QUESTIONS.length);
    return CONCURSO_QUESTIONS[idx];
  });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [stage, setStage] = useState<'pergunta' | 'resultado'>('pergunta');
  const [passed, setPassed] = useState(false);

  const handleSelectOption = (idx: number) => {
    audio.playClick();
    setActiveIndex(idx);
  };

  const handleSubmit = () => {
    if (activeIndex === null) return;
    
    const isCorrect = activeIndex === selectedQuestion.respostaCorreta;
    setPassed(isCorrect);
    setStage('resultado');

    if (isCorrect) {
      audio.playSuccess();
    } else {
      audio.playBoletoPay();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in font-sans">
      <div className="w-full max-w-md bg-[#121212] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-2xl relative">
        <div className="h-1.5 w-full bg-cyan-500 animate-pulse" />

        <div className="p-6 flex flex-col gap-5">
          {/* Title Header */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-[#2A2A2A] text-cyan-400">
              <FileText className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 block">
                EXAME NACIONAL DA ESTABILIDADE
              </span>
              <h3 className="font-bold text-white text-base font-sans">
                Anestesiador Oficial de Guichês
              </h3>
            </div>
          </div>

          {stage === 'pergunta' ? (
            /* PHASE 1: SHOWING QUESTION */
            <div className="flex flex-col gap-5">
              <div className="p-4 bg-[#0E0E0E] border border-[#2A2A2A] rounded-xl">
                <span className="text-xs font-mono text-cyan-400 font-bold block mb-1">
                  QUESTÃO ÚNICA ELIMINATÓRIA:
                </span>
                <p className="text-gray-200 text-sm leading-relaxed font-sans font-medium">
                  {selectedQuestion.pergunta}
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                {selectedQuestion.opcoes.map((opcao, i) => {
                  const isSelected = activeIndex === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectOption(i)}
                      className={`text-left p-3.5 rounded-xl border text-sm transition-all flex gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A0A0A] border-cyan-500 text-cyan-400 font-semibold'
                          : 'bg-[#0E0E0E]/40 border-[#2A2A2A] text-gray-300 hover:border-gray-600'
                      }`}
                    >
                      <span className={`font-mono text-xs font-extrabold px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-cyan-500 text-black' : 'bg-[#1A1A1A] border border-[#2A2A2A] text-[#888888]'
                      }`}>
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1 font-sans">{opcao}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={activeIndex === null}
                className={`w-full py-3.5 font-bold rounded-xl text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer ${
                  activeIndex !== null
                    ? 'bg-cyan-700 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-950/20'
                    : 'bg-[#1A1A1A] text-gray-500 cursor-not-allowed border border-[#2A2A2A]'
                }`}
              >
                <span>ENTREGAR GABARITO DA PROVA</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* PHASE 2: RESULTS OF THE QUIZ */
            <div className="flex flex-col gap-5">
              <div className="flex flex-col items-center justify-center p-6 bg-[#0E0E0E] rounded-xl text-center border border-[#2A2A2A] gap-3">
                {passed ? (
                  <>
                    <div className="p-3 bg-[#2e7d32]/10 border border-[#2e7d32]/40 text-emerald-400 rounded-full">
                      <Check className="w-8 h-8 stroke-[3]" />
                    </div>
                    <h4 className="text-xl font-bold text-white uppercase tracking-tight">
                      Aprovado no Diário Oficial!
                    </h4>
                    <p className="text-gray-400 text-xs px-2 font-mono leading-relaxed mt-1">
                      Você gabaritou a prova! Suas habilidades práticas de burocracia governamental provaram que você tem sangue de servidor. O cargo é seu!
                    </p>
                  </>
                ) : (
                  <>
                    <div className="p-3 bg-red-950/20 border border-red-800 text-red-500 rounded-full">
                      <X className="w-8 h-8 stroke-[3]" />
                    </div>
                    <h4 className="text-xl font-bold text-white uppercase tracking-tight">
                      Reprovado na Malha-Fina!
                    </h4>
                    <p className="text-gray-400 text-xs px-2 font-mono leading-relaxed mt-1">
                      Infelizmente, faltou aquele instinto burocrático de adiar compromissos para a triagem. Você errou a questão! Terá que estudar mais para tentar de novo.
                    </p>
                  </>
                )}
              </div>

              {/* Satirical description overlay */}
              <div className="p-4 bg-[#0E0E0E]/40 border border-[#2A2A2A] rounded-xl">
                <span className="text-[10px] font-mono text-gray-500 block mb-1">
                  EXPLICATIVO DO GABARITO DA BANCA:
                </span>
                <p className="text-gray-300 text-xs font-sans italic leading-relaxed">
                  "{selectedQuestion.justificativaSativa}"
                </p>
              </div>

              <button
                type="button"
                onClick={() => onClose(passed)}
                className="w-full py-3.5 bg-[#1A1A1A] hover:bg-gray-800 active:bg-gray-900 border border-[#2A2A2A] text-white font-bold rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>VER COMENTÁRIO DIÁRIO OFICIAL</span>
                <Trophy className="w-4 h-4 text-yellow-500" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
