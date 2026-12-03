"use client";

import Link from "next/link";
import {useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode} from "react";
import {Brand} from "./brand";
import {MobileNavigation} from "./mobile-navigation";
import {buttonClass} from "./ui/primitives";

const menuItems = [
  ["home", "Home"],
  ["features", "Features"],
  ["how-it-works", "How it works"],
  ["ai-assistant", "AI assistant"],
  ["preview", "Preview"],
  ["faq", "FAQ"],
] as const;

function subscribeToHash(notify: () => void) {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
}

function currentSection() {
  const hash = window.location.hash.slice(1);
  return menuItems.some(([id]) => id === hash) ? hash : "home";
}

function LandingNav({onChoose}: {onChoose?: () => void}) {
  const current = useSyncExternalStore(subscribeToHash, currentSection, () => "home");
  return <nav className={onChoose ? "mobile-menu-rows" : "landing-menu"} aria-label="Main navigation"
    data-desktop-navigation={onChoose ? undefined : true}>
    {menuItems.map(([id, label]) => <a key={id} href={"#" + id}
      onClick={onChoose} data-initial-focus={onChoose && current === id ? true : undefined}
      aria-current={current === id ? (id === "home" ? "page" : "location") : undefined}>
      {label}
    </a>)}
  </nav>;
}

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return <header className="landing-header landing-wrap">
    <Brand/>
    <LandingNav/>
    <div className="landing-header-actions">
      <Link className="landing-login" href="/login" prefetch={false}>Log in</Link>
      <Link className={buttonClass() + " landing-get-started"} href="/signup" prefetch={false}>Get started</Link>
      <MobileNavigation title="Site navigation" open={open} onOpenChange={setOpen}>
        <LandingNav onChoose={close}/>
        <div className="mobile-menu-rows mobile-menu-section">
          <Link href="/login" prefetch={false} onNavigate={close}>Log in</Link>
          <Link href="/signup" prefetch={false} onNavigate={close}>Get started</Link>
        </div>
      </MobileNavigation>
    </div>
  </header>;
}

export function LandingMotion({children}: {children: ReactNode}) {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches ||
        !("IntersectionObserver" in window)) return;

    const sections = [...(page.current?.querySelectorAll<HTMLElement>("[data-landing-reveal]") ?? [])]
      .filter(section => section.getBoundingClientRect().top >= window.innerHeight);
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.landingReveal = "shown";
        observer.unobserve(entry.target);
      }
    });

    for (const section of sections) {
      section.dataset.landingReveal = "pending";
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
      for (const section of sections) section.dataset.landingReveal = "";
    };
  }, []);

  return <div ref={page} id="home" className="landing-page">{children}</div>;
}

export function LandingTilt({children}: {children: ReactNode}) {
  const enabled = useRef<MediaQueryList>(null);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    enabled.current ??= window.matchMedia("(prefers-reduced-motion: no-preference) and (width > 900px)");
    if (!enabled.current.matches) return;
    const surface = event.currentTarget;
    const bounds = surface.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    surface.style.setProperty("--landing-tilt-x", (-y * 6).toFixed(2) + "deg");
    surface.style.setProperty("--landing-tilt-y", (x * 7).toFixed(2) + "deg");
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--landing-tilt-x");
    event.currentTarget.style.removeProperty("--landing-tilt-y");
  }

  return <div className="landing-tilt" onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
    {children}
  </div>;
}
