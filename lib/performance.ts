/**
 * Performance monitoring utilities
 * Track API response times, cache hits, and bundle metrics
 */

interface PerformanceMetric {
  name: string
  duration: number
  timestamp: string
  metadata?: Record<string, any>
}

const metrics: PerformanceMetric[] = []
const MAX_METRICS = 100 // Keep last 100 metrics in memory

/**
 * Start a performance timer
 * @returns Function to end timer and record metric
 */
export function startTimer(name: string) {
  const start = performance.now()
  
  return (metadata?: Record<string, any>) => {
    const duration = performance.now() - start
    recordMetric({
      name,
      duration,
      timestamp: new Date().toISOString(),
      metadata
    })
    return duration
  }
}

/**
 * Record a performance metric
 */
export function recordMetric(metric: PerformanceMetric) {
  metrics.push(metric)
  
  // Keep only last MAX_METRICS
  if (metrics.length > MAX_METRICS) {
    metrics.shift()
  }
  
  // Log slow operations in development
  if (process.env.NODE_ENV === 'development' && metric.duration > 100) {
    console.warn(`⚠️ Slow operation: ${metric.name} took ${metric.duration.toFixed(2)}ms`)
  }
}

/**
 * Get all recorded metrics
 */
export function getMetrics(): PerformanceMetric[] {
  return [...metrics]
}

/**
 * Get average duration for a specific metric name
 */
export function getAverageDuration(name: string): number {
  const filtered = metrics.filter(m => m.name === name)
  if (filtered.length === 0) return 0
  
  const total = filtered.reduce((sum, m) => sum + m.duration, 0)
  return total / filtered.length
}

/**
 * Get performance summary
 */
export function getPerformanceSummary() {
  const names = [...new Set(metrics.map(m => m.name))]
  
  return names.map(name => {
    const filtered = metrics.filter(m => m.name === name)
    const durations = filtered.map(m => m.duration)
    
    return {
      name,
      count: filtered.length,
      average: durations.reduce((sum, d) => sum + d, 0) / durations.length,
      min: Math.min(...durations),
      max: Math.max(...durations),
      latest: filtered[filtered.length - 1]?.duration || 0
    }
  })
}

/**
 * Clear all metrics
 */
export function clearMetrics() {
  metrics.length = 0
}

/**
 * Middleware to track API route performance
 */
export function withPerformanceTracking<T extends (...args: any[]) => Promise<any>>(
  name: string,
  handler: T
): T {
  return (async (...args: any[]) => {
    const endTimer = startTimer(name)
    
    try {
      const result = await handler(...args)
      endTimer({ success: true })
      return result
    } catch (error) {
      endTimer({ success: false, error: String(error) })
      throw error
    }
  }) as T
}

/**
 * Higher-order function to measure async operations
 */
export async function measureAsync<T>(
  name: string,
  fn: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const endTimer = startTimer(name)
  
  try {
    const result = await fn()
    endTimer({ ...metadata, success: true })
    return result
  } catch (error) {
    endTimer({ ...metadata, success: false, error: String(error) })
    throw error
  }
}

/**
 * Log performance summary to console
 */
export function logPerformanceSummary() {
  const summary = getPerformanceSummary()
  
  if (summary.length === 0) {
    console.log('📊 No performance metrics recorded yet')
    return
  }
  
  console.log('📊 Performance Summary:')
  console.table(
    summary.map(s => ({
      Operation: s.name,
      Count: s.count,
      'Avg (ms)': s.average.toFixed(2),
      'Min (ms)': s.min.toFixed(2),
      'Max (ms)': s.max.toFixed(2),
      'Latest (ms)': s.latest.toFixed(2)
    }))
  )
}

/**
 * Performance monitoring for server components
 */
export class PerformanceMonitor {
  private timers = new Map<string, number>()

  start(name: string) {
    this.timers.set(name, performance.now())
  }

  end(name: string, metadata?: Record<string, any>) {
    const start = this.timers.get(name)
    if (!start) {
      console.warn(`No timer found for ${name}`)
      return
    }

    const duration = performance.now() - start
    recordMetric({
      name,
      duration,
      timestamp: new Date().toISOString(),
      metadata
    })

    this.timers.delete(name)
    return duration
  }
}
