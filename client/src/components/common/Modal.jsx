import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  subtitle = '',
  children,
  maxWidth = 'max-w-md',
  closeOnBackdrop = true
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onClose?.();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const isOutsideRect = (e, el) => {
    const r = el.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handlePointerDown = (e) => {
    if (!closeOnBackdrop || !dialogRef.current) return;
    pressedOutsideRef.current = isOutsideRect(e, dialogRef.current);
  };

  const handlePointerUp = (e) => {
    if (!closeOnBackdrop || !dialogRef.current) return;
    if (pressedOutsideRef.current && isOutsideRect(e, dialogRef.current)) {
      dialogRef.current.close();
    }
    pressedOutsideRef.current = false;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      closedby={closeOnBackdrop ? 'any' : 'closerequest'}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidth} rounded-2xl bg-[#101216] border border-[#292D34] p-0 text-[#F5F5F5] shadow-2xl open:animate-fade-in-up`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#292D34] mb-5">
          <div>
            <h1 id={titleId} className="font-sans font-bold text-base text-white">
              {title}
            </h1>
            {subtitle && <p className="text-xs text-[#A1A5AD] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="p-1.5 rounded-lg text-[#A1A5AD] hover:text-white hover:bg-[#15181D] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

