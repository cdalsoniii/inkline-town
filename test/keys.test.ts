import assert from "node:assert/strict"
import { test } from "node:test"
import { bindKeys } from "../src/ui/dom/keys.ts"
import { blankInteraction } from "../src/view/contracts.ts"

test("browser shortcuts, composition, and repeat keys do not change the town controls", (context) => {
  const target = new EventTarget()
  for (const [name, value] of Object.entries({ window: target, HTMLElement: class {}, HTMLButtonElement: class {} })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    context.after(() => {
      if (previous) Object.defineProperty(globalThis, name, previous)
      else Reflect.deleteProperty(globalThis, name)
    })
  }
  const actions: Array<string> = []
  const keys = bindKeys(blankInteraction(), { escape: () => false, blocked: () => false }, () => {}, {
    choose: (tool) => actions.push(tool),
    toggleMenu: (menu) => actions.push(menu),
    setSpeed: (speed) => actions.push(String(speed)),
    togglePause: () => actions.push("pause"),
    setView: (view) => actions.push(view),
    refreshTools: () => {}
  })
  context.after(() => keys.dispose())
  const press = (key: string, fields: Record<string, boolean | string> = {}) => {
    const event = Object.assign(new Event("keydown", { cancelable: true }), { key }, fields)
    target.dispatchEvent(event)
    return event.defaultPrevented
  }
  assert.equal(press("p", { ctrlKey: true }), false)
  assert.equal(press("r", { metaKey: true }), false)
  assert.equal(press("a", { altKey: true }), false)
  press("b", { isComposing: true })
  keys.frame()
  assert.deepEqual(actions, [])
  assert.equal(press(" ", { code: "Space" }), true)
  press("R")
  press("3")
  keys.frame()
  assert.deepEqual(actions, ["pause", "4", "road"])
  press(" ", { code: "Space", repeat: true })
  keys.frame()
  assert.deepEqual(actions, ["pause", "4", "road"])
})
