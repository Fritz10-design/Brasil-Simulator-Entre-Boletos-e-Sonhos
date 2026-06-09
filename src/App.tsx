/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, animate } from 'motion/react';
import { SocialOriginId, PlayerState, GovernmentType, Job } from './types';
import { SOCIAL_ORIGINS, JOBS, GAME_EVENTS } from './data';
import { audio } from './utils/audio';

// Visual Subcomponents
import CreatePlayer from './components/CreatePlayer';
import Shop from './components/Shop';
import JobsAndStudy from './components/JobsAndStudy';
import EventModal from './components/EventModal';
import QuizModal from './components/QuizModal';
import GameOver from './components/GameOver';

// Icon imports
import {
  DollarSign,
  TrendingUp,
  Briefcase,
  ShoppingCart,
  Calendar,
  Smile,
  ShieldAlert,
  Flame,
  Brain,
  Award,
  BookOpen,
  Volume2,
  VolumeX,
  HelpCircle,
  FileText,
  AlertCircle,
  Play
} from 'lucide-react';

const GOVERNMENT_TYPES: GovernmentType[] = ['Populista', 'Austero', 'Caótico'];

export default function App() {
  // Navigation states: 'create' | 'game' | 'gameover'
  const [screen, setScreen] = useState<'create' | 'game' | 'gameover'>('create');
  
  // Game states
  const [player, setPlayer] = useState<PlayerState>({
    nome: '',
    origem: 'classe_media',
    profissao: 'Bico de Panfletagem',
    dinheiro: 0,
    fome: 100,
    energia: 100,
    sanidade: 100,
    estresse: 0,
    inteligencia: 0,
    reputacao: 100,
    mes: 1,
    boletoPendente: 0,
    serasa: false,
    isConcursadoApproved: false,
    rodadaDividaAcumulada: 0,
    concursoEstudado: 0,
    historicoEmpregos: ['Bico de Panfletagem']
  });

  const [inflacao, setInflacao] = useState(5); // Starts at 5%
  const [governo, setGoverno] = useState<GovernmentType>('Austero');
  const [logs, setLogs] = useState<{ id: string; text: string }[]>([
    { id: 'welcome', text: 'Seja bem-vindo ao Brasil Simulator! Seu objetivo é sobreviver e juntar R$ 100.000 antes de infartar.' }
  ]);

  // Audio mute/unmute
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Active sub-tab inside the main game dashboard
  const [activeTab, setActiveTab] = useState<'painel' | 'corre' | 'mercado' | 'regras'>('painel');

  // Modal displays
  const [activeEvent, setActiveEvent] = useState<any | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [finalStatus, setFinalStatus] = useState<'falencia' | 'burnout' | 'vitoria' | 'starve'>('falencia');

  // Trigger audio adjustments
  useEffect(() => {
    audio.enabled = !isAudioMuted;
  }, [isAudioMuted]);

  // Dynamic money tween & particles state
  const [displayDinheiro, setDisplayDinheiro] = useState(player.dinheiro);
  const [lastDinheiro, setLastDinheiro] = useState(player.dinheiro);
  const [floatingIndications, setFloatingIndications] = useState<{ id: string; val: number; type: 'gain' | 'loss' }[]>([]);
  const [particles, setParticles] = useState<{ id: string; x: number; y: number; emoji: string; delay: number; rotate: number; scale: number }[]>([]);

  useEffect(() => {
    const diff = player.dinheiro - lastDinheiro;
    if (diff !== 0) {
      // 1. Tween display money smoothly
      const controls = animate(displayDinheiro, player.dinheiro, {
        duration: 0.8,
        ease: 'easeOut',
        onUpdate: (latest) => setDisplayDinheiro(Math.round(latest)),
      });

      // 2. Add floating indicator
      const floatingId = `float-${Date.now()}-${Math.random()}`;
      setFloatingIndications((prev) => [
        ...prev,
        { id: floatingId, val: Math.abs(diff), type: diff > 0 ? 'gain' : 'loss' }
      ]);

      // Remove floating indicator
      setTimeout(() => {
        setFloatingIndications((prev) => prev.filter((item) => item.id !== floatingId));
      }, 1500);

      // 3. Spawn falling particles
      const newParticles: any[] = [];
      const particleEmojis = diff > 0 ? ['💵', '💰', '🤑', '🪙', '✨'] : ['💸', '📉', '🧾', '🥀'];
      const numParticles = diff > 0 ? 15 : 10;
      
      for (let i = 0; i < numParticles; i++) {
        newParticles.push({
          id: `part-${Date.now()}-${i}-${Math.random()}`,
          x: Math.random() * 100,
          y: -20 - Math.random() * 20,
          emoji: particleEmojis[Math.floor(Math.random() * particleEmojis.length)],
          delay: Math.random() * 0.4,
          rotate: Math.random() * 360 - 180,
          scale: 0.7 + Math.random() * 0.6
        });
      }

      setParticles((prev) => [...prev, ...newParticles]);

      // Clean up particles
      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !newParticles.some((np) => np.id === p.id)));
      }, 2500);

      setLastDinheiro(player.dinheiro);
      return () => controls.stop();
    } else {
      if (displayDinheiro !== player.dinheiro) {
        setDisplayDinheiro(player.dinheiro);
      }
    }
  }, [player.dinheiro]);

  // Start a new session
  const handleStartGame = (nome: string, origemId: SocialOriginId) => {
    const orig = SOCIAL_ORIGINS[origemId];
    
    const initialPlayer: PlayerState = {
      nome,
      origem: origemId,
      profissao: 'Bico de Panfletagem',
      dinheiro: orig.dinheiroInicial,
      fome: orig.fomeInicial,
      energia: orig.energiaInicial,
      sanidade: orig.sanidadeInicial,
      estresse: orig.estresseInicial,
      inteligencia: orig.inteligenciaInicial,
      reputacao: 100,
      mes: 1,
      boletoPendente: Math.round(orig.boletosIniciais * (1 + 5 / 100)), // inflation 5%
      serasa: false,
      isConcursadoApproved: false,
      rodadaDividaAcumulada: 0,
      concursoEstudado: 0,
      historicoEmpregos: ['Bico de Panfletagem']
    };

    setDisplayDinheiro(orig.dinheiroInicial);
    setLastDinheiro(orig.dinheiroInicial);
    setFloatingIndications([]);
    setParticles([]);

    setPlayer(initialPlayer);
    setInflacao(5);
    setGoverno('Austero');
    setLogs([
      { id: 'start-orig', text: `📅 MÊS 1: Você iniciou sua jornada em São Paulo como ${orig.nome}.` },
      { id: 'start-boletos', text: `Boletos ativos no valor de R$ ${initialPlayer.boletoPendente} vencerão no final do mês!` },
      { id: 'start-tips', text: 'Dica: Use as abas inferiores para comprar suprimentos de comida e estudar antes de passar o mês.' }
    ]);
    setActiveTab('painel');
    setScreen('game');
  };

  // Restarts entirely
  const handleRestart = () => {
    setScreen('create');
  };

  // Manual payment of bills before turn ends
  const handlePayBoletos = () => {
    if (player.boletoPendente <= 0) {
      alert('Você não tem boletos pendentes para este mês!');
      return;
    }

    if (player.dinheiro < player.boletoPendente) {
      audio.playBoletoPay();
      alert('Saldo insuficiente na conta corrente para quitar seus boletos! Faça um corre ou venda itens.');
      return;
    }

    audio.playCashRegister();

    const novoValor = player.dinheiro - player.boletoPendente;
    setPlayer((prev) => ({
      ...prev,
      dinheiro: novoValor,
      boletoPendente: 0,
      serasa: false // name is cleaned immediately by payments!
    }));

    addLog(`🧾 Boleto de R$ ${player.boletoPendente} quitado com sucesso! Seu score de crédito agradece.`);
  };

  // Helper inside loop to append narrative lines
  const addLog = (msg: string) => {
    const newId = `add-${Date.now()}-${Math.random()}`;
    setLogs((prev) => [{ id: newId, text: msg }, ...prev.slice(0, 14)]);
  };

  // Custom handler when buying or item triggers effect
  const handleShopBuy = (updatedPlayer: PlayerState, logMsg: string) => {
    setPlayer(updatedPlayer);
    addLog(logMsg);
    
    // Check if item bought pushes player over winning criteria
    if (updatedPlayer.dinheiro >= 100000) {
      setFinalStatus('vitoria');
      setScreen('gameover');
    }
  };

  // Career change callbacks
  const handleSelectJob = (job: Job, logMsg: string) => {
    setPlayer((prev) => ({
      ...prev,
      profissao: job.nome,
      historicoEmpregos: prev.historicoEmpregos.includes(job.nome) 
        ? prev.historicoEmpregos 
        : [...prev.historicoEmpregos, job.nome]
    }));
    addLog(logMsg);
  };

  // Study callbacks
  const handleStudy = (updatedPlayer: PlayerState, logMsg: string) => {
    setPlayer(updatedPlayer);
    addLog(logMsg);
  };

  // Resolve random trivia exams
  const handleConcursoQuizResolve = (passed: boolean) => {
    setShowQuiz(false);
    if (passed) {
      setPlayer((prev) => ({
        ...prev,
        isConcursadoApproved: true
      }));
      addLog('🏆 PARABÉNS! Você foi aprovado em Concurso Público Municipal! Vá na aba "O Corre" para assumir o cargo de Servidor.');
    } else {
      addLog('❌ Reprovado no Concurso! Suas madrugadas estudando Direito Administrativo não valeram de nada dessa vez. Tente estudar mais.');
    }
  };

  // Resolve random event dial choices
  const handleResolveEvent = (updatedPlayer: PlayerState, outcomeLog: string) => {
    setActiveEvent(null);
    setPlayer(updatedPlayer);
    addLog(`📢 Evento: ${outcomeLog}`);

    // Post-event health integrity checkers
    setTimeout(() => {
      checkPlayerHealthAndRules(updatedPlayer);
    }, 100);
  };

  // Dynamic status evaluation
  const checkPlayerHealthAndRules = (p: PlayerState) => {
    // 1. Victory check
    if (p.dinheiro >= 100000) {
      setFinalStatus('vitoria');
      setScreen('gameover');
      return;
    }

    // 2. Burnout mental threshold
    if (p.sanidade <= 0) {
      setFinalStatus('burnout');
      setScreen('gameover');
      return;
    }

    // 3. Starving biological threat
    if (p.fome <= 0) {
      setFinalStatus('starve');
      setScreen('gameover');
      return;
    }

    // 4. Overdraft insolvency threshold (R$ -3.000 for 2 months)
    if (p.dinheiro < -3000) {
      if (p.rodadaDividaAcumulada >= 1) {
        setFinalStatus('falencia');
        setScreen('gameover');
        return;
      } else {
        // Let them know this is month #1
        setPlayer((prev) => ({ ...prev, rodadaDividaAcumulada: 1 }));
        addLog('🚨 SERASA ATALHO: Seu saldo está abaixo de -R$ 3.000! Se não reverter no próximo mês, você declarará FALÊNCIA!');
      }
    } else {
      // reset debt threshold
      if (p.rodadaDividaAcumulada > 0) {
        setPlayer((prev) => ({ ...prev, rodadaDividaAcumulada: 0 }));
      }
    }
  };

  // CORE ENGINE METHOD: Next Month Progression calculation
  const handleNextMonth = () => {
    audio.playClick();

    // 1. Check if bills are unpaid (Boletos)
    let appliedSerasa = player.serasa;
    let finalPenaltiesAccumulated = 0;
    let logsTurno: string[] = [];

    if (player.boletoPendente > 0) {
      appliedSerasa = true;
      // Penalize unpaid balance with 15% dirty interest
      finalPenaltiesAccumulated = Math.round(player.boletoPendente * 0.15);
      logsTurno.push(`🔴 Você NÃO pagou o boleto no prazo! Seu nome foi parar no SPC/Serasa. Juros de R$ ${finalPenaltiesAccumulated} acrescidos.`);
    }

    // 2. Calculate job earnings
    let salaryEarned = 0;
    if (player.profissao === 'Bico de Panfletagem') {
      salaryEarned = 400;
    } else if (player.profissao === 'Motoboy do Corre') {
      salaryEarned = 1350;
    } else if (player.profissao === 'Programador Júnior CLT') {
      // Austerity boosts CLT salary slightly as requested
      salaryEarned = governo === 'Austero' ? 2860 : 2600;
    } else if (player.profissao === 'Concursado Público') {
      salaryEarned = 5050; // Stable income
    } else if (player.profissao === 'Vendedor de Curso / Coach') {
      // Satirical coach commission volatility
      const minVal = governo === 'Populista' ? 50 : 200;
      const maxVal = governo === 'Caótico' ? 9000 : governo === 'Austero' ? 5000 : 7000;
      salaryEarned = Math.round(minVal + Math.random() * (maxVal - minVal));
      logsTurno.push(`🔥 Coach do Sucesso: Suas mentorias renderam R$ ${salaryEarned} este mês! Os otários compraram.`);
    }

    // 3. Subtract monthly survival costs (energy and food drain, stress spikes)
    let hungerLoss = 15;
    let energyLoss = 20;
    let stressIncrease = 5;

    // Concursado job benefits
    if (player.profissao === 'Concursado Público') {
      stressIncrease = 1;
      energyLoss = 10;
    } else if (player.profissao === 'Motoboy do Corre') {
      energyLoss = 25;
      stressIncrease = 15;
    }

    const novaFome = Math.max(0, player.fome - hungerLoss);
    const novaEnergia = Math.max(0, player.energia - energyLoss);
    let novoEstresse = Math.min(100, player.estresse + stressIncrease);
    let novaSanidade = player.sanidade;

    // Heavy status modifiers (exhausted state drops mental sanity!)
    if (novaFome <= 20) {
      novaSanidade = Math.max(0, novaSanidade - 15);
      novoEstresse = Math.min(100, novoEstresse + 10);
      logsTurno.push('⚠️ Seu estômago está digerindo as paredes gástricas! Nutrição crítica (-15 Sanidade).');
    }
    if (novaEnergia <= 20) {
      novaSanidade = Math.max(0, novaSanidade - 15);
      novoEstresse = Math.min(100, novoEstresse + 10);
      logsTurno.push('⚠️ Você está um caco físico, dormindo em pé no ônibus! Fadiga extrema (-15 Sanidade).');
    }

    // 4. Overdraft Compound Interest calculation (if money negative)
    let chequeEspecialFee = 0;
    if (player.dinheiro < 0) {
      chequeEspecialFee = Math.round(Math.abs(player.dinheiro) * 0.1); // 10% compound
      novoEstresse = Math.min(100, novoEstresse + 20);
      logsTurno.push(`🚨 Juros do Cheque Especial cobrados: R$ ${chequeEspecialFee} (-10% da sua dívida!) e +20 Estresse.`);
    }

    // 5. Balance updates
    let updatedMoney = player.dinheiro + salaryEarned - chequeEspecialFee;
    
    // Auto-charge boletos if previous month is rolling over or unpaid
    const boletosAnterioresAcumulados = player.boletoPendente > 0 
      ? player.boletoPendente + finalPenaltiesAccumulated 
      : 0;

    // 6. Inflation tick calculations (inflation grows $+2\%$ every 3 months)
    let novaInflacao = inflacao;
    const proximoMes = player.mes + 1;
    if (proximoMes % 3 === 1) {
      // Populista government drives faster inflation loops (+3% instead of +2%)
      const inflationGrowth = governo === 'Populista' ? 3 : 2;
      novaInflacao = inflacao + inflationGrowth;
      logsTurno.push(`📈 Inflação do Trimestre decola para ${novaInflacao}%! Tudo ficou mais caro.`);
    }

    // 7. Government type rotation system (changes every 12 months)
    let novoGoverno = governo;
    if (proximoMes % 12 === 1) {
      const gIdx = Math.floor(Math.random() * GOVERNMENT_TYPES.length);
      novoGoverno = GOVERNMENT_TYPES[gIdx];
      logsTurno.push(`🗳️ TROCA DE GOVERNO! O novo regime econômico é: [${novoGoverno}]!`);
    }

    // 8. Generate next month's Boletos based on origin
    const baseOrig = SOCIAL_ORIGINS[player.origem];
    let baseBoletoComAjustes = Math.round(baseOrig.boletosIniciais * (1 + novaInflacao / 100));
    
    // Under Caótico gov, boletos might randomly balloon or deflate!
    if (novoGoverno === 'Caótico') {
      const fluc = 0.7 + Math.random() * 0.6; // 70% to 130%
      baseBoletoComAjustes = Math.round(baseBoletoComAjustes * fluc);
    }

    const boletosPendentesDoNovoMes = baseBoletoComAjustes + boletosAnterioresAcumulados;

    // Compile entire updated stats package
    const nextPlayerState: PlayerState = {
      ...player,
      mes: proximoMes,
      dinheiro: updatedMoney,
      fome: novaFome,
      energia: novaEnergia,
      sanidade: novaSanidade,
      estresse: novoEstresse,
      serasa: appliedSerasa,
      boletoPendente: boletosPendentesDoNovoMes,
      concursoEstudado: player.concursoEstudado
    };

    // Push standard monthly report card log alerts
    logsTurno.push(`📅 Mês ${proximoMes} Iniciado! Salário creditado: +R$ ${salaryEarned}.`);
    logsTurno.push(`Contas a pagar acumuladas para este mês: R$ ${boletosPendentesDoNovoMes}.`);

    // Append logs list
    const newLogsWithId = logsTurno.map((logStr, index) => ({
      id: `nextmonth-${proximoMes}-${index}-${Date.now()}-${Math.random()}`,
      text: logStr
    }));
    setLogs((prev) => [...newLogsWithId, ...prev].slice(0, 15));
    setInflacao(novaInflacao);
    setGoverno(novoGoverno);
    setPlayer(nextPlayerState);

    // 9. Random Dilemma Event Selection
    const eventChance = Math.random() < 0.85; // 85% chance of event triggering every month
    if (eventChance) {
      const randomIdx = Math.floor(Math.random() * GAME_EVENTS.length);
      setActiveEvent(GAME_EVENTS[randomIdx]);
    } else {
      // If no event happens, check stats immediately
      setTimeout(() => {
        checkPlayerHealthAndRules(nextPlayerState);
      }, 100);
    }
  };

  // Cleant active styles helper
  const getTabStyle = (tName: typeof activeTab) => {
    return activeTab === tName
      ? 'bg-[#2e7d32]/10 text-emerald-400 border-t-2 border-[#2e7d32] font-bold'
      : 'text-gray-400 hover:bg-[#1A1A1A]/40';
  };

  if (screen === 'create') {
    return <CreatePlayer onStartGame={handleStartGame} />;
  }

  if (screen === 'gameover') {
    return (
      <GameOver
        player={player}
        finalType={finalStatus}
        onRestart={handleRestart}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-0 sm:px-4 py-0 sm:py-6 bg-[#0A0A0A] text-gray-100 font-sans w-full transition-all">
      {/* Responsive layout container - phone frame on mobile, spacious workstation dashboard on desktop */}
      <div className="w-full max-w-full sm:max-w-md lg:max-w-6xl h-[100dvh] sm:h-[740px] lg:h-[820px] bg-[#0E0E0E] sm:border sm:border-[#2A2A2A] sm:rounded-3xl overflow-hidden shadow-2xl relative flex flex-col lg:flex-row transition-all">
        
        {/* Left Column Panel (Desktop Sidebar) */}
        <div className="hidden lg:flex w-72 flex-col shrink-0 border-r border-[#2A2A2A] bg-[#121212]/35 h-full relative overflow-hidden justify-between">
          {/* Top ambient highlight on sidebar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#2e7d32] via-yellow-500 to-red-500" />
          
          <div className="flex flex-col gap-4 p-4 flex-1">
            <div className="flex items-center gap-2 border-b border-[#2A2A2A]/40 pb-3 mt-2">
              <span className="text-2xl shrink-0 select-none">
                {SOCIAL_ORIGINS[player.origem]?.emoji || '💼'}
              </span>
              <div>
                <span className="text-sm font-black text-white block select-text">
                  {player.nome}
                </span>
                <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1 select-text">
                  <Briefcase className="w-3 h-3 text-gray-500" />
                  {player.profissao}
                </span>
              </div>
            </div>

            {/* Account Ledger Balance */}
            <div className="bg-[#0E0E0E] p-3.5 rounded-xl border border-[#2A2A2A] flex flex-col relative">
              <span className="text-[10px] text-gray-300 font-mono uppercase tracking-wider select-none">Conta Corrente</span>
              <motion.span
                key={player.dinheiro}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.3 }}
                className={`text-lg font-black font-mono transition-colors mt-1 ${player.dinheiro >= 0 ? 'text-[#2e7d32]' : 'text-red-500'}`}
              >
                R$ {displayDinheiro.toLocaleString('pt-BR')}
              </motion.span>
            </div>

            {/* Core attributes visual indicators */}
            <div className="flex flex-col gap-3.5 mt-2 bg-[#0E0E0E]/40 p-3 rounded-xl border border-[#2A2A2A]/60">
              <span className="text-[10px] font-bold text-gray-500 font-mono tracking-wider block">VITALS:</span>
              
              {/* Fome */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold font-sans">
                  <span>Fome</span>
                  <span>{player.fome}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      player.fome > 50 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.fome}%` }}
                  />
                </div>
              </div>

              {/* Energia */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold font-sans">
                  <span>Energia</span>
                  <span>{player.energia}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      player.energia > 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.energia}%` }}
                  />
                </div>
              </div>

              {/* Sanidade */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold font-sans">
                  <span>Sanidade</span>
                  <span>{player.sanidade}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      player.sanidade > 50 ? 'bg-purple-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.sanidade}%` }}
                  />
                </div>
              </div>

              {/* Estresse */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold font-sans">
                  <span>Estresse</span>
                  <span>{player.estresse}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      player.estresse < 75 ? 'bg-emerald-500 font-bold' : 'bg-red-600'
                    }`}
                    style={{ width: `${player.estresse}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Navigation Menu for Desktop */}
          <div className="p-4 border-t border-[#2A2A2A]/80 flex flex-col gap-2 bg-[#0A0A0A]/30">
              <span className="text-[9px] text-gray-500 font-mono font-bold tracking-wider mb-1">NAVEGAÇÃO:</span>
              
              <button
                type="button"
                onClick={() => { audio.playClick(); setActiveTab('painel'); }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs flex items-center gap-2.5 transition-all text-gray-300 font-medium cursor-pointer ${
                  activeTab === 'painel' ? 'bg-[#2e7d32]/15 text-emerald-400 border border-[#2e7d32]/30 font-bold' : 'hover:bg-[#1A1A1A]'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Painel Geral</span>
              </button>

              <button
                type="button"
                onClick={() => { audio.playClick(); setActiveTab('corre'); }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs flex items-center gap-2.5 transition-all text-gray-300 font-medium cursor-pointer ${
                  activeTab === 'corre' ? 'bg-[#2e7d32]/15 text-emerald-400 border border-[#2e7d32]/30 font-bold' : 'hover:bg-[#1A1A1A]'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>O Corre</span>
              </button>

              <button
                type="button"
                onClick={() => { audio.playClick(); setActiveTab('mercado'); }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs flex items-center gap-2.5 transition-all text-gray-300 font-medium cursor-pointer ${
                  activeTab === 'mercado' ? 'bg-[#2e7d32]/15 text-emerald-400 border border-[#2e7d32]/30 font-bold' : 'hover:bg-[#1A1A1A]'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Marketplace</span>
              </button>

              <button
                type="button"
                onClick={() => { audio.playClick(); setActiveTab('regras'); }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs flex items-center gap-2.5 transition-all text-gray-300 font-medium cursor-pointer ${
                  activeTab === 'regras' ? 'bg-[#2e7d32]/15 text-emerald-400 border border-[#2e7d32]/30 font-bold' : 'hover:bg-[#1A1A1A]'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Regras & Dicas</span>
              </button>
          </div>
        </div>

        {/* Center main action panel (Fits mobile perfectly, acts as center column on desktop) */}
        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          
          {/* Top highlight for center panel on mobile only */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#2e7d32] via-yellow-500 to-red-500 lg:hidden block" />

          {/* Dynamic header status bar */}
          <div className="bg-[#121212] px-4 py-2.5 flex items-center justify-between border-b border-[#2A2A2A] select-none text-[11px] font-mono shrink-0">
            <div className="flex items-center gap-1 text-gray-400">
              <Calendar className="w-3.5 h-3.5 text-[#0288d1] shrink-0" />
              <span className="font-bold text-white">Mês {player.mes}</span>
              <span className="text-[10px] text-zinc-500">
                (Ano {Math.floor((player.mes - 1) / 12) + 1})
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Audio Toggle Speaker */}
              <button
                type="button"
                onClick={() => {
                  audio.playClick();
                  setIsAudioMuted(!isAudioMuted);
                }}
                className="p-1 text-zinc-500 hover:text-zinc-200 transition-colors pointer-events-auto cursor-pointer"
                title={isAudioMuted ? 'Ativar Sons' : 'Mudar para Mudo'}
              >
                {isAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <span className="px-1.5 py-0.5 rounded bg-[#1A1A1A] border border-[#2A2A2A] text-yellow-500 font-bold font-mono">
                Inflação: {inflacao}%
              </span>
            </div>
          </div>

          {/* Financial Overview top HUD - SHOW ONLY ON MOBILE */}
          <div className="bg-[#121212] p-4 shrink-0 border-b border-[#2A2A2A] flex flex-col gap-3 relative overflow-hidden lg:hidden">
            
            {/* Falling money/expense particles */}
            <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none z-10 overflow-hidden">
              <AnimatePresence>
                {particles.map((p) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, left: `${p.x}%`, y: `${p.y}px`, rotate: p.rotate, scale: 0 }}
                    animate={{
                      opacity: [0, 1, 1, 0],
                      y: ['0px', '180px'],
                      rotate: p.rotate + 180,
                      scale: p.scale
                    }}
                    transition={{
                      duration: 1.8,
                      ease: 'easeOut',
                      delay: p.delay
                    }}
                    className="absolute text-sm select-none"
                  >
                    {p.emoji}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between relative z-20">
              <div className="flex items-center gap-2">
                <span className="text-xl shrink-0 select-none">
                  {SOCIAL_ORIGINS[player.origem]?.emoji || '💼'}
                </span>
                <div>
                  <span className="text-sm font-black text-white block select-text">
                    {player.nome}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1 select-text">
                    <Briefcase className="w-3 h-3 text-gray-500" />
                    {player.profissao}
                  </span>
                </div>
              </div>

              {/* Account Ledger Balance wrapper with custom notifications */}
              <div className="flex flex-col items-end relative">
                <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider select-none">Conta Corrente</span>
                
                <div className="absolute right-0 top-[-24px] flex flex-col items-end pointer-events-none gap-1 z-30">
                  <AnimatePresence>
                    {floatingIndications.map((ind) => (
                      <motion.span
                        key={ind.id}
                        initial={{ opacity: 0, scale: 0.8, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, y: -25, scale: 0.9 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full border shadow-sm ${
                          ind.type === 'gain'
                            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                            : 'bg-red-955/40 border-red-500/30 text-rose-455 text-rose-400'
                        }`}
                      >
                        {ind.type === 'gain' ? '+' : '-'} R$ {ind.val.toLocaleString('pt-BR')}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>

                <motion.span
                  key={player.dinheiro}
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 0.3 }}
                  className={`text-base font-black font-mono transition-colors ${player.dinheiro >= 0 ? 'text-[#2e7d32]' : 'text-red-500'}`}
                >
                  R$ {displayDinheiro.toLocaleString('pt-BR')}
                </motion.span>
              </div>
            </div>

            {/* Core attributes visual indicators */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {/* Food Nutrition */}
              <div className="flex flex-col gap-1 bg-[#121212]/80 p-2 rounded-xl border border-[#2A2A2A]">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold">
                  <span>Fome</span>
                  <span>{player.fome}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-305 duration-300 ${
                      player.fome > 50 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.fome}%` }}
                  />
                </div>
              </div>

              {/* Bateria/Disposicao Energy */}
              <div className="flex flex-col gap-1 bg-[#121212]/80 p-2 rounded-xl border border-[#2A2A2A]">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold">
                  <span>Energia</span>
                  <span>{player.energia}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-305 duration-305 duration-300 ${
                      player.energia > 50 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.energia}%` }}
                  />
                </div>
              </div>

              {/* Peace of Mind/Sanity */}
              <div className="flex flex-col gap-1 bg-[#121212]/80 p-2 rounded-xl border border-[#2A2A2A]">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold">
                  <span>Sanidade</span>
                  <span>{player.sanidade}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-305 duration-300 ${
                      player.sanidade > 50 ? 'bg-purple-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${player.sanidade}%` }}
                  />
                </div>
              </div>

              {/* Stress level */}
              <div className="flex flex-col gap-1 bg-[#121212]/80 p-2 rounded-xl border border-[#2A2A2A]">
                <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 font-semibold">
                  <span>Estresse</span>
                  <span>{player.estresse}%</span>
                </div>
                <div className="w-full bg-[#1A1A1A] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-305 duration-300 ${
                      player.estresse < 75 ? 'bg-emerald-500 font-bold' : 'bg-red-650 bg-red-605 bg-red-600'
                    }`}
                    style={{ width: `${player.estresse}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Main body viewport */}
          <div className="flex-1 overflow-y-auto p-4 bg-[#0A0A0A] select-none">
            <AnimatePresence mode="wait">
              {activeTab === 'painel' && (
                /* GENERAL DASHBOARD TAB */
                <motion.div
                  key="painel"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex flex-col gap-4"
                >
                  
                  {/* Regime Economico active Gov banner */}
                  <div className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 shadow-sm ${
                    governo === 'Populista' 
                      ? 'bg-amber-950/20 border-amber-800/40 text-amber-300' 
                      : governo === 'Austero'
                      ? 'bg-indigo-950/20 border-indigo-900/40 text-indigo-300'
                      : 'bg-red-950/20 border-red-950/40 text-rose-300'
                  }`}>
                    <div className="text-lg shrink-0 pt-0.5">
                      {governo === 'Populista' ? '🍔' : governo === 'Austero' ? '🏢' : '🌀'}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Governo Atual: {governo}</h4>
                      <p className="mt-0.5 text-zinc-400 leading-relaxed font-sans select-text">
                        {governo === 'Populista'
                          ? 'Subsídio Geral Alimentício: Marmitas e sucos têm desconto de -20%. Porém a inflação cresce exponencialmente devido ao déficit público.'
                          : governo === 'Austero'
                          ? 'Pacto Financeiro Rígido: Empregos CLT pagam bônus de +10% de ganho real. Porém despesas e terapias ficam +30% caras.'
                          : 'Taxas Flutuantes Livres: Preços balançam loucamente entre -40% e +80% a cada rodada. Blitz policiais nas ruas estão implacáveis!'}
                      </p>
                    </div>
                  </div>

                  {/* Status alerts indicators pill */}
                  <div className="flex gap-2 flex-wrap text-[10px] font-mono">
                    {player.serasa && (
                      <span className="px-2.5 py-1 bg-red-500/10 border border-red-500/30 text-red-400 font-bold rounded flex items-center gap-1 select-text">
                        <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
                        SUJO NO SPC/SERASA
                      </span>
                    )}
                    {player.dinheiro < 0 && (
                      <span className="px-2.5 py-1 bg-red-500/10 border border-red-500/30 text-rose-500 font-bold rounded flex items-center gap-1 select-text">
                        <Flame className="w-3.5 h-3.5" />
                        CHEQUE ESPECIAL ATIVO (JUROS 10%)
                      </span>
                    )}
                    {player.isConcursadoApproved && (
                      <span className="px-2.5 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold rounded flex items-center gap-1 select-text">
                        <Award className="w-3.5 h-3.5" />
                        APROVADO NO DIÁRIO OFICIAL
                      </span>
                    )}
                    {!player.serasa && player.dinheiro >= 0 && (
                      <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold rounded flex items-center gap-1 select-text">
                        <Smile className="w-3.5 h-3.5" />
                        DIGNIDADE FINANCEIRA PRESERVADA
                      </span>
                    )}
                  </div>

                  {/* Serasa clearing option if dirty */}
                  {player.serasa && (
                    <div className="bg-[#121212] border border-red-900/40 p-3.5 rounded-xl flex items-center justify-between gap-3">
                      <div className="flex gap-2 text-xs text-red-300">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                        <div>
                          <span className="font-extrabold text-white block">Limpe seu Nome</span>
                          <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed font-sans select-none">
                            Nome sujo limita contratação no corre de motos e gera juros sobre todos os boletos.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (player.dinheiro < 500) {
                            alert('Você precisa de R$ 500 reais líquidos para quitar a dívida no SPC!');
                            return;
                          }
                          audio.playCashRegister();
                          setPlayer(prev => ({ ...prev, dinheiro: prev.dinheiro - 500, serasa: false }));
                          addLog('🎉 Nome limpo! Dívidas liquidadas sob acordo no aplicativo da fintech. Score de volta aos 800!');
                        }}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-[11px] shrink-0 font-mono cursor-pointer"
                      >
                        PAGAR R$ 500
                      </button>
                    </div>
                  )}

                  {/* Quick Bill ledger and month trigger action card */}
                  <div className="bg-[#121212] border border-[#2A2A2A] p-4 rounded-xl flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-gray-500 font-mono tracking-wider block uppercase">Boletos Desse Mês</span>
                        <span className="text-xl font-mono font-black text-rose-400">
                          R$ {player.boletoPendente}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handlePayBoletos}
                        disabled={player.boletoPendente <= 0}
                        className={`px-4 py-2 font-bold rounded-xl text-xs transition-all cursor-pointer ${
                          player.boletoPendente > 0
                            ? 'bg-[#2e7d32] hover:bg-[#388e3c] text-white shadow-md'
                            : 'bg-[#1A1A1A] text-gray-500 cursor-not-allowed border border-[#2A2A2A]'
                        }`}
                      >
                        QUITAR BOLETO
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className="w-full mt-1.5 py-4 bg-[#2e7d32] hover:bg-[#388e3c] active:bg-[#1b5e20] text-white font-bold rounded-xl text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#2e7d32]/20"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>PASSAR O MÊS / FAZER O CORRE</span>
                    </button>
                  </div>

                  {/* Narrative feed logs box - VISIBLE ONLY ON MOBILE & TABLET (Hides on desktop as we have a dedicated sidebar) */}
                  <div className="flex flex-col gap-2 lg:hidden block">
                    <span className="text-[10px] font-semibold text-gray-500 font-mono tracking-wider block">
                      FEED DE LOGS E ACONTECIMENTOS:
                    </span>
                    <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-3 flex flex-col gap-2 h-44 overflow-y-auto font-mono text-[11px] leading-relaxed select-text">
                      <AnimatePresence initial={false}>
                        {logs.map((log) => (
                          <motion.div
                            key={log.id}
                            initial={{ opacity: 0, y: -10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.98 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className={`pb-1.5 border-b border-[#2A2A2A]/40 last:border-none ${
                              log.text.startsWith('🔴') || log.text.startsWith('🚨') || log.text.startsWith('⚠️')
                                ? 'text-red-400'
                                : log.text.startsWith('🎉') || log.text.startsWith('🏆') || log.text.startsWith('💼')
                                ? 'text-emerald-400'
                                : 'text-gray-300'
                            }`}
                          >
                            {log.text}
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>

                </motion.div>
              )}

              {activeTab === 'corre' && (
                /* CAREER TAB */
                <motion.div
                  key="corre"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <JobsAndStudy
                    player={player}
                    onSelectJob={handleSelectJob}
                    onStudy={handleStudy}
                    onTriggerQuiz={() => setShowQuiz(true)}
                  />
                </motion.div>
              )}

              {activeTab === 'mercado' && (
                /* SHOPPING TAB */
                <motion.div
                  key="mercado"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <Shop
                    player={player}
                    inflacao={inflacao}
                    onBuyItem={handleShopBuy}
                  />
                </motion.div>
              )}

              {activeTab === 'regras' && (
                /* INSTRUCTIONS / SATIRE REGULA TAB */
                <motion.div
                  key="regras"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex flex-col gap-4 text-xs select-text"
                >
                  <div className="bg-[#121212] p-4 rounded-xl border border-[#2A2A2A] flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-4.5 h-4.5 text-yellow-500" />
                      <h4 className="font-bold text-white text-sm font-sans">Condições para Vencer e Sobreviver</h4>
                    </div>
                    <ul className="list-disc pl-5 flex flex-col gap-2 text-zinc-400 leading-relaxed font-sans pt-1 animate-none">
                      <li>
                        <strong className="text-zinc-200">Vencer a Vida:</strong> Acumular pelo menos <strong className="text-emerald-400 font-mono">R$ 100.000</strong> líquidos para virar guru financeiro definitivo.
                      </li>
                      <li>
                        <strong className="text-zinc-200">Fome (Saciedade) ou Energia zerados:</strong> Causam danos profundos sobre a neurônios/sanidade mental. Se Saciedade se mantiver em 0% por 2 rodadas, você será internado por inanição.
                      </li>
                      <li>
                        <strong className="text-zinc-200">Sanidade Mental zerada:</strong> Dá burnout definitivo instantâneo, te fazendo abandonar TI e sumir lavando prato em cachoeiras de Minas.
                      </li>
                      <li>
                        <strong className="text-zinc-200">Dívida Superior a -R$ 3.000:</strong> Se permanecer saldo devedor grave por 2 meses seguidos, você declara falência corporativa e perde o jogo.
                      </li>
                    </ul>
                  </div>

                  <div className="bg-[#121212] p-4 rounded-xl border border-[#2A2A2A] flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4.5 h-4.5 text-cyan-400" />
                      <h4 className="font-bold text-white text-sm font-sans">Símbolos e Dinâmicas Sátiras</h4>
                    </div>
                    <div className="flex flex-col gap-2 text-zinc-400 font-sans leading-relaxed pt-1">
                      <p>
                        📌 <strong>O Carro do Ovo:</strong> Oferece proteína de baixo custo, mas se sua mente estiver estilhaçada pelo barulho do sábado de manhã, sua paciência some!
                      </p>
                      <p>
                        📌 <strong>Estudos:</strong> Fazer cursinhos e ler artigos te dão pontos cruciais de Inteligência para qualificar você para exames do concurso de carimbador federal.
                      </p>
                      <p>
                        📌 <strong>SPC / Serasa:</strong> Não pagar boletos do mês te bloqueia de corre de bike profissional e te amarra em juros absurdos calculados pela inflação.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Global tab navigation menu bar at indices - SHOW ONLY ON MOBILE */}
          <div className="bg-[#0E0E0E] border-t border-[#2A2A2A] flex justify-around items-center h-16 shrink-0 text-center select-none font-sans lg:hidden">
            {/* Main Dashboard */}
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                setActiveTab('painel');
              }}
              className={`flex-1 flex flex-col items-center justify-center h-full gap-1 transition-all cursor-pointer ${getTabStyle('painel')}`}
            >
              <TrendingUp className="w-4 h-4" />
              <span className="text-[10px]">Dashboard</span>
            </button>

            {/* Jobs and Studies */}
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                setActiveTab('corre');
              }}
              className={`flex-1 flex flex-col items-center justify-center h-full gap-1 transition-all cursor-pointer ${getTabStyle('corre')}`}
            >
              <Briefcase className="w-4 h-4" />
              <span className="text-[10px]">O Corre</span>
            </button>

            {/* Shopping Corner */}
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                setActiveTab('mercado');
              }}
              className={`flex-1 flex flex-col items-center justify-center h-full gap-1 transition-all cursor-pointer ${getTabStyle('mercado')}`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-[10px]">Mercado</span>
            </button>

            {/* Rules/Details */}
            <button
              type="button"
              onClick={() => {
                audio.playClick();
                setActiveTab('regras');
              }}
              className={`flex-1 flex flex-col items-center justify-center h-full gap-1 transition-all cursor-pointer ${getTabStyle('regras')}`}
            >
              <HelpCircle className="w-4 h-4" />
              <span className="text-[10px]">Regras</span>
            </button>
          </div>

        </div>

        {/* Right Column Panel (Desktop Sidebar) - SHOW ONLY ON DESKTOP */}
        <div className="hidden lg:flex w-80 flex-col shrink-0 border-l border-[#2A2A2A] bg-[#121212]/20 h-full p-4 overflow-y-auto gap-4 scrollbar-thin">
          
          {/* Real-time floating balance indicators */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold text-gray-500 font-mono tracking-wider block">
              NOTIFICAÇÕES DE SALDO CARTEIRA:
            </span>
            <div className="bg-[#0E0E0E] border border-[#2A2A2A]/80 p-3 rounded-xl min-h-[50px] flex items-center justify-center relative overflow-hidden">
              <AnimatePresence>
                {floatingIndications.length === 0 ? (
                  <span className="text-[11px] text-zinc-500 font-mono italic">Sem transações recentes</span>
                ) : (
                  <div className="flex flex-col gap-1.5 w-full">
                    {floatingIndications.map((ind) => (
                      <motion.div
                        key={ind.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className={`text-xs font-bold font-mono px-2.5 py-1 rounded-lg border flex items-center justify-between ${
                          ind.type === 'gain'
                            ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400'
                            : 'bg-red-950/20 border-red-500/25 text-rose-400'
                        }`}
                      >
                        <span className="text-[10px] uppercase text-zinc-400">{ind.type === 'gain' ? 'Crédito' : 'Débito'}</span>
                        <span>{ind.type === 'gain' ? '+' : '-'} R$ {ind.val.toLocaleString('pt-BR')}</span>
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right sidebar real-time log feed */}
          <div className="flex flex-col gap-2 flex-1">
            <span className="text-[10px] font-semibold text-gray-500 font-mono tracking-wider block">
              DIÁRIO EM TEMPO REAL:
            </span>
            <div className="bg-[#0E0E0E] border border-[#2A2A2A]/80 rounded-xl p-3 flex flex-col gap-2 flex-1 max-h-[380px] overflow-y-auto font-mono text-[11px] leading-relaxed select-text scrollbar-thin">
              <AnimatePresence initial={false}>
                {logs.length === 0 ? (
                  <div className="text-[11px] text-gray-500 italic py-2 text-center">Inicie sua jornada para registrar acontecimentos...</div>
                ) : (
                  logs.map((log) => (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, y: -10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className={`pb-1.5 border-b border-[#2A2A2A]/40 last:border-none ${
                        log.text.startsWith('🔴') || log.text.startsWith('🚨') || log.text.startsWith('⚠️')
                          ? 'text-red-400 font-medium'
                          : log.text.startsWith('🎉') || log.text.startsWith('🏆') || log.text.startsWith('💼')
                          ? 'text-emerald-400 font-medium'
                          : 'text-gray-300'
                      }`}
                    >
                      {log.text}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Economics Regime Banner on Desktop */}
          <div className="bg-[#0E0E0E] border border-[#2A2A2A] p-3 rounded-xl flex flex-col gap-1.5">
            <span className="text-[10px] text-gray-500 font-mono tracking-wider block uppercase">Contexto Político</span>
            <div className={`text-xs font-semibold flex items-center gap-1.5 ${
              governo === 'Populista' ? 'text-amber-400' : governo === 'Austero' ? 'text-cyan-400' : 'text-rose-400'
            }`}>
              <span>{governo === 'Populista' ? '🍔' : governo === 'Austero' ? '🏢' : '🌀'}</span>
              <span>Regime {governo}</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-normal font-sans select-none">
              {governo === 'Populista'
                ? 'Subsídio Geral Alimentar: Marmitex -20% desc.'
                : governo === 'Austero'
                ? 'Pacto CLT: Salários recebem +10% extra.'
                : 'Impostos e taxas oscilam totalmente.'}
            </p>
          </div>
          
          {/* Quick instructions goal */}
          <div className="bg-[#0E0E0E]/40 border border-[#2A2A2A]/60 p-3 rounded-xl text-[10px] text-zinc-500 leading-normal font-mono">
            🏆 META: Acumular R$ 100.000 limpos para ganhar! Se endividar demais por 2 meses causa falência.
          </div>
        </div>

      </div>

      {/* ACTIVE EVENT SYSTEM OVERLAYS */}
      {activeEvent && (
        <EventModal
          event={activeEvent}
          player={player}
          inflacao={inflacao}
          governo={governo}
          onResolve={handleResolveEvent}
        />
      )}

      {/* CIVIL SERVICE QUIZ OVERLAYS */}
      {showQuiz && (
        <QuizModal
          onClose={handleConcursoQuizResolve}
        />
      )}

    </div>
  );
}
