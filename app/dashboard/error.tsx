"use client";
export default function ErrorPage({reset}:{reset:()=>void}) {
 return <main className="state-page"><section className="panel"><h1>Workspace unavailable</h1><p role="alert">We couldn’t load your workspace. Check your connection and try again.</p><button className="btn" onClick={reset}>Try again</button></section></main>;
}