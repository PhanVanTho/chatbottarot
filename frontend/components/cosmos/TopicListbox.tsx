import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface ListboxOption<T extends string = string> {
  value: T;
  label: string;
}

interface TopicListboxProps<T extends string = string> {
  value: T;
  options: ListboxOption<T>[];
  prefixLabel?: string;
  ariaLabel: string;
  onChange: (value: T) => void;
  openUpwards?: boolean;
  className?: string;
}

/**
 * Custom ARIA Listbox thay thế hoàn toàn dropdown hệ thống (keyboard & screen-reader accessible).
 */
export function TopicListbox<T extends string = string>({
  value,
  options,
  prefixLabel,
  ariaLabel,
  onChange,
  openUpwards = true,
  className = '',
}: TopicListboxProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleMenuKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      optionRefs.current[(idx + 1) % options.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      optionRefs.current[(idx - 1 + options.length) % options.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      optionRefs.current[options.length - 1]?.focus();
    }
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="min-h-[44px] w-full max-w-[155px] sm:max-w-none px-2.5 sm:px-3.5 py-2 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] hover:border-[var(--cosmos-line-accent)] text-[var(--cosmos-ink)] text-xs sm:text-sm font-medium flex items-center justify-between gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer transition-colors"
      >
        <span className="truncate">
          {prefixLabel ? `${prefixLabel}: ` : ''}
          <strong className="font-semibold text-[var(--cosmos-accent)]">{selectedOption?.label}</strong>
        </span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute right-0 z-50 min-w-[180px] w-full p-1.5 rounded-2xl border border-[var(--cosmos-line)] bg-[var(--cosmos-glass-strong)] backdrop-blur-xl shadow-2xl flex flex-col gap-1 ${
            openUpwards ? 'bottom-[calc(100%+8px)]' : 'top-[calc(100%+8px)]'
          }`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                type="button"
                role="option"
                aria-selected={isSelected}
                onKeyDown={(e) => handleMenuKeyDown(e, idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[rgba(212,175,90,0.16)] text-[var(--cosmos-accent)]'
                    : 'text-[var(--cosmos-ink)] hover:bg-[rgba(212,175,90,0.08)]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default TopicListbox;

