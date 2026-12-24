import Image from "next/image";
import type { ProjectData } from "@/lib/portfolio-content";
import { foundersFirst } from "@/lib/editorial/ventures";
import { TOUR_IDS } from "@/lib/room/path";
import { PHOTO, photoSrc } from "@/lib/room/photos";
import { RoomTour } from "@/components/room/RoomTour";
import type { EditorialCopy } from "./copy";
import { ProjectSlide } from "./ProjectSlide";
import { ResultFooter, SectionEyebrow, TwoTone } from "./primitives";

interface WorkGalleryProps {
  projects: ProjectData[];
  copy: EditorialCopy;
}

/**
 * The projects, one of two ways, chosen in CSS by the `pinned:` variant so the
 * server's HTML already has its final height. On a wide screen with a mouse
 * they are objects in a room and the scroll is the camera (RoomTour); below
 * 768px, on touch, on short screens or with reduced motion, a photo of
 * the room and a vertical list, each project with the photo of its corner.
 */
export function WorkGallery({ projects: contentOrder, copy }: WorkGalleryProps) {
  // What he founded opens the gallery; the rest keep content order.
  const projects = foundersFirst(contentOrder);
  const toured = TOUR_IDS.flatMap((id) => projects.filter((p) => p.id === id));

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16">
      <div className="mx-auto max-w-[90rem] px-4 pb-10 pt-[var(--section-y)] sm:px-6 lg:px-10">
        <SectionEyebrow label={copy.work.eyebrow} />
        <TwoTone id="work-title" lead={copy.work.lead(projects.length)} rest={copy.work.rest} className="mt-10 max-w-[22ch]" />
      </div>

      <RoomTour projects={toured} copy={copy} skipTo="#experience" />

      <figure className="mx-auto max-w-[90rem] px-4 pb-6 sm:px-6 lg:px-10 pinned:hidden">
        <Image src={photoSrc("room")} alt={copy.work.tour.photos.room} {...PHOTO} sizes="100vw" unoptimized className="block h-auto w-full max-w-3xl rounded-[1.5rem] border border-[hsl(var(--border))]" />
        <figcaption className="mt-4 font-display text-[clamp(1.5rem,6vw,2.4rem)] italic leading-tight">{copy.work.tour.open}</figcaption>
      </figure>
      <ol className="mx-auto grid max-w-[90rem] gap-6 px-4 pb-8 sm:px-6 lg:px-10 pinned:hidden">
        {projects.map((project, i) => (
          <li key={project.id}>
            <ProjectSlide project={project} index={i} total={projects.length} copy={copy} />
          </li>
        ))}
      </ol>
      <div className="mx-auto max-w-[90rem] px-4 pt-2 sm:px-6 lg:px-10 pinned:pt-6">
        <ResultFooter text={copy.resultRows(projects.length)} />
      </div>
    </section>
  );
}
