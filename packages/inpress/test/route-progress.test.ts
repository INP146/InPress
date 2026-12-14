import assert from 'node:assert/strict'
import test from 'node:test'
import {
  finishRouteProgress,
  routeProgressPhase,
  startRouteProgress
} from '../src/route-progress'

test('tracks concurrent routes and completes before becoming idle', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  startRouteProgress('/guide')
  startRouteProgress('/api')
  assert.equal(routeProgressPhase.value, 'loading')

  finishRouteProgress('/guide')
  assert.equal(routeProgressPhase.value, 'loading')

  finishRouteProgress('/api')
  t.mock.timers.tick(119)
  assert.equal(routeProgressPhase.value, 'loading')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')

  t.mock.timers.tick(319)
  assert.equal(routeProgressPhase.value, 'finishing')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'idle')
})

test('keeps the original loading start time when another route overlaps', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  startRouteProgress('/guide')
  t.mock.timers.tick(80)
  startRouteProgress('/api')
  finishRouteProgress('/guide')
  finishRouteProgress('/api')

  t.mock.timers.tick(39)
  assert.equal(routeProgressPhase.value, 'loading')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')
  t.mock.timers.tick(320)
  assert.equal(routeProgressPhase.value, 'idle')
})

test('does not add another loading delay after a slow navigation', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  startRouteProgress('/guide')
  t.mock.timers.tick(500)
  assert.equal(routeProgressPhase.value, 'loading')

  finishRouteProgress('/guide')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')

  t.mock.timers.tick(320)
  assert.equal(routeProgressPhase.value, 'idle')
})

test('waits for duplicate starts of the same route to finish', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  startRouteProgress('/guide')
  startRouteProgress('/guide')

  finishRouteProgress('/guide')
  t.mock.timers.tick(120)
  assert.equal(routeProgressPhase.value, 'loading')

  finishRouteProgress('/guide')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')

  t.mock.timers.tick(320)
  assert.equal(routeProgressPhase.value, 'idle')
})

test('restarting while finishing cancels the previous idle reset', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  startRouteProgress('/guide')
  finishRouteProgress('/guide')
  t.mock.timers.tick(120)
  assert.equal(routeProgressPhase.value, 'finishing')

  t.mock.timers.tick(100)
  startRouteProgress('/config')
  finishRouteProgress('/config')
  assert.equal(routeProgressPhase.value, 'loading')

  t.mock.timers.tick(119)
  assert.equal(routeProgressPhase.value, 'loading')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')

  // The previous route's reset would fire here without cancellation.
  t.mock.timers.tick(100)
  assert.equal(routeProgressPhase.value, 'finishing')
  t.mock.timers.tick(219)
  assert.equal(routeProgressPhase.value, 'finishing')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'idle')
})

test('ignores unmatched completions and cancels a pending finish', (t) => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })

  finishRouteProgress('/same-page#heading')
  assert.equal(routeProgressPhase.value, 'idle')

  startRouteProgress('/guide')
  finishRouteProgress('/guide')
  startRouteProgress('/config')

  t.mock.timers.tick(120)
  assert.equal(routeProgressPhase.value, 'loading')

  finishRouteProgress('/config')
  t.mock.timers.tick(1)
  assert.equal(routeProgressPhase.value, 'finishing')

  t.mock.timers.tick(320)
  assert.equal(routeProgressPhase.value, 'idle')
})
