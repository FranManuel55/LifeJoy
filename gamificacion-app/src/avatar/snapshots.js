/**
 * snapshots.js
 * Imágenes fijas: miniaturas de objetos y retratos del personaje. Se dibujan con
 * un único renderer compartido, porque los navegadores limitan cuántos puede haber.
 */
import * as THREE from "three";
import { createRenderer, createScene, disposeObject } from "./stage.js";
import { buildAvatar, buildItem } from "./models/index.js";

const SIZE = 256;
let studio = null;

const getStudio = () => {
    if (!studio) {
        const renderer = createRenderer(SIZE);
        studio = { renderer, scene: createScene(renderer), camera: new THREE.PerspectiveCamera(24, 1, 0.1, 40) };
    }
    return studio;
};

const capture = (object, frame) => {
    const { renderer, scene, camera } = getStudio();
    scene.add(object);
    frame(camera);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL("image/webp", 0.9);
    scene.remove(object);
    disposeObject(object);
    return url;
};

// Desde qué ángulo se entiende mejor cada tipo de objeto
const ANGLES = { back: Math.PI - 0.45, shoes: 0.75, hair: 0.5, face: 0.3 };

export const renderItem = (item, look) => {
    const pivot = new THREE.Group();
    pivot.add(buildItem(item, look));
    pivot.rotation.y = ANGLES[item.slot] ?? 0.42;

    return capture(pivot, (camera) => {
        const bounds = new THREE.Box3().setFromObject(pivot);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        const distance = (Math.max(size.x, size.y) * 0.56) / Math.tan(THREE.MathUtils.degToRad(12)) + size.z / 2;
        camera.position.set(center.x, center.y + distance * (item.slot === "head" ? 0.26 : 0.14), center.z + distance);
        camera.lookAt(center);
    });
};

export const renderPortrait = (avatar) => {
    const { root, update } = buildAvatar(avatar);
    update(1);
    root.rotation.y = 0.28;
    return capture(root, (camera) => {
        camera.position.set(0, 2, 3.6);
        camera.lookAt(0, 1.93, 0);
    });
};
