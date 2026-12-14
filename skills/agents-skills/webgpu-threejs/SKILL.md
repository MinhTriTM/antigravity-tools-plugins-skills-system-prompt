---
name: webgpu-threejs
description: Hướng dẫn chuyên sâu phát triển Game 2D/3D Web, tương tác thời gian thực và đồ họa không gian ba chiều bằng Three.js, React Three Fiber (R3F) và WebGPU. Bao gồm quản lý Scene/Camera, vòng lặp Game Loop, tải mô hình 3D (GLTF/GLB), vật lý (Rapier), điều khiển nhân vật và tối ưu hiệu năng đồ họa.
---

# WebGPU & Three.js Game Engineering — Kỹ Năng Lập Trình Game & Đồ Họa 3D

Kỹ năng này hướng dẫn AI Agent viết mã nguồn trò chơi trên nền web (Web Games 2D/3D) và ứng dụng đồ họa không gian tương tác cao bằng **Three.js**, **React Three Fiber (R3F)** và API đồ họa thế hệ mới **WebGPU**.

---

## 1. Khởi Tạo Scene, Camera & WebGPURenderer Chuẩn

Khi viết ứng dụng Three.js hiện đại, sử dụng kiến trúc chuẩn quản lý resize và vòng lặp delta time:

```javascript
import * as THREE from 'three';
// Khi dùng WebGPU (Three.js r160+):
// import WebGPURenderer from 'three/addons/renderers/webgpu/WebGPURenderer.js';

class GameApp {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0e17);
    this.scene.fog = new THREE.FogExp2(0x0a0e17, 0.015);

    // Camera phối cảnh
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 5, 12);

    // Renderer tối ưu
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();
    this.setupLighting();
    this.setupEvents();
    this.animate();
  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfffaed, 2.0);
    sun.position.set(20, 40, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    this.scene.add(sun);
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = this.clock.getDelta();
    // Cập nhật logic game ở đây
    this.renderer.render(this.scene, this.camera);
  }
}
```

---

## 2. Hệ Thống Điều Khiển Nhân Vật (Character Controller)

Xử lý di chuyển WASD mượt mà kết hợp xoay camera:

```javascript
class PlayerController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.keys = { forward: false, backward: false, left: false, right: false };
    this.speed = 10.0;
    this.velocity = new THREE.Vector3();

    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
  }

  onKey(event, isDown) {
    switch (event.code) {
      case 'KeyW': this.keys.forward = isDown; break;
      case 'KeyS': this.keys.backward = isDown; break;
      case 'KeyA': this.keys.left = isDown; break;
      case 'KeyD': this.keys.right = isDown; break;
    }
  }

  update(delta) {
    const direction = new THREE.Vector3();
    if (this.keys.forward) direction.z -= 1;
    if (this.keys.backward) direction.z += 1;
    if (this.keys.left) direction.x -= 1;
    if (this.keys.right) direction.x += 1;

    direction.normalize();
    // Di chuyển theo hướng nhìn của camera
    direction.applyEuler(new THREE.Euler(0, this.camera.rotation.y, 0));
    
    this.camera.position.addScaledVector(direction, this.speed * delta);
  }
}
```

---

## 3. Tải Mô Hình 3D (GLTF / GLB Loader với DRACO)

Tải nhân vật và bản đồ game 3D với nén Draco:

```javascript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

gltfLoader.load('assets/character.glb', (gltf) => {
  const model = gltf.scene;
  model.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  scene.add(model);
});
```

---

## 4. React Three Fiber (R3F) & Rapier Physics

Khi lập trình trong hệ sinh thái React:

```tsx
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics, RigidBody } from '@react-three/rapier';
import { OrbitControls } from '@react-three/drei';
import { useRef } from 'react';

function BouncingBall() {
  return (
    <RigidBody restitution={0.8} colliders="ball">
      <mesh position={[0, 5, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.1} metalness={0.9} />
      </mesh>
    </RigidBody>
  );
}

export function Game3D() {
  return (
    <Canvas shadows camera={{ position: [0, 8, 15], fov: 50 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 15, 10]} castShadow />
      <Physics gravity={[0, -9.81, 0]}>
        <BouncingBall />
        <RigidBody type="fixed">
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </RigidBody>
      </Physics>
      <OrbitControls />
    </Canvas>
  );
}
```

---

## 5. Nguyên Tắc Tránh Rò Rỉ Bộ Nhớ (Memory Management)
- Khi xóa object khỏi scene, bắt buộc gọi `mesh.geometry.dispose()` và `mesh.material.dispose()`.
- Hủy bỏ các Event Listener khi component unmount.
- Tận dụng `InstancedMesh` khi cần vẽ hàng ngàn vật thể giống nhau (cỏ, cây, đạn, sao).
