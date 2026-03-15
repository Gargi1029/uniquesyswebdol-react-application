import { promises as fs } from 'fs'
import path from 'path'
import { SiteConfig, defaultSiteConfig, mergeWithDefaults } from '@/lib/site-config'

/**
 * Server-side function to get site configuration.
 * Use this in Server Components for SSR/SSG.
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const configPath = path.join(process.cwd(), 'data', 'site-config.json')
    const fileContent = await fs.readFile(configPath, 'utf-8')
    const data = JSON.parse(fileContent)
    
    return mergeWithDefaults(data, defaultSiteConfig)
  } catch (error) {
    console.error('Error reading site config:', error)
    return defaultSiteConfig
  }
}
