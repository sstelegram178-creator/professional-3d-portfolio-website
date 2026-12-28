import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    projects: defineCollection({
      label: 'Projects',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        language: z.string().min(1),
        summary: fields.textarea(),
        repo: fields.url(),
        install: z.string().optional(),
        order: z.number(),
        featured: z.boolean().default(false),
        shape: z.enum(['memory', 'helix', 'lanes', 'ring']).optional(),
        shapeCaption: fields.textarea().optional(),
        status: z.enum(['draft', 'published']).default('published'),
      }),
    }),
    profile: defineCollection({
      label: 'Profile',
      titleField: 'name',
      schema: z.object({
        name: z.string().min(1),
        intro: fields.textarea(),
        photo: fields.image(),
        photoAlt: z.string(),
        languages: z.array(z.string()),
        audio: z.array(z.string()),
        infrastructure: z.array(z.string()),
        contactNote: fields.textarea(),
        telegram: fields.url(),
        channel: fields.url(),
        github: fields.url(),
        x: fields.url(),
        api: fields.url(),
      }),
    }),
  },
})
