// Reads the tables in LOOKUP.js, which build-lookup.mjs explains.

const BAG_ORDERS = [""];
for (let i = 0; i < 7; i++) {
    // each order so far, followed by each piece it does not have yet
    BAG_ORDERS.push(...BAG_ORDERS.splice(0).flatMap(order => [..."TIJLOSZ"].filter(p => !order.includes(p)).map(p => order + p)));
}
const BAG_POSITION = new Map(BAG_ORDERS.map((order, i) => [order, i]));

for (const pair in QUEUES) QUEUES[pair] = QUEUES[pair].split(",");

function listAt(position) {
    return LISTS[parseInt(position, 36)].split(" ");
}

// The setups that are bestsaves for a queue of two pieces and a full bag.
function setupsFor(queue) {
    const list = QUEUES[queue.slice(0, 2)]?.[BAG_POSITION.get(queue.slice(2))];
    return list ? listAt(list).map(position => SETUPS[parseInt(position, 36)]) : [];
}

// The queues that a setup is a bestsave for.
function queuesFor(setup) {
    const position = SETUPS.indexOf(setup).toString(36);
    const lists = new Set();
    LISTS.forEach((list, i) => {
        if (list.split(" ").includes(position)) lists.add(i.toString(36));
    });
    return Object.keys(QUEUES).flatMap(pair =>
        BAG_ORDERS.filter((_, i) => lists.has(QUEUES[pair][i])).map(order => pair + order));
}
