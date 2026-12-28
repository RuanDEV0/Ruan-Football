# Personagem — aparência inicial

Registro de 07/11/2026. Atende à “aparência inicial do personagem” da Etapa 1 e serve de base para a Etapa 4 (plano, seções 4 e 5). Fontes: fotos frontais e de perfil enviadas por Ruan e o vídeo do pênalti, todos **fora do Git** (regra 9). Referência visual: `assets-src/referencias/folha-boneco.html`, com origem registrada em `assets-src/referencias/ORIGEM.md`.

## Decisões de Ruan

| Tema                  | Decisão                                                                                                                                                | Data       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- |
| Quem é Ruan no vídeo  | O cobrador do pênalti: careca, de colete verde                                                                                                         | 07/11/2026 |
| Roupa padrão          | A do vídeo: colete verde-limão sem número sobre camiseta preta de manga curta, short preto                                                             | 07/11/2026 |
| Corrente dourada      | Entra                                                                                                                                                  | 07/11/2026 |
| Boné virado para trás | Só como peça trocável; a base é careca                                                                                                                 | 07/11/2026 |
| Barba                 | Começa um pouco abaixo dos olhos; não é volumosa; costeletas em degradê até a cabeça raspada; de lado, começa logo abaixo da orelha, também em degradê | 07/11/2026 |
| Lados                 | O perfil da foto de lado vale para os dois lados (lado esquerdo espelhado)                                                                             | 07/11/2026 |
| Lance                 | A bola entrou no ângulo superior direito, visto de quem chuta                                                                                          | 07/11/2026 |

## Traços observados nas fotos

- Cabeça raspada; crânio alto e nuca arredondada, contínua com um pescoço grosso.
- Barba preta, densa na mandíbula e no queixo, rala na bochecha, com bigode ligado.
- Sobrancelhas escuras, grossas e levemente arqueadas; olhos castanho-escuros.
- Orelha grande, da altura da sobrancelha até a base do nariz, atrás do centro da cabeça.
- Lábios cheios.

## Proporções e forma da folha

- Altura de cerca de 3,4 cabeças, medindo a cabeça do topo até o fim da barba.
- Perfil direito medido sobre a foto de lado e conferido por sobreposição na mesma escala: contorno, orelha, nariz, olho, lábios e linha inferior da barba coincidem. Lado esquerdo espelhado; costas deduzidas.
- Forma própria (regra 10): cabeça ovalada, sem “capacete” de cabelo; mão fechada arredondada, sem pinça em C; cotovelos e joelhos articulados; nenhum logotipo nas peças. A marca de referência não é citada em textos públicos.
- Cores de partida, medidas nas fotos ou propostas, estão na tabela da folha, com a origem de cada uma.

## Estrutura proposta para a Etapa 4

Peças rígidas com um osso por articulação: `root › hips › spine › neck › head` (com `beard` fixa e `acc_cap` opcional), `upper_arm › forearm › hand` e `thigh › shin` em cada lado, e `acc_chain` no tronco. O clique na cena usa a caixa invisível `hs_personagem`.

## Modelo 3D — 22/12/2026

O personagem foi modelado em código (ADR 0010), em `src/experience/character/`. Ruan deixou as definições livres e valida no final: a faixa vermelha do meião, a cor do meião e da chuteira e o tom de pele são propostas aplicadas, ainda sem aprovação.

## Pendências

- [[PENDENTE: aprovação da folha por Ruan como identidade de referência, prevista na validação da Etapa 4]]
- [[PENDENTE: decisão sobre a faixa vermelha no meião preto, proposta como referência discreta ao Flamengo]]
- [[PENDENTE: cor real do meião e da chuteira, que não aparecem com nitidez no vídeo]]
- [[PENDENTE: tom de pele final aprovado em render com a luz do campo]]
- [[PENDENTE: foto de costas, opcional, para confirmar a nuca e o fim da barba no pescoço]]

## Não verificado

A semelhança só pode ser julgada por Ruan. A folha é um desenho 2D de referência, não o modelo 3D. Assimetrias do rosto não aparecem no lado espelhado.
