import { ArrowUpRight } from 'lucide-react'
import { CopyCommand } from './copy-command'
import type { Project } from './types'

export function ProjectStage({ project }: { project: Project }) {
  return (
    <article
      data-stage={project.shape ?? 'field'}
      className="flex min-h-svh items-end bg-background px-3 pb-3 pt-24 lg:grid lg:min-h-[115svh] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-x-12 lg:px-16"
    >
      <div className="relative z-20 w-full rounded-2xl bg-card p-6 lg:bg-transparent lg:p-0">
        <p className="font-medium text-muted-foreground">{project.language}</p>
        <h2 className="display mt-2 text-[clamp(2.5rem,6.2vw,6.5rem)]">{project.title}</h2>
        <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed lg:mt-7 lg:text-xl lg:leading-relaxed">
          {project.summary}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-8">
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground transition-transform duration-150 active:scale-95"
          >
            View on GitHub
            <span className="sr-only">: {project.title}</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
          {project.install && <CopyCommand command={project.install} />}
        </div>
        {project.shapeCaption && (
          <p className="mt-6 max-w-lg text-pretty leading-relaxed text-muted-foreground">{project.shapeCaption}</p>
        )}
      </div>
    </article>
  )
}
