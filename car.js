import * as THREE from 'three';

export class Car {
    constructor(scene) {
        this.scene = scene;

        // Configuration
        this.maxSpeed = 1.0;
        this.acceleration = 0.01;
        this.friction = 0.98;
        this.turnSpeed = 0.03;

        // State
        this.speed = 0;
        this.velocity = new THREE.Vector3();
        this.input = { up: false, down: false, left: false, right: false };

        // Mesh
        this.mesh = this.createMesh();
        this.scene.add(this.mesh);
    }

    createMesh() {
        const group = new THREE.Group();

        // Body
        const bodyGeo = new THREE.BoxGeometry(1, 0.5, 2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xff0055,
            roughness: 0.2,
            metalness: 0.8,
            emissive: 0xff0055,
            emissiveIntensity: 0.2
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.5;
        body.castShadow = true;
        group.add(body);

        // Roof/Cabin
        const roofGeo = new THREE.BoxGeometry(0.8, 0.4, 1);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        const roof = new THREE.Mesh(roofGeo, roofMat);
        roof.position.set(0, 0.9, -0.2);
        group.add(roof);

        // Headlights (visual only for now)
        const lightGeo = new THREE.BoxGeometry(0.2, 0.1, 0.1);
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xaaddff });

        const leftLight = new THREE.Mesh(lightGeo, lightMat);
        leftLight.position.set(-0.3, 0.5, 1);
        group.add(leftLight);

        const rightLight = new THREE.Mesh(lightGeo, lightMat);
        rightLight.position.set(0.3, 0.5, 1);
        group.add(rightLight);

        // Tail lights
        const tailGeo = new THREE.BoxGeometry(0.2, 0.1, 0.1);
        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });

        const leftTail = new THREE.Mesh(tailGeo, tailMat);
        leftTail.position.set(-0.3, 0.5, -1);
        group.add(leftTail);

        const rightTail = new THREE.Mesh(tailGeo, tailMat);
        rightTail.position.set(0.3, 0.5, -1);
        group.add(rightTail);

        // Underglow (Point Light)
        const neon = new THREE.PointLight(0xff0055, 5, 5);
        neon.position.set(0, 0.1, 0);
        group.add(neon);

        return group;
    }

    update() {
        // Acceleration
        if (this.input.up) {
            this.speed += this.acceleration;
        } else if (this.input.down) {
            this.speed -= this.acceleration;
        } else {
            this.speed *= this.friction; // Drag
        }

        // Cap speed
        this.speed = Math.max(Math.min(this.speed, this.maxSpeed), -this.maxSpeed / 2);

        // Very simple stop threshold
        if (Math.abs(this.speed) < 0.001) this.speed = 0;

        // Steering
        if (this.speed !== 0) {
            const dir = this.speed > 0 ? 1 : -1;
            if (this.input.left) {
                this.mesh.rotation.y += this.turnSpeed * dir;
            } else if (this.input.right) {
                this.mesh.rotation.y -= this.turnSpeed * dir;
            }
        }

        // Apply velocity
        this.velocity.set(0, 0, this.speed);
        this.velocity.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mesh.rotation.y);

        this.mesh.position.add(this.velocity);
    }
}
