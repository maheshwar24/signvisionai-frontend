import React, { useEffect, useRef, useState } from 'react';

const glbPresets = {
  'default': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'LeftHand': { x: 0, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.2, y: -0.1, z: -1.35 },
    'RightForeArm': { x: -0.15, y: 0, z: 0 },
    'RightHand': { x: 0, y: 0, z: 0 },
    'Head': { x: 0, y: 0, z: 0 }
  },
  'hello': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: -0.1 },
    'RightArm': { x: 0.6, y: -0.5, z: -1.8 },
    'RightForeArm': { x: -1.0, y: 0.2, z: -0.3 },
    'RightHand': { x: -0.2, y: 0.1, z: 0.1 },
    'Head': { x: 0.0, y: -0.1, z: -0.05 }
  },
  'hi': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: -0.1 },
    'RightArm': { x: 0.6, y: -0.5, z: -1.8 },
    'RightForeArm': { x: -1.0, y: 0.2, z: -0.3 },
    'RightHand': { x: -0.2, y: 0.1, z: 0.1 },
    'Head': { x: 0.0, y: -0.1, z: -0.05 }
  },
  'thank_you': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0.05 },
    'RightArm': { x: 0.7, y: -0.15, z: -1.3 },
    'RightForeArm': { x: -1.25, y: 0.1, z: 0.1 },
    'Head': { x: 0.08, y: 0, z: 0 }
  },
  'help': {
    'LeftShoulder': { x: 0.05, y: 0.1, z: 0 },
    'LeftArm': { x: 0.45, y: 0.2, z: 0.8 },
    'LeftForeArm': { x: 0.7, y: 0.1, z: 0 },
    'RightShoulder': { x: -0.05, y: -0.1, z: 0 },
    'RightArm': { x: 0.45, y: -0.2, z: -0.8 },
    'RightForeArm': { x: -0.7, y: -0.1, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'emergency': {
    'LeftShoulder': { x: 0.1, y: 0.1, z: 0 },
    'LeftArm': { x: 0.8, y: 0.3, z: 0.6 },
    'LeftForeArm': { x: 0.8, y: 0, z: 0.1 },
    'RightShoulder': { x: 0.1, y: -0.1, z: 0 },
    'RightArm': { x: 0.8, y: -0.3, z: -0.6 },
    'RightForeArm': { x: -0.8, y: 0, z: -0.1 },
    'Head': { x: 0.08, y: 0.05, z: 0 }
  },
  'food': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.6, y: -0.3, z: -1.2 },
    'RightForeArm': { x: -1.4, y: 0.1, z: 0 },
    'Head': { x: -0.08, y: -0.1, z: 0 }
  },
  'water': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.5, y: -0.25, z: -1.15 },
    'RightForeArm': { x: -1.3, y: 0.15, z: 0.1 },
    'Head': { x: -0.04, y: -0.05, z: 0 }
  },
  'good_morning': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.4, y: -0.4, z: -1.3 },
    'RightForeArm': { x: -0.8, y: 0, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'good_evening': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.3, y: -0.4, z: -1.1 },
    'RightForeArm': { x: -0.7, y: 0, z: 0 },
    'Head': { x: 0.03, y: 0, z: 0 }
  },
  'how_are_you': {
    'LeftShoulder': { x: 0.05, y: 0.1, z: 0 },
    'LeftArm': { x: 0.4, y: 0.2, z: 1.0 },
    'LeftForeArm': { x: 0.7, y: 0, z: 0 },
    'RightShoulder': { x: -0.05, y: -0.1, z: 0 },
    'RightArm': { x: 0.4, y: -0.2, z: -1.0 },
    'RightForeArm': { x: -0.7, y: 0, z: 0 },
    'Head': { x: 0.02, y: 0, z: 0 }
  },
  'my_name_is': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.4, y: -0.15, z: -0.85 },
    'RightForeArm': { x: -0.7, y: 0.2, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'yes': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.3, y: -0.1, z: -1.1 },
    'RightForeArm': { x: -0.7, y: 0, z: 0 },
    'Head': { x: 0.1, y: 0, z: 0 }
  },
  'no': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.4, y: -0.2, z: -1.2 },
    'RightForeArm': { x: -0.9, y: 0, z: 0 },
    'Head': { x: 0, y: 0.15, z: 0 }
  },
  'stop': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.8, y: -0.2, z: -1.0 },
    'RightForeArm': { x: -0.3, y: 0, z: 0 },
    'Head': { x: -0.05, y: 0, z: 0 }
  },
  'ok': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.55, y: -0.35, z: -1.5 },
    'RightForeArm': { x: -1.0, y: 0.1, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'fine': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.4, y: -0.1, z: -0.95 },
    'RightForeArm': { x: -1.1, y: 0.2, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'please': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.5, y: 0.15, z: 0.95 },
    'LeftForeArm': { x: 0.95, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.5, y: -0.15, z: -0.95 },
    'RightForeArm': { x: -0.95, y: 0, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'sorry': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.45, y: -0.15, z: -0.9 },
    'RightForeArm': { x: -1.2, y: 0.1, z: 0 },
    'Head': { x: 0.08, y: 0, z: 0 }
  },
  'good_night': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.45, y: -0.3, z: -1.2 },
    'RightForeArm': { x: -0.85, y: 0, z: 0 },
    'Head': { x: -0.05, y: 0, z: 0 }
  },
  'love': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.55, y: -0.3, z: -1.35 },
    'RightForeArm': { x: -1.0, y: 0, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'friend': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.4, y: 0.2, z: 1.0 },
    'LeftForeArm': { x: 0.7, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.4, y: -0.2, z: -1.0 },
    'RightForeArm': { x: -0.7, y: 0, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'need_doctor': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.3, y: 0.1, z: 0.95 },
    'LeftForeArm': { x: 0.8, y: 0.15, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.45, y: -0.1, z: -0.85 },
    'RightForeArm': { x: -1.15, y: -0.1, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'call_police': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.2, y: 0.1, z: 1.35 },
    'LeftForeArm': { x: 0.15, y: 0, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.65, y: -0.4, z: -1.6 },
    'RightForeArm': { x: -1.2, y: 0.2, z: 0 },
    'Head': { x: -0.05, y: 0, z: 0 }
  },
  'hospital': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 1.15, y: 0.2, z: 0.45 },
    'LeftForeArm': { x: 0.9, y: 0.2, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 1.15, y: -0.2, z: -0.45 },
    'RightForeArm': { x: -0.9, y: -0.2, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  },
  'doctor': {
    'LeftShoulder': { x: 0, y: 0, z: 0 },
    'LeftArm': { x: 0.3, y: 0.1, z: 0.95 },
    'LeftForeArm': { x: 0.8, y: 0.15, z: 0 },
    'RightShoulder': { x: 0, y: 0, z: 0 },
    'RightArm': { x: 0.45, y: -0.1, z: -0.85 },
    'RightForeArm': { x: -1.15, y: -0.1, z: 0 },
    'Head': { x: 0.05, y: 0, z: 0 }
  }
};

const AvatarCanvas = ({ gesture = 'default', speedRate = 1.0, width = 300, height = 300 }) => {
  const canvasRef = useRef(null);
  const [statusText, setStatusText] = useState('INITIALIZING ENGINE...');
  const [statusColor, setStatusColor] = useState('var(--accent-cyan)');
  const [useGLB, setUseGLB] = useState(false);

  // References for Three.js instance data
  const contextRef = useRef({
    scene: null,
    camera: null,
    renderer: null,
    glbModel: null,
    glbBones: {},
    glbHeadMesh: null,
    joints: { holoOuter: null, holoInner: null, holoCore: null },
    animationLoopId: null,
    eyeBlinking: false,
    currentGestureState: 'default',
    targetRotationsGLB: JSON.parse(JSON.stringify(glbPresets.default))
  });

  // Keep gesture updated in ref so loop reads the latest value
  useEffect(() => {
    contextRef.current.currentGestureState = gesture;
    const target = glbPresets[gesture] || glbPresets['default'];
    for (let j in target) {
      contextRef.current.targetRotationsGLB[j] = target[j];
    }
    const mode = useGLB ? "GLB RIG" : "HOLOGRAM CORE";
    setStatusText(`${mode}: ${gesture.toUpperCase().replace('_', ' ')}`);
    setStatusColor("var(--accent-cyan)");
  }, [gesture, useGLB]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const THREE = window.THREE;
    if (!THREE) {
      setStatusText('THREE.JS LIBRARY NOT FOUND');
      setStatusColor('var(--accent-red)');
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 2.1);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // studio lighting rig
    const ambientLight = new THREE.AmbientLight(0x2d2d3a, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff0e3, 1.6);
    keyLight.position.set(3, 4, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0006;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdfebff, 0.95);
    fillLight.position.set(-3, 2, 2.5);
    scene.add(fillLight);

    const rimLight1 = new THREE.DirectionalLight(0xddf5ff, 2.6);
    rimLight1.position.set(-2, 3.5, -4);
    scene.add(rimLight1);

    const rimLight2 = new THREE.DirectionalLight(0xfff5ee, 2.2);
    rimLight2.position.set(2, 2.5, -4);
    scene.add(rimLight2);

    const bounceLight = new THREE.DirectionalLight(0x3d2716, 0.35);
    bounceLight.position.set(0, -3, 0);
    scene.add(bounceLight);

    // Floor catcher
    const floorGeo = new THREE.PlaneGeometry(10, 10);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.65;
    floor.receiveShadow = true;
    scene.add(floor);

    // Build procedural mesh placeholders
    const baseGroup = new THREE.Group();
    baseGroup.name = 'procedural_avatar_root';
    scene.add(baseGroup);

    const holoCyan = new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.2 });
    const holoPurple = new THREE.MeshBasicMaterial({ color: 0x7000ff, wireframe: true, transparent: true, opacity: 0.12 });

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.015, 8, 32), holoCyan);
    ringOuter.rotation.x = Math.PI / 2;
    ringOuter.position.y = 0.5;
    baseGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.012, 8, 32), holoPurple);
    ringInner.rotation.x = Math.PI / 2;
    ringInner.position.y = 0.5;
    baseGroup.add(ringInner);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), holoCyan);
    core.position.y = 0.5;
    baseGroup.add(core);

    contextRef.current.joints = { holoOuter: ringOuter, holoInner: ringInner, holoCore: core };
    contextRef.current.scene = scene;
    contextRef.current.camera = camera;
    contextRef.current.renderer = renderer;

    let isDestroyed = false;

    // Load GLB Model
    const loadGLB = () => {
      if (typeof THREE.GLTFLoader === 'undefined') {
        setStatusText('GLTFLoader not loaded.');
        return;
      }
      setStatusText('INITIALIZING META-HUMAN GLB RIG...');
      setStatusColor('var(--accent-cyan)');

      const loader = new THREE.GLTFLoader();
      loader.load('/assets/male.glb', (gltf) => {
        if (isDestroyed) return;
        console.log('React Avatar GLB loaded.');

        // Remove procedural groups
        const toRemove = [];
        scene.traverse((child) => {
          if (child.name === 'procedural_avatar_root') {
            toRemove.push(child);
          }
        });
        toRemove.forEach(r => scene.remove(r));

        const model = gltf.scene;
        scene.add(model);
        model.position.set(0, -0.65, 0);
        model.scale.set(0.92, 0.92, 0.92);

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              const matName = child.name.toLowerCase();
              if (matName.includes("skin") || matName.includes("head") || matName.includes("face") || matName.includes("body")) {
                child.material.roughness = 0.52;
                child.material.metalness = 0.02;
                if (child.material.emissive) {
                  child.material.emissive.setHex(0x2b130e);
                  child.material.emissiveIntensity = 0.18;
                }
              } else if (matName.includes("eye") || matName.includes("cornea") || matName.includes("sclera")) {
                child.material.roughness = 0.01;
                child.material.metalness = 0.8;
              } else if (matName.includes("hair") || matName.includes("brow") || matName.includes("beard")) {
                child.material.roughness = 0.85;
                child.material.metalness = 0.0;
              } else if (matName.includes("suit") || matName.includes("cloth") || matName.includes("jacket") || matName.includes("shirt")) {
                child.material.roughness = 0.72;
                child.material.metalness = 0.05;
              } else if (matName.includes("tie")) {
                child.material.roughness = 0.32;
                child.material.metalness = 0.1;
              }
            }
          }
        });

        // Map bones
        const bones = {};
        let headMesh = null;
        model.traverse((child) => {
          if (child.isBone) {
            const name = child.name;
            const bonesToMap = [
              'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand',
              'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand',
              'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'
            ];
            bonesToMap.forEach(bKey => {
              if (name.includes(bKey)) {
                bones[bKey] = child;
              }
            });
            const fingers = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
            fingers.forEach(f => {
              for (let s = 1; s <= 3; s++) {
                const lKey = `LeftHand${f}${s}`;
                const rKey = `RightHand${f}${s}`;
                if (name.includes(lKey)) bones[lKey] = child;
                if (name.includes(rKey)) bones[rKey] = child;
              }
            });
          }
          if (child.isMesh && (child.name.includes("Head") || child.name.includes("Avatar"))) {
            headMesh = child;
          }
        });

        contextRef.current.glbModel = model;
        contextRef.current.glbBones = bones;
        contextRef.current.glbHeadMesh = headMesh;
        setUseGLB(true);
        setStatusText("AI AVATAR: META-HUMAN ACTIVE");
        setStatusColor("var(--accent-green)");
      }, undefined, (err) => {
        console.warn("GLB load failed. Procedural hologram mode fallback active.", err);
        setUseGLB(false);
        setStatusText("AI AVATAR: DIAGNOSTIC PEDESTAL ACTIVE (OFFLINE)");
        setStatusColor("var(--accent-cyan)");
      });
    };

    loadGLB();

    // Physics Animation loop
    const setBlinking = (blink) => {
      contextRef.current.eyeBlinking = blink;
      const head = contextRef.current.glbHeadMesh;
      if (head && head.morphTargetInfluences && head.morphTargetDictionary) {
        const lBlink = head.morphTargetDictionary['eyeBlinkLeft'] || head.morphTargetDictionary['eyeBlink_L'];
        const rBlink = head.morphTargetDictionary['eyeBlinkRight'] || head.morphTargetDictionary['eyeBlink_R'];
        if (lBlink !== undefined) head.morphTargetInfluences[lBlink] = blink ? 1.0 : 0.0;
        if (rBlink !== undefined) head.morphTargetInfluences[rBlink] = blink ? 1.0 : 0.0;
      }
    };

    const applyFingerBends = (rate) => {
      const gesture = contextRef.current.currentGestureState;
      const bones = contextRef.current.glbBones;
      let bends = { thumb: 0.3, index: 0.3, middle: 0.3, ring: 0.3, pinky: 0.3 };

      if (gesture === 'yes' || gesture === 'sorry' || gesture === 'emergency') {
        bends = { thumb: 1.1, index: 1.3, middle: 1.3, ring: 1.3, pinky: 1.3 };
      } else if (gesture === 'no') {
        bends = { thumb: 1.1, index: 0, middle: 0, ring: 1.3, pinky: 1.3 };
      } else if (gesture === 'help') {
        bends = { thumb: 0, index: 1.3, middle: 1.3, ring: 1.3, pinky: 1.3 };
      } else if (gesture === 'water') {
        bends = { thumb: 1.0, index: 0, middle: 0, ring: 0, pinky: 1.3 };
      } else if (gesture === 'food') {
        bends = { thumb: 0.6, index: 0.6, middle: 0.6, ring: 0.6, pinky: 0.6 };
      } else if (gesture === 'ok') {
        bends = { thumb: 0.7, index: 0.7, middle: 0, ring: 0, pinky: 0 };
      } else if (['hello', 'hi', 'thank_you', 'please', 'fine', 'stop', 'good_morning', 'good_evening', 'how_are_you'].includes(gesture)) {
        bends = { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 };
      }

      const sides = ['LeftHand', 'RightHand'];
      sides.forEach(prefix => {
        for (let name in bends) {
          const angle = bends[name];
          const bone1 = bones[`${prefix}${name.charAt(0).toUpperCase() + name.slice(1)}1`];
          const bone2 = bones[`${prefix}${name.charAt(0).toUpperCase() + name.slice(1)}2`];
          const bone3 = bones[`${prefix}${name.charAt(0).toUpperCase() + name.slice(1)}3`];

          const targetQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(angle, 0, 0));
          if (bone1) bone1.quaternion.slerp(targetQ, rate);
          if (bone2) bone2.quaternion.slerp(targetQ, rate);
          if (bone3) bone3.quaternion.slerp(targetQ, rate);
        }
      });
    };

    const renderLoop = () => {
      if (isDestroyed) return;

      const time = Date.now() * 0.001;
      const rate = 0.08 * speedRate;

      // Natural eye blinking
      if (Math.random() < 0.018 && !contextRef.current.eyeBlinking) {
        const doubleBlink = Math.random() < 0.35;
        setBlinking(true);
        setTimeout(() => {
          setBlinking(false);
          if (doubleBlink) {
            setTimeout(() => {
              setBlinking(true);
              setTimeout(() => setBlinking(false), 100);
            }, 150);
          }
        }, 120);
      }

      // Breathing and drifting
      const breathX = Math.sin(time * 1.8) * 0.015;
      const breathY = Math.cos(time * 1.5) * 0.005;
      const driftX = Math.sin(time * 0.85) * 0.025;
      const driftY = Math.cos(time * 1.1) * 0.02;

      const activeModel = contextRef.current.glbModel;
      const bones = contextRef.current.glbBones;
      const head = contextRef.current.glbHeadMesh;

      if (activeModel) {
        for (let jointName in contextRef.current.targetRotationsGLB) {
          const bone = bones[jointName];
          if (bone) {
            let rx = contextRef.current.targetRotationsGLB[jointName].x;
            let ry = contextRef.current.targetRotationsGLB[jointName].y;
            let rz = contextRef.current.targetRotationsGLB[jointName].z;

            if (jointName === 'Head') {
              if (contextRef.current.currentGestureState === 'yes') {
                rx += Math.sin(time * 11) * 0.12;
              } else if (contextRef.current.currentGestureState === 'no') {
                ry += Math.sin(time * 11) * 0.16;
              } else if (contextRef.current.currentGestureState === 'emergency') {
                rx += Math.sin(time * 14) * 0.05;
                ry += Math.cos(time * 14) * 0.05;
              }
              rx += driftX;
              ry += driftY;
            }

            if (jointName === 'Neck') {
              rx += driftX * 0.5;
              ry += driftY * 0.5;
            }

            if (jointName === 'Spine' || jointName === 'Spine1' || jointName === 'Spine2') {
              rx += breathX * 0.45;
              ry += breathY * 0.2;
            }

            if (jointName === 'LeftShoulder' || jointName === 'RightShoulder') {
              rx += breathX * 0.3;
            }

            const targetQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
            bone.quaternion.slerp(targetQ, rate);
          }
        }

        applyFingerBends(rate);

        // Mouth flap morph target binding
        if (head && head.morphTargetInfluences && head.morphTargetDictionary) {
          const openIdx = head.morphTargetDictionary['mouthOpen'] || 
                          head.morphTargetDictionary['jawOpen'] || 
                          head.morphTargetDictionary['viseme_O'];
          if (openIdx !== undefined) {
            if (window.speechSynthesis && window.speechSynthesis.speaking) {
              const noise = Math.sin(Date.now() * 0.04) * 0.15;
              const targetFlap = Math.abs(Math.sin(Date.now() * 0.025)) * 0.75 + noise;
              const clampedFlap = Math.max(0.1, Math.min(1.0, targetFlap));
              head.morphTargetInfluences[openIdx] = THREE.MathUtils.lerp(head.morphTargetInfluences[openIdx], clampedFlap, 0.22);
            } else {
              head.morphTargetInfluences[openIdx] = THREE.MathUtils.lerp(head.morphTargetInfluences[openIdx], 0.0, 0.22);
            }
          }

          const smileL = head.morphTargetDictionary['mouthSmileLeft'] || head.morphTargetDictionary['mouthSmile_L'];
          const smileR = head.morphTargetDictionary['mouthSmileRight'] || head.morphTargetDictionary['mouthSmile_R'];
          const browUp = head.morphTargetDictionary['browInnerUp'] || head.morphTargetDictionary['browOuterUp_L'];

          let targetSmile = 0.0;
          let targetBrow = 0.0;

          if (contextRef.current.currentGestureState === 'hello' || contextRef.current.currentGestureState === 'thank_you') {
            targetSmile = 0.65;
          } else if (contextRef.current.currentGestureState === 'help') {
            targetBrow = 0.45;
          } else if (contextRef.current.currentGestureState === 'emergency') {
            targetBrow = 0.75;
          }

          if (smileL !== undefined) head.morphTargetInfluences[smileL] = THREE.MathUtils.lerp(head.morphTargetInfluences[smileL], targetSmile, 0.08);
          if (smileR !== undefined) head.morphTargetInfluences[smileR] = THREE.MathUtils.lerp(head.morphTargetInfluences[smileR], targetSmile, 0.08);
          if (browUp !== undefined) head.morphTargetInfluences[browUp] = THREE.MathUtils.lerp(head.morphTargetInfluences[browUp], targetBrow, 0.08);
        }
      } else {
        // Fallback procedural animation
        const joints = contextRef.current.joints;
        if (joints.holoOuter) {
          joints.holoOuter.rotation.z += 0.015;
          joints.holoOuter.position.y = 0.5 + Math.sin(time * 2.2) * 0.04;
        }
        if (joints.holoInner) {
          joints.holoInner.rotation.z -= 0.02;
          joints.holoInner.position.y = 0.5 - Math.sin(time * 2.2) * 0.025;
        }
        if (joints.holoCore) {
          joints.holoCore.rotation.x += 0.015;
          joints.holoCore.rotation.y += 0.025;
          joints.holoCore.scale.setScalar(1.0 + Math.sin(time * 4) * 0.08);
        }
      }

      // Camera auto zoom
      const targetZ = contextRef.current.currentGestureState !== 'default' ? 1.68 : 2.1;
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, rate);
      const targetY = contextRef.current.currentGestureState !== 'default' ? 1.22 : 1.35;
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, rate);

      renderer.render(scene, camera);
      contextRef.current.animationLoopId = requestAnimationFrame(renderLoop);
    };

    contextRef.current.animationLoopId = requestAnimationFrame(renderLoop);

    return () => {
      isDestroyed = true;
      if (contextRef.current.animationLoopId) {
        cancelAnimationFrame(contextRef.current.animationLoopId);
      }
      // Clean up geometries and materials
      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        } else {
          object.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [width, height, speedRate]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '300px' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      <div 
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          fontSize: '11px',
          fontFamily: 'monospace',
          color: statusColor,
          background: 'rgba(6, 6, 12, 0.75)',
          padding: '4px 8px',
          borderRadius: '4px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none',
          textTransform: 'uppercase',
          fontWeight: 'bold',
          letterSpacing: '0.5px'
        }}
      >
        <span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: statusColor, marginRight: '6px', verticalAlign: 'middle' }}></span>
        {statusText}
      </div>
    </div>
  );
};

export default AvatarCanvas;
