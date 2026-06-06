/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SocialOrigin, Job, ShopItem, GameEvent, PlayerState, GovernmentType } from './types';

export const SOCIAL_ORIGINS: Record<string, SocialOrigin> = {
  favela: {
    id: 'favela',
    nome: 'Favela (Hardcore)',
    dificuldade: 'Hardcore',
    dinheiroInicial: 50,
    fomeInicial: 80, // High starting hunger level (sated style: 80/100)
    energiaInicial: 90,
    sanidadeInicial: 100,
    estresseInicial: 50, // Starts stressed
    inteligenciaInicial: 15,
    boletosIniciais: 180,
    descricao: 'Começa do absoluto zero. Poucos recursos, boletos menores, mas pouca margem para erros. O corre é de verdade!',
    emoji: '🏘️'
  },
  classe_media: {
    id: 'classe_media',
    nome: 'Classe Média (Médio)',
    dificuldade: 'Média',
    dinheiroInicial: 1200,
    fomeInicial: 100,
    energiaInicial: 100,
    sanidadeInicial: 80,
    estresseInicial: 20,
    inteligenciaInicial: 40,
    boletosIniciais: 800,
    descricao: 'Financiamento imobiliário, carro parcelado e sonhos de riqueza. Margem razoável, mas a rotina de boletos esmaga a sanidade.',
    emoji: '🚗'
  },
  condominio_fechado: {
    id: 'condominio_fechado',
    nome: 'Condomínio Fechado (Fácil)',
    dificuldade: 'Fácil',
    dinheiroInicial: 8000,
    fomeInicial: 100,
    energiaInicial: 80,
    sanidadeInicial: 40, // Spoiled, low starting mental tolerance!
    estresseInicial: 10,
    inteligenciaInicial: 60,
    boletosIniciais: 3200, // Extremely expensive life standards!
    descricao: 'Herdou mesada, mas herda também cobranças familiares que destroem a sanidade. Dinheiro não falta, mas as contas são altíssimas.',
    emoji: '🏰'
  }
};

export const JOBS: Job[] = [
  {
    id: 'desempregado_bico',
    nome: 'Bico de Panfletagem',
    emoji: '📄',
    rendaBase: 400,
    estresseImpacto: 5,
    energiaImpacto: -15,
    sanidadeImpacto: -5,
    requisitoText: 'Nenhum',
    podeContratar: () => true,
    descricao: 'Panfletar no sol do meio-dia fantasiado de coelho da Páscoa ou celular gigante.'
  },
  {
    id: 'motoboy',
    nome: 'Motoboy do Corre',
    emoji: '🏍️',
    rendaBase: 1350,
    estresseImpacto: 18,
    energiaImpacto: -25,
    sanidadeImpacto: -10,
    requisitoText: 'Nenhum',
    podeContratar: (player) => !player.serasa, // Can't rent bike if in Serasa!
    descricao: 'Equilibrar 5 pizzas gigantes e 2 refris no corredor da Av. Paulista fugindo de retrovisores.'
  },
  {
    id: 'programador_jr',
    nome: 'Programador Júnior CLT',
    emoji: '💻',
    rendaBase: 2600,
    estresseImpacto: 28,
    energiaImpacto: -20,
    sanidadeImpacto: -15,
    requisitoText: 'Inteligência > 50',
    podeContratar: (player) => player.inteligencia > 50,
    descricao: 'Consertar bugs criados pelo sênior enquanto escuta que "somos todos uma grande família".'
  },
  {
    id: 'coach_vendedor',
    nome: 'Vendedor de Curso / Coach',
    emoji: '🔥',
    rendaBase: 0, // Calculated dynamically during month pass!
    estresseImpacto: 12,
    energiaImpacto: -15,
    sanidadeImpacto: -15,
    requisitoText: 'Nenhum (Reputação diminuirá)',
    podeContratar: () => true,
    descricao: 'Ensinar "mentalidade milionária" de bota e paletó alugado no meio do trânsito.'
  },
  {
    id: 'concursado',
    nome: 'Concursado Público',
    emoji: '🏛️',
    rendaBase: 5000,
    estresseImpacto: 3,
    energiaImpacto: -5,
    sanidadeImpacto: 15, // Restores sanity! Real stable job benefits
    requisitoText: 'Aprovação em Concurso Público',
    podeContratar: (player) => player.isConcursadoApproved,
    descricao: 'Carimbador oficial de guias de autorização. Estabilidade garantida, estresse quase zero!'
  }
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'marmitex',
    nome: 'Marmitex de Esquina',
    emoji: '🍱',
    descricao: 'A famosa quentinha de R$ 25 com arroz transbordando e bife com nervo.',
    custoBase: 25,
    efeitoText: 'Sacia a fome (+45 Fome/Saciedade)',
    aplicar: (player) => {
      const novaFome = Math.min(100, player.fome + 45);
      return {
        player: { ...player, fome: novaFome },
        log: 'Você devorou uma Marmitex de responso! O bife estava duro, mas encheu o bucho.'
      };
    }
  },
  {
    id: 'cafe_pilao',
    nome: 'Café Pilão Extra Forte',
    emoji: '☕',
    descricao: 'Preto como o asfalto quente. Dá energia, mas deixa o coração palpitando.',
    custoBase: 12,
    efeitoText: 'Recupera Energia (+25), Aumenta Estresse (+10)',
    aplicar: (player) => {
      const novaEnergia = Math.min(100, player.energia + 25);
      const novoEstresse = Math.min(100, player.estresse + 10);
      return {
        player: { ...player, energia: novaEnergia, estresse: novoEstresse },
        log: 'Café tomado! Você está tremendo e enxergando em câmera lenta, pronto pro corre.'
      };
    }
  },
  {
    id: 'terapia',
    nome: 'Terapia Online',
    emoji: '🛋️',
    descricao: 'Sessão desabafando com a psicóloga que passa metade do tempo dizendo "e como você se sente com isso?".',
    custoBase: 180,
    efeitoText: 'Recupera Sanidade (+40) e Reduz Estresse (-30)',
    aplicar: (player) => {
      const novaSanidade = Math.min(100, player.sanidade + 40);
      const novoEstresse = Math.max(0, player.estresse - 30);
      return {
        player: { ...player, sanidade: novaSanidade, estresse: novoEstresse },
        log: 'Sessão feita. Você chorou lembrando do boletim da 5ª série, mas tirou um peso das costas.'
      };
    }
  },
  {
    id: 'cervejinha',
    nome: 'Copo de Breja e Coxinha',
    emoji: '🍺',
    descricao: 'Kit clássico da boteco da esquina. Resolve fome, tédio e angústia existencial.',
    custoBase: 35,
    efeitoText: 'Sacia Fome (+15), Sanidade (+15), Estresse (-15)',
    aplicar: (player) => {
      const novaFome = Math.min(100, player.fome + 15);
      const novaSanidade = Math.min(100, player.sanidade + 15);
      const novoEstresse = Math.max(0, player.estresse - 15);
      return {
        player: { ...player, fome: novaFome, sanidade: novaSanidade, estresse: novoEstresse },
        log: 'Uma breja gelada com aquela coxinha que estava na estufa desde quarta-feira. Que sabor de felicidade!'
      };
    }
  },
  {
    id: 'cursocut',
    nome: 'Curso CLT de TI "Fique Rico"',
    emoji: '📚',
    descricao: 'Pilhas de videoaulas prometendo salário de R$ 10k em 3 meses saindo do zero.',
    custoBase: 250,
    efeitoText: 'Aumenta Inteligência (+25), Estresse (+15)',
    aplicar: (player) => {
      const novaInteligencia = Math.min(100, player.inteligencia + 25);
      const novoEstresse = Math.min(100, player.estresse + 15);
      return {
        player: { ...player, inteligencia: novaInteligencia, estresse: novoEstresse },
        log: 'Você assistiu 50 horas de aula sobre HTML e se sentiu um hacker do FBI. Inteligência aumentada!'
      };
    }
  },
  {
    id: 'cursinho_concurso',
    nome: 'Apostila Preparatória Concurso',
    emoji: '📝',
    descricao: '3.000 páginas de Direito Administrativo e pegadinhas de raciocínio lógico.',
    custoBase: 400,
    efeitoText: 'Aumenta muito a Inteligência (+45)',
    aplicar: (player) => {
      const novaInteligencia = Math.min(100, player.inteligencia + 45);
      return {
        player: { ...player, inteligencia: novaInteligencia },
        log: 'Você passou a madrugada decorando o artigo 37 da Constituição. Sua cabeça está prestes a explodir, mas você aprendeu muito.'
      };
    }
  },
  {
    id: 'remedio_tarja',
    nome: 'Ansiolítico Tarja Preta',
    emoji: '💊',
    descricao: 'Apaga a ansiedade num clique, mas te deixa com a velocidade de resposta de uma tartaruga manca.',
    custoBase: 90,
    efeitoText: 'Zera Estresse, Sanidade (+50), reduz Energia (-25)',
    aplicar: (player) => {
      const novaSanidade = Math.min(100, player.sanidade + 50);
      const novaEnergia = Math.max(0, player.energia - 25);
      return {
        player: { ...player, estresse: 0, sanidade: novaSanidade, energia: novaEnergia },
        log: 'Tomou o tarja preta. O caos do mundo virou uma bela pintura abstrata desfocada. Sem estresse.'
      };
    }
  }
];

export const GAME_EVENTS: GameEvent[] = [
  {
    id: 'golpe_pix',
    titulo: 'O Golpe do Pix',
    descricao: 'Um número de WhatsApp desconhecido, com uma foto borrada da sua mãe, manda mensagem: "Oi filho/a, mudei de número temporariamente devido a um problema. Você consegue transferir R$ 400 via Pix para o técnico liberar meu celular?"',
    emoji: '📱',
    opcaoA: {
      texto: 'Enviar o Pix imediatamente',
      efeito: (player) => {
        const novoDinheiro = player.dinheiro - 400;
        const golpeAdversity = Math.random() < 0.8; // 80% chance of scam
        if (golpeAdversity) {
          const novaSanidade = Math.max(0, player.sanidade - 20);
          const novoEstresse = Math.min(100, player.estresse + 20);
          return {
            player: { ...player, dinheiro: novoDinheiro, sanidade: novaSanidade, estresse: novoEstresse },
            log: 'GOLPE! Era óbvio! O golpista te mandou um sticker do Faustão dando risada e te bloqueou. Você perdeu R$ 400 e sua sanidade despencou.'
          };
        } else {
          // rare situation, she actually needed it
          const novaSanidade = Math.min(100, player.sanidade + 15);
          return {
            player: { ...player, dinheiro: novoDinheiro, sanidade: novaSanidade },
            log: 'Era sua mãe mesmo! Ela mandou áudio agradecendo e prometeu fazer um bolo de cenoura quando você for visitá-la.'
          };
        }
      }
    },
    opcaoB: {
      texto: 'Ignorar e ligar por chamada normal',
      efeito: (player) => {
        const novaInteligencia = Math.min(100, player.inteligencia + 5);
        return {
          player: { ...player, inteligencia: novaInteligencia },
          log: 'Você ligou para o número antigo dela e ela atendeu de boa, arrumando a costura. Você mandou o golpista ir catar coquinho e evitou o prejuízo de R$ 400!'
        };
      }
    }
  },
  {
    id: 'carro_ovo',
    titulo: 'O Carro do Ovo Matinal',
    descricao: 'Sábado, 7:00 da manhã. Você está naquele sono dos anjos, sonhando que ganhou na Mega-Sena. De repente, o megafone do "Carro do Ovo" explode na sua janela com o clássico funk do ovo e o locutor gritando que 30 ovos é 10 real.',
    emoji: '🥚',
    opcaoA: {
      texto: 'Comprar os 30 ovos por R$ 30',
      efeito: (player, inflacao) => {
        const custoReal = Math.round(30 * (1 + inflacao / 100));
        const novoDinheiro = player.dinheiro - custoReal;
        const novaFome = Math.min(100, player.fome + 25);
        const novoEstresse = Math.max(0, player.estresse - 10);
        return {
          player: { ...player, dinheiro: novoDinheiro, fome: novaFome, estresse: novoEstresse },
          log: `Você desceu de samba-canção e pantufas e comprou os ovos por R$ ${custoReal} (com o ágio da inflação!). Pelo menos tem proteína garantida e o café da manhã tá salvo.`
        };
      }
    },
    opcaoB: {
      texto: 'Gritar e reclamar no travesseiro',
      efeito: (player) => {
        const novoEstresse = Math.min(100, player.estresse + 20);
        const novaEnergia = Math.max(0, player.energia - 15);
        return {
          player: { ...player, estresse: novoEstresse, energia: novaEnergia },
          log: 'Você colocou o travesseiro nos ouvidos e xingou o motorista. Ele resolveu parar por 10 minutos bem na frente do seu portão para consertar a correia dentada. Você perdeu o sono e ganhou estresse!'
        };
      }
    }
  },
  {
    id: 'jogo_tigrinio',
    titulo: 'A Febre do Tigrinho 🐯',
    descricao: 'Uma influenciadora com preenchimento labial enorme posta nos stories que comprou um jatinho particular jogando "mizun de minutos pagantes" da plataforma chinesa do Tigre. Ela diz que o bug só funciona nos próximos 10 minutos!',
    emoji: '🎰',
    opcaoA: {
      texto: 'Depositar R$ 200 da conta de luz',
      efeito: (player) => {
        const sorte = Math.random();
        if (sorte < 0.15) { // 15% success rate
          const premio = 1200;
          const novoDinheiro = player.dinheiro + premio;
          const novoEstresse = Math.max(0, player.estresse - 15);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse },
            log: 'O TIGRE SOLTOU A CARTA! Soltou o bônus e você faturou R$ 1.200 reais! Você começa a achar que trabalhar CLT é coisa de otário.'
          };
        } else {
          const novoDinheiro = player.dinheiro - 200;
          const novoEstresse = Math.min(100, player.estresse + 25);
          const novaSanidade = Math.max(0, player.sanidade - 15);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade },
            log: 'O tigre te engoliu! O app deu "erro de conexão" na hora que você ia sacar os supostos R$ 50 de saldo e seu depósito sumiu no Pix clandestino. Estresse alto!'
          };
        }
      }
    },
    opcaoB: {
      texto: 'Ignorar e seguir investindo no "corre"',
      efeito: (player) => {
        const novaInteligencia = Math.min(100, player.inteligencia + 5);
        return {
          player: { ...player, inteligencia: novaInteligencia },
          log: 'Você dá risada do golpe, silencia o story da blogueira e ganha consciência financeira. Sua sanidade agradece o bom senso!'
        };
      }
    }
  },
  {
    id: 'cano_vazamento',
    titulo: 'Vazamento de Banheiro',
    descricao: 'Você pisa descalço no banheiro à noite e escuta um rombo no piso. O cano d\'água rachou e está parecendo as Cataratas do Iguaçu, alagando o quarto inteiro!',
    emoji: '🔧',
    opcaoA: {
      texto: 'Chamar Encanador Credenciado (R$ 300)',
      efeito: (player) => {
        const novoDinheiro = player.dinheiro - 300;
        const novaSanidade = Math.min(100, player.sanidade + 15);
        const novoEstresse = Math.max(0, player.estresse - 10);
        return {
          player: { ...player, dinheiro: novoDinheiro, sanidade: novaSanidade, estresse: novoEstresse },
          log: 'O seu Roberto, encanador de ouro de 62 anos, apareceu com seu maçarico e resolveu tudo em 20 minutos. Um serviço limpo, apesar de ter esvaziado suas economias.'
        };
      }
    },
    opcaoB: {
      texto: 'Remendar com fita isolante e chiclete',
      efeito: (player) => {
        const azar = Math.random() < 0.6; // 60% chance of catastrophe
        if (azar) {
          const novoDinheiro = player.dinheiro - 500; // costs more now to fix mess!
          const novoEstresse = Math.min(100, player.estresse + 30);
          const novaSanidade = Math.max(0, player.sanidade - 25);
          const novaEnergia = Math.max(0, player.energia - 20);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade, energia: novaEnergia },
            log: 'A GAMBIARRA EXPLODIU! De madrugada, a pressão fez a fita voar e alagou até a cozinha, queimando seu roteador de internet. O conserto custou R$ 500 e você passou a noite com baldes!'
          };
        } else {
          const novaInteligencia = Math.min(100, player.inteligencia + 8);
          return {
            player: { ...player, inteligencia: novaInteligencia },
            log: 'A engenharia de gambiarra brasileira funcionou! A fita isolante segurou o ralo e você não gastou nada. Um verdadeiro gênio do improviso.'
          };
        }
      }
    }
  },
  {
    id: 'churrasco_firma',
    titulo: 'O Churrasco de Integração',
    descricao: 'A agência resolveu fazer um "Sunset Integração Família CLT" no terraço. Tem cerveja duvidosa e o diretor comercial quer fazer dinâmica de cooperação mútua segurando uma bexiga com a testa.',
    emoji: '🥩',
    opcaoA: {
      texto: 'Ir para comer de graça e bajular o chefe',
      efeito: (player) => {
        const novaFome = Math.min(100, player.fome + 30);
        const novaSanidade = Math.max(0, player.sanidade - 15);
        const novoEstresse = Math.min(100, player.estresse + 15);
        const novaReputacao = Math.min(100, player.reputacao + 15);
        return {
          player: { ...player, fome: novaFome, sanidade: novaSanidade, estresse: novoEstresse, reputacao: novaReputacao },
          log: 'Você entupiu o estômago de linguiça toscana de marca barata e chamou o chefe de "mentoring genial". Ele te achou muito alinhado aos valores corporativos!'
        };
      }
    },
    opcaoB: {
      texto: 'Fingir virose e curtir o final de semana',
      efeito: (player) => {
        const novaSanidade = Math.min(100, player.sanidade + 20);
        const novoEstresse = Math.max(0, player.estresse - 10);
        const novaReputacao = Math.max(0, player.reputacao - 10);
        return {
          player: { ...player, sanidade: novaSanidade, estresse: novoEstresse, reputacao: novaReputacao },
          log: 'Você ficou em casa com o pé pra cima assistindo documentário criminal. Sua reputação profissional caiu porque acharam que você não "veste a camisa", mas seus neurônios foram salvos.'
        };
      }
    }
  },
  {
    id: 'blitz_lei_seca',
    titulo: 'Enquadro da Lei Seca',
    descricao: 'Voltando de moto ou carro tarde da noite, você avista aquela barreira de cones laranjas brilhantes e um policial de braços cruzados apontando a lanterna para o seu retrovisor.',
    emoji: '👮‍♂️',
    opcaoA: {
      texto: 'Soprar o bafômetro confiante',
      efeito: (player) => {
        // Did the player drink recently? Let's check history or randomness
        const bebeu = Math.random() < 0.4;
        if (bebeu) {
          const multa = 2000;
          const novoDinheiro = player.dinheiro - multa;
          const novoEstresse = Math.min(100, player.estresse + 40);
          const novaSanidade = Math.max(0, player.sanidade - 30);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade, serasa: true },
            log: 'O bafômetro apitou vermelho! Você tentou explicar que comeu bombom de licor, mas sem sucesso. Multa pesadíssima de R$ 2.000 e nome direto para o Serasa!'
          };
        } else {
          const novaReputacao = Math.min(100, player.reputacao + 10);
          return {
            player: { ...player, reputacao: novaReputacao },
            log: 'Zeradíssimo! O guarda sorri, te parabeniza por dirigir consciente e devolve os documentos recebendo um "Valeu capitão, bom serviço". Dignidade inabalada.'
          };
        }
      }
    },
    opcaoB: {
      texto: 'Tentar desviar na rua lateral mansinho',
      efeito: (player) => {
        const azarExtra = Math.random() < 0.7; // high risk
        if (azarExtra) {
          const custoGrave = 3000;
          const novoDinheiro = player.dinheiro - custoGrave;
          const novoEstresse = 100; // max stress!
          const novaSanidade = Math.max(0, player.sanidade - 40);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade, serasa: true },
            log: 'DEU RUIM! A viatura te fechou na contramão antes que dobrasse a esquina. Te acusaram de evasão de fiscalização e guincharam seu veículo! Prejuízo de R$ 3.000 entre guincho e taxas.'
          };
        } else {
          const novoEstresse = Math.max(0, player.estresse - 15);
          return {
            player: { ...player, estresse: novoEstresse },
            log: 'A audácia de piloto de fuga funcionou. Você entrou num beco escuro, escondeu as luzes e o carro passou com tudo na via principal. O coração quase saiu pela boca, mas passou.'
          };
        }
      }
    }
  },
  {
    id: 'reforma_tributaria',
    titulo: 'Boatos sobre Criptomoeda do Primo',
    descricao: 'Seu primo que fez curso de trader e tem foto de terno cinza de óculos escuros no LinkedIn te liga feguento: "Cara, a nova cripto MEMECOIN DE CAPIVARA vai decolar 500% nesse final de semana! O criador é um influencer do Ceará!". Ele te sugere pôr R$ 1.500 no projeto.',
    emoji: '🦫',
    opcaoA: {
      texto: 'Comprar a Capivara Coin (R$ 500)',
      efeito: (player) => {
        const scamChance = Math.random() < 0.9; // 90% cryptoscam
        if (scamChance) {
          const novoDinheiro = player.dinheiro - 500;
          const novoEstresse = Math.min(100, player.estresse + 15);
          const novaSanidade = Math.max(0, player.sanidade - 10);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade },
            log: 'Derretou! Os fundadores da CapiCoin puxaram o tapete no sábado de manhã e pegaram toda a grana para viver em Dubai. A cripto capivara vale R$ 0,000001 agora.'
          };
        } else {
          const ganho = 2500;
          const novoDinheiro = player.dinheiro + ganho;
          return {
            player: { ...player, dinheiro: novoDinheiro },
            log: 'INACREDITÁVEL! Você vendeu bem na alta no sábado! Faturou R$ 2.500 adicionais e comprou um fone bluetooth novo pra comemorar.'
          };
        }
      }
    },
    opcaoB: {
      texto: 'Chamar ele de mentiroso e desligar',
      efeito: (player) => {
        const novaInteligencia = Math.min(100, player.inteligencia + 10);
        return {
          player: { ...player, inteligencia: novaInteligencia },
          log: 'Você deu uma bronca de 5 minutos sobre esquemas ponzi e pirâmide financeira gaúcha. Seu primo desligou bravo, mas você segurou seu suado dinheirinho.'
        };
      }
    }
  },
  {
    id: 'receita_federal',
    titulo: 'Leão da Receita Federal 🦁',
    descricao: 'Seu CPF caiu no canal vermelho da malha fina! Um agente tributário quer saber por que você declarou despesas médicas com terapia veterinária e se o seu Pix para o cassino era doação filantrópica.',
    emoji: '📝',
    opcaoA: {
      texto: 'Pagar multa tributária à vista (R$ 500)',
      efeito: (player) => {
        const novoDinheiro = player.dinheiro - 500;
        const novoEstresse = Math.max(0, player.estresse - 10);
        return {
          player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse },
          log: 'Você confessou que sonegou um freela e pagou a GRU de R$ 500 com dor no coração. O leão bateu nas suas costas e aceitou, CPF regularizado!'
        };
      }
    },
    opcaoB: {
      texto: 'Contestar dizendo que o sistema errou',
      efeito: (player) => {
        const contestarFracasso = Math.random() < 0.7;
        if (contestarFracasso) {
          const multaDobrada = 1000;
          const novoDinheiro = player.dinheiro - multaDobrada;
          const novoEstresse = Math.min(100, player.estresse + 30);
          const novaSanidade = Math.max(0, player.sanidade - 15);
          return {
            player: { ...player, dinheiro: novoDinheiro, estresse: novoEstresse, sanidade: novaSanidade, serasa: true },
            log: 'O fiscal achou audácia demais! Indeferiu seu recurso em 2 minutos, dobrou a multa para R$ 1.000 devido a má-fé e seu CPF ficou "restringido"!'
          };
        } else {
          const novaInteligencia = Math.min(100, player.inteligencia + 15);
          const novoEstresse = Math.max(0, player.estresse - 15);
          const novaSanidade = Math.min(100, player.sanidade + 10);
          return {
            player: { ...player, inteligencia: novaInteligencia, estresse: novoEstresse, sanidade: novaSanidade },
            log: 'Com sua lábia lendária e Inteligência refinada, você citou três leis obscuras da reforma administrativa e o fiscal desistiu por cansaço. Você foi isento!'
          };
        }
      }
    }
  }
];
