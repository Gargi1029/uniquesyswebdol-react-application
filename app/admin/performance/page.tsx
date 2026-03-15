'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Activity, RefreshCw, Trash2, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface MetricSummary {
  name: string
  count: number
  average: number
  min: number
  max: number
  latest: number
}

interface PerformanceData {
  summary: MetricSummary[]
  recentMetrics: any[]
  totalMetrics: number
}

export default function PerformanceDashboard() {
  const [data, setData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const fetchMetrics = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/performance')
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      setMessage('Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  const clearMetrics = async () => {
    try {
      const response = await fetch('/api/admin/performance', { method: 'DELETE' })
      if (response.ok) {
        setMessage('Metrics cleared')
        setData(null)
        setTimeout(() => setMessage(''), 3000)
      }
    } catch (error) {
      setMessage('Failed to clear metrics')
    }
  }

  useEffect(() => {
    fetchMetrics()
  }, [])

  const getTrend = (metric: MetricSummary) => {
    if (metric.latest < metric.average * 0.9) return 'improving'
    if (metric.latest > metric.average * 1.1) return 'degrading'
    return 'stable'
  }

  return (
    <div className="container mx-auto py-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Activity className="h-8 w-8" style={{ color: '#00AEEF' }} />
            <div>
              <h1 className="text-3xl font-bold">Performance Monitoring</h1>
              <p className="text-muted-foreground">Track API response times and cache performance</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchMetrics} variant="outline" size="lg">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={clearMetrics} variant="outline" size="lg">
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: '#00AEEF' }} />
          <p className="text-muted-foreground">Loading metrics...</p>
        </div>
      ) : !data || data.summary.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No performance metrics recorded yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Metrics will appear here as you use the API routes
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Operations</p>
                    <p className="text-2xl font-bold">{data.totalMetrics}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unique Operations</p>
                    <p className="text-2xl font-bold">{data.summary.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Response Time</p>
                    <p className="text-2xl font-bold">
                      {(data.summary.reduce((sum, m) => sum + m.average, 0) / data.summary.length).toFixed(1)}ms
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Operation Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.summary.map((metric) => {
                  const trend = getTrend(metric)
                  const TrendIcon = trend === 'improving' ? TrendingDown : trend === 'degrading' ? TrendingUp : Minus
                  const trendColor = trend === 'improving' ? 'text-green-600' : trend === 'degrading' ? 'text-red-600' : 'text-gray-600'

                  return (
                    <div key={metric.name} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{metric.name}</p>
                            <TrendIcon className={`h-4 w-4 ${trendColor}`} />
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {metric.count} calls
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{metric.average.toFixed(1)}ms</p>
                          <p className="text-xs text-muted-foreground">average</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-gray-200">
                        <div>
                          <p className="text-xs text-muted-foreground">Min</p>
                          <p className="font-medium">{metric.min.toFixed(1)}ms</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Max</p>
                          <p className="font-medium">{metric.max.toFixed(1)}ms</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Latest</p>
                          <p className="font-medium">{metric.latest.toFixed(1)}ms</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Performance Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>✅ Operations under 100ms are considered fast</li>
                <li>⚠️ Operations over 100ms are logged as warnings</li>
                <li>📊 Cache hits should be faster than cache misses (look for "cached: true" metadata)</li>
                <li>🔄 Refresh this page regularly to see updated metrics</li>
                <li>🗑️ Clear metrics to start fresh tracking</li>
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
