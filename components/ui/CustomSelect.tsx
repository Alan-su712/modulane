"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { getMotionPreset } from "../../lib/motion/presets";
import styles from "./CustomSelect.module.css";

export type CustomSelectOption<T extends string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly CustomSelectOption<T>[];
  onChange: (value: T) => void;
  className?: string;
};

export function CustomSelect<T extends string>({ className, label, onChange, options, value }: Props<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(Math.max(0, options.findIndex((option) => option.value === value)));
  const [placement, setPlacement] = useState<"top" | "bottom">("bottom");
  const [mobile, setMobile] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const reduceMotion = useReducedMotion();
  const selected = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("pointerdown", closeOutside);
    return () => window.removeEventListener("pointerdown", closeOutside);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(max-width: 650px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open || !mobile) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobile, open]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !menuRef.current) return;
    const trigger = triggerRef.current.getBoundingClientRect();
    const menu = menuRef.current.getBoundingClientRect();
    const below = window.innerHeight - trigger.bottom;
    setPlacement(below < menu.height + 12 && trigger.top > menu.height ? "top" : "bottom");
  }, [open]);

  const move = (direction: 1 | -1) => {
    let next = activeIndex;
    do next = (next + direction + options.length) % options.length;
    while (options[next]?.disabled && next !== activeIndex);
    setActiveIndex(next);
  };

  const chooseActive = () => {
    const option = options[activeIndex];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      else move(event.key === "ArrowDown" ? 1 : -1);
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(event.key === "Home" ? 0 : options.length - 1);
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && open) {
      event.preventDefault();
      chooseActive();
    }
  };

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const optionButtons = options.map((option, index) => <button
    aria-disabled={option.disabled || undefined}
    aria-selected={option.value === value}
    className={[styles.option, index === activeIndex ? styles.active : undefined].filter(Boolean).join(" ")}
    disabled={option.disabled}
    id={`${listboxId}-${index}`}
    key={option.value}
    onClick={() => { onChange(option.value); close(); }}
    onMouseEnter={() => setActiveIndex(index)}
    role="option"
    tabIndex={-1}
    type="button"
  >
    <span>{option.label}</span>
    {option.value === value && <Check aria-hidden="true" size={14} />}
  </button>);

  const desktopMenu = <AnimatePresence>
    {open && !mobile && <motion.div
      animate={{ opacity: 1, scale: 1, y: 0 }}
      aria-label={label}
      className={styles.menu}
      data-placement={placement}
      exit={{ opacity: 0, scale: 0.985, y: placement === "bottom" ? -4 : 4 }}
      id={listboxId}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: placement === "bottom" ? -6 : 6 }}
      ref={menuRef}
      role="listbox"
      transition={getMotionPreset("menu", reduceMotion)}
    >
      {optionButtons}
    </motion.div>}
  </AnimatePresence>;

  const mobileSheet = typeof document === "undefined" ? null : createPortal(<AnimatePresence>
    {open && mobile && <motion.div animate={{ opacity: 1 }} className={styles.backdrop} exit={{ opacity: 0 }} initial={reduceMotion ? false : { opacity: 0 }} onPointerDown={close} transition={getMotionPreset("menu", reduceMotion)}>
      <motion.div animate={{ opacity: 1, y: 0 }} aria-label={label} aria-modal="true" className={styles.sheet} exit={{ opacity: 0, y: 12 }} initial={reduceMotion ? false : { opacity: 0, y: 16 }} onPointerDown={(event) => event.stopPropagation()} ref={menuRef} role="dialog" transition={getMotionPreset("menu", reduceMotion)}>
        <div className={styles.sheetHeader}><span>{label}</span><button aria-label={`Close ${label}`} onClick={close} type="button">×</button></div>
        <div aria-label={label} className={styles.options} id={listboxId} role="listbox">{optionButtons}</div>
      </motion.div>
    </motion.div>}
  </AnimatePresence>, document.body);

  return <div className={[styles.root, className].filter(Boolean).join(" ")} ref={rootRef}>
    <span className={styles.label}>{label}</span>
    <button
      aria-activedescendant={open ? `${listboxId}-${activeIndex}` : undefined}
      aria-controls={listboxId}
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-label={label}
      className={styles.trigger}
      onClick={() => {
        setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
        setOpen((current) => !current);
      }}
      onKeyDown={onKeyDown}
      ref={triggerRef}
      role="combobox"
      type="button"
    >
      <span>{selected.label}</span>
      <motion.span animate={{ rotate: open ? 180 : 0 }} aria-hidden="true" transition={{ duration: reduceMotion ? 0 : 0.18 }}><ChevronDown size={14} /></motion.span>
    </button>
    {desktopMenu}
    {mobileSheet}
  </div>;
}
