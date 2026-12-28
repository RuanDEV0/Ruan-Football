// Vídeo do pênalti (plano, Etapa 6). Os arquivos saem de scripts/assets-video.sh; a colocação da bola
// foi informada por Ruan (docs/conteudo/video-penalti.md).
export const penaltyVideo = {
  title: 'Pênalti',
  description:
    'Um pênalti que cobrei, em uma gravação de 10 segundos. A bola entrou no ângulo direito, visto de quem chuta.',
  poster: '/video/penalti-poster.jpg',
  captions: '/video/penalti.pt-BR.vtt',
  width: 1920,
  height: 1080,
  sources: [
    { src: '/video/penalti-1080p.mp4', media: '(min-width: 64rem)' },
    { src: '/video/penalti-720p.mp4', media: undefined },
  ],
} as const;
