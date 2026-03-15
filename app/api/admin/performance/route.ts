import { NextResponse } from 'next/server';
import { getPerformanceSummary, getMetrics, clearMetrics } from '@/lib/performance';

/**
 * GET /api/admin/performance - Get performance metrics
 */
export async function GET() {
  try {
    const summary = getPerformanceSummary();
    const allMetrics = getMetrics();
    
    return NextResponse.json({
      summary,
      recentMetrics: allMetrics.slice(-20), // Last 20 metrics
      totalMetrics: allMetrics.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get performance metrics' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/performance - Clear metrics
 */
export async function DELETE() {
  try {
    clearMetrics();
    return NextResponse.json({ success: true, message: 'Metrics cleared' });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to clear metrics' },
      { status: 500 }
    );
  }
}
