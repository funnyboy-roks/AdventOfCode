import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';

await readEx();
await read();

/** @type string **/
let data;

// 00:25:06
const partOne = () => {
    const conns = data.lines().map(l => {
        const [a, b] = l.split('-')
        return[+a, b.split(',')]}
    );
    const graph = {};
    for (const [from, to] of conns) {
        if (graph[from]) {
            graph[from].push(...to);
        } else {
            graph[from] = [...to];
        }

        for (const t of to) {
            if (graph[t]) {
                graph[t].push(from);
            } else {
                graph[t] = [from];
            }
        }
    }

    const dists = {};

    const corners = Object.entries(graph).filter(e => e[1].length === 2).map(k => k[0]);
    let stack = new Set(corners);
    let current = 0;
    for (let i = 0; i < 100; ++i) {
        let new_stack = new Set();
        for (const i of stack) {
            for (const n of graph[i].filter(n => dists[n] === undefined || dists[n] > current)) {
                new_stack.add(n);
            }
            dists[i] = current;
        }
        stack = new_stack;
        current += 1;
    }

    console.log(+Object.entries(dists).sortByKey(a => a[1]).reverse()[0][0]);
};

// 02:04:05
// Absolutely awful.  I ended up doing it semi-manually with desmos and came back to add this hacky solution
const partTwo = () => {
    const conns = data.lines().map(l => {
        const [a, b] = l.split('-')
        return[+a, b.split(',').nums()]}
    );
    const graph = {};
    for (const [from, to] of conns) {
        if (graph[from]) {
            graph[from].push(...to);
        } else {
            graph[from] = [...to];
        }

        for (const t of to) {
            if (graph[t]) {
                graph[t].push(from);
            } else {
                graph[t] = [from];
            }
        }
    }

    const coords = debug
        ? { '1': new Vec(11, 20), '2': new Vec(10, 22), '3': new Vec(12, 20) }
        : { '1': new Vec(47, 30), '2': new Vec(29, 59), '3': new Vec(56, 35) };
    // 47+6, 30+22 // 53,52

    const intersection = (a, b) => {
        return [...a].filter(a => [...b].includes(a))
    };

    const get_straight = (current, next) => {
        const nn = graph[next].filter(nn => nn !== next && nn !== current);
        return nn.filter(nn => !intersection(graph[current], graph[nn]).filter(nnn => nnn !== next).length)[0];
    };

    const get_turns = (current, next) => {
        const nn = graph[next].filter(nn => nn !== next && nn !== current);
        return nn.filter(nn => intersection(graph[current], graph[nn]).filter(nnn => nnn !== next).length);
    };

    const step = (current, n, dstraight = 1) => {
        const turns = get_turns(current, n);
        const straight = get_straight(current, n);
        return [
            {
                dstraight,
                turns: turns.flatMap(t => {
                    let dturn = 1;
                    let out = [{ id: t, dturn }];
                    let current = n;
                    let next = t;
                    let s;
                    while (s = get_straight(current, next)) {
                        out.push({ id: s, dturn: ++dturn });
                        current = next;
                        next = s;
                    }
                    return out;
                }).concat([{ id: n, dturn: 0 }])
            },
            ...(straight ? step(n, straight, dstraight + 1) : []),
        ]
    };

    const x = (current) => {
        let candidates = new Set();
        console.log(graph[current])

        const n0 = graph[current][0];
        const n1 = get_straight(n0, current);

        for (const n of [n0, n1]) {
            console.log(n);
            const turns = get_turns(current, n);
            const straight = get_straight(current, n);
            console.log({ current, n, turns, straight });

            const relative = step(current, n, 1);

            // console.log('relative', relative);

            const delta_1 = coords[1].sub(coords[current]);
            const delta_2 = coords[2].sub(coords[current]);
            const delta_3 = coords[3].sub(coords[current]);

            console.debug('rel', relative);

            const correct = (pt, delta) => {
                let dx, dy;
                if (pt.x === Math.abs(delta.x) && pt.y === Math.abs(delta.y)) {
                    dx = delta.x / pt.x;
                    dy = delta.y / pt.y;
                    console.log('correct order', {dx, dy});
                } else {
                    const t = pt.y;
                    pt.y = pt.x;
                    pt.x = t;
                    dx = delta.y / pt.x;
                    dy = delta.x / pt.y;
                    console.log('flipped order', {dx, dy});
                }

                pt.x *= dx || 0;
                pt.y *= dy || 0;
            };

            let p1 = relative.map(x => [x.dstraight, x.turns.filter(t => t.id == 1)]).find(a => a[1].length);
            if (p1) {
                p1 = new Vec(p1[0], p1[1][0].dturn);
                correct(p1, delta_1);
            }

            let p2 = relative.map(x => [x.dstraight, x.turns.filter(t => t.id == 2)]).find(a => a[1].length);
            if (p2) {
                p2 = new Vec(p2[0], p2[1][0].dturn);
                correct(p2, delta_2);
            }

            let p3 = relative.map(x => [x.dstraight, x.turns.filter(t => t.id == 3)]).find(a => a[1].length);
            if (p3) {
                p3 = new Vec(p3[0], p3[1][0].dturn);
                correct(p3, delta_3);
            }

            let p2026 = relative.map(x => [x.dstraight, x.turns.filter(t => t.id == (debug ? 7 : 2026))]).find(a => a[1].length);
            if (p2026) {
                p2026 = new Vec(p2026[0], p2026[1][0].dturn).map(Math.abs);

            const pt = coords[current];

            [
                pt.add(new Vec(p2026.x, p2026.y)),
                pt.add(new Vec(p2026.x, -p2026.y)),
                pt.add(new Vec(-p2026.x, p2026.y)),
                pt.add(new Vec(-p2026.x, -p2026.y)),
                pt.add(new Vec(p2026.y, p2026.x)),
                pt.add(new Vec(p2026.y, -p2026.x)),
                pt.add(new Vec(-p2026.y, p2026.x)),
                pt.add(new Vec(-p2026.y, -p2026.x)),
            ].map(x => x.toString()).forEach(p => candidates.add(p));
            }
            console.log({ current, p1, p2, p3, p2026 });

            console.log({ delta_1, delta_2, delta_3 });
            console.log('\n\n');
        }
        return candidates;
    };
    const c1 = x(1);
    const c2 = x(2);
    const c3 = x(3);
    const cap = intersection(intersection(c1, c2), c3);
    console.log({c1, c2, c3});
    console.log(cap[0]);
};

if (Deno.args[0]) {
	console.log('Sample Data:');
	data = await readEx();
    console.log(data.lines().map(l => '    ' + l).join`\n`)
} else {
	console.log('Real Data');
	data = await read();
}
console.log('Output:');
time(partOne);
time(partTwo);
