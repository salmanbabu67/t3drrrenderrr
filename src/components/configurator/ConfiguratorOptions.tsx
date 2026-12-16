import { useEffect, useState, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  configuratorCopy as copy,
  flexSurfaces,
  layoutOptions,
  orientationOptions,
  productOptions,
  wallLimits,
} from "@/data/configurator";
import { finishes, finishGroups, hasSample } from "@/data/finishes";
import { panelFormats, panelProfiles } from "@/data/panels";
import { clampWallMm, findFormat, type WallConfig } from "@/lib/configurator/config";
import { isRectangle, isSquare } from "@/lib/configurator/layout";
import { cn } from "@/lib/utils";

interface OptionsProps {
  config: WallConfig;
  paintedCount: number;
  onChange: (patch: Partial<WallConfig>) => void;
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${number}`} className="border-t py-6">
      <h2 id={`step-${number}`} className="flex items-baseline gap-3 text-lg font-light tracking-tight">
        <span className="accent-serif text-sm text-cognac">{number}</span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Choice({
  selected,
  disabled,
  onSelect,
  children,
  detail,
}: {
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
  detail?: string | undefined;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "min-h-11 border px-4 py-2 text-left text-sm transition-colors",
        selected ? "border-primary bg-primary text-primary-foreground" : "hover:border-foreground/60",
        disabled && "cursor-not-allowed border-dashed text-muted-foreground hover:border-border",
      )}
    >
      <span className="block">{children}</span>
      {detail ? (
        <span className={cn("block text-xs", selected ? "text-primary-foreground/75" : "text-muted-foreground")}>
          {detail}
        </span>
      ) : null}
    </button>
  );
}

function FinishPicker({
  label,
  selected,
  exclude,
  onSelect,
}: {
  label: string;
  selected: string | null;
  exclude?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-5">
      {finishGroups.map((group) => (
        <div key={group} role="group" aria-label={`${label}: ${group}`}>
          <p className="accent-serif text-sm text-muted-foreground">{group}</p>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
            {finishes
              .filter((finish) => finish.group === group && finish.id !== exclude)
              .map((finish) => {
                const available = hasSample(finish);
                const isSelected = selected === finish.id;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    disabled={!available}
                    aria-pressed={isSelected}
                    aria-label={available ? finish.name : `${finish.name}: ${copy.sampleComingSoon}`}
                    onClick={() => onSelect(finish.id)}
                    className={cn("group text-left", !available && "cursor-not-allowed")}
                  >
                    <span
                      className={cn(
                        "block aspect-square overflow-hidden border outline-offset-2",
                        isSelected && "outline-2 outline-primary",
                        !available && "flex items-center justify-center border-dashed border-foreground/40 p-1",
                      )}
                    >
                      {available ? (
                        <img src={finish.swatch} alt="" loading="lazy" className="size-full object-cover" />
                      ) : (
                        <span className="accent-serif text-center text-[0.68rem] leading-tight text-muted-foreground">
                          {copy.sampleComingSoon}
                        </span>
                      )}
                    </span>
                    <span className={cn("mt-1.5 block text-xs leading-tight", !available && "text-muted-foreground")}>
                      {finish.name}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}

function WallSizeField({ id, label, value, onCommit }: { id: string; label: string; value: number; onCommit: (mm: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const next = clampWallMm(text.trim() === "" ? undefined : Number(text), value);
    setText(String(next));
    if (next !== value) onCommit(next);
  };
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={wallLimits.minMm}
        max={wallLimits.maxMm}
        step={10}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
        }}
        className="h-12 bg-transparent"
      />
    </div>
  );
}

export function ConfiguratorOptions({ config, paintedCount, onChange }: OptionsProps) {
  const format = findFormat(config.format);
  const rectangular = isRectangle(format);
  const isFlex = config.product === "flex";
  let step = 0;

  return (
    <div>
      <Step number={++step} title={copy.steps.product}>
        <div className="flex flex-wrap gap-2">
          {productOptions.map((option) => (
            <Choice key={option.id} selected={config.product === option.id} onSelect={() => onChange({ product: option.id })}>
              {option.name}
            </Choice>
          ))}
        </div>
      </Step>

      {isFlex ? (
        <Step number={++step} title={copy.steps.surface}>
          <div className="flex flex-wrap gap-2">
            {flexSurfaces.map((surface) => (
              <Choice key={surface.id} selected={config.surface === surface.id} onSelect={() => onChange({ surface: surface.id })}>
                {surface.name}
              </Choice>
            ))}
          </div>
        </Step>
      ) : (
        <>
          <Step number={++step} title={copy.steps.format}>
            <div className="grid grid-cols-2 gap-2">
              {panelFormats.map((item) => (
                <Choice key={item.id} selected={config.format === item.id} detail={item.dimensions} onSelect={() => onChange({ format: item.id })}>
                  {item.name}
                </Choice>
              ))}
            </div>
            {format.modelList.length > 1 ? (
              <div role="group" aria-label={copy.steps.model} className="mt-4 flex flex-wrap gap-2">
                {format.modelList.map((model) => (
                  <Choice
                    key={model.id}
                    selected={config.model === model.id}
                    disabled={!model.available}
                    detail={model.available ? undefined : copy.modelUnavailable}
                    onSelect={() => onChange({ model: model.id })}
                  >
                    {model.name}
                  </Choice>
                ))}
              </div>
            ) : null}
          </Step>

          <Step number={++step} title={copy.steps.profile}>
            <div className="grid grid-cols-2 gap-2">
              {panelProfiles.map((profile) => (
                <Choice
                  key={profile.id}
                  selected={config.profile === profile.id}
                  detail={`${profile.thicknessMm} mm. ${profile.description}`}
                  onSelect={() => onChange({ profile: profile.id })}
                >
                  {profile.name}
                </Choice>
              ))}
            </div>
          </Step>
        </>
      )}

      <Step number={++step} title={copy.steps.finish}>
        <FinishPicker label={copy.steps.finish} selected={config.finish} onSelect={(finish) => onChange({ finish })} />
      </Step>

      {isFlex ? null : (
        <>
          <Step number={++step} title={copy.steps.layout}>
            <div className="flex flex-wrap gap-2">
              {layoutOptions.map((option) => (
                <Choice
                  key={option.id}
                  selected={config.layout === option.id}
                  disabled={option.id === "offset" && !rectangular}
                  onSelect={() => onChange({ layout: option.id })}
                >
                  {option.name}
                </Choice>
              ))}
            </div>
            {rectangular ? null : <p className="mt-2 text-sm text-muted-foreground">{copy.offsetRectanglesOnly}</p>}
            {isSquare(format) ? null : (
              <div role="group" aria-label="Orientation" className="mt-3 flex flex-wrap gap-2">
                {orientationOptions.map((option) => (
                  <Choice key={option.id} selected={config.orientation === option.id} onSelect={() => onChange({ orientation: option.id })}>
                    {option.name}
                  </Choice>
                ))}
              </div>
            )}
          </Step>

          <Step number={++step} title={copy.steps.wall}>
            <div className="grid grid-cols-2 gap-3">
              <WallSizeField id="wall-width" label={copy.widthLabel} value={config.widthMm} onCommit={(widthMm) => onChange({ widthMm })} />
              <WallSizeField id="wall-height" label={copy.heightLabel} value={config.heightMm} onCommit={(heightMm) => onChange({ heightMm })} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{copy.wallHint}</p>
          </Step>

          <Step number={++step} title={copy.steps.accent}>
            <p className="text-sm text-muted-foreground">{copy.accentIntro}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Choice selected={config.accent === null} onSelect={() => onChange({ accent: null, painted: "" })}>
                {copy.accentNone}
              </Choice>
              {paintedCount > 0 ? (
                <button type="button" onClick={() => onChange({ painted: "" })} className="min-h-11 px-2 text-sm underline underline-offset-4">
                  {copy.accentClear} ({paintedCount})
                </button>
              ) : null}
            </div>
            <div className="mt-4">
              <FinishPicker
                label={copy.steps.accent}
                selected={config.accent}
                exclude={config.finish}
                onSelect={(accent) => onChange({ accent })}
              />
            </div>
          </Step>
        </>
      )}
    </div>
  );
}
