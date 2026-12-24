"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CLIP = "/room/makina-seed-42.m4a";
// Eight bars at 163.3 BPM, looped from inside the file: AAC pads both ends with silence.
const LOOP_START = 0.2;
const LOOP_SECONDS = (8 * 4 * 60) / 163.3;
const VOLUME = 0.55;
const FADE = 0.12;

interface Player {
  context: AudioContext;
  gain: GainNode;
  analyser: AnalyserNode;
}

/**
 * The booth's music: a loop rendered by MakineoBeats (makina, seed 42).
 * Nothing is fetched, and no audio context exists, until play is pressed.
 */
export function useClip() {
  const player = useRef<Player | null>(null);
  const wanted = useRef(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const stop = useCallback(() => {
    wanted.current = false;
    setAnalyser(null);
    const p = player.current;
    if (!p) return;
    p.gain.gain.setTargetAtTime(0, p.context.currentTime, FADE / 3);
    setTimeout(() => {
      if (!wanted.current) void p.context.suspend();
    }, FADE * 1000 * 2);
  }, []);

  const play = useCallback(async () => {
    wanted.current = true;
    try {
      if (!player.current) {
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.6;
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        player.current = { context, gain, analyser };
        const file = await fetch(CLIP);
        if (!file.ok) throw new Error(`${CLIP}: ${file.status}`);
        const source = context.createBufferSource();
        source.buffer = await context.decodeAudioData(await file.arrayBuffer());
        source.loop = true;
        source.loopStart = LOOP_START;
        source.loopEnd = LOOP_START + LOOP_SECONDS;
        source.connect(analyser).connect(gain);
        source.start(0, LOOP_START);
      }
      const { context, gain, analyser } = player.current;
      if (!wanted.current) return; // stopped while it was loading
      await context.resume();
      gain.gain.setTargetAtTime(VOLUME, context.currentTime, FADE / 3);
      setAnalyser(analyser);
    } catch (error) {
      console.warn("MakineoBeats clip:", error);
      void player.current?.context.close();
      player.current = null;
      stop();
    }
  }, [stop]);

  useEffect(
    () => () => {
      wanted.current = false;
      void player.current?.context.close();
      player.current = null;
    },
    [],
  );

  return { analyser, playing: analyser !== null, play, stop };
}
