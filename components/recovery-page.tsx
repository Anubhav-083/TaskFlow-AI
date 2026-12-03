import Link from "next/link";
import type {ReactNode} from "react";
import {Card, buttonClass} from "./ui/primitives";

type Props = {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  children?: ReactNode;
};

export function RecoveryPage({title, description, href, linkLabel, children}: Props) {
  return <main className="state-page">
    <Card className="panel">
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="recovery-actions">{children}
        <Link href={href} className={buttonClass(children ? "secondary" : "primary")}>{linkLabel}</Link>
      </div>
    </Card>
  </main>;
}
