import React, { createContext, useContext, useMemo, useRef, useSyncExternalStore } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';
import { createConfirmController, type ConfirmOptions } from './confirm';

type ConfirmFn = (opts: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const controller = useMemo(() => createConfirmController(), []);
  const current = useSyncExternalStore(controller.subscribe, controller.current, controller.current);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <ConfirmContext.Provider value={controller.request}>
      {children}
      <Modal
        open={current !== null}
        title={current?.title ?? ''}
        onClose={() => controller.resolve(false)}
        size="sm"
        initialFocusRef={current?.danger ? cancelRef : confirmRef}
        footer={
          <>
            <Button ref={cancelRef} variant="secondary" onClick={() => controller.resolve(false)}>
              {current?.cancelLabel ?? 'Cancel'}
            </Button>
            <Button
              ref={confirmRef}
              variant={current?.danger ? 'danger' : 'primary'}
              onClick={() => controller.resolve(true)}
            >
              {current?.confirmLabel ?? 'Confirm'}
            </Button>
          </>
        }
      >
        {current?.message ? <p className="text-muted">{current.message}</p> : null}
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used inside <ConfirmProvider>');
  return ctx;
}
