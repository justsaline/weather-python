import { X } from 'lucide-react';

export default function MobileDrawer({ open, onClose, title, children, side = 'left' }) {
  const translate = side === 'left' ? (open ? 'translate-x-0' : '-translate-x-full') : (open ? 'translate-x-0' : 'translate-x-full');
  const position = side === 'left' ? 'left-0' : 'right-0';

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />}
      <div className={`fixed top-0 ${position} h-full w-[280px] max-w-full bg-white dark:bg-[#1c1c1e] border-r border-black/5 dark:border-white/8 shadow-2xl z-50 flex flex-col transition-transform duration-300 ${translate}`}>
        <div className="flex items-center justify-between p-4 border-b border-black/5 dark:border-white/8">
          <h2 className="font-semibold text-primary">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-secondary">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </>
  );
}
