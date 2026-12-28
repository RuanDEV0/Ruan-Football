# 0010 — Personagem modelado em código

- **Status:** Aceita, com revisão de Ruan na validação final
- **Data:** 2026-12-22
- **Aprovação:** Ruan deu liberdade para definir a customização das Etapas 3 a 8 e pediu para validar no final. Esta escolha troca a decisão 12.9 do plano e precisa ser confirmada nessa validação.

## Contexto

O plano (3.3, 3.9 e 12.9) previa modelar o boneco em Blender e exportar um GLB. O Blender não está instalado na máquina de desenvolvimento. O boneco é feito de peças rígidas, sem deformação de pele, e o cenário inteiro já é gerado em código.

## Decisão

- O personagem é construído em `src/experience/character/` com geometrias do Three.js: 11 malhas articuladas e cores por vértice.
- Os movimentos (parado, saudação e comemoração) são poses-chave em `clips.ts`, tocadas por `AnimationMixer`.
- As imagens de `/sobre` e de compartilhamento saem do mesmo modelo, por `pnpm assets:images`.
- O cenário também continua em código. Não há GLB, textura externa nem `pnpm assets:models`.

## Alternativas consideradas

| Opção                 | Vantagens                                                                  | Desvantagens                                               |
| --------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Blender e GLB (plano) | Superfícies mais livres; luz assada                                        | Ferramenta ausente; arquivo binário; download e decoder    |
| Base gerada por IA    | Rápida                                                                     | Malha ruim para articular; licença a verificar             |
| Modelo em código      | Nenhum download extra; revisável no diff; cores e poses mudam em uma linha | Rosto e tecido mais simples; ajuste fino é menos intuitivo |

## Consequências

- O orçamento de modelos e texturas (3 MB) não é usado; o boneco pesa dentro do código da cena, limitado a 250 KB em gzip.
- A luz não é assada: seguem uma luz direcional e uma hemisférica.
- Se Ruan quiser semelhança mais fina, o GLB pode substituir `createCharacter()` mantendo os nomes dos ossos e dos movimentos.
