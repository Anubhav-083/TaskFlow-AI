"use client";
import {RecoveryPage} from "@/components/recovery-page";
import {Button} from "@/components/ui/primitives";

export default function PageError({retry}: {retry: () => void}) {
  return <RecoveryPage title="This page couldn’t load" description="Try loading the page again, or return to the home page."
    href="/" linkLabel="Go home"><Button onClick={retry}>Try again</Button></RecoveryPage>;
}
