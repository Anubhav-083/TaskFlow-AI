"use client";
import {Dialog} from "./ui/dialog";
import {Button} from "./ui/primitives";
import { useRouter } from "next/navigation";

export function VerificationNotice() {
const router = useRouter();
  const dismiss=()=>router.replace("/login");
  return <>
    <noscript>Check your email. Open the verification link to sign in and go to your dashboard.</noscript>
    <Dialog title="Check your email" className="verification-notice" onDismiss={dismiss}>
      <p id="verification-body">Open the verification link in your email to sign in and go straight to your dashboard.</p>
      <Button data-initial-focus onClick={dismiss}>Got it</Button>
    </Dialog>
  </>;
}
