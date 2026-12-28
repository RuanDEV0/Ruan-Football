interface VideoDialogCallbacks {
  readonly onOpen: () => void;
  readonly onClose: () => void;
}

/** Liga os botões da página ao diálogo do vídeo; o foco volta a quem abriu pelo próprio <dialog>. */
export function bindVideoDialog({ onOpen, onClose }: VideoDialogCallbacks): {
  readonly isOpen: () => boolean;
} {
  const dialog = document.querySelector<HTMLDialogElement>('[data-video-dialog]');
  const video = dialog?.querySelector('video');
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-video-open]'))
    button.addEventListener('click', () => {
      dialog?.showModal();
      onOpen();
      // O clique em “Assistir” é o pedido de reprodução; se o navegador recusar, restam os controles.
      video?.play().catch(() => undefined);
    });
  dialog?.querySelector('[data-video-close]')?.addEventListener('click', () => {
    dialog.close();
  });
  dialog?.addEventListener('close', () => {
    video?.pause();
    onClose();
  });
  return { isOpen: () => dialog?.open ?? false };
}
