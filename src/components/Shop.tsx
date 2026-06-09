/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlayerState, ShopItem } from '../types';
import { SHOP_ITEMS } from '../data';
import { audio } from '../utils/audio';
import { ShoppingBag, TrendingUp, Sparkles, Coins, ShoppingCart } from 'lucide-react';

interface ShopProps {
  player: PlayerState;
  inflacao: number;
  onBuyItem: (updatedPlayer: PlayerState, purchaseLog: string) => void;
}

export default function Shop({ player, inflacao, onBuyItem }: ShopProps) {
  
  const handleBuy = (item: ShopItem) => {
    const custoReal = Math.round(item.custoBase * (1 + inflacao / 100));
    
    if (player.dinheiro < custoReal) {
      audio.playBoletoPay(); // sad buzz
      alert('Sem saldo suficiente! Seus cartões de crédito foram rejeitados.');
      return;
    }

    audio.playCashRegister();
    
    // Decrement money first
    const playerWithLessMoney = {
      ...player,
      dinheiro: player.dinheiro - custoReal
    };

    // Apply specific shop item effects (increases stats, etc.)
    const { player: updatedPlayer, log } = item.aplicar(playerWithLessMoney);

    onBuyItem(updatedPlayer, `${item.emoji} Comprei ${item.nome} por R$ ${custoReal}! ${log}`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Mini state panel */}
      <div className="bg-[#121212] border border-[#2A2A2A] p-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-emerald-400" />
          <div>
            <h4 className="font-bold text-white text-sm font-sans">Mercadão Central da Esquina</h4>
            <span className="text-[10px] text-gray-500 font-mono block">PREÇOS INFLACIONADOS EM +{inflacao}%</span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs text-gray-500 font-mono">Saldo Disponível</span>
          <span className="text-sm font-bold text-[#2e7d32] font-mono">R$ {player.dinheiro}</span>
        </div>
      </div>

      {/* Grid of items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-4">
        {SHOP_ITEMS.map((item) => {
          const custoReal = Math.round(item.custoBase * (1 + inflacao / 100));
          const canAfford = player.dinheiro >= custoReal;
          
          return (
            <div
              key={item.id}
              className="bg-[#0E0E0E] border border-[#2A2A2A] p-3.5 rounded-xl flex flex-col justify-between gap-2.5 hover:border-gray-600 transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-2.5">
                  <span className="text-2xl p-1 bg-[#1A1A1A] border border-[#2A2A2A] rounded-xl flex items-center justify-center shrink-0 w-11 h-11">
                    {item.emoji}
                  </span>
                  <div>
                    <h5 className="font-bold text-gray-100 text-sm font-sans">{item.nome}</h5>
                    <p className="text-xs text-zinc-400 leading-relaxed font-sans mr-2 select-text">{item.descricao}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="text-[10px] text-gray-500 font-mono line-through">
                    R$ {item.custoBase}
                  </span>
                  <span className="text-sm font-black text-rose-400 font-mono">
                    R$ {custoReal}
                  </span>
                </div>
              </div>

              {/* Badges indicating bonuses */}
              <div className="flex items-center justify-between gap-2 border-t border-[#2A2A2A]/50 pt-2 text-[10px] font-mono mt-auto">
                <span className="text-cyan-400 font-semibold text-[10px]">
                  ⚡ {item.efeitoText}
                </span>

                <button
                  type="button"
                  onClick={() => handleBuy(item)}
                  disabled={!canAfford}
                  className={`px-3 py-1.5 font-bold rounded-lg transition-all text-xs cursor-pointer shrink-0 ${
                    canAfford
                      ? 'bg-[#2e7d32] hover:bg-[#388e3c] text-white'
                      : 'bg-[#1A1A1A] text-gray-500 cursor-not-allowed border border-[#2A2A2A]/80'
                  }`}
                >
                  COMPRAR
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
