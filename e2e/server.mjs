import { preview } from 'vite'

// Own the preview server in this process so teardown works on Windows too.
export default async function serve({ projects }) {
  const url = new URL(projects[0].use.baseURL)
  const server = await preview({
    ...(process.env.PLAYWRIGHT_PREVIEW_DIR ? { build: { outDir: process.env.PLAYWRIGHT_PREVIEW_DIR } } : {}),
    preview: { host: url.hostname, port: Number(url.port), strictPort: true },
  })
  return () => server.close()
}
