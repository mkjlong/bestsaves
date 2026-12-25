// Writes LOOKUP.js from a JSON file of the form {"TTOISZTLJ": ["___TTT____...", ...], ...}:
//   node build-lookup.mjs lookup.json
// The first two pieces of each queue are what is left of the first bag, the other seven are the second bag.
//
// Most queues share their setups with others, so LOOKUP.js stores
//   SETUPS: every setup once
//   LISTS:  every combination of setups once, as positions in SETUPS
//   QUEUES: for each first pair, one entry for each order of the second bag, as positions in LISTS, where empty means no setup
// Numbers are in base 36, and find-setups.js puts them back together.
import fs from 'node:fs'

const PIECES = 'TIJLOSZ'

export function orders(pieces = PIECES) {
    if (pieces.length < 2) return [pieces]
    return [...pieces].flatMap(piece => orders(pieces.replace(piece, '')).map(rest => piece + rest))
}

export function build(lookup) {
    const setups = new Map(), lists = new Map(), pairs = new Set()
    const position = (map, key) => {
        if (!map.has(key)) map.set(key, map.size)
        return map.get(key).toString(36)
    }
    for (const queue in lookup) pairs.add(queue.slice(0, 2))
    const queues = {}
    let used = 0
    for (const pair of pairs) {
        queues[pair] = orders().map(bag => {
            const list = lookup[pair + bag]
            if (!list) return ''
            used++
            return position(lists, list.map(setup => position(setups, setup)).join(' '))
        }).join(',')
    }
    if (used != Object.keys(lookup).length) throw new Error('some queues are not two pieces and a full bag')
    return `// Made by build-lookup.mjs
const SETUPS = ${JSON.stringify([...setups.keys()].join(','))}.split(',')
const LISTS = ${JSON.stringify([...lists.keys()].join(','))}.split(',')
const QUEUES = ${JSON.stringify(queues, null, 0)}
`
}

if (import.meta.filename == fs.realpathSync(process.argv[1]))
    fs.writeFileSync(new URL('LOOKUP.js', import.meta.url), build(JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))))
