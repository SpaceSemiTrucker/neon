import * as THREE from 'three';

export class City {
    constructor(scene) {
        this.scene = scene;
        this.chunkSize = 200;
        this.buildingCount = 100;
        this.buildings = new THREE.Group();
        this.scene.add(this.buildings);

        this.generateCity();
    }

    generateCity() {
        // Floor
        const floorGeo = new THREE.PlaneGeometry(400, 400);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.8,
            metalness: 0.2
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        // Buildings
        const boxGeo = new THREE.BoxGeometry(1, 1, 1);
        const boxMat = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.1,
            metalness: 0.9
        });

        // Window Material (Emissive)
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });

        for (let i = 0; i < this.buildingCount; i++) {
            const width = Math.random() * 5 + 2;
            const height = Math.random() * 20 + 5;
            const depth = Math.random() * 5 + 2;

            // Random position, avoiding center (road)
            let x = (Math.random() - 0.5) * 300;
            let z = (Math.random() - 0.5) * 300;

            // Simple road logic: Keep center clear around Z axis
            if (Math.abs(x) < 15) continue; // Main Avenue

            const building = new THREE.Mesh(boxGeo, boxMat);
            building.scale.set(width, height, depth);
            building.position.set(x, height / 2, z);
            building.castShadow = true;
            building.receiveShadow = true;

            this.addWindows(building, width, height, depth);

            this.buildings.add(building);
        }

        // Street Lights
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        for (let z = -150; z < 150; z += 30) {
            this.createStreetLight(16, z, lightMat);
            this.createStreetLight(-16, z, lightMat);
        }
    }

    addWindows(building, w, h, d) {
        // Simple random glowing windows
        if (Math.random() > 0.5) return;

        const winGeo = new THREE.PlaneGeometry(0.5, 0.5);
        const winMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });

        // Add a few windows
        for (let j = 0; j < 5; j++) {
            const win = new THREE.Mesh(winGeo, winMat);
            // Position on face
            win.position.set(0, (Math.random() - 0.5) * h, d / 2 + 0.01);
            if (Math.random() < 0.5) win.rotation.y = Math.PI; // Back face
            building.add(win);
        }
    }

    createStreetLight(x, z, mat) {
        const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 6);
        const poleMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(x, 3, z);
        this.buildings.add(pole);

        const bulbGeo = new THREE.SphereGeometry(0.3);
        const bulb = new THREE.Mesh(bulbGeo, mat);
        bulb.position.set(0, 3, 0); // Relative to pole
        pole.add(bulb);

        const light = new THREE.PointLight(0xffaa00, 10, 20);
        light.position.set(0, 0, 0);
        bulb.add(light);
    }
}
