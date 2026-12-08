import { read, readEx, time, debug, assert_eq } from './util.ts';
import Vec from './util/Vec.ts';
import './util/prototype-shenanigans.js';
import './types.d.ts';
import { init, killThreads } from 'npm:z3-solver';

const z3 = await init();
const { Solver, Real, And } = new z3.Context('main');

await readEx();
await read();

/** @type string **/
let data;

// 00:11:31
const partOne = () => {
    const points = {};
    for (const line of data.lines()) {
        const [name, pos] = line.split(' is ');
        if (pos.startsWith('at')) {
            const pt = pos.substring('at '.length);
            const at = new Vec(...pt.split(',').nums());
            points[name] = { type: 'at', at };
        } else if (pos.startsWith('between')) {
            const r = pos.substring('between '.length);
            const [a, b] = r.split(' and ');
            points[name] = { type: 'between', a, b };
        } else {
            const [deltas, point] = pos.split(' from ');
            const delta = new Vec(...deltas.split(',').nums());
            points[name] = { type: 'relative', delta, point };
        }
    }
    console.log(points);

    const deps = {};
    for (const p of Object.entries(points)) {
        console.assert(deps[p.name] === undefined);
        switch (p.type) {
            case 'at': {
                deps[p.name] = [];
            }; break;
            case 'between': {
                deps[p.name] = [p.a, p.b];
            }; break;
            case 'relative': {
                deps[p.name] = [p.point];
            }; break;
        }
    }
    console.log(deps);

    const resolved = {};
    const resolve = (pt) => {
        if (resolved[pt]) return resolved[pt];

        const p = points[pt];
        switch (p.type) {
            case 'at': return resolved[pt] = p.at;
            case 'between': {
                const a = resolve(p.a);
                const b = resolve(p.b);
                return resolved[pt] = a.add(b).div(2);
            }
            case 'relative': {
                const a = resolve(p.point);
                return resolved[pt] = a.add(p.delta);
            }
        }
    };

    const p = resolve('SHOVEL');
    console.log(p.toString());
};

// went to bed...
// Ended up "cheating" with a matrix solver rather than re-discovering linear
// algebra that I don't know
const partTwo = async () => {
    const solver = new Solver();
    for (const line of data.lines()) {
        const [name, pos] = line.split(' is ');
        if (pos.startsWith('at')) {
            const pt = pos.substring('at '.length);
            const at = new Vec(...pt.split(',').nums());
            solver.add(Real.const(name + '_x').eq(at.x))
            solver.add(Real.const(name + '_y').eq(at.y))
        } else if (pos.startsWith('between')) {
            const r = pos.substring('between '.length);
            const [a, b] = r.split(' and ');
            solver.add(Real.const(name + '_x').mul(2).eq(Real.const(`${a}_x`).add(Real.const(`${b}_x`))))
            solver.add(Real.const(name + '_y').mul(2).eq(Real.const(`${a}_y`).add(Real.const(`${b}_y`))))
        } else {
            const [deltas, point] = pos.split(' from ');
            const delta = new Vec(...deltas.split(',').nums());
            solver.add(Real.const(name + '_x').eq(Real.const(point + '_x').add(delta.x)))
            solver.add(Real.const(name + '_y').eq(Real.const(point + '_y').add(delta.y)))
        }
    }
    if (!await solver.check()) throw '?';
    const x = solver.model().eval(Real.const('X_x'), true).asNumber();
    const y = solver.model().eval(Real.const('X_y'), true).asNumber();
    console.log(`${x},${y}`);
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
