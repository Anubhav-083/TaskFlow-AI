"use client";
import {RecoveryPage} from "@/components/recovery-page";
import {Button} from "@/components/ui/primitives";

export default function WorkspaceError({retry}: {retry: () => void}) {
  return <RecoveryPage title="Workspace unavailable" description="Check your connection and try loading your workspace again."
    href="/dashboard" linkLabel="Back to overview"><Button onClick={retry}>Try again</Button></RecoveryPage>;
}
