import { useRef, useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";
import { createShortsTextures } from "../lib/createShortsTexture";

// ── Put your GLB file in /public and update this path ──
const MODEL_URL = "/soccer_shorts.glb";
useGLTF.preload(MODEL_URL);

export type ViewMode = "front" | "back" | "perspective";
export type TextureMode = "fabric" | "padding";

// ─── Model ──────────────────────────────────────────────────────────────────

interface ModelProps {
  onLoaded: () => void;
  colorHex: string;
  textureMode: TextureMode;
}

function Model({ onLoaded, colorHex, textureMode }: ModelProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { gl } = useThree();
  const clonedScene = useRef<THREE.Group>(scene.clone(true));
  const initRef = useRef(false);

  const textures = useMemo(
    () => createShortsTextures(gl.capabilities.getMaxAnisotropy()),
    [gl],
  );

  // One-time setup: clone materials, enable shadows, auto-scale & center
  useEffect(() => {
    const s = clonedScene.current;
    if (!s || initRef.current) return;
    initRef.current = true;

    s.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = (mesh.material as THREE.Material).clone();
      }
    });

    const box = new THREE.Box3().setFromObject(s);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 2.5 / maxDim;
    s.scale.setScalar(scale);
    s.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

    onLoaded();
  }, [onLoaded]);

  // Apply texture + colour whenever they change
  useEffect(() => {
    const s = clonedScene.current;
    if (!s) return;
    const baseColor = new THREE.Color(colorHex);

    s.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const mats = Array.isArray(mesh.material)
        ? (mesh.material as THREE.MeshStandardMaterial[])
        : [mesh.material as THREE.MeshStandardMaterial];

      mats.forEach((m) => {
        if (!m.isMeshStandardMaterial) return;

        if (textureMode === "padding") {
          m.map = textures.paddingMap;
          m.roughnessMap = textures.roughnessMap;
          m.roughness = 0.70;
          m.metalness = 0.00;
          m.envMapIntensity = 0.6;
        } else {
          m.map = textures.fabricMap;
          m.roughnessMap = null;
          m.roughness = 0.38;
          m.metalness = 0.04;
          m.envMapIntensity = 1.1;
        }

        m.color.set(baseColor);
        m.needsUpdate = true;
      });
    });
  }, [textureMode, colorHex, textures]);

  return <primitive object={clonedScene.current} />;
}

// ─── Camera rig ──────────────────────────────────────────────────────────────

interface CameraRigProps {
  view: ViewMode;
  autoRotate: boolean;
}

function CameraRig({ view, autoRotate }: CameraRigProps) {
  const { camera } = useThree();
  const targetRef = useRef({ x: 0, y: 0, z: 0 });
  const rotRef = useRef(0);

  useEffect(() => {
    const targets: Record<ViewMode, { x: number; y: number; z: number }> = {
      front:       { x: 0, y: 0.3, z:  4.5 },
      back:        { x: 0, y: 0.3, z: -4.5 },
      perspective: { x: 3, y: 1.5, z:  3.5 },
    };
    targetRef.current = targets[view];
    rotRef.current = 0;
  }, [view]);

  useFrame((_, delta) => {
    if (autoRotate && view === "perspective") {
      rotRef.current += delta * 0.4;
      const r = 4.8;
      targetRef.current = {
        x: Math.sin(rotRef.current) * r,
        y: 1.5,
        z: Math.cos(rotRef.current) * r,
      };
    }
    const p = camera.position;
    const t = targetRef.current;
    const s = 0.04;
    p.x += (t.x - p.x) * s;
    p.y += (t.y - p.y) * s;
    p.z += (t.z - p.z) * s;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// ─── Scene ───────────────────────────────────────────────────────────────────

interface ProductSceneProps {
  view: ViewMode;
  autoRotate: boolean;
  onLoaded: () => void;
  colorHex: string;
  textureMode: TextureMode;
}

export default function ProductScene({
  view,
  autoRotate,
  onLoaded,
  colorHex,
  textureMode,
}: ProductSceneProps) {
  return (
    <>
      <CameraRig view={view} autoRotate={autoRotate} />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableRotate={!autoRotate || view !== "perspective"}
        minDistance={2.5}
        maxDistance={8}
        target={[0, 0, 0]}
        makeDefault
      />

      <ambientLight intensity={0.55} />
      <directionalLight
        position={[3, 6, 5]} intensity={1.9} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-far={20} shadow-camera-near={0.1}
        shadow-camera-left={-5} shadow-camera-right={5}
        shadow-camera-top={5} shadow-camera-bottom={-5}
      />
      <directionalLight position={[-3, 3, -3]} intensity={0.6} color="#c8d8ff" />
      <directionalLight position={[0, 8, -5]}  intensity={0.8} />
      <pointLight       position={[0, -2, 0]}  intensity={0.35} color="#dde8ff" />

      <Environment preset="studio" />

      <Model onLoaded={onLoaded} colorHex={colorHex} textureMode={textureMode} />

      <ContactShadows
        position={[0, -1.4, 0]}
        opacity={0.35} scale={8} blur={2.5} far={3}
        color="#1a1a2e"
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.42, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#f8f9fa" roughness={1} metalness={0} />
      </mesh>
    </>
  );
}