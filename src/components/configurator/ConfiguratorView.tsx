import { ClientOnly } from "@tanstack/react-router";
import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";

import { configuratorCopy as copy, viewOptions } from "@/data/configurator";
import { site } from "@/data/site";
import type { WallConfig } from "@/lib/configurator/config";
import type { WallLayout } from "@/lib/configurator/layout";
import { cn } from "@/lib/utils";

import { FlatView } from "./FlatView";
import type { ViewPreset } from "./Scene3D";

// three.js is only fetched when this page is open, in the browser.
const Scene3D = lazy(() => import("./Scene3D"));

export type Capture = () => Promise<Blob | null>;

interface ConfiguratorViewProps {
  config: WallConfig;
  layout: WallLayout;
  painted: ReadonlySet<number>;
  onPaint: (panelIndex: number) => void;
  onRoomChange: (room: boolean) => void;
  registerCapture: (capture: Capture | null) => void;
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown) {
    console.error(error);
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function canUseWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function Loading() {
  return (
    <p className="accent-serif absolute inset-0 flex items-center justify-center text-muted-foreground">
      {copy.loading}
    </p>
  );
}

function Viewer({ config, layout, painted, onPaint, onRoomChange, registerCapture }: ConfiguratorViewProps) {
  // null until checked in the browser; false shows the 2D front view.
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [lowPower, setLowPower] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<{ preset: ViewPreset; nonce: number }>({ preset: "angle", nonce: 0 });

  useEffect(() => {
    setLowPower(window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4);
    setWebgl(canUseWebGL());
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onSceneError = useCallback(() => {
    setReady(false);
    setWebgl(false);
  }, []);
  const painting = config.product === "panels" && config.accent !== null;

  return (
    <div
      className={cn("relative size-full overflow-hidden bg-stone", painting && "cursor-pointer")}
      data-scene-ready={ready ? "" : undefined}
      data-view-mode={webgl === false ? "2d" : "3d"}
    >
      {webgl === true ? (
        <SceneBoundary onError={onSceneError}>
          <Suspense fallback={<Loading />}>
            <Scene3D
              config={config}
              layout={layout}
              painted={painted}
              onPaint={onPaint}
              view={view}
              lowPower={lowPower}
              registerCapture={registerCapture}
              onReady={onReady}
            />
          </Suspense>
        </SceneBoundary>
      ) : null}
      {webgl === false ? (
        <FlatView
          config={config}
          layout={layout}
          painted={painted}
          onPaint={onPaint}
          registerCapture={registerCapture}
          onReady={onReady}
        />
      ) : null}
      {ready ? null : <Loading />}

      <p className="accent-serif pointer-events-none absolute top-3 left-3 bg-background/85 px-2 py-0.5 text-sm text-foreground/80">
        {site.visualisationLabel}
      </p>
      {webgl === false ? (
        <p role="status" className="absolute top-11 left-3 max-w-sm bg-background/85 px-2 py-1 text-sm text-muted-foreground">
          {copy.flatViewNotice}
        </p>
      ) : (
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="View" className="flex border bg-background/90 backdrop-blur-sm">
            {viewOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={view.preset === option.id}
                onClick={() => setView((current) => ({ preset: option.id, nonce: current.nonce + 1 }))}
                className={cn(
                  "h-10 px-3.5 text-sm transition-colors",
                  view.preset === option.id ? "bg-primary text-primary-foreground" : "hover:bg-stone",
                )}
              >
                {option.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={config.room}
            onClick={() => onRoomChange(!config.room)}
            className={cn(
              "h-10 border px-3.5 text-sm backdrop-blur-sm transition-colors",
              config.room ? "bg-primary text-primary-foreground" : "bg-background/90 hover:bg-stone",
            )}
          >
            {copy.roomLabel}
          </button>
        </div>
      )}
    </div>
  );
}

export function ConfiguratorView(props: ConfiguratorViewProps) {
  return (
    <ClientOnly
      fallback={
        <div className="relative size-full bg-stone">
          <Loading />
        </div>
      }
    >
      <Viewer {...props} />
    </ClientOnly>
  );
}
