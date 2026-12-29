// Externally observable controls only. Never imported by the game bundle.
export const paths = [
  [1,2,0],
  [0,0,1,2,3],
  [4,5,6,10,11,7,3],
  [2,0,1],
  [1,3],
  [0,1,1,3,2,3],
  [5,5,5,0,0,1],
  [0,1,2],
  [7],
  [0,2],
  [0,3,4,7],
  [0,3,3,2],
  [0,4,1,5,2,3],
  [2,3,5],
  [1,7,3,5],
]
export const verify = new Set([2,5,6,7,8,9,10,11,15])
export async function solve(page, chapter) {
  const panel = page.locator(`.pzl[data-chapter="${chapter}"]`)
  await panel.waitFor({state:'visible'})
  const hit = async list => {
    for (const n of list) await panel.locator(`[data-pick="${n}"]`).click()
  }
  if (chapter === 1) {
    await hit([0,2,1])
    await panel.locator('.pzl-error').waitFor({state:'visible'})
    await panel.locator('[data-do="hint"]').click()
    await panel.locator('[data-do="reset"]').click()
  }
  await hit(paths[chapter-1])
  if (verify.has(chapter)) await panel.locator('[data-do="verify"]').click()
}
