/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SocialOriginId = 'favela' | 'classe_media' | 'condominio_fechado';

export interface SocialOrigin {
  id: SocialOriginId;
  nome: string;
  dificuldade: string;
  dinheiroInicial: number;
  fomeInicial: number;
  energiaInicial: number;
  sanidadeInicial: number;
  estresseInicial: number;
  inteligenciaInicial: number;
  boletosIniciais: number;
  descricao: string;
  emoji: string;
}

export type GovernmentType = 'Populista' | 'Austero' | 'Caótico';

export interface PlayerState {
  nome: string;
  origem: SocialOriginId;
  profissao: string;
  dinheiro: number;
  fome: number; // 0-100 (100% sated, 0% starving)
  energia: number; // 0-100
  sanidade: number; // 0-100
  estresse: number; // 0-100 (high is bad, low is good)
  inteligencia: number; // 0-100
  reputacao: number; // 0-100
  mes: number;
  boletoPendente: number;
  serasa: boolean;
  isConcursadoApproved: boolean;
  rodadaDividaAcumulada: number; // if debt is active for >= 2 months -> game over
  concursoEstudado: number; // studies progress
  historicoEmpregos: string[];
}

export interface GameEvent {
  id: string;
  titulo: string;
  descricao: string;
  emoji: string;
  opcaoA: {
    texto: string;
    efeito: (player: PlayerState, inflacao: number, gov: GovernmentType) => { player: PlayerState; log: string };
  };
  opcaoB: {
    texto: string;
    efeito: (player: PlayerState, inflacao: number, gov: GovernmentType) => { player: PlayerState; log: string };
  };
}

export interface ShopItem {
  id: string;
  nome: string;
  emoji: string;
  descricao: string;
  custoBase: number;
  efeitoText: string;
  aplicar: (player: PlayerState) => { player: PlayerState; log: string };
}

export interface Job {
  id: string;
  nome: string;
  emoji: string;
  rendaBase: number;
  estresseImpacto: number;
  energiaImpacto: number;
  sanidadeImpacto: number;
  requisitoText: string;
  podeContratar: (player: PlayerState) => boolean;
  descricao: string;
}
