/**
 * stage.js
 * Escenario 3D: luces, cámara, pedestal y rotación con el dedo o el mouse.
 * No depende de React; components/avatar/AvatarViewer.jsx lo conecta con la app.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildAvatar } from "./models/index.js";

export const createRenderer = (size) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (size) renderer.setSize(size, size, false);
    return renderer;
};

/** Escena con luz de estudio: principal cálida, relleno suave y contraluz. */
export const createScene = (renderer) => {
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = pmrem.fromScene(room, 0.04).texture;
    scene.environmentIntensity = 0.55;
    room.dispose();
    pmrem.dispose();

    const key = new THREE.DirectionalLight("#fff1de", 2.1);
    key.position.set(2.2, 4.2, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.025;
    Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.8, bottom: -1.2, near: 1, far: 12 });

    const rim = new THREE.DirectionalLight("#a9c4ff", 1.5);
    rim.position.set(-2.5, 3, -3.5);

    scene.add(key, rim, new THREE.HemisphereLight("#e8eeff", "#4a4258", 0.75));
    return scene;
};

/** Libera la memoria de video de un modelo que ya no se usa. */
export const disposeObject = (object) => object.traverse(node => {
    node.geometry?.dispose();
    node.material?.dispose();
});

// fit: proporción mínima ancho/alto. En paneles más angostos la cámara se aleja
// para que entren mascotas y alas (o solo el cuerpo, en "solo").
const FOCUS = {
    solo: { position: [0, 1.5, 6.6], target: [0, 1.17, 0], fit: 0.62 },
    full: { position: [0, 1.6, 7.7], target: [0, 1.25, 0], fit: 0.86 },
    head: { position: [0, 1.95, 4.3], target: [0, 1.9, 0], fit: 0.86 },
};

const createPedestal = () => {
    const brand = getComputedStyle(document.documentElement).getPropertyValue("--brand-400").trim() || "251 191 36";
    const color = new THREE.Color(`rgb(${brand.replaceAll(" ", ", ")})`);

    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1.02, 1.1, 0.12, 72),
        new THREE.MeshStandardMaterial({ color: "#2a3350", roughness: 0.55 })
    );
    base.position.y = -0.062;
    base.receiveShadow = true;

    const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.035, 0.018, 12, 96),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 })
    );
    halo.rotation.x = Math.PI / 2;

    const pedestal = new THREE.Group();
    pedestal.add(base, halo);
    return pedestal;
};

export const createStage = (container, { animate = true, focus = "full" } = {}) => {
    const renderer = createRenderer();
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab";
    container.append(canvas);

    const scene = createScene(renderer);
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 30);
    const turntable = new THREE.Group();
    turntable.rotation.y = 0.32;
    scene.add(turntable, createPedestal());

    const view = { position: new THREE.Vector3(...FOCUS[focus].position), target: new THREE.Vector3(...FOCUS[focus].target) };
    const goal = { position: view.position.clone(), target: view.target.clone() };
    let targetAngle = turntable.rotation.y;
    let current = null;
    let fit = FOCUS[focus].fit;
    let quality = Math.min(window.devicePixelRatio, 2);
    let slowFrames = 0;

    const resize = () => {
        const { clientWidth: width, clientHeight: height } = container;
        if (!width || !height) return;
        renderer.setPixelRatio(quality);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let dragX = null;
    const onDown = (e) => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; };
    const onMove = (e) => {
        if (dragX === null) return;
        targetAngle += (e.clientX - dragX) * 0.012;
        dragX = e.clientX;
    };
    const onUp = () => { dragX = null; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    // En equipos lentos baja la nitidez, y al final las sombras, para que siga fluido
    const adaptQuality = (delta) => {
        slowFrames = delta > 0.045 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames < 12) return;
        slowFrames = 0;
        if (quality > 0.75) {
            quality = Math.max(0.75, quality * 0.7);
            resize();
        } else {
            renderer.shadowMap.autoUpdate = false;
        }
    };

    const timer = new THREE.Timer();
    renderer.setAnimationLoop((now) => {
        timer.update(now);
        adaptQuality(timer.getDelta());
        const ease = 1 - Math.exp(-timer.getDelta() * 7);
        turntable.rotation.y += (targetAngle - turntable.rotation.y) * ease;
        view.position.lerp(goal.position, ease);
        view.target.lerp(goal.target, ease);
        const zoomOut = Math.max(1, fit / camera.aspect);
        camera.position.copy(view.position).sub(view.target).multiplyScalar(zoomOut).add(view.target);
        camera.lookAt(view.target);
        current?.update(animate ? timer.getElapsed() : 1);
        renderer.render(scene, camera);
    });

    return {
        setAvatar(avatar) {
            const next = buildAvatar(avatar);
            if (current) {
                turntable.remove(current.root);
                disposeObject(current.root);
            }
            current = next;
            turntable.add(next.root);
        },
        setFocus(name) {
            const focus = FOCUS[name] || FOCUS.full;
            goal.position.set(...focus.position);
            goal.target.set(...focus.target);
            fit = focus.fit;
        },
        rotate(radians) { targetAngle += radians; },
        /** Mirar de espaldas (capas, mochilas) o de frente. */
        face(direction) {
            const base = direction === "back" ? Math.PI + 0.35 : 0.32;
            targetAngle = base + Math.round((targetAngle - base) / (Math.PI * 2)) * Math.PI * 2;
        },
        dispose() {
            renderer.setAnimationLoop(null);
            observer.disconnect();
            disposeObject(scene);
            scene.environment.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
        },
    };
};
