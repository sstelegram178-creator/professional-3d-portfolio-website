import { notFound } from 'next/navigation'
import { Scene } from '@/components/scene/scene'
import { About } from '@/components/site/about'
import { Contact } from '@/components/site/contact'
import { Hero } from '@/components/site/hero'
import { JoinTimeline } from '@/components/site/join-timeline'
import { ProjectList } from '@/components/site/project-list'
import { ProjectStage } from '@/components/site/project-stage'
import { SiteHeader } from '@/components/site/site-header'
import { SmoothScroll } from '@/components/site/smooth-scroll'
import { cms } from '@/lib/cms'

export default async function Page() {
  const [profile, entries] = await Promise.all([cms.getEntry('profile', 'sudeep'), cms.getEntries('projects')])
  if (!profile) notFound()

  const projects = entries
    .map((entry) => entry.data)
    .filter((project) => project.status === 'published')
    .sort((a, b) => a.order - b.order)

  return (
    <>
      <SmoothScroll />
      <SiteHeader />
      <Scene />
      <main>
        <Hero name={profile.data.name} intro={profile.data.intro} />
        <section id="projects" aria-label="Projects">
          {projects
            .filter((project) => project.featured)
            .map((project) => (
              <ProjectStage key={project.repo} project={project} />
            ))}
          <ProjectList projects={projects.filter((project) => !project.featured)} github={profile.data.github} />
        </section>
        <JoinTimeline />
        <About profile={profile.data} body={profile.body} />
        <Contact profile={profile.data} />
      </main>
    </>
  )
}
