/**
 * hair.js
 * Peinados. La base es una sola superficie que nace en la coronilla, sigue la
 * cabeza y termina en la línea del pelo; si el peinado es largo, cae como cortina.
 * Cada estilo solo define dónde termina el pelo en cada ángulo y cuánto cuelga.
 */
import * as THREE from "three";
import { ball, cone, group, matte, mesh, ring } from "./kit.js";

const RAD = Math.PI / 180;
const smooth = (t) => t * t * (3 - 2 * t);

/** Interpola suave entre pares [ángulo, valor]. */
const curve = (stops, x) => {
    const next = stops.findIndex(([at]) => at >= x);
    if (next === 0) return stops[0][1];
    if (next < 0) return stops.at(-1)[1];
    const [x0, v0] = stops[next - 1];
    const [x1, v1] = stops[next];
    return v0 + (v1 - v0) * smooth((x - x0) / (x1 - x0));
};

/**
 * edge:  pares [ángulo desde la nariz, hasta dónde baja el pelo], en grados desde la coronilla
 * drop:  pares [ángulo, largo que cuelga]
 * locks: cantidad de mechones; tips: cuánto se marcan en las puntas; sweep: flequillo de costado
 */
const scalp = (hair, { edge, drop = [[0, 0]], locks = 22, tips = 7, sweep = 0, volume = 1.09, taper = 0.12 }) => {
    const columns = 200;
    const rows = 44;
    const positions = [];
    const indices = [];

    for (let c = 0; c <= columns; c++) {
        const angle = (c / columns) * 360 - 180;
        const side = Math.abs(angle);
        const front = Math.max(0, 1 - side / 70);
        // Cada mechón es un arco: 1 en el centro y 0 en la separación
        const lock = Math.abs(Math.cos((angle + sweep * 5) * RAD * locks * 0.5));
        const end = (curve(edge, side) + (lock - 0.6) * tips - sweep * front * (angle / 70) * 14) * RAD;
        const length = curve(drop, side) * (0.94 + lock * 0.08);
        const arc = Math.min(end, 98 * RAD);
        const under = end - arc;

        for (let r = 0; r <= rows; r++) {
            // La última fila vuelve hacia adentro: da espesor al borde
            const isLip = r === rows;
            const t = Math.min(1, r / (rows - 1));
            const total = arc + under + length * 2;
            const walked = t * total;
            const polar = Math.min(walked, length > 0.01 ? arc : arc + under);
            const hang = length > 0.01 ? Math.max(0, walked - arc) / (total - arc || 1) * (length + under * 0.45) : 0;

            const groove = 1 - (1 - lock) ** 2 * 0.05 * smooth(Math.min(1, t * 1.6));
            const rim = isLip ? 0.93 : 1 - 0.028 * Math.max(0, t - 0.86) / 0.14;
            const scale = volume * groove * rim * (1 - taper * Math.min(1, hang));
            const swirl = (angle - sweep * 16 * t * front) * RAD;
            positions.push(
                Math.sin(polar) * Math.sin(swirl) * 0.488 * scale,
                Math.cos(polar) * 0.478 * volume * (isLip && !hang ? 0.95 : 1) - hang,
                Math.sin(polar) * Math.cos(swirl) * 0.468 * scale - 0.006
            );
        }
    }
    const stride = rows + 1;
    for (let c = 0; c < columns; c++) {
        for (let r = 0; r < rows; r++) {
            const i = c * stride + r;
            indices.push(i, i + 1, i + stride, i + 1, i + stride + 1, i + stride);
        }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    // Une la costura de la nuca
    const normal = geometry.attributes.normal;
    for (let r = 0; r <= rows; r++) {
        const [a, b] = [r, columns * stride + r];
        const n = new THREE.Vector3().fromBufferAttribute(normal, a).add(new THREE.Vector3().fromBufferAttribute(normal, b)).normalize();
        normal.setXYZ(a, n.x, n.y, n.z);
        normal.setXYZ(b, n.x, n.y, n.z);
    }
    return mesh(geometry, hair);
};

// Líneas del pelo: frente, sien, sobre la oreja y nuca
const SHORT = [[0, 66], [45, 70], [62, 98], [74, 100], [84, 80], [100, 82], [118, 118], [180, 122]];
const PULLED_BACK = [[0, 58], [40, 64], [62, 92], [74, 96], [84, 80], [100, 82], [120, 116], [180, 120]];
const COVERED = [[0, 67], [44, 70], [60, 96], [180, 98]];

/** Trenza o coleta: cadena de esferas que se achican siguiendo una curva. */
const chain = (hair, points, from, to) => points.map((at, i) => {
    const r = from + ((to - from) * i) / (points.length - 1);
    return ball(hair, { at, size: [r, r * 1.12, r] });
});

const STYLES = {
    "hair-none": () => [],

    "hair-short": (hair) => [scalp(hair, { edge: SHORT, sweep: 1 })],

    "hair-quiff": (hair, { hat }) => [
        scalp(hair, { edge: PULLED_BACK, tips: 3, locks: 26, volume: 1.07 }),
        ...(hat ? [] : [
            ball(hair, { at: [0.02, 0.4, 0.22], turn: [-0.3, 0, 0.08], size: [0.36, 0.17, 0.25] }),
            ball(hair, { at: [0.12, 0.49, 0.17], turn: [-0.4, 0.1, -0.25], size: [0.28, 0.13, 0.26] }),
            ball(hair, { at: [-0.18, 0.43, 0.18], turn: [-0.35, -0.2, 0.4], size: [0.2, 0.13, 0.23] }),
        ]),
    ],

    "hair-spiky": (hair, { hat }) => [
        scalp(hair, { edge: SHORT, tips: 13, locks: 18 }),
        ...(hat ? [] : [
            [0, 0.6, 0.14, 0.4, 0], [0.24, 0.54, 0.1, 0.3, -0.5], [-0.24, 0.54, 0.1, 0.3, 0.5],
            [0.13, 0.6, -0.14, -0.3, -0.25], [-0.13, 0.6, -0.14, -0.3, 0.25], [0.42, 0.36, -0.06, -0.15, -1],
            [-0.42, 0.36, -0.06, -0.15, 1], [0.21, 0.42, -0.4, -1, -0.4], [-0.21, 0.42, -0.4, -1, 0.4], [0, 0.18, -0.54, -1.5, 0],
        ].map(([x, y, z, rx, rz]) => cone(0.17, 0.36, hair, { at: [x, y, z], turn: [rx, 0, rz] }, 24))),
    ],

    "hair-curly": (hair, { hat }) => {
        const curls = [];
        for (let i = 0; i < 230; i++) {
            const y = 1 - (i / 229) * 2;
            const r = Math.sqrt(1 - y * y);
            const a = i * 2.39996;
            const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
            // Solo donde nace el pelo: arriba, atrás y a los lados
            if (0.7 * y - 0.72 * z < -0.2 || y < -0.6 || (hat && y > 0)) continue;
            const wobble = 0.93 + 0.1 * Math.sin(i * 12.9);
            const reach = (hat ? 0.5 : 0.57) * wobble;
            curls.push(ball(hair, { at: [x * reach, y * reach + 0.04, z * reach - 0.02], size: 0.098 * wobble }));
        }
        return [scalp(hair, { edge: SHORT }), ...curls];
    },

    "hair-bob": (hair) => [scalp(hair, { edge: COVERED, drop: [[0, 0], [48, 0], [62, 0.3], [180, 0.36]], locks: 24, volume: 1.14, taper: -0.02 })],

    "hair-long": (hair) => [scalp(hair, { edge: COVERED, drop: [[0, 0], [48, 0], [62, 0.42], [100, 0.55], [135, 0.86], [180, 0.92]], sweep: 0.8, locks: 24, volume: 1.135, taper: 0.22 })],

    "hair-ponytail": (hair, { tie, sway }) => [
        scalp(hair, { edge: SHORT, sweep: -1 }),
        ring(0.09, 0.035, tie, { at: [0, 0.43, -0.36], turn: [0.75, 0, 0] }),
        sway(group(chain(hair, [[0.01, 0.08, -0.07], [0.04, 0.1, -0.17], [0.08, 0.05, -0.26], [0.12, -0.04, -0.32], [0.15, -0.15, -0.35], [0.17, -0.27, -0.35], [0.18, -0.39, -0.33], [0.18, -0.5, -0.3], [0.17, -0.6, -0.26]], 0.16, 0.05), { at: [0, 0.43, -0.36] })),
    ],

    "hair-bun": (hair, { tie, hat }) => [
        scalp(hair, { edge: PULLED_BACK, tips: 3, locks: 30 }),
        ...(hat
            ? [ball(hair, { at: [0, -0.18, -0.5], size: 0.16 })]
            : [ring(0.13, 0.035, tie, { at: [0, 0.52, -0.13], turn: [Math.PI / 2 - 0.25, 0, 0] }), ball(hair, { at: [0, 0.65, -0.165], size: [0.215, 0.195, 0.215] })]),
    ],

    "hair-braids": (hair, { tie }) => [
        scalp(hair, { edge: [[0, 68], [48, 72], [64, 104], [120, 108], [180, 118]], locks: 24 }),
        ...[-1, 1].flatMap(s => [
            ...chain(hair, [[s * 0.47, -0.17, 0.02], [s * 0.5, -0.29, 0.06], [s * 0.5, -0.41, 0.1], [s * 0.48, -0.53, 0.14], [s * 0.46, -0.64, 0.17]], 0.1, 0.078),
            ring(0.056, 0.024, tie, { at: [s * 0.45, -0.715, 0.19], turn: [Math.PI / 2, 0, 0] }),
            ball(hair, { at: [s * 0.445, -0.78, 0.2], size: [0.05, 0.075, 0.05] }),
        ]),
    ],
};

export const HAIR_IDS = Object.keys(STYLES);

export const addHair = (rig, id, hex, hasHat) => {
    const hair = matte(hex, { roughness: 0.5, side: THREE.DoubleSide });
    rig.head.add(group(STYLES[id](hair, {
        hat: hasHat,
        tie: matte("#ef7fae"),
        sway: (part) => {
            rig.animations.push(t => { part.rotation.z = Math.sin(t * 1.8) * 0.07; });
            return part;
        },
    })));
};
