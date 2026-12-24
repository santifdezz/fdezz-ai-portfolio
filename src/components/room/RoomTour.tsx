"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, BookOpen, Globe, Pause, Play, Zap } from "lucide-react";
import Link from "next/link";
import type { ProjectData } from "@/lib/portfolio-content";
import { getProjectFigure } from "@/lib/editorial/figures";
import { progressAt, SHOTS, shotAt } from "@/lib/room/path";
import type { RoomScene } from "@/lib/room/scene";
import type { EditorialCopy } from "@/components/editorial/copy";
import { PIN_QUERY, useMediaQuery } from "@/components/editorial/hooks";
import { pad2 } from "@/components/editorial/primitives";
import { useClip } from "./useClip";

interface RoomTourProps {
  /** Every project, in the order the camera visits them. The last one is the one the room is made with. */
  projects: ProjectData[];
  copy: EditorialCopy;
  /** Where "skip the tour" lands. */
  skipTo: string;
}

const shotOf = (id: string) => SHOTS.findIndex((s) => s.id === id);
const PUNCH = shotOf("punch");

const LINK =
  "group inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-opacity hover:opacity-85";

function VisitLink({ href, copy }: { href: string; copy: EditorialCopy }) {
  const { host } = new URL(href);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor={`${host} ↗`}
      className={`${LINK} bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]`}
    >
      <Globe aria-hidden className="size-3.5" />
      {copy.work.visit(host)}
      <ArrowUpRight aria-hidden className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

/** A card beside its object. It stays in the page while hidden, so tabbing into it takes the camera there. */
function Card({ shown, onFocus, labelledBy, children }: { shown: boolean; onFocus: () => void; labelledBy: string; children: ReactNode }) {
  return (
    <article
      aria-labelledby={labelledBy}
      onFocusCapture={onFocus}
      className={`absolute right-6 top-1/2 w-[min(26rem,36vw)] rounded-[1.5rem] border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.86)] p-7 backdrop-blur-md transition-[opacity,transform] duration-500 ease-out lg:right-10 ${
        shown ? "-translate-y-1/2 opacity-100" : "pointer-events-none -translate-y-[calc(50%-1.5rem)] opacity-0"
      }`}
    >
      {children}
    </article>
  );
}

/**
 * The project gallery as a place: one room, a project per object, and the
 * scroll is the camera. It needs a wide screen, a mouse and motion allowed (the
 * `pinned:` variant); anywhere else WorkGallery lists the projects instead.
 * three.js and the models are fetched when the section is a screen away; until
 * then, or if WebGL is missing, a still of the room stands in.
 */
export function RoomTour({ projects, copy, skipTo }: RoomTourProps) {
  const pinned = useMediaQuery(PIN_QUERY);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<RoomScene | null>(null);
  const [ready, setReady] = useState(false);
  const [shot, setShot] = useState<number | null>(0);
  const { analyser, playing, play, stop } = useClip();
  const hitLabel = copy.work.tour.hit;
  const titles = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p.title])), [projects]);
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });

  /** What a click there would do: go to an object or, standing at Punch's bag, hit it. */
  const touchAt = useCallback(
    (e: { clientX: number; clientY: number }): { index: number; label: string } | null => {
      const box = canvasRef.current?.getBoundingClientRect();
      if (!box) return null;
      const id = sceneRef.current?.pick(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
      if (!id) return null;
      const index = shotOf(id);
      if (index !== shotAt(scrollYProgress.get())) return { index, label: titles[id] ?? id };
      return index === PUNCH ? { index, label: hitLabel } : null;
    },
    [hitLabel, scrollYProgress, titles],
  );
  /** Marks the canvas as something to click, or not. By hand: it changes with the pointer. */
  const point = useCallback((at: { label: string } | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (at) canvas.dataset.cursor = at.label;
    else delete canvas.dataset.cursor;
    canvas.classList.toggle("cursor-pointer", !!at);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    sceneRef.current?.setProgress(p);
    setShot(shotAt(p));
    point(null); // the room moves under a still pointer: wait for it to move again
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!pinned || !wrap || !canvas) return;
    let gone = false;
    let started = false;
    let onScreen = false;

    const start = async () => {
      started = true;
      try {
        const { createRoomScene } = await import("@/lib/room/scene");
        if (gone) return;
        const scene = await createRoomScene(canvas);
        if (gone) return scene.dispose();
        sceneRef.current = scene;
        scene.setProgress(scrollYProgress.get());
        scene.setVisible(onScreen && !document.hidden);
        setReady(true);
      } catch (error) {
        console.warn("Room tour: showing the still instead.", error);
      }
    };
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && !started && void start(), { rootMargin: "100% 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sceneRef.current?.setVisible(onScreen && !document.hidden);
      if (!onScreen) stop();
    });
    near.observe(wrap);
    seen.observe(wrap);
    const resizer = new ResizeObserver(() => sceneRef.current?.resize());
    resizer.observe(canvas.parentElement!);
    const onHide = () => {
      sceneRef.current?.setVisible(onScreen && !document.hidden);
      if (document.hidden) stop();
    };
    const onPointer = (e: PointerEvent) => {
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
      point(e.target === canvas ? touchAt(e) : null);
    };
    document.addEventListener("visibilitychange", onHide);
    // On the way down, so the custom cursor finds the label already there.
    window.addEventListener("pointermove", onPointer, { passive: true, capture: true });

    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      resizer.disconnect();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pointermove", onPointer, { capture: true });
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setReady(false);
    };
  }, [pinned, point, scrollYProgress, stop, touchAt]);

  useEffect(() => {
    sceneRef.current?.setMusic(analyser);
  }, [analyser, ready]);

  const goTo = useCallback((index: number, behavior: ScrollBehavior) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + progressAt(index) * (wrap.offsetHeight - window.innerHeight), behavior });
  }, []);
  const touch = (e: MouseEvent) => {
    const at = touchAt(e);
    if (!at) return;
    if (at.index === shotAt(scrollYProgress.get())) sceneRef.current?.punch();
    else goTo(at.index, "smooth");
  };
  const reveal = (index: number) => {
    if (index !== shot) goTo(index, "instant");
  };

  const maker = projects.at(-1);

  return (
    <div ref={wrapRef} data-room-tour className="relative hidden h-[870vh] pinned:block">
      <div className="sticky top-0 isolate h-screen overflow-clip">
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain still under the canvas; next/image adds nothing here */}
        <img src="/room/still.webp" alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
        {/* Clicking is a shortcut: the numbered buttons and the cards do the same from the keyboard. */}
        <canvas ref={canvasRef} onClick={touch} aria-hidden className={`absolute inset-0 -z-10 size-full transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`} />

        <div className="pointer-events-none absolute inset-x-0 top-20 mx-auto flex w-full max-w-[90rem] items-center gap-6 px-6 *:pointer-events-auto lg:px-10">
          <div className="relative pb-2.5">
            <ol aria-label={copy.work.progress} className="flex gap-1.5">
              {projects.map((project, i) => {
                const index = shotOf(project.id);
                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => goTo(index, "smooth")}
                      aria-label={copy.work.pad(i + 1, project.title)}
                      aria-current={index === shot ? "step" : undefined}
                      className={`relative h-7 w-10 rounded-[4px] font-mono text-[10.5px] tabular-nums transition-colors ${
                        index === shot
                          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-[0_0_14px_hsl(var(--primary)/0.55)]"
                          : "border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.86)] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--muted-foreground))]"
                      }`}
                    >
                      {pad2(i + 1)}
                    </button>
                  </li>
                );
              })}
            </ol>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-[hsl(var(--border))]">
              <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-[hsl(var(--primary))]" />
            </div>
          </div>
          <a
            href={skipTo}
            className="mb-2.5 rounded-[4px] border border-[hsl(var(--border))] bg-[hsl(var(--card)/0.86)] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[hsl(var(--foreground)/0.8)] transition-colors hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))]"
          >
            {copy.work.tour.skip}
          </a>
        </div>

        <div
          className={`pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 transition-opacity duration-500 lg:left-10 ${shot === 0 ? "opacity-100" : "opacity-0"}`}
        >
          <p className="max-w-[12ch] font-display text-[clamp(1.8rem,3.2vw,3.2rem)] italic leading-tight">{copy.work.tour.open}</p>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[hsl(var(--foreground)/0.7)]">{copy.work.tour.how}</p>
        </div>

        {projects.map((project, i) => {
          const index = shotOf(project.id);
          const titleId = `tour-${project.id}`;
          const figure = getProjectFigure(project);
          return (
            <Card key={project.id} shown={index === shot} onFocus={() => reveal(index)} labelledBy={titleId}>
              <p className="flex items-center justify-between gap-4 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">
                <span className="tabular-nums">{pad2(i + 1)}</span>
                {project.role === "founder" && <span className="text-[hsl(var(--primary))]">{copy.roles.founder}</span>}
              </p>
              <h3 id={titleId} className="mt-3 font-display text-[clamp(1.9rem,2.8vw,2.8rem)] leading-[1.04] tracking-[-0.02em]">
                {project === maker ? copy.work.tour.made(project.title) : project.title}
              </h3>
              {figure && (
                <p className="mt-3 font-display text-lg italic leading-tight text-[hsl(var(--primary))]">
                  {[figure.pre, figure.value, figure.label].filter(Boolean).join(" ")}
                </p>
              )}
              <p className="mt-4 font-ui text-[14.5px] leading-relaxed text-[hsl(var(--foreground)/0.78)]">
                {project === maker ? copy.work.tour.madeHow : project.description}
              </p>
              <p className="mt-4 font-mono text-[11px] leading-relaxed text-[hsl(var(--muted-foreground))]">{project.technologies.join(" · ")}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {project.id === "makineobeats" && (
                  <button
                    type="button"
                    onClick={() => (playing ? stop() : void play())}
                    aria-pressed={playing}
                    className={`${LINK} bg-[hsl(var(--signal))] text-[hsl(var(--primary-foreground))]`}
                  >
                    {playing ? <Pause aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3.5" />}
                    {playing ? copy.work.tour.pause : copy.work.tour.play}
                  </button>
                )}
                {index === PUNCH && ready && (
                  <button type="button" onClick={() => sceneRef.current?.punch()} className={`${LINK} bg-[hsl(var(--signal))] text-[hsl(var(--primary-foreground))]`}>
                    <Zap aria-hidden className="size-3.5" />
                    {copy.work.tour.hit}
                  </button>
                )}
                {project.links.demo && <VisitLink href={project.links.demo} copy={copy} />}
                {project.links.caseStudy && (
                  <Link href={project.links.caseStudy} className={`${LINK} border border-[hsl(var(--border))] text-[hsl(var(--foreground))]`}>
                    <BookOpen aria-hidden className="size-3.5" />
                    {copy.work.caseStudy}
                  </Link>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
