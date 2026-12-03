import {logout} from "@/app/auth/actions";
import {viewNames, type View} from "@/lib/workspace-views";
import {ChevronDown, Plus} from "lucide-react";
import {LayoutGroup, motion, useReducedMotion} from "motion/react";
import Link from "next/link";
import {useEffect, useId, useRef, useSyncExternalStore, type ReactNode} from "react";
import {AuthSubmit} from "./auth-submit";
import {Brand} from "./brand";
import {MobileNavigation} from "./mobile-navigation";
import {ThemeControl} from "./theme-control";
import {Button} from "./ui/primitives";

type NavigationProps = {
  activeView: View;
  navigate: (view: View) => void;
  viewHref: (view: View) => string;
};

type Props = NavigationProps & {
  preview: boolean;
  displayName: string;
  email: string;
  mobile: boolean;
  openMobile: (open: boolean) => void;
  account: boolean;
  openAccount: (open: boolean) => void;
  newTask?: () => void;
  commands: ReactNode;
  editor: ReactNode;
  children: ReactNode;
};

const indicatorTransition = {type: "tween", duration: 0.26, ease: "easeOut"} as const;

function subscribeToScroll(notify: () => void) {
  window.addEventListener("scroll", notify, {passive: true});
  return () => window.removeEventListener("scroll", notify);
}

const scrolledSnapshot = () => window.scrollY > 8;
const serverScrollSnapshot = () => false;

function WorkspaceNavigation({
  activeView, navigate, viewHref, mobile = false, animateIndicator = false,
}: NavigationProps & {mobile?: boolean; animateIndicator?: boolean}) {
  return (
    <nav className={mobile ? "mobile-menu-rows" : "workspace-nav"} aria-label="Workspace"
      data-desktop-navigation={mobile ? undefined : true}>
      {viewNames.map(name => {
        const active = activeView === name;
        return (
          <Link
            key={name}
            href={viewHref(name)}
            prefetch={false}
            className="workspace-nav-link"
            aria-current={active ? "page" : undefined}
            data-initial-focus={mobile && active ? true : undefined}
            onNavigate={event => {
              event.preventDefault();
              navigate(name);
            }}
          >
            {active && !mobile && <motion.span
              className="workspace-nav-indicator"
              aria-hidden="true"
              layoutId={animateIndicator ? "current-workspace-view" : undefined}
              initial={false}
              transition={indicatorTransition}
              style={{borderRadius: 999}}
            />}
            <span className="workspace-nav-label">{name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceShell({
  activeView, preview, displayName, email, mobile, openMobile, account, openAccount,
  navigate, viewHref, newTask, commands, editor, children,
}: Props) {
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const layoutGroup = useId();
  const reduceMotion = useReducedMotion();
  const scrolled = useSyncExternalStore(subscribeToScroll, scrolledSnapshot, serverScrollSnapshot);
  const identity = displayName || email;
  const profileName = displayName || (preview ? "Preview" : "Account");

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!accountRef.current?.contains(event.target as Node)) openAccount(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || !account) return;
      openAccount(false);
      accountButton.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [account, openAccount]);

  const closeMobile = () => openMobile(false);
  const profileOptions = <>
    <b>{identity || profileName}</b>
    <ThemeControl/>
    {displayName && <small className="account-email">{email}</small>}
    {preview ? <Link href="/login" onNavigate={closeMobile}>Sign in</Link> : <>
      <Link className="edit-name" href="/dashboard/profile" onNavigate={closeMobile}>{displayName ? "Edit name" : "Add name"}</Link>
      <form action={logout}><AuthSubmit label="Log out"/></form>
    </>}
  </>;

  return (
    <div className="work-app">
      <a className="skip" href="#work-main">Skip to content</a>
      <header className={"work-header" + (scrolled ? " is-scrolled" : "")}>
        <div className="work-header-inner">
          <Brand/>
          <LayoutGroup id={layoutGroup}>
            <WorkspaceNavigation
              activeView={activeView} navigate={navigate} viewHref={viewHref}
              animateIndicator={!reduceMotion}
            />
          </LayoutGroup>
          <div className="work-header-actions">
            {commands}
            {newTask && <Button className="header-new-task" aria-label="New task" aria-keyshortcuts="N" onClick={newTask}>
              <Plus size={17} aria-hidden="true"/><span>New task</span>
            </Button>}
            <div ref={accountRef} className="account"
              onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget)) openAccount(false);}}>
              <button type="button" ref={accountButton} className="account-trigger" aria-expanded={account}
                aria-controls={account ? "account-options" : undefined}
                onClick={() => openAccount(!account)}>
                <span className="avatar" aria-hidden="true">{preview ? "P" : (identity || profileName).slice(0, 1).toUpperCase()}</span>
                <span className="header-name" title={profileName}>{profileName}</span>
                <ChevronDown className="account-chevron" size={14} aria-hidden="true"/>
              </button>
              {account && <div id="account-options" className="account-options">{profileOptions}</div>}
            </div>
            <MobileNavigation title="Workspace navigation" open={mobile} onOpenChange={openMobile}>
              <WorkspaceNavigation activeView={activeView} navigate={navigate} viewHref={viewHref} mobile/>
              <section className="mobile-menu-profile mobile-menu-section" aria-label="Profile">{profileOptions}</section>
            </MobileNavigation>
          </div>
        </div>
      </header>
      <main id="work-main" className="work-main" tabIndex={-1}>{children}</main>
      {editor}
    </div>
  );
}
