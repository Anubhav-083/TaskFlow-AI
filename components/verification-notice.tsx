"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function VerificationNotice() {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  useEffect(() => {
    const element = dialog.current!;
    if (!element.open) element.showModal();
  }, []);
  return <>
    <noscript>Check your email. Open the verification link to sign in and go to your dashboard.</noscript>
    <dialog ref={dialog} className="work-dialog verification-notice" aria-labelledby="verification-title" aria-describedby="verification-body" onClose={() => router.replace("/login")}>
      <h2 id="verification-title">Check your email</h2>
      <p id="verification-body">Open the verification link in your email to sign in and go straight to your dashboard.</p>
      <button className="btn" autoFocus onClick={() => dialog.current?.close()}>Got it</button>
    </dialog>
  </>;
}
