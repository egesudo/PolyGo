export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export interface ConfirmController {
  request(opts: ConfirmOptions): Promise<boolean>;
  resolve(answer: boolean): void;
  current(): ConfirmOptions | null;
  subscribe(fn: () => void): () => void;
}

/** One open confirmation at a time; a new request cancels the previous one with false. */
export function createConfirmController(): ConfirmController {
  let open: { opts: ConfirmOptions; settle: (v: boolean) => void } | null = null;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());

  return {
    request(opts) {
      if (open) open.settle(false);
      return new Promise<boolean>((settle) => {
        open = { opts, settle };
        emit();
      });
    },
    resolve(answer) {
      if (!open) return;
      const { settle } = open;
      open = null;
      settle(answer);
      emit();
    },
    current: () => open?.opts ?? null,
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
