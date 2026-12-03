import type {ReactNode} from "react";
import {Brand} from "./brand";
import {Card} from "./ui/primitives";

export function AccountPage({title, description, children}: {title: string; description: string; children: ReactNode}) {
  return (
    <main className="account-page">
      <div className="account-layout">
        <Brand/>
        <Card className="account-card" aria-labelledby="account-page-title">
          <h1 id="account-page-title">{title}</h1>
          <p className="account-description">{description}</p>
          {children}
        </Card>
      </div>
    </main>
  );
}
