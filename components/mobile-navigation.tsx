"use client";

import {Menu} from "lucide-react";
import {useEffect, useId, useRef, type ReactNode} from "react";
import {Dialog} from "./ui/dialog";
import {Button} from "./ui/primitives";

type Props = {
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export function MobileNavigation({title, open, onOpenChange, children}: Props) {
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 900px)");
    const close = () => onOpenChange(false);
    function closeOnDesktop() {
      if (!desktop.matches) return;
      close();
      requestAnimationFrame(() => {
        trigger.current?.closest("header")?.querySelector<HTMLElement>("[data-desktop-navigation] [aria-current]")?.focus();
      });
    }
    closeOnDesktop();
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("popstate", close);
    };
  }, [open, onOpenChange]);

  return <>
    <Button ref={trigger} variant="ghost" className="mobile-menu-toggle" aria-label={open ? "Close menu" : "Open menu"}
      aria-haspopup="dialog" aria-expanded={open} aria-controls={panelId} onClick={event => {
        event.currentTarget.focus();
        onOpenChange(!open);
      }}>
      <Menu size={20} aria-hidden="true"/>
    </Button>
    <Dialog id={panelId} className="mobile-menu-panel" title={title} open={open} closeLabel="Close menu"
      dismissOnBackdrop onDismiss={() => onOpenChange(false)}>
      {children}
    </Dialog>
  </>;
}
