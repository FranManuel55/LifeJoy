import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { BODIES, ITEMS, createAvatar } from "../catalog.js";
import { buildAvatar, buildItem, hasModel } from "./index.js";

test("todos los objetos del catálogo tienen modelo, y ninguno queda vacío", () => {
    for (const item of ITEMS) {
        assert.ok(hasModel(item.id), `falta el modelo de ${item.id}`);
        for (const { id: body } of BODIES) {
            const size = new THREE.Box3().setFromObject(buildItem(item, { body })).getSize(new THREE.Vector3());
            const isValid = [size.x, size.y, size.z].every(n => Number.isFinite(n) && n > 0 && n < 3);
            assert.ok(isValid, `${item.id} (${body}): ${size.toArray()}`);
        }
    }
});

test("cada objeto se puede equipar y animar en los dos cuerpos", () => {
    for (const { id: body } of BODIES) {
        for (const item of ITEMS) {
            const avatar = createAvatar(body);
            avatar.equipped[item.slot] = item.id;
            const { root, update } = buildAvatar(avatar);
            update(0);
            update(1.3);
            root.traverse(node => {
                assert.ok(node.position.toArray().every(Number.isFinite), `${item.id}: posición inválida`);
                assert.ok(node.scale.toArray().every(Number.isFinite), `${item.id}: escala inválida`);
            });
        }
    }
});
