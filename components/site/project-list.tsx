import { ArrowUpRight } from 'lucide-react'
import type { Project } from './types'

export function ProjectList({ projects, github }: { projects: Project[]; github: string }) {
  return (
    <div data-stage="rest" className="relative z-20 bg-card px-5 py-20 text-card-foreground lg:px-16 lg:py-32">
      <h2 className="display text-[clamp(2.25rem,5vw,5rem)]">More projects</h2>
      <ul className="mt-10 border-t lg:mt-16">
        {projects.map((project) => (
          <li key={project.repo} className="border-b">
            <a
              href={project.repo}
              target="_blank"
              rel="noreferrer"
              className="group -mx-5 grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 px-5 py-6 transition-colors duration-200 hover:bg-primary focus-visible:bg-primary focus-visible:-outline-offset-4 lg:-mx-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_7rem_auto] lg:px-16 lg:py-7"
            >
              <h3 className="font-stretch-expanded col-start-1 row-start-1 text-2xl font-bold tracking-tight lg:text-3xl">{project.title}</h3>
              <p className="col-span-2 row-start-2 max-w-xl text-pretty leading-relaxed text-muted-foreground group-hover:text-primary-foreground group-focus-visible:text-primary-foreground lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:text-lg">
                {project.summary}
              </p>
              <span className="col-span-2 row-start-3 font-medium lg:col-span-1 lg:col-start-3 lg:row-start-1">{project.language}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="col-start-2 row-start-1 size-6 self-center transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 lg:col-start-4"
              />
            </a>
          </li>
        ))}
      </ul>
      <a
        href={`${github}?tab=repositories`}
        target="_blank"
        rel="noreferrer"
        className="mt-10 inline-flex items-center gap-2 py-2 text-lg font-semibold underline decoration-primary decoration-4 underline-offset-8"
      >
        All repositories on GitHub
      </a>
    </div>
  )
}
