/** accessories.js: sombreros, lentes, espalda, objetos de mano y mascotas. */
import * as THREE from "three";
import { onFace } from "./body.js";
import { GOLD, STEEL, ball, box, cloth, cone, glossy, glow, group, heartShape, lathe, limb, matte, mesh, metal, plate, polygon, ring, shade, starShape, tube, wire } from "./kit.js";

const HALF = Math.PI / 2;
const PAPER = "#f6f1e4";
const WOOD = "#8a5a34";

/** Media esfera que cubre el cabello. */
const dome = (radius, material, transform, amount = HALF) => (
    mesh(new THREE.SphereGeometry(radius, 40, 24, 0, Math.PI * 2, 0, amount), material, transform)
);

// ---------- Cabeza: el origen es el centro de la cabeza (radio 0.49, cabello 0.53) ----------
const tilted = (...children) => group(children, { at: [0, 0.13, -0.03], turn: [-0.14, 0, 0] });

const HEAD = {
    "head-cap": ({ head }, color) => {
        const fabric = cloth(color);
        head.add(tilted(
            dome(0.555, fabric, { size: [1, 0.92, 1] }),
            mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.045, 40, 1, false, -HALF, Math.PI), cloth(shade(color, -0.2)), { at: [0, 0.03, 0.42], turn: [0.42, 0, 0], size: [1.08, 1, 1.05] }),
            ball(cloth(shade(color, -0.2)), { at: [0, 0.515, 0], size: [0.045, 0.025, 0.045] }),
            plate(starShape(0.085, 0.04), 0.012, matte("#ffffff"), { at: [0, 0.24, 0.49], turn: [-0.45, 0, 0] }, 0.005)
        ));
    },
    "head-beanie": ({ head }, color) => {
        const knit = cloth(color);
        const ribs = Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return limb(0.036, 0.036, 0.1, cloth(shade(color, -0.12)), { at: [Math.sin(a) * 0.545, 0.1, Math.cos(a) * 0.545] });
        });
        head.add(tilted(dome(0.56, knit, { size: [1, 1.02, 1] }), ...ribs, ball(cloth(shade(color, 0.6)), { at: [0, 0.63, 0], size: 0.13 })));
    },
    "head-cat": ({ head }, color) => {
        const fur = matte(color);
        head.add(ring(0.535, 0.024, fur, { at: [0, 0.03, 0] }, Math.PI));
        [-1, 1].forEach(s => head.add(group([
            cone(0.15, 0.27, fur, { size: [1, 1, 0.55] }, 24),
            cone(0.09, 0.18, matte("#ff9fb8"), { at: [0, -0.02, 0.048], size: [1, 1, 0.45] }, 24),
        ], { at: [s * 0.3, 0.6, 0], turn: [0, 0, -s * 0.38] })));
    },
    "head-flowers": ({ head }) => {
        const petals = ["#ff8fb3", "#ffd15c", "#b48cf2", "#ffffff", "#ff7d6b"];
        const wreath = [ring(0.505, 0.022, matte("#4e9a57"), { turn: [HALF, 0, 0] })];
        for (let i = 0; i < 13; i++) {
            const a = (i / 13) * Math.PI * 2;
            const petal = matte(petals[i % petals.length]);
            wreath.push(group([
                ...Array.from({ length: 5 }, (_, p) => {
                    const b = (p / 5) * Math.PI * 2;
                    return ball(petal, { at: [Math.cos(b) * 0.045, Math.sin(b) * 0.045, 0], size: [0.036, 0.036, 0.018] });
                }),
                ball(matte("#ffc83d"), { at: [0, 0, 0.014], size: 0.026 }),
            ], { at: [Math.sin(a) * 0.525, i % 2 ? 0.02 : -0.012, Math.cos(a) * 0.525], turn: [0, a, 0], size: i % 2 ? 1 : 1.25 }));
        }
        head.add(group(wreath, { at: [0, 0.23, -0.05], turn: [-0.2, 0, 0] }));
    },
    "head-headphones": ({ head }, color) => {
        const shell = glossy(color);
        head.add(ring(0.565, 0.034, matte("#2b2f3a"), { at: [0, -0.01, 0] }, Math.PI));
        [-1, 1].forEach(s => head.add(
            tube(0.15, 0.16, 0.1, shell, { at: [s * 0.565, -0.04, 0], turn: [0, 0, HALF] }),
            ring(0.125, 0.038, matte("#2b2f3a"), { at: [s * 0.51, -0.04, 0], turn: [0, HALF, 0] }),
            tube(0.07, 0.07, 0.012, matte(shade(color, 0.6)), { at: [s * 0.62, -0.04, 0], turn: [0, 0, HALF] })
        ));
    },
    "head-wizard": ({ head }, color) => {
        const fabric = cloth(color);
        const gold = metal(GOLD, { roughness: 0.4 });
        const stars = [[0.1, 0.31, 0.425], [-0.5, 0.42, 0.36], [0.55, 0.55, 0.285]].map(([a, y, r], i) => (
            plate(starShape(0.075 - i * 0.01, 0.034), 0.01, gold, { at: [Math.sin(a) * r, y + 0.06, Math.cos(a) * r], turn: [-0.5, a, 0] }, 0.004)
        ));
        head.add(tilted(
            lathe([[0.03, 0.53], [0.0, 0.8], [0.02, 0.81], [0.055, 0.53], [0.2, 0.47], [0.4, 0.35], [0.58, 0.23], [0.74, 0.1]], fabric, { at: [0, 0.06, 0] }),
            limb(0.112, 0.03, 0.27, fabric, { at: [0, 0.79, 0], turn: [0.2, 0, 2.05] }),
            lathe([[0.075, 0.54], [0.17, 0.5]], gold, { at: [0, 0.06, 0] }),
            ...stars
        ));
    },
    // Inclinado hacia adelante para que se vea la tapa cuadrada
    "head-graduate": ({ head }) => {
        const black = cloth("#262a38");
        const gold = matte(GOLD);
        const tassel = group([limb(0.008, 0.008, 0.2, gold), limb(0.028, 0.04, 0.11, gold, { at: [0, -0.2, 0] })], { at: [0.44, 0.475, 0.44] });
        head.add(group([
            dome(0.555, black, { size: [1, 0.78, 1] }),
            box(0.98, 0.035, 0.98, black, { at: [0, 0.47, 0], turn: [0, 0, 0] }, 0.012),
            ball(gold, { at: [0, 0.495, 0], size: [0.035, 0.02, 0.035] }),
            wire([[0, 0.5, 0], [0.22, 0.505, 0.22], [0.44, 0.49, 0.44]], 0.01, gold),
            tassel,
        ], { at: [0, 0.16, -0.05], turn: [0.2, 0, 0] }));
    },
    "head-sweatband": ({ head }, color) => {
        head.add(group([
            lathe([[-0.055, 0.5], [-0.05, 0.53], [0.05, 0.51], [0.055, 0.48]], cloth(color)),
            lathe([[-0.015, 0.528], [0.015, 0.522]], cloth("#ffffff")),
        ], { at: [0, 0.2, -0.03], turn: [-0.17, 0, 0] }));
    },
    "head-chef": ({ head }) => {
        const white = cloth("#fbfbfd");
        const puffs = Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return ball(white, { at: [Math.sin(a) * 0.3, 0.52, Math.cos(a) * 0.3], size: [0.25, 0.23, 0.25] });
        });
        head.add(tilted(lathe([[0, 0.555], [0.32, 0.5]], white, { at: [0, 0.08, 0] }), ...puffs, ball(white, { at: [0, 0.62, 0], size: [0.36, 0.22, 0.36] })));
    },
    "head-tophat": ({ head }, color) => {
        const felt = cloth(color, { roughness: 0.6 });
        head.add(tilted(
            lathe([[0.03, 0.5], [-0.0, 0.76], [0.03, 0.775], [0.055, 0.5], [0.1, 0.49], [0.6, 0.53], [0.625, 0.5], [0.625, 0.001]], felt, { at: [0, 0.08, 0] }),
            lathe([[0.07, 0.505], [0.18, 0.512]], matte("#c93a48"), { at: [0, 0.08, 0] })
        ));
    },
    "head-crown": ({ head }) => {
        const gold = metal(GOLD);
        const gems = ["#e5484d", "#3e8bff", "#34c77b"];
        const points = Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const [x, z] = [Math.sin(a), Math.cos(a)];
            return group([
                cone(0.1, 0.24, gold, { at: [0, 0.2, 0], size: [1, 1, 0.4] }, 4),
                ball(gold, { at: [0, 0.33, 0], size: 0.034 }),
                ball(glossy(gems[i % 3], { emissive: gems[i % 3], emissiveIntensity: 0.25 }), { at: [0, 0.055, 0.02], size: [0.034, 0.034, 0.022] }),
            ], { at: [x * 0.43, 0, z * 0.43], turn: [0, a, 0] });
        });
        head.add(group([
            lathe([[0, 0.4], [0, 0.43], [0.11, 0.44], [0.11, 0.41]], gold),
            ring(0.432, 0.02, gold, { turn: [HALF, 0, 0] }), ...points,
        ], { at: [0, 0.31, -0.05], turn: [-0.12, 0, 0] }));
    },
    "head-party": ({ head }, color) => {
        const dots = Array.from({ length: 12 }, (_, i) => {
            const y = 0.08 + (i / 12) * 0.36;
            const a = i * 2.4;
            const r = 0.25 * (1 - y / 0.58) + 0.004;
            return ball(matte(["#ffd45e", "#ff7fa8", "#ffffff"][i % 3]), { at: [Math.sin(a) * r, y, Math.cos(a) * r], size: 0.026 });
        });
        head.add(group([
            cone(0.25, 0.58, matte(color), { at: [0, 0.29, 0] }, 40), ...dots,
            ball(matte("#ffd45e"), { at: [0, 0.6, 0], size: 0.075 }),
        ], { at: [0.12, 0.42, 0.03], turn: [0.05, 0, -0.27] }));
    },
};

// ---------- Cara ----------
const frames = (dims, makeLens) => [-1, 1].map(s => {
    const [x, y, z] = onFace(dims, s * 0.37, -0.09);
    return group([makeLens(s)], { at: [x, y, z + 0.035], turn: [0, s * 0.24, 0] });
});
const temples = (dims, material) => [-1, 1].map(s => (
    wire([[s * 0.31, -0.02, 0.41], [s * 0.46, -0.01, 0.24], [s * 0.505, -0.01, 0.0]], 0.012, material)
));
const bridge = (material) => wire([[-0.06, -0.035, 0.49], [0, -0.015, 0.505], [0.06, -0.035, 0.49]], 0.013, material);

const FACE = {
    "face-glasses": ({ head, dims }, color) => {
        const frame = glossy(color);
        const glass = glossy("#cfe6ff", { transparent: true, opacity: 0.2 });
        head.add(...frames(dims, () => group([ring(0.122, 0.015, frame), mesh(new THREE.CircleGeometry(0.118, 32), glass)])), bridge(frame), ...temples(dims, frame));
    },
    "face-sunglasses": ({ head, dims }, color) => {
        const frame = glossy(color);
        const lens = glossy("#15161f", { roughness: 0.08, metalness: 0.3 });
        // Rectángulo de esquinas redondas, más angosto abajo
        const shape = polygon(Array.from({ length: 40 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2;
            const soft = (n) => Math.sign(n) * Math.abs(n) ** 0.55;
            const y = soft(Math.sin(a)) * 0.088;
            return [soft(Math.cos(a)) * (0.122 + y * 0.16), y];
        }));
        head.add(...frames(dims, () => group([plate(shape, 0.012, frame, { size: 1.06 }, 0.012), plate(shape, 0.012, lens, { at: [0, 0, 0.016], size: 0.9 }, 0.006)])), bridge(frame), ...temples(dims, frame));
    },
    "face-mask": ({ head, dims }, color) => {
        const shell = matte(color, { side: THREE.DoubleSide });
        const [w, h, d] = dims.head;
        // Franja de esfera sobre los ojos, con dos huecos claros
        head.add(mesh(new THREE.SphereGeometry(1, 48, 16, HALF - 1.25, 2.5, HALF - 0.17, 0.52), shell, { size: [w * 1.02, h * 1.02, d * 1.045] }));
        [-1, 1].forEach(s => {
            const at = onFace(dims, s * 0.36, -0.1, 0.045);
            head.add(ball(glossy("#ffffff"), { at, turn: [0, s * 0.36, -s * 0.12], size: [0.092, 0.068, 0.02] }));
            head.add(ball(glossy("#1d1822"), { at: [at[0], at[1], at[2] + 0.016], turn: [0, s * 0.3, 0], size: [0.036, 0.048, 0.016] }));
        });
    },
    "face-moustache": ({ head }) => {
        const hair = matte("#3a2519");
        [-1, 1].forEach(s => head.add(
            ball(hair, { at: [s * 0.055, -0.16, 0.462], turn: [0, s * 0.2, -s * 0.25], size: [0.07, 0.036, 0.032] }),
            wire([[s * 0.09, -0.17, 0.455], [s * 0.15, -0.18, 0.43], [s * 0.185, -0.145, 0.41]], 0.016, hair)
        ));
    },
};

// ---------- Espalda ----------
const star = (radius, material, at, turn = [0, Math.PI, 0]) => plate(starShape(radius, radius * 0.45), 0.008, material, { at, turn }, 0.003);

/** Capa curva que cae desde los hombros y ondea. */
const cape = ({ torso, animations }, outside, decorate) => {
    const geometry = new THREE.PlaneGeometry(1, 1, 24, 24);
    const position = geometry.attributes.position;
    const rest = [];
    for (let i = 0; i < position.count; i++) {
        const u = position.getX(i) * 2;
        const v = 0.5 - position.getY(i);
        const width = 0.25 + v * 0.2;
        rest.push([Math.sin(u * 1.15) * width * 1.05, 1.32 - v * 1.12, -0.13 - Math.cos(u * 1.15) * width * 0.42 - v * 0.2, u, v]);
    }
    const flutter = (t) => {
        rest.forEach(([x, y, z, u, v], i) => position.setXYZ(i, x, y, z - Math.sin(t * 2 + u * 3 + v * 3) * 0.035 * v));
        position.needsUpdate = true;
        geometry.computeVertexNormals();
    };
    flutter(0);
    animations.push(flutter);
    const part = group([mesh(geometry, outside), ...(decorate || [])]);
    torso.add(part, ring(0.17, 0.03, metal(GOLD), { at: [0, 1.325, -0.01], turn: [HALF + 0.15, 0, 0], size: [1.15, 1, 1] }));
};

/** Alas simétricas que aletean. makeWing dibuja la del lado derecho (x positivo). */
const wings = ({ torso, animations }, makeWing, speed, reach) => {
    const pair = [-1, 1].map(s => group([group([makeWing()], { size: [s, 1, 1] })], { at: [s * 0.05, 1.1, -0.24] }));
    pair.forEach((wing, i) => animations.push(t => { wing.rotation.y = (i ? 1 : -1) * (0.3 + Math.sin(t * speed) * reach); }));
    torso.add(...pair);
};

const BACK = {
    "back-backpack": ({ torso, dims }, color) => {
        const fabric = cloth(color);
        const dark = cloth(shade(color, -0.3));
        torso.add(
            box(0.4, 0.46, 0.2, fabric, { at: [0, 1.03, -0.33] }, 0.09),
            box(0.3, 0.2, 0.09, dark, { at: [0, 0.93, -0.45] }, 0.04),
            box(0.41, 0.07, 0.21, dark, { at: [0, 1.2, -0.33] }, 0.03),
            ring(0.05, 0.014, dark, { at: [0, 1.27, -0.3] }),
            ball(metal(GOLD), { at: [0, 0.97, -0.5], size: 0.018 })
        );
        const x = dims.shoulder[0] * 0.66;
        [-1, 1].forEach(s => torso.add(wire([[s * x, 1.2, -0.24], [s * x, 1.385, -0.02], [s * x, 1.28, 0.2], [s * x, 1.08, 0.27], [s * x * 1.45, 0.92, 0.12], [s * x, 0.88, -0.22]], 0.026, dark)));
    },
    "back-cape": (rig, color) => cape(rig, cloth(color)),
    "back-starcape": (rig) => {
        const gold = glow("#ffd76a", 0.7);
        const spots = [[0, 0.95, -0.46], [0.16, 0.72, -0.5], [-0.17, 0.66, -0.51], [0.05, 0.45, -0.58], [-0.12, 1.12, -0.37], [0.22, 0.4, -0.54], [-0.25, 0.36, -0.54]];
        cape(rig, cloth("#29327e", { emissive: "#1b2360", emissiveIntensity: 0.5 }), spots.map((at, i) => star(0.035 + (i % 3) * 0.014, gold, at)));
    },
    "back-butterfly": (rig, color) => {
        const petal = (points) => {
            const shape = new THREE.Shape();
            shape.moveTo(0, 0);
            points.forEach(p => shape.bezierCurveTo(...p));
            return shape;
        };
        const top = petal([[0.1, 0.5, 0.62, 0.66, 0.66, 0.36], [0.68, 0.1, 0.3, -0.05, 0, 0]]);
        const low = petal([[0.3, -0.02, 0.56, -0.16, 0.46, -0.4], [0.36, -0.62, 0.08, -0.4, 0, 0]]);
        const look = (c) => matte(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.18 });
        wings(rig, () => group([
            plate(top, 0.01, look(color)), plate(low, 0.01, look(shade(color, -0.18))),
            plate(top, 0.03, look(shade(color, 0.55)), { at: [0.12, 0.085, -0.01], size: [0.58, 0.58, 1] }, 0.004),
            plate(low, 0.03, look(shade(color, 0.4)), { at: [0.09, -0.06, -0.01], size: [0.55, 0.55, 1] }, 0.004),
        ]), 2.6, 0.28);
    },
    "back-phoenix": (rig) => {
        const tones = ["#ff5a36", "#ff8a2b", "#ffc23d"].map(c => glow(c, 0.55));
        wings(rig, () => group(tones.flatMap((tone, layer) => (
            Array.from({ length: 7 - layer }, (_, i) => {
                const angle = 1.15 - i * 0.27;
                const length = (0.78 - i * 0.055) * (1 - layer * 0.24);
                return ball(tone, { at: [Math.cos(angle) * length * 0.55, Math.sin(angle) * length * 0.55, layer * -0.022], turn: [0, 0, angle], size: [length * 0.52, 0.068, 0.02] });
            })
        ))), 1.7, 0.2);
    },
    "back-guitar": ({ torso }, color) => {
        const wood = glossy(color);
        torso.add(
            group([
                ball(wood, { at: [0, -0.22, 0], size: [0.235, 0.215, 0.065] }), ball(wood, { at: [0, 0.03, 0], size: [0.18, 0.165, 0.062] }),
                tube(0.066, 0.066, 0.01, matte("#2a1a12"), { at: [0, -0.06, -0.066], turn: [HALF, 0, 0] }),
                box(0.055, 0.66, 0.04, matte(WOOD), { at: [0, 0.44, -0.035] }, 0.015), box(0.1, 0.16, 0.045, matte(shade(WOOD, -0.3)), { at: [0, 0.82, -0.035] }, 0.02),
                box(0.12, 0.028, 0.03, matte("#2a1a12"), { at: [0, -0.27, -0.07] }, 0.01),
                ...[-0.015, 0, 0.015].map(x => box(0.004, 1.0, 0.004, metal("#ffffff"), { at: [x, 0.24, -0.075] }, 0.001)),
            ], { at: [0.02, 1.02, -0.31], turn: [0.05, 0, -0.62] }),
            wire([[-0.2, 1.28, -0.22], [-0.17, 1.4, 0], [-0.08, 1.27, 0.24], [0.06, 1.08, 0.29], [0.22, 0.92, 0.21], [0.31, 0.86, 0], [0.2, 0.84, -0.26]], 0.024, cloth("#3a2a24"))
        );
    },
};

// ---------- Mano: el origen es la palma y el eje Y apunta hacia arriba ----------
const HAND = {
    "hand-umbrella": (color) => {
        const canopy = mesh(new THREE.SphereGeometry(0.5, 8, 10, 0, Math.PI * 2, 0, 1.15), cloth(color, { flatShading: true }), { at: [0, 1.1, 0], size: [1.2, 0.8, 1.2] });
        return [
            canopy, tube(0.014, 0.014, 1.65, matte("#e9e9ef"), { at: [0, 0.68, 0] }), cone(0.022, 0.09, matte("#e9e9ef"), { at: [0, 1.53, 0] }),
            wire([[0, -0.14, 0], [0, -0.23, 0], [0, -0.265, 0.05], [0, -0.23, 0.095]], 0.02, matte(WOOD)),
        ];
    },
    "hand-wand": () => [
        limb(0.014, 0.022, 0.52, matte(WOOD), { at: [0, 0.4, 0] }),
        plate(starShape(0.13, 0.06), 0.03, glow("#ffd76a", 0.8), { at: [0, 0.5, -0.015] }, 0.015),
        ...[[0.17, 0.62, 0.03], [-0.16, 0.42, 0.05], [0.13, 0.36, -0.05]].map(at => ball(glow("#fff2b8", 1), { at, size: 0.018 })),
    ],
    "hand-sword": () => [
        plate(polygon([[-0.042, 0], [0.042, 0], [0.036, 0.72], [0, 0.84], [-0.036, 0.72]]), 0.008, metal("#dfe6f2"), { at: [0, 0.1, -0.004] }, 0.01),
        box(0.012, 0.6, 0.034, metal("#9fb0cc"), { at: [0, 0.42, 0] }, 0.005),
        box(0.26, 0.045, 0.06, metal(GOLD), { at: [0, 0.09, 0] }, 0.02), tube(0.022, 0.022, 0.17, matte("#6b2f2a"), { at: [0, -0.01, 0] }),
        ball(glossy("#e5484d"), { at: [0, -0.12, 0], size: 0.036 }),
    ],
    "hand-book": () => [group([
        box(0.3, 0.38, 0.03, matte("#3b5fc0"), { at: [0, 0, 0.045] }, 0.012), box(0.3, 0.38, 0.03, matte("#3b5fc0"), { at: [0, 0, -0.045] }, 0.012),
        box(0.28, 0.355, 0.075, matte(PAPER), { at: [0.008, 0, 0] }, 0.006), box(0.035, 0.38, 0.115, matte("#2f4c9c"), { at: [-0.145, 0, 0] }, 0.014),
        plate(starShape(0.07, 0.032), 0.006, metal(GOLD), { at: [0.01, 0.02, 0.061] }, 0.003), box(0.025, 0.14, 0.008, matte("#e5484d"), { at: [0.08, -0.22, 0] }, 0.003),
    ], { at: [0, 0.2, 0.03], turn: [-0.12, 0.25, 0] })],
    "hand-dumbbell": () => {
        const iron = matte("#343a4a", { roughness: 0.45, metalness: 0.4 });
        return [tube(0.024, 0.024, 0.34, metal(STEEL), { turn: [0, 0, HALF] }), ...[-1, 1].flatMap(s => [
            tube(0.105, 0.105, 0.055, iron, { at: [s * 0.13, 0, 0], turn: [0, 0, HALF] }), tube(0.08, 0.08, 0.05, matte("#e5484d"), { at: [s * 0.182, 0, 0], turn: [0, 0, HALF] }),
        ])];
    },
    "hand-plant": () => {
        const leaf = matte("#48b36a", { side: THREE.DoubleSide });
        const leaves = Array.from({ length: 9 }, (_, i) => {
            const a = i * 2.4;
            const lean = 0.25 + (i / 9) * 0.75;
            return group([ball(leaf, { at: [0, 0.13, 0], size: [0.05, 0.14, 0.014] })], { at: [0, 0.2, 0], turn: [lean * Math.cos(a), 0, lean * Math.sin(a)] });
        });
        return [tube(0.125, 0.09, 0.18, matte("#d7764b"), { at: [0, 0.1, 0] }), ring(0.122, 0.022, matte("#c2633a"), { at: [0, 0.185, 0], turn: [HALF, 0, 0] }), tube(0.115, 0.115, 0.01, matte("#4a3024"), { at: [0, 0.19, 0] }), ...leaves];
    },
    "hand-coin": () => {
        const gold = metal(GOLD);
        return [group([
            tube(0.21, 0.21, 0.045, gold, { turn: [HALF, 0, 0] }), ring(0.195, 0.024, metal("#ffd36b"), { at: [0, 0, 0.018] }), ring(0.195, 0.024, metal("#ffd36b"), { at: [0, 0, -0.018] }),
            ...[1, -1].map(s => plate(heartShape(0.085), 0.012, metal("#ffe08a"), { at: [0, 0, s * 0.022], turn: [0, s > 0 ? 0 : Math.PI, 0] }, 0.006)),
        ], { at: [0, 0.23, 0] })];
    },
    "hand-brush": (color) => [
        limb(0.018, 0.028, 0.46, matte(WOOD), { at: [0, 0.3, 0] }), tube(0.034, 0.028, 0.1, metal(STEEL), { at: [0, 0.36, 0] }),
        lathe([[0.4, 0.034], [0.47, 0.054], [0.55, 0.034], [0.62, 0.002]], matte("#e9d3a6")), lathe([[0.49, 0.056], [0.56, 0.036], [0.63, 0.002]], glossy(color)),
    ],
    "hand-balloon": (color) => [
        wire([[0, -0.08, 0], [0.02, 0.3, 0], [-0.02, 0.65, 0], [0, 1, 0]], 0.005, matte("#e9e9ef")),
        plate(heartShape(0.23), 0.12, glossy(color, { roughness: 0.18 }), { at: [0, 1.22, -0.06] }, 0.07), cone(0.03, 0.05, glossy(color), { at: [0, 0.98, 0] }),
    ],
};

// ---------- Mascotas: el origen es el suelo, a un costado del personaje ----------
const eyesFor = (gap, y, z, size = 0.028) => [-1, 1].flatMap(s => [
    ball(glossy("#1d1822"), { at: [s * gap, y, z], size: [size, size * 1.25, size * 0.6] }),
    ball(glossy("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.4 }), { at: [s * gap + size * 0.3, y + size * 0.45, z + size * 0.5], size: size * 0.32 }),
]);

const fourLegged = ({ fur, light, ears, tail, snout }) => {
    const wag = group([tail], { at: [0, 0.2, -0.17] });
    const head = group([ball(fur, { size: [0.155, 0.14, 0.135] }), ball(light, { at: [0, -0.045, 0.1], size: [0.075, 0.05, snout] }), ...eyesFor(0.062, 0.018, 0.122), ball(matte("#3a2226"), { at: [0, -0.02, 0.1 + snout], size: [0.02, 0.015, 0.012] }), ...ears], { at: [0, 0.39, 0.11] });
    return {
        head, wag,
        parts: [ball(fur, { at: [0, 0.18, -0.02], size: [0.13, 0.155, 0.17] }), ball(light, { at: [0, 0.18, 0.09], size: [0.08, 0.1, 0.07] }), ...[-1, 1].flatMap(s => [limb(0.042, 0.04, 0.13, fur, { at: [s * 0.07, 0.17, 0.12] }), ball(fur, { at: [s * 0.1, 0.06, -0.07], size: [0.055, 0.06, 0.09] })]), head, wag],
    };
};

const PET = {
    "pet-slime": (color, animate) => {
        const jelly = glossy(color, { transparent: true, opacity: 0.86, roughness: 0.12 });
        const body = group([lathe([[0, 0.001], [0, 0.2], [0.02, 0.23], [0.08, 0.245], [0.15, 0.232], [0.23, 0.195], [0.29, 0.13], [0.32, 0.06], [0.327, 0.001]], jelly), ball(glossy(shade(color, 0.6)), { at: [-0.085, 0.245, 0.14], turn: [-0.7, 0, 0.4], size: [0.036, 0.022, 0.012] }), ...eyesFor(0.078, 0.135, 0.226, 0.032), ring(0.032, 0.008, matte("#1d1822"), { at: [0, 0.1, 0.24], turn: [0, 0, Math.PI] }, Math.PI)]);
        animate(t => { const s = Math.sin(t * 3.2); body.scale.set(1 - s * 0.06, 1 + s * 0.09, 1 - s * 0.06); });
        return [body];
    },
    "pet-cat": (color, animate) => {
        const fur = matte(color);
        const { parts, head, wag } = fourLegged({
            fur, light: matte("#fdf3e6"), snout: 0.035,
            ears: [-1, 1].map(s => cone(0.056, 0.11, fur, { at: [s * 0.09, 0.135, 0], turn: [0, 0, -s * 0.25], size: [1, 1, 0.6] }, 20)),
            tail: wire([[0, -0.08, 0], [0.05, 0.02, -0.1], [0.1, 0.16, -0.1], [0.05, 0.27, -0.08]], 0.028, matte(shade(color, -0.25))),
        });
        animate(t => { wag.rotation.z = Math.sin(t * 1.6) * 0.25; head.rotation.z = Math.sin(t * 0.8) * 0.08; });
        return parts;
    },
    "pet-dog": (color, animate) => {
        const spot = matte("#8a5a34");
        const { parts, head, wag } = fourLegged({
            fur: matte(color), light: matte("#ffffff"), snout: 0.065,
            ears: [...[-1, 1].map(s => ball(spot, { at: [s * 0.145, 0.0, -0.01], turn: [0, 0, s * 0.3], size: [0.04, 0.1, 0.06] })), ball(spot, { at: [0.065, 0.03, 0.078], size: [0.062, 0.066, 0.055] })],
            tail: wire([[0, -0.05, 0], [0, 0.05, -0.07], [0, 0.17, -0.07]], 0.03, spot),
        });
        // Collar y lengua
        parts.push(ring(0.1, 0.02, matte("#e5484d"), { at: [0, 0.29, 0.06], turn: [HALF - 0.35, 0, 0] }), ball(metal(GOLD), { at: [0, 0.25, 0.155], size: 0.024 }));
        head.add(ball(matte("#ff7f93"), { at: [0.0, -0.09, 0.145], turn: [0.3, 0, 0], size: [0.022, 0.034, 0.012] }));
        animate(t => { wag.rotation.z = Math.sin(t * 9) * 0.4; head.rotation.z = Math.sin(t * 1.1) * 0.12; });
        return parts;
    },
    "pet-owl": (_color, animate) => {
        const plume = matte("#8c6239");
        const cream = matte("#f2dfbd");
        const flap = [-1, 1].map(s => group([ball(matte("#6e4a29"), { at: [s * 0.03, -0.1, 0], turn: [0, 0, s * 0.15], size: [0.045, 0.15, 0.09] })], { at: [s * 0.14, 0.25, 0] }));
        const body = group([
            ball(plume, { at: [0, 0.18, 0], size: [0.165, 0.2, 0.15] }), ball(cream, { at: [0, 0.13, 0.055], size: [0.115, 0.135, 0.105] }),
            ...[-1, 1].flatMap(s => [
                ball(cream, { at: [s * 0.07, 0.255, 0.108], size: [0.075, 0.075, 0.03] }), ball(glossy("#ffc83d"), { at: [s * 0.07, 0.255, 0.13], size: [0.045, 0.045, 0.02] }),
                ball(glossy("#1d1822"), { at: [s * 0.07, 0.255, 0.146], size: [0.025, 0.025, 0.01] }), cone(0.04, 0.1, plume, { at: [s * 0.1, 0.375, 0.02], turn: [0, 0, -s * 0.35] }, 16),
                ball(matte("#f0a03c"), { at: [s * 0.055, -0.02, 0.05], size: [0.035, 0.02, 0.05] }),
            ]),
            cone(0.026, 0.06, matte("#f0a03c"), { at: [0, 0.215, 0.15], turn: [Math.PI - 0.35, 0, 0] }, 12), ...flap,
        ]);
        animate(t => {
            body.position.y = 0.95 + Math.sin(t * 2) * 0.05;
            flap.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (0.55 + Math.sin(t * 9) * 0.45); });
        });
        return [body];
    },
    "pet-robot": (color, animate) => {
        const shell = glossy("#f2f4f8");
        const accent = glossy(color);
        const light = glow("#63e6ff", 1);
        const flame = cone(0.045, 0.13, glow("#ffb03a", 1.2), { at: [0, -0.06, 0], turn: [Math.PI, 0, 0] }, 16);
        const body = group([
            ball(shell, { at: [0, 0.12, 0], size: [0.13, 0.12, 0.115] }), ring(0.122, 0.018, accent, { at: [0, 0.1, 0], turn: [HALF, 0, 0], size: [1, 0.9, 1] }),
            box(0.31, 0.23, 0.22, shell, { at: [0, 0.35, 0] }, 0.09), box(0.24, 0.15, 0.03, matte("#1c2233"), { at: [0, 0.35, 0.105] }, 0.05),
            ...[-1, 1].flatMap(s => [ball(light, { at: [s * 0.055, 0.36, 0.123], size: [0.022, 0.032, 0.008] }), tube(0.04, 0.04, 0.03, accent, { at: [s * 0.165, 0.35, 0], turn: [0, 0, HALF] }), limb(0.026, 0.034, 0.1, accent, { at: [s * 0.145, 0.16, 0], turn: [0, 0, s * 0.5] })]),
            tube(0.008, 0.008, 0.09, metal(STEEL), { at: [0, 0.5, 0] }), ball(light, { at: [0, 0.56, 0], size: 0.028 }), flame,
        ]);
        animate(t => { body.position.y = 0.55 + Math.sin(t * 2.2) * 0.06; body.rotation.y = Math.sin(t * 0.9) * 0.25; flame.scale.y = 1 + Math.sin(t * 22) * 0.2; });
        return [body];
    },
};

/** Coloca el objeto en la mano derecha y dobla el brazo para sostenerlo. */
const holdItem = (makeParts) => ({ arms: [arm] }, color) => {
    // Brazo separado del cuerpo y objeto apenas volcado hacia afuera: no tapa la cara
    const bend = 1.3;
    const lean = 0.2;
    arm.upper.rotation.z = -0.62;
    arm.fore.rotation.x = -bend;
    // Deshacemos las rotaciones del brazo: el objeto siempre queda vertical
    const item = group(makeParts(color), { at: [0, -0.035, 0.03] });
    item.rotation.set(bend, 0, lean - arm.upper.rotation.z);
    arm.hand.add(item);
};

const standBeside = (makeParts) => ({ root, animations }, color) => {
    root.add(group(makeParts(color, fn => animations.push(fn)), { at: [0.62, 0, 0.16], turn: [0, -0.18, 0], size: 1.12 }));
};

const wrap = (models, fn) => Object.fromEntries(Object.entries(models).map(([id, model]) => [id, fn(model)]));

export const ACCESSORIES = { ...HEAD, ...FACE, ...BACK, ...wrap(HAND, holdItem), ...wrap(PET, standBeside) };
