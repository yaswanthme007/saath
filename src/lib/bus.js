// Stand-in for the network between Dadi's and Rahul's phones.
// Same interface could later sit on a WebSocket.
export function createBus({ delayMs = 600 } = {}) {
  const subs = { dadi: new Set(), rahul: new Set() }
  const travel = new Set()
  return {
    send(to, msg) {
      travel.forEach((fn) => fn({ to, msg, delayMs }))
      setTimeout(() => subs[to]?.forEach((fn) => fn(msg)), delayMs)
    },
    subscribe(who, fn) {
      subs[who].add(fn)
      return () => subs[who].delete(fn)
    },
    onTravel(fn) {
      travel.add(fn)
      return () => travel.delete(fn)
    },
  }
}
