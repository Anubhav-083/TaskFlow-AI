import {Card, Skeleton} from "./primitives";

export function AuthSkeleton({fields = 2}: {fields?: number} = {}) {
  return <main className="account-page" aria-busy="true" aria-label="Loading account form">
    <div className="account-layout">
      <Skeleton className="placeholder-brand account-placeholder-brand"/>
      <Card className="account-card">
        <Skeleton className="account-placeholder-title"/>
        <Skeleton className="account-placeholder-copy"/>
        <div className="account-form">
          {Array.from({length: fields}, (_, index) => <div className="account-placeholder-group" key={index}>
            <Skeleton className="account-placeholder-label"/>
            <Skeleton className="account-placeholder-field"/>
          </div>)}
          <Skeleton className="account-placeholder-field"/>
        </div>
        <Skeleton className="account-placeholder-copy account-placeholder-footer"/>
      </Card>
    </div>
  </main>;
}

export function WorkspaceSkeleton() {
  return <main className="workspace-placeholder page-placeholder" aria-busy="true" aria-label="Loading workspace">
    <div className="workspace-placeholder-header">
      <Skeleton className="placeholder-brand"/>
      <Skeleton className="placeholder-navigation"/>
      <Skeleton className="placeholder-profile"/>
    </div>
    <div className="workspace-placeholder-content">
      <Skeleton className="workspace-placeholder-date"/>
      <Skeleton className="placeholder-title"/>
      <div className="placeholder-metrics">
        {[0, 1, 2].map(index => <Card key={index} className="workspace-placeholder-stat">
          <Skeleton className="account-placeholder-label"/>
          <Skeleton className="workspace-placeholder-number"/>
        </Card>)}
      </div>
      <div className="placeholder-panels">
        <Card className="workspace-placeholder-panel">
          <Skeleton className="account-placeholder-label"/>
          <Skeleton className="workspace-placeholder-row"/>
          <Skeleton className="workspace-placeholder-row"/>
        </Card>
        <Card className="workspace-placeholder-panel">
          <Skeleton className="account-placeholder-label"/>
          <Skeleton className="workspace-placeholder-ring"/>
        </Card>
      </div>
    </div>
  </main>;
}

export function LandingSkeleton() {
  return <main className="landing-page" aria-busy="true" aria-label="Loading page">
    <div className="landing-header landing-wrap landing-placeholder-header">
      <Skeleton className="placeholder-brand"/>
      <Skeleton className="placeholder-navigation"/>
      <Skeleton className="placeholder-profile"/>
    </div>
    <div className="landing-hero landing-wrap">
      <div className="landing-placeholder-copy">
        <Skeleton className="landing-placeholder-title"/>
        <Skeleton className="account-placeholder-copy"/>
        <Skeleton className="placeholder-profile"/>
      </div>
      <Card className="landing-demo landing-placeholder-demo">
        <Skeleton className="workspace-placeholder-ring"/>
        <Skeleton className="workspace-placeholder-row"/>
        <Skeleton className="workspace-placeholder-row"/>
      </Card>
    </div>
  </main>;
}
