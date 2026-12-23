/**
 * kit.js
 * Piezas básicas para modelar por código: materiales, formas y transformaciones.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// ---------- Materiales ----------
export const matte = (color, options) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...options });
export const cloth = (color, options) => matte(color, { roughness: 0.9, side: THREE.DoubleSide, ...options });
export const glossy = (color, options) => matte(color, { roughness: 0.25, ...options });
export const metal = (color, options) => matte(color, { roughness: 0.28, metalness: 0.85, ...options });
export const glow = (color, intensity = 1.2) => matte(color, { emissive: color, emissiveIntensity: intensity });

export const GOLD = "#f2b632";
export const STEEL = "#c3cad8";

/** Aclara (amount > 0) u oscurece (amount < 0) un color. */
export const shade = (color, amount) => (
    `#${new THREE.Color(color).lerp(new THREE.Color(amount > 0 ? "#ffffff" : "#0b0d16"), Math.abs(amount)).getHexString()}`
);

// ---------- Construcción ----------
// at: posición, turn: rotación en radianes, size: escala (número o [x, y, z])
export const place = (object, { at = [0, 0, 0], turn = [0, 0, 0], size = 1 } = {}) => {
    object.position.set(...at);
    object.rotation.set(...turn);
    if (Array.isArray(size)) object.scale.set(...size);
    else object.scale.setScalar(size);
    return object;
};

export const mesh = (geometry, material, transform) => {
    const result = place(new THREE.Mesh(geometry, material), transform);
    result.castShadow = true;
    result.receiveShadow = true;
    return result;
};

export const group = (children = [], transform) => {
    const result = place(new THREE.Group(), transform);
    children.filter(Boolean).forEach(child => result.add(child));
    return result;
};

// ---------- Formas ----------
export const ball = (material, transform) => mesh(new THREE.SphereGeometry(1, 32, 24), material, transform);
export const box = (w, h, d, material, transform, radius = 0.02) => (
    mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), material, transform)
);
export const tube = (top, bottom, height, material, transform, open = false) => (
    mesh(new THREE.CylinderGeometry(top, bottom, height, 40, 1, open), material, transform)
);
export const cone = (radius, height, material, transform, segments = 32) => (
    mesh(new THREE.ConeGeometry(radius, height, segments), material, transform)
);
export const ring = (radius, thickness, material, transform, arc = Math.PI * 2) => (
    mesh(new THREE.TorusGeometry(radius, thickness, 14, 48, arc), material, transform)
);
/** Cuerpo de revolución a partir de puntos [y, radio]. */
export const lathe = (points, material, transform, phiStart = 0, phiLength = Math.PI * 2) => (
    mesh(new THREE.LatheGeometry(points.map(([y, r]) => new THREE.Vector2(Math.max(r, 0.0001), y)), 48, phiStart, phiLength), material, transform)
);
/** Tubo curvo que pasa por varios puntos. */
export const wire = (points, thickness, material, transform) => (
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 32, thickness, 12), material, transform)
);

/** Extremidad de puntas redondeadas: nace en el origen y baja `length`. */
export const limb = (top, bottom, length, material, transform) => {
    const points = [];
    for (let i = 0; i <= 8; i++) {
        const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
        points.push([-length + Math.sin(a) * bottom, Math.cos(a) * bottom]);
    }
    for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * (Math.PI / 2);
        points.push([Math.sin(a) * top, Math.cos(a) * top]);
    }
    return lathe(points, material, transform);
};

/** Figura plana con espesor y bordes suaves, a partir de un THREE.Shape. */
export const plate = (shape, depth, material, transform, bevel = 0.012) => (
    mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }), material, transform)
);

export const polygon = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

export const heartShape = (s = 1) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.9 * s);
    shape.bezierCurveTo(-1.5 * s, 0.1 * s, -0.85 * s, 1.15 * s, 0, 0.45 * s);
    shape.bezierCurveTo(0.85 * s, 1.15 * s, 1.5 * s, 0.1 * s, 0, -0.9 * s);
    return shape;
};

export const starShape = (outer = 1, inner = 0.45, spikes = 5) => polygon(
    Array.from({ length: spikes * 2 }, (_, i) => {
        const a = (i / (spikes * 2)) * Math.PI * 2 + Math.PI / 2;
        const r = i % 2 ? inner : outer;
        return [Math.cos(a) * r, Math.sin(a) * r];
    })
);
