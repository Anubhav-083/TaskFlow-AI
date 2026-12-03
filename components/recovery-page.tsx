import Link from "next/link";
import type {ReactNode} from "react";
import {AccountPage} from "./account-page";
import {buttonClass} from "./ui/primitives";

type Props = {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  children?: ReactNode;
};

export function RecoveryPage({title, description, href, linkLabel, children}: Props) {
  return <AccountPage title={title} description={description}>
    <div className="recovery-actions">{children}
      <Link href={href} className={buttonClass(children ? "secondary" : "primary")}>{linkLabel}</Link>
    </div>
  </AccountPage>;
}
