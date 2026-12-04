import { Suspense, lazy } from "react";
import { MuseumProvider, useMuseum } from "./state/MuseumProvider";
import { RoomOverlay } from "./rooms/Rooms";
import { Announcer, SkipLink } from "./ui/A11y";
import Dock from "./ui/Dock";
import HelpDialog from "./ui/HelpDialog";
import Hud from "./ui/Hud";
import InfoPanel from "./ui/InfoPanel";
import LithaLoader from "./ui/LithaLoader";
import Map2D from "./ui/Map2D";
import Minimap from "./ui/Minimap";
import Signs from "./ui/Signs";
import TopBar from "./ui/TopBar";
import Toaster from "./ui/Toaster";
import TouchPad from "./ui/TouchPad";
import { SyncLoader, TimeWarp } from "./ui/Transitions";

// The 3D bundle (three.js) only loads in 3D mode.
const World = lazy(() => import("./scene/World"));

/** 3D avenue + its overlay UI (clicks pass through the overlay to the scene, except on panels). */
function World3D() {
  const { explore, theme, t } = useMuseum();
  return (
    <>
      <div className="fixed inset-0">
        <Suspense
          fallback={
            <div className="grid h-full animate-flicker place-content-center font-display tracking-widest" style={{ color: theme.accent }}>
              LOADING {theme.year}…
              <LithaLoader title={t.brewingMuseum} />
            </div>
          }
        >
          <World />
        </Suspense>
      </div>
      <Signs />
      <Hud />
      {explore && <Minimap />}
      {explore && <TouchPad />}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
        <TopBar />
        <div className="flex justify-center md:justify-start md:pl-6">
          <InfoPanel />
        </div>
        <Dock />
      </div>
    </>
  );
}

function Museum() {
  const { mode3d } = useMuseum();
  return (
    <main className="relative min-h-screen overflow-hidden bg-night text-white">
      <SkipLink />
      <Announcer />
      {mode3d ? (
        <World3D />
      ) : (
        <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top,#1b1250,#05060f_60%)]">
          <TopBar />
          <Map2D />
        </div>
      )}
      <SyncLoader />
      <TimeWarp />
      <RoomOverlay />
      <HelpDialog />
      <Toaster />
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
