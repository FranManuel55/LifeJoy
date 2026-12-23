/** clothes.js: ropa y calzado. Cada función agrega sus piezas al esqueleto (rig). */
import { frontPanel, torsoRadius, torsoShell } from "./body.js";
import { GOLD, STEEL, ball, box, cloth, heartShape, lathe, limb, matte, metal, plate, polygon, ring, shade, starShape, tube } from "./kit.js";

// ---------- Moldes ----------
const sleeves = ({ arms, dims }, material, offset, length = "long", cuff) => arms.forEach(({ upper, fore }) => {
    const r = dims.arm + offset;
    if (length === "short") {
        upper.add(lathe([[-0.135, r - 0.004], [-0.145, r + 0.014], [-0.06, r + 0.012], ...Array.from({ length: 9 }, (_, i) => [Math.sin((i / 8) * Math.PI / 2) * r, Math.cos((i / 8) * Math.PI / 2) * (r + 0.008)])], material));
        return;
    }
    upper.add(limb(r + 0.008, r, 0.23, material));
    fore.add(limb(r, r * 0.95, 0.15, material));
    if (cuff) fore.add(ring(r * 0.86, 0.02, cuff, { at: [0, -0.175, 0], turn: [Math.PI / 2, 0, 0] }));
});

const collar = ({ torso, dims }, y, material, thickness = 0.02) => (
    torso.add(ring(torsoRadius(dims, y) + 0.012, thickness, material, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0], size: [1, dims.depth, 1] }))
);

const pants = ({ torso, legs, dims }, material, length, offset = 0.02, flare = 0) => {
    torso.add(torsoShell(dims, 0.67, 0.93, offset, material));
    legs.forEach(({ upper }) => {
        const top = dims.thigh + offset;
        const bottom = top + (dims.ankle - dims.thigh) * (length / 0.56) + flare;
        upper.add(lathe([[-length + 0.012, bottom - 0.02], [-length, bottom], [-length * 0.5, (top + bottom) / 2], [-0.02, top], [0.05, top * 0.85], [0.09, 0.02]], material));
    });
};

/** Falda: cae desde la cintura y se abre, con pliegues suaves. */
const skirt = ({ torso, dims, animations }, { from, to, offset, flare, folds = 0.012, material }) => {
    const waist = torsoRadius(dims, from) + offset;
    const steps = 14;
    const points = Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        return [from + (to - from) * t, waist + flare * Math.pow(t, 0.8)];
    });
    points.push([to + 0.012, points.at(-1)[1] - 0.025]);
    const part = lathe(points.reverse(), material, { size: [1, 1, dims.depth + 0.08] });

    const position = part.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
        const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
        const wave = 1 + (Math.cos(Math.atan2(z, x) * 12) * folds * (from - y)) / (from - to) / waist;
        position.setX(i, x * wave);
        position.setZ(i, z * wave);
    }
    part.geometry.computeVertexNormals();
    torso.add(part);
    animations.push(t => { part.rotation.z = Math.sin(t * 1.5) * 0.012; });
};

/** Adorno apoyado en el frente del torso. */
const onChest = ({ dims }, y, x = 0, offset = 0.04) => {
    const r = torsoRadius(dims, y) + offset;
    return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) * dims.depth];
};

// ---------- Torso ----------
const TOPS = {
    "top-tee": (rig, color) => {
        const fabric = cloth(color);
        rig.torso.add(torsoShell(rig.dims, 0.74, 1.325, 0.034, fabric));
        sleeves(rig, fabric, 0.026, "short");
        collar(rig, 1.325, cloth(shade(color, -0.2)));
        rig.torso.add(plate(heartShape(0.034), 0.008, matte(shade(color, 0.65)), { at: onChest(rig, 1.13, 0.1, 0.03), turn: [-0.1, 0.45, 0] }, 0.004));
    },

    "top-tank": (rig, color) => {
        const trim = cloth(shade(color, 0.6));
        rig.torso.add(torsoShell(rig.dims, 0.74, 1.305, 0.03, cloth(color)), torsoShell(rig.dims, 0.74, 0.775, 0.036, trim));
        collar(rig, 1.305, trim);
        rig.torso.add(frontPanel(rig.dims, 0.98, 1.05, 0.034, trim, 1.1));
    },

    "top-stripes": (rig, color) => {
        const fabric = cloth("#f3f1ec");
        const stripe = cloth(color);
        rig.torso.add(torsoShell(rig.dims, 0.74, 1.325, 0.034, fabric));
        [0.8, 0.9, 1.0, 1.1, 1.2].forEach(y => rig.torso.add(torsoShell(rig.dims, y, y + 0.045, 0.038, stripe)));
        sleeves(rig, stripe, 0.027, "short");
        collar(rig, 1.325, stripe);
    },

    "top-hoodie": (rig, color) => {
        const fabric = cloth(color);
        const dark = cloth(shade(color, -0.22));
        rig.torso.add(torsoShell(rig.dims, 0.73, 1.33, 0.058, fabric));
        rig.torso.add(torsoShell(rig.dims, 0.72, 0.78, 0.062, dark));
        sleeves(rig, fabric, 0.036, "long", dark);
        rig.torso.add(
            ring(0.17, 0.062, fabric, { at: [0, 1.335, -0.03], turn: [Math.PI / 2 + 0.22, 0, 0], size: [1.08, 0.95, 1] }),
            ball(fabric, { at: [0, 1.27, -0.2], size: [0.18, 0.15, 0.09] }),
            box(0.25, 0.12, 0.05, dark, { at: onChest(rig, 0.88, 0, 0.045), turn: [0.04, 0, 0] }, 0.024)
        );
        [-1, 1].forEach(s => rig.torso.add(limb(0.009, 0.012, 0.13, matte("#f3f1ec"), { at: onChest(rig, 1.24, s * 0.055, 0.085) })));
    },

    "top-dress": (rig, color) => {
        const fabric = cloth(color);
        const light = cloth(shade(color, 0.6));
        rig.torso.add(torsoShell(rig.dims, 0.93, 1.3, 0.034, fabric));
        skirt(rig, { from: 0.98, to: 0.4, offset: 0.034, flare: 0.2, folds: 0.03, material: fabric });
        rig.torso.add(torsoShell(rig.dims, 0.95, 1.0, 0.044, light));
        rig.arms.forEach(({ upper }) => upper.add(ball(fabric, { at: [0, -0.01, 0], size: [0.105, 0.095, 0.105] })));
        collar(rig, 1.3, light, 0.022);
        const bow = onChest(rig, 0.975, 0, 0.055);
        rig.torso.add(...[-1, 1].map(s => ball(light, { at: [s * 0.05, bow[1], bow[2]], turn: [0, 0, s * 0.35], size: [0.05, 0.032, 0.022] })), ball(light, { at: bow, size: 0.024 }));
    },

    "top-jacket": (rig, color) => {
        const fabric = cloth(color);
        const knit = cloth(shade(color, -0.35));
        const cream = cloth("#f1ede4");
        rig.torso.add(torsoShell(rig.dims, 0.75, 1.32, 0.03, cream));
        rig.torso.add(torsoShell(rig.dims, 0.76, 1.32, 0.062, fabric, 0.75));
        rig.torso.add(torsoShell(rig.dims, 0.73, 0.79, 0.066, knit, 0.72));
        sleeves(rig, cream, 0.036, "long", knit);
        rig.torso.add(ring(0.15, 0.036, knit, { at: [0, 1.335, -0.015], turn: [Math.PI / 2 + 0.2, 0, -Math.PI / 2 + 0.55], size: [1, 0.95, 1] }, Math.PI * 2 - 1.1));
        rig.torso.add(plate(starShape(0.052, 0.024), 0.008, matte("#ffd45e"), { at: onChest(rig, 1.14, 0.15, 0.062), turn: [-0.08, 0.55, 0] }, 0.004));
    },

    "top-blazer": (rig, color) => {
        const fabric = cloth(color);
        const white = cloth("#f7f7f9");
        const tie = matte("#c93a48");
        rig.torso.add(torsoShell(rig.dims, 0.75, 1.345, 0.028, white));
        rig.torso.add(torsoShell(rig.dims, 0.71, 1.32, 0.056, fabric, 0.42));
        sleeves(rig, fabric, 0.034);
        rig.arms.forEach(({ fore }) => fore.add(ring(rig.dims.arm + 0.008, 0.016, white, { at: [0, -0.18, 0], turn: [Math.PI / 2, 0, 0] })));
        [-1, 1].forEach(s => {
            rig.torso.add(plate(polygon([[0, 0], [s * 0.085, 0.24], [s * 0.15, 0.17], [s * 0.1, 0.13]].map(([x, y]) => [x * 0.8, y])), 0.012, cloth(shade(color, 0.12)), { at: onChest(rig, 1.06, s * 0.035, 0.062), turn: [-0.12, s * 0.3, 0] }, 0.004));
            rig.torso.add(plate(polygon([[0, 0], [s * 0.075, 0.035], [s * 0.05, -0.055]]), 0.012, white, { at: [s * 0.01, 1.35, torsoRadius(rig.dims, 1.33) * rig.dims.depth + 0.045] }, 0.004));
        });
        rig.torso.add(box(0.045, 0.04, 0.035, tie, { at: onChest(rig, 1.3, 0, 0.05) }, 0.012));
        rig.torso.add(frontPanel(rig.dims, 0.98, 1.28, 0.042, tie, 0.13));
        rig.torso.add(ball(metal(GOLD), { at: onChest(rig, 0.95, 0.07, 0.062), size: [0.014, 0.014, 0.008] }));
    },

    "top-robe": (rig, color) => {
        const fabric = cloth(color);
        const gold = metal(GOLD, { roughness: 0.4 });
        rig.torso.add(torsoShell(rig.dims, 0.88, 1.33, 0.05, fabric));
        skirt(rig, { from: 0.96, to: 0.13, offset: 0.05, flare: 0.13, folds: 0.028, material: fabric });
        rig.arms.forEach(({ upper, fore }) => {
            upper.add(limb(rig.dims.arm + 0.035, rig.dims.arm + 0.035, 0.23, fabric));
            fore.add(tube(rig.dims.arm + 0.03, rig.dims.arm + 0.095, 0.2, fabric, { at: [0, -0.1, 0] }, true));
            fore.add(ring(rig.dims.arm + 0.092, 0.012, gold, { at: [0, -0.2, 0], turn: [Math.PI / 2, 0, 0] }));
        });
        collar(rig, 1.335, gold, 0.026);
        rig.torso.add(torsoShell(rig.dims, 0.93, 0.985, 0.062, gold));
        const emblem = onChest(rig, 0.957, 0, 0.066);
        rig.torso.add(ball(matte("#58d6ff", { emissive: "#58d6ff", emissiveIntensity: 0.7 }), { at: emblem, size: [0.034, 0.034, 0.02] }));
        rig.torso.add(box(0.05, 0.62, 0.012, gold, { at: [0, 0.6, (torsoRadius(rig.dims, 0.96) + 0.135) * (rig.dims.depth + 0.08)], turn: [-0.13, 0, 0] }, 0.005));
    },

    "top-armor": (rig, color) => {
        const steel = metal(STEEL);
        const gold = metal(GOLD);
        const accent = matte(color);
        rig.torso.add(torsoShell(rig.dims, 0.73, 1.33, 0.03, cloth("#3a4052")));
        rig.torso.add(torsoShell(rig.dims, 0.97, 1.31, 0.06, steel));
        [0.77, 0.835, 0.9].forEach((y, i) => rig.torso.add(torsoShell(rig.dims, y, y + 0.075, 0.066 - i * 0.004, steel)));
        rig.torso.add(torsoShell(rig.dims, 0.95, 0.985, 0.07, gold));
        collar(rig, 1.32, gold, 0.026);
        rig.torso.add(plate(polygon([[0, 0.09], [0.065, 0.055], [0.055, -0.03], [0, -0.09], [-0.055, -0.03], [-0.065, 0.055]]), 0.014, accent, { at: onChest(rig, 1.13, 0, 0.055), turn: [-0.08, 0, 0] }, 0.008));
        rig.arms.forEach(({ upper, fore, side }) => {
            const r = rig.dims.arm;
            upper.add(limb(r + 0.02, r + 0.02, 0.23, cloth("#3a4052")));
            upper.add(ball(steel, { at: [side * 0.02, 0.015, 0], size: [r + 0.075, r + 0.05, r + 0.075] }));
            upper.add(ring(r + 0.062, 0.013, gold, { at: [side * 0.02, -0.005, 0], turn: [Math.PI / 2, side * 0.2, 0] }));
            fore.add(tube(r + 0.035, r + 0.018, 0.15, steel, { at: [0, -0.085, 0] }));
            fore.add(ring(r + 0.03, 0.012, gold, { at: [0, -0.015, 0], turn: [Math.PI / 2, 0, 0] }));
        });
    },
};

// ---------- Piernas ----------
const BOTTOMS = {
    "bottom-jeans": (rig, color) => {
        pants(rig, cloth(color), 0.535, 0.022, 0.012);
        rig.legs.forEach(({ upper }) => upper.add(ring(rig.dims.ankle + 0.028, 0.017, cloth(shade(color, 0.3)), { at: [0, -0.52, 0], turn: [Math.PI / 2, 0, 0] })));
    },
    "bottom-shorts": (rig, color) => {
        pants(rig, cloth(color), 0.23, 0.026, 0.03);
        rig.legs.forEach(({ upper, side }) => upper.add(box(0.012, 0.17, 0.035, cloth(shade(color, 0.6)), { at: [side * (rig.dims.thigh + 0.03), -0.12, 0] }, 0.005)));
    },
    "bottom-skirt": (rig, color) => {
        rig.torso.add(torsoShell(rig.dims, 0.67, 0.93, 0.012, cloth(shade(color, -0.3))));
        skirt(rig, { from: 0.94, to: 0.5, offset: 0.024, flare: 0.17, folds: 0.045, material: cloth(color) });
    },
    "bottom-joggers": (rig, color) => {
        const cuff = cloth(shade(color, -0.3));
        pants(rig, cloth(color), 0.5, 0.034, 0.012);
        rig.legs.forEach(({ upper, side }) => {
            upper.add(ring(rig.dims.ankle + 0.024, 0.03, cuff, { at: [0, -0.5, 0], turn: [Math.PI / 2, 0, 0] }));
            upper.add(box(0.012, 0.42, 0.03, cloth("#f3f1ec"), { at: [side * (rig.dims.thigh + 0.021), -0.25, 0], turn: [0, 0, -side * 0.055] }, 0.005));
        });
    },
    "bottom-greaves": (rig, color) => {
        const steel = metal(STEEL);
        pants(rig, cloth("#3a4052"), 0.535, 0.02);
        rig.legs.forEach(({ upper }) => {
            upper.add(tube(rig.dims.ankle + 0.045, rig.dims.ankle + 0.03, 0.23, steel, { at: [0, -0.4, 0] }));
            upper.add(ball(metal(GOLD), { at: [0, -0.265, 0.075], size: [0.062, 0.062, 0.045] }));
            upper.add(lathe([[-0.21, rig.dims.thigh + 0.035], [-0.05, rig.dims.thigh + 0.045]], steel, {}, -0.9, 1.8));
        });
        rig.torso.add(torsoShell(rig.dims, 0.7, 0.78, 0.045, matte(color)));
    },
};

// ---------- Calzado: el origen es el tobillo, a 0.18 del suelo ----------
const sole = (material) => lathe([[-0.18, 0.001], [-0.18, 0.1], [-0.17, 0.11], [-0.135, 0.11], [-0.125, 0.1], [-0.125, 0.001]], material, { at: [0, 0, 0.048], size: [1, 1, 1.6] });

const SHOES = {
    "shoes-sneakers": ({ legs, dims }, color) => legs.forEach(({ foot }) => {
        const upper = matte(color);
        const accent = matte(shade(color, -0.4));
        foot.add(
            ball(upper, { at: [0, -0.085, 0.05], size: [0.102, 0.088, 0.158] }),
            tube(dims.ankle + 0.022, dims.ankle + 0.026, 0.085, upper, { at: [0, -0.02, 0] }),
            ring(dims.ankle + 0.012, 0.016, accent, { at: [0, 0.022, 0], turn: [Math.PI / 2, 0, 0] }),
            sole(matte("#f6f6f8")),
            ...[0.0, 0.035, 0.07].map(d => box(0.085, 0.012, 0.014, accent, { at: [0, -0.012 - d * 0.62, 0.1 + d], turn: [0.6, 0, 0] }, 0.005))
        );
    }),
    "shoes-boots": ({ legs, dims }, color) => legs.forEach(({ foot }) => {
        const leather = matte(color, { roughness: 0.5 });
        foot.add(
            ball(leather, { at: [0, -0.08, 0.05], size: [0.107, 0.092, 0.165] }),
            tube(dims.ankle + 0.045, dims.ankle + 0.03, 0.24, leather, { at: [0, 0.055, 0] }),
            ring(dims.ankle + 0.036, 0.021, matte(shade(color, 0.35)), { at: [0, 0.175, 0], turn: [Math.PI / 2, 0, 0] }),
            sole(matte("#1f1b1f")),
            ring(dims.ankle + 0.036, 0.014, metal(GOLD), { at: [0, -0.01, 0], turn: [Math.PI / 2, 0, 0] })
        );
    }),
    "shoes-skates": ({ legs, dims }, color) => legs.forEach(({ foot }) => {
        const boot = matte(color, { roughness: 0.45 });
        foot.add(
            ball(boot, { at: [0, -0.045, 0.045], size: [0.098, 0.08, 0.15] }),
            tube(dims.ankle + 0.034, dims.ankle + 0.03, 0.17, boot, { at: [0, 0.045, 0] }),
            ring(dims.ankle + 0.026, 0.018, matte("#ffffff"), { at: [0, 0.13, 0], turn: [Math.PI / 2, 0, 0] }),
            box(0.13, 0.028, 0.29, matte("#f6f6f8"), { at: [0, -0.115, 0.045] }, 0.012),
            ...[[-0.06, -0.05], [0.06, -0.05], [-0.06, 0.14], [0.06, 0.14]].map(([x, z]) => (
                tube(0.037, 0.037, 0.042, matte("#ffd45e"), { at: [x, -0.143, z], turn: [0, 0, Math.PI / 2] })
            ))
        );
    }),
};

export const CLOTHES = { ...TOPS, ...BOTTOMS, ...SHOES };
