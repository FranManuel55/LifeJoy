/**
 * body.js
 * Los dos modelos base y su esqueleto. Las medidas de BODIES definen la silueta;
 * la ropa se genera a partir de ellas, por eso calza en ambos cuerpos.
 */
import * as THREE from "three";
import { ball, glossy, group, lathe, limb, matte, mesh, ring, shade, wire } from "./kit.js";

// torso: silueta de abajo hacia arriba, como [altura, radio]
const BODIES = {
    female: {
        torso: [[0.68, 0.2], [0.76, 0.245], [0.86, 0.232], [0.97, 0.188], [1.07, 0.2], [1.16, 0.222], [1.25, 0.195], [1.32, 0.11], [1.37, 0.078], [1.46, 0.076]],
        depth: 0.78, shoulder: [0.222, 1.225], arm: 0.06, hand: 0.072, armAngle: 0.2,
        hip: 0.112, thigh: 0.108, ankle: 0.07, head: [0.485, 0.47, 0.455],
    },
    male: {
        torso: [[0.68, 0.19], [0.76, 0.222], [0.86, 0.22], [0.97, 0.228], [1.07, 0.252], [1.16, 0.278], [1.25, 0.252], [1.32, 0.15], [1.37, 0.1], [1.46, 0.096]],
        depth: 0.74, shoulder: [0.285, 1.225], arm: 0.073, hand: 0.085, armAngle: 0.17,
        hip: 0.118, thigh: 0.112, ankle: 0.082, head: [0.49, 0.475, 0.46],
    },
};

export const HEAD_Y = 1.86;
export const LEG_LENGTH = 0.56;
const HIP_Y = 0.74;
const UPPER_ARM = 0.23;
const FOREARM = 0.2;

export const getDims = (body) => BODIES[body] || BODIES.female;

/** Radio del torso a una altura, suavizado entre los puntos de la silueta. */
export const torsoRadius = ({ torso }, y) => {
    const next = torso.findIndex(([height]) => height >= y);
    if (next === 0) return torso[0][1];
    if (next < 0) return torso.at(-1)[1];
    const [y0, r0] = torso[next - 1];
    const [y1, r1] = torso[next];
    const t = (y - y0) / (y1 - y0);
    return r0 + (r1 - r0) * t * t * (3 - 2 * t);
};

/** Capa que sigue la silueta del torso, separada `offset`. Con `gap` queda abierta adelante. */
export const torsoShell = (dims, from, to, offset, material, gap = 0) => {
    const steps = 28;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
        const y = from + ((to - from) * i) / steps;
        return [y, torsoRadius(dims, y) + offset];
    });
    // Dobladillo: el borde vuelve hacia adentro y la tela parece tener espesor
    points.unshift([from + 0.006, points[0][1] - 0.02]);
    points.push([to - 0.004, points.at(-1)[1] - 0.02]);
    return lathe(points, material, { size: [1, 1, dims.depth] }, gap / 2, Math.PI * 2 - gap);
};

/** Franja angosta sobre el frente del torso: corbatas, cierres, tiras. */
export const frontPanel = (dims, from, to, offset, material, halfAngle) => {
    const points = Array.from({ length: 21 }, (_, i) => {
        const y = from + ((to - from) * i) / 20;
        return [y, torsoRadius(dims, y) + offset];
    });
    return lathe(points, material, { size: [1, 1, dims.depth] }, -halfAngle, halfAngle * 2);
};

/** Esqueleto: articulaciones vacías donde se enganchan cuerpo, ropa y accesorios. */
export const createRig = (body) => {
    const dims = getDims(body);
    const makeArm = (side) => {
        const hand = group([], { at: [0, -FOREARM, 0] });
        const fore = group([hand], { at: [0, -UPPER_ARM, 0] });
        const upper = group([fore], { at: [side * dims.shoulder[0], dims.shoulder[1], 0], turn: [0, 0, side * dims.armAngle] });
        return { upper, fore, hand, side };
    };
    const makeLeg = (side) => {
        const foot = group([], { at: [0, -LEG_LENGTH, 0] });
        return { upper: group([foot], { at: [side * dims.hip, HIP_Y, 0] }), foot, side };
    };

    const arms = [makeArm(-1), makeArm(1)];
    const legs = [makeLeg(-1), makeLeg(1)];
    const head = group([], { at: [0, HEAD_Y, 0] });
    const torso = group([head, ...arms.map(a => a.upper)]);
    const root = group([torso, ...legs.map(l => l.upper)]);

    // animations: funciones (segundos) => void que se llaman en cada cuadro
    return { body, dims, root, torso, head, arms, legs, animations: [] };
};

/** Punto sobre la superficie de la cara. x e y van de -1 a 1. */
export const onFace = ({ head: [w, h, d] }, x, y, lift = 0) => {
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    return [x * w * (1 + lift), y * h * (1 + lift), z * d * (1 + lift)];
};

/** Esfera con la mitad inferior más fina (jaw < 0) o más cuadrada (jaw > 0). */
const headGeometry = (jaw) => {
    const geometry = new THREE.SphereGeometry(1, 72, 54);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
        const y = position.getY(i);
        if (y < 0) position.setX(i, position.getX(i) * (1 + jaw * Math.sin(Math.min(1, -y * 1.3) * Math.PI / 2)));
    }
    geometry.computeVertexNormals();
    return geometry;
};

export const addBody = (rig, skinHex, hairHex) => {
    const { dims, body, head, torso, arms, legs } = rig;
    const isFemale = body === "female";
    const skin = matte(skinHex, { roughness: 0.62 });

    torso.add(torsoShell(dims, 0.68, 1.46, 0, skin));
    arms.forEach(({ upper, fore, hand, side }) => {
        upper.add(limb(dims.arm, dims.arm * 0.9, UPPER_ARM, skin));
        fore.add(limb(dims.arm * 0.92, dims.arm * 0.82, FOREARM, skin));
        hand.add(
            ball(skin, { at: [0, -0.03, 0.005], size: [dims.hand * 0.82, dims.hand, dims.hand * 0.9] }),
            ball(skin, { at: [-side * 0.045, -0.015, 0.045], size: [0.026, 0.042, 0.028] })
        );
    });
    legs.forEach(({ upper }) => upper.add(limb(dims.thigh, dims.ankle, LEG_LENGTH, skin)));

    head.add(mesh(headGeometry(isFemale ? -0.07 : 0.05), skin, { size: dims.head }));
    [-1, 1].forEach(side => {
        head.add(ball(skin, { at: [side * dims.head[0] * 0.985, -0.06, -0.01], size: [0.05, 0.088, 0.066] }));
    });

    addFace(rig, skinHex, hairHex, isFemale);
};

const addFace = ({ dims, head, animations }, skinHex, hairHex, isFemale) => {
    const dark = glossy("#1d1822");
    const white = glossy("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.35 });
    const brow = matte(shade(hairHex, -0.2));
    const eyeSize = isFemale ? [0.056, 0.082, 0.03] : [0.05, 0.071, 0.028];

    const eyes = [-1, 1].map(side => {
        const eye = group([
            ball(dark, { size: eyeSize }),
            ball(white, { at: [0.017, 0.032, 0.024], size: [0.017, 0.021, 0.01] }),
            ball(white, { at: [-0.016, -0.03, 0.024], size: [0.009, 0.01, 0.007] }),
            isFemale && wire([[-side * 0.05, 0.062, 0.012], [side * 0.012, 0.09, 0.02], [side * 0.066, 0.062, 0.004], [side * 0.092, 0.083, -0.012]], 0.011, dark),
        ], { at: onFace(dims, side * 0.36, -0.1), turn: [0, side * 0.36, 0] });
        head.add(eye);

        const inner = onFace(dims, side * 0.24, isFemale ? 0.2 : 0.155, 0.012);
        const middle = onFace(dims, side * 0.38, isFemale ? 0.25 : 0.2, 0.012);
        const outer = onFace(dims, side * 0.53, isFemale ? 0.19 : 0.155, 0.012);
        head.add(wire([inner, middle, outer], isFemale ? 0.012 : 0.019, brow));

        head.add(ball(matte("#ff6f7d", { transparent: true, opacity: isFemale ? 0.34 : 0.2 }), {
            at: onFace(dims, side * 0.56, -0.36, -0.012), turn: [0, side * 0.6, 0], size: [0.07, 0.046, 0.022],
        }));
        return eye;
    });

    head.add(ball(matte(shade(skinHex, -0.07)), { at: [0, -0.115, 0.462], size: [0.031, 0.026, 0.026] }));
    head.add(ring(0.066, 0.0115, matte(isFemale ? "#b2394c" : "#7c3434"), {
        at: [0, -0.185, 0.434], turn: [0.16, 0, Math.PI + 0.35], size: [1, 0.8, 1],
    }, Math.PI - 0.7));

    // Parpadeo cada 4 segundos
    animations.push(t => {
        const phase = t % 4;
        const open = phase < 0.16 ? Math.abs(phase - 0.08) / 0.08 : 1;
        eyes.forEach(eye => { eye.scale.y = Math.max(0.08, open); });
    });
};
