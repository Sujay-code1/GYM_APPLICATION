/**
 * Performance Monitoring & Analytics
 * Tracks API response times, component render performance, etc.
 */

const metrics = {
  apiCalls: [],
  componentRenders: [],
  totalTime: 0,
};

/**
 * Track API call performance
 */
export function trackApiCall(endpoint, duration, status = 200) {
  const metric = {
    endpoint,
    duration,
    status,
    timestamp: new Date().toISOString(),
  };

  metrics.apiCalls.push(metric);

  // Log slow requests (> 1000ms)
  if (duration > 1000) {
    console.warn(`⚠️ Slow API call: ${endpoint} (${duration}ms)`);
  }

  // Keep only last 100 calls
  if (metrics.apiCalls.length > 100) {
    metrics.apiCalls.shift();
  }
}

/**
 * Get average API response time
 */
export function getAverageApiTime() {
  if (metrics.apiCalls.length === 0) return 0;
  const total = metrics.apiCalls.reduce((sum, m) => sum + m.duration, 0);
  return (total / metrics.apiCalls.length).toFixed(2);
}

/**
 * Get API performance summary
 */
export function getApiMetrics() {
  return {
    totalCalls: metrics.apiCalls.length,
    averageTime: getAverageApiTime(),
    slowestCall: metrics.apiCalls.length > 0 
      ? metrics.apiCalls.reduce((max, m) => m.duration > max.duration ? m : max)
      : null,
    fastest: metrics.apiCalls.length > 0 
      ? metrics.apiCalls.reduce((min, m) => m.duration < min.duration ? m : min)
      : null,
  };
}

/**
 * React hook for performance profiling
 */
export function usePerformanceMonitor(componentName) {
  const startTime = performance.now();

  return {
    recordMetric: (name) => {
      const duration = performance.now() - startTime;
      console.log(`📊 ${componentName} - ${name}: ${duration.toFixed(2)}ms`);
    },
  };
}

/**
 * Web Vitals tracking (LCP, FID, CLS)
 */
export function initWebVitals() {
  if ('web-vital' in window) {
    // CLS - Cumulative Layout Shift
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          console.log(`📈 CLS: ${entry.value}`);
        }
      }
    }).observe({ entryTypes: ['layout-shift'] });

    // LCP - Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entry = list.getEntries().pop();
      if (entry) {
        console.log(`📈 LCP: ${entry.renderTime || entry.loadTime}ms`);
      }
    }).observe({ entryTypes: ['largest-contentful-paint'] });
  }
}

/**
 * Log all collected metrics to console
 */
export function logMetrics() {
  console.group('📊 Performance Metrics');
  console.table(getApiMetrics());
  console.log('API Calls History:', metrics.apiCalls);
  console.groupEnd();
}

export default { trackApiCall, getAverageApiTime, getApiMetrics, usePerformanceMonitor, initWebVitals, logMetrics };
