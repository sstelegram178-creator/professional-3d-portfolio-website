import type { cms } from '@/lib/cms'

type Entry<T> = T extends { data: infer D } ? D : never

export type Project = Entry<Awaited<ReturnType<typeof cms.getEntries<'projects'>>>[number]>
export type Profile = Entry<NonNullable<Awaited<ReturnType<typeof cms.getEntry<'profile'>>>>>
