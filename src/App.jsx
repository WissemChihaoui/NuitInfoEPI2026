import { Suspense, lazy } from "react";
import { MuseumProvider, useMuseum } from "./state";
import { Announcer, Dock, HelpDialog, Hud, InfoPanel, Minimap, SkipLink, TouchPad, SyncLoader, TopBar } from "./ui/Chrome";
import Map2D from "./ui/Map2D";
import Signs from "./ui/Signs";
import { RoomOverlay } from "./rooms/Rooms";

// The 3D bundle (three.js) only loads in 3D mode.
const Plaza = lazy(() => import("./scene/Plaza"));

function Museum() {
  const { mode3d, explore } = useMuseum();
  return (
    <main className="relative min-h-screen bg-night text-white overflow-hidden">
      <SkipLink />
      <Announcer />
      {mode3d ? (
        <>
          <div className="fixed inset-0">
            <Suspense fallback={<div className="grid h-full place-content-center font-display tracking-widest text-cyan-neon animate-flicker">LOADING 2046…</div>}>
              <Plaza />
            </Suspense>
          </div>
          <Signs />
          <Hud />
          {explore && <Minimap />}
          {explore && <TouchPad />}
          {/* overlay UI: clicks pass through to the 3D scene except on panels */}
          <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
            <TopBar />
            <div className="flex justify-center md:justify-start md:pl-6">
              <InfoPanel />
            </div>
            <Dock />
          </div>
        </>
      ) : (
        <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top,#1b1250,#05060f_60%)]">
          <TopBar />
          <Map2D />
        </div>
      )}
      <SyncLoader />
      <RoomOverlay />
      <HelpDialog />
    </main>
  );
}

export default function App() {
  return (
    <MuseumProvider>
      <Museum />
    </MuseumProvider>
  );
}
