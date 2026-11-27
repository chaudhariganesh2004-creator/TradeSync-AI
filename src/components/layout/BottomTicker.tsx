"use client";

import React from "react";
import { Pause, Play, Radio } from "lucide-react";
import { useTradeSync } from "@/context/TradeSyncContext";
import { cn } from "@/lib/utils";

export function BottomTicker() {
  const { state, actions } = useTradeSync();

  return (
    <footer
      aria-label="Live Syndication Clearing Ticker"
      className="fixed inset-x-0 bottom-0 z-40 flex h-9 items-center border-t border-slate-800 bg-[#060B16]/95 backdrop-blur-md"
    >
      <div className="flex h-full shrink-0 items-center gap-2 border-r border-slate-800 bg-[#0B1221] px-3 font-mono text-[11px] font-semibold text-emerald-400">
        <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
        <span className="hidden sm:inline">ITFS TAPE</span>
      </div>

      <div className="relative flex-1 overflow-hidden" aria-live="off">
        <div
          className={cn(
            "animate-ticker items-center",
            state.tickerPaused ? "paused" : ""
          )}
        >
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? "true" : undefined}
              className="flex shrink-0 items-center"
            >
              {state.tickerEvents.map((evt, idx) => (
                <div
                  key={`${dup}-${idx}`}
                  className="flex items-center gap-3 px-6 font-mono text-[11px] text-slate-200"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap">{evt}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={actions.toggleTickerPause}
        aria-pressed={state.tickerPaused}
        aria-label={
          state.tickerPaused
            ? "Resume syndication ticker"
            : "Pause syndication ticker"
        }
        className="flex h-full shrink-0 items-center gap-1.5 border-l border-slate-800 bg-[#0B1221] px-3 font-mono text-[11px] text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80 cursor-pointer"
      >
        {state.tickerPaused ? (
          <>
            <Play className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            <span className="hidden sm:inline">RESUME</span>
          </>
        ) : (
          <>
            <Pause className="h-3 w-3" aria-hidden="true" />
            <span className="hidden sm:inline">PAUSE</span>
          </>
        )}
      </button>
    </footer>
  );
}
