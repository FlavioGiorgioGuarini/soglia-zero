// Node 24+. Stub only the puzzle style import for the headless logic check.
import {paths,verify} from './solve.mjs'
async function auditPuzzles() {
  const {default: assert} = await import('node:assert/strict')
  const {registerHooks} = await import('node:module')
  const source = new URL('../src/puzzles.ts',import.meta.url)
  const hooks = registerHooks({
    resolve(id,context,next) {
      if (id === './puzzles.css' && context.parentURL === source.href)
        return { shortCircuit:true, url:'data:text/javascript,' }
      return next(id,context)
    }
  })
  let model
  try { model = await import(source.href) }
  finally { hooks.deregister() }
  const {programs,clues} = model
  assert.equal(programs.length,14)
  assert.equal(clues.length,14)
  let states=0, transitions=0
  for (const [i,p] of programs.entries()) {
    const route = [...p.initial]
    assert(!p.passed(route),p.title)
    assert.equal(verify.has(i+1),!!p.verify,p.title)
    assert.equal(clues[i].length,3,p.title)
    assert(clues[i].every(s=>s.length>0 && s.length<=65),p.title)
    for (const key of paths[i]) {
      assert(p.draw(route).includes(`data-pick="${key}"`),p.title)
      assert(!p.play(route,key),p.title)
    }
    assert(p.passed(route),p.title)
    // Traverse all reachable arrangements until the first winning state on each branch.
    const queue=[[...p.initial]], seen=new Set()
    let wins=0
    for (const value of queue) {
      const id=value.join(',')
      if (seen.has(id)) continue
      seen.add(id)
      assert(seen.size<12000,`Unbounded puzzle: ${p.title}`)
      if (p.passed(value)) { wins++; continue }
      const html=p.draw(value)
      assert(!html.includes('undefined') && !html.includes('NaN'),p.title)
      const keys=[...html.matchAll(/data-pick="(\d+)"/g)].map(m=>Number(m[1]))
      assert(keys.length>0,p.title)
      for (const key of keys) {
        const next=[...value]
        p.play(next,key)
        assert(next.every(Number.isFinite),p.title)
        if (!seen.has(next.join(','))) queue.push(next)
        transitions++
      }
    }
    assert(wins>0,p.title)
    states+=seen.size
  }
  return {puzzles:programs.length,states,transitions}
}
console.log(await auditPuzzles())
