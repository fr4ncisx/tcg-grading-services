import * as THREE from "three";
import {
  createSlabLabelTexture,
  type SlabLabelData,
} from "./slab-label-texture";

export interface Slab3DSceneConfig {
  container: HTMLDivElement;
  labelData: SlabLabelData;
  frontImageUrl: string;
  backImageUrl?: string;
}

export class Slab3DScene {
  private container: HTMLDivElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private rootGroup: THREE.Group;
  private slabMesh: THREE.Mesh | null = null;
  private cardMesh: THREE.Mesh | null = null;
  private backCardMesh: THREE.Mesh | null = null;
  private labelMesh: THREE.Mesh | null = null;
  private spotLight: THREE.PointLight;
  private animationFrameId: number | null = null;

  private isPointerDown = false;
  private previousPointerPosition = { x: 0, y: 0 };
  private targetRotation = { x: 0, y: 0 };
  private currentRotation = { x: 0, y: 0 };
  private autoRotate = true;

  constructor(config: Slab3DSceneConfig) {
    this.container = config.container;

    const width = this.container.clientWidth || 400;
    const height = this.container.clientHeight || 560;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 8);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    this.scene.add(ambientLight);

    const mainDirLight = new THREE.DirectionalLight(0xfff8e7, 2.2);
    mainDirLight.position.set(5, 8, 5);
    this.scene.add(mainDirLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(-5, -5, -4);
    this.scene.add(rimLight);

    this.spotLight = new THREE.PointLight(0xfef08a, 2.5, 12, 1);
    this.spotLight.position.set(0, 2, 4);
    this.scene.add(this.spotLight);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.buildSlab(config);

    this.bindEvents();
    this.animate();
  }

  private buildSlab(config: Slab3DSceneConfig) {
    const slabWidth = 3.6;
    const slabHeight = 5.4;
    const slabDepth = 0.24;

    const acrylicGeo = new THREE.BoxGeometry(slabWidth, slabHeight, slabDepth);
    const acrylicMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      transmission: 0.92,
      ior: 1.49,
      roughness: 0.05,
      metalness: 0.02,
      thickness: 0.4,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    this.slabMesh = new THREE.Mesh(acrylicGeo, acrylicMat);
    this.rootGroup.add(this.slabMesh);

    const edgeGeo = new THREE.BoxGeometry(
      slabWidth - 0.1,
      slabHeight - 0.1,
      slabDepth - 0.06,
    );
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const edgeMesh = new THREE.Mesh(edgeGeo, edgeMat);
    this.rootGroup.add(edgeMesh);

    const labelTexture = createSlabLabelTexture(config.labelData);
    const labelGeo = new THREE.PlaneGeometry(3.2, 1.05);
    const labelMat = new THREE.MeshStandardMaterial({
      map: labelTexture,
      roughness: 0.25,
      metalness: 0.4,
      side: THREE.FrontSide,
    });
    this.labelMesh = new THREE.Mesh(labelGeo, labelMat);
    this.labelMesh.position.set(0, 1.85, 0.02);
    this.rootGroup.add(this.labelMesh);

    const backLabelMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.3,
      metalness: 0.2,
      side: THREE.BackSide,
    });
    const backLabelMesh = new THREE.Mesh(labelGeo, backLabelMat);
    backLabelMesh.position.set(0, 1.85, -0.02);
    this.rootGroup.add(backLabelMesh);

    const textureLoader = new THREE.TextureLoader();
    const cardWidth = 3.0;
    const cardHeight = 3.7;
    const cardGeo = new THREE.PlaneGeometry(cardWidth, cardHeight);

    textureLoader.load(
      config.frontImageUrl,
      (frontTex) => {
        frontTex.colorSpace = THREE.SRGBColorSpace;
        const cardFrontMat = new THREE.MeshStandardMaterial({
          map: frontTex,
          roughness: 0.3,
          metalness: 0.15,
          side: THREE.FrontSide,
        });
        this.cardMesh = new THREE.Mesh(cardGeo, cardFrontMat);
        this.cardMesh.position.set(0, -0.65, 0.02);
        this.rootGroup.add(this.cardMesh);
      },
      undefined,
      () => {
        const fallbackMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.4,
        });
        this.cardMesh = new THREE.Mesh(cardGeo, fallbackMat);
        this.cardMesh.position.set(0, -0.65, 0.02);
        this.rootGroup.add(this.cardMesh);
      },
    );

    const backUrl = config.backImageUrl || "/images/card_back_generic.png";
    textureLoader.load(
      backUrl,
      (backTex) => {
        backTex.colorSpace = THREE.SRGBColorSpace;
        const cardBackMat = new THREE.MeshStandardMaterial({
          map: backTex,
          roughness: 0.35,
          metalness: 0.1,
          side: THREE.BackSide,
        });
        this.backCardMesh = new THREE.Mesh(cardGeo, cardBackMat);
        this.backCardMesh.position.set(0, -0.65, -0.02);
        this.rootGroup.add(this.backCardMesh);
      },
      undefined,
      () => {
        const fallbackBackMat = new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          roughness: 0.5,
          side: THREE.BackSide,
        });
        this.backCardMesh = new THREE.Mesh(cardGeo, fallbackBackMat);
        this.backCardMesh.position.set(0, -0.65, -0.02);
        this.rootGroup.add(this.backCardMesh);
      },
    );
  }

  public setAutoRotate(value: boolean) {
    this.autoRotate = value;
  }

  public flipToFront() {
    this.targetRotation.y = 0;
    this.targetRotation.x = 0;
    this.autoRotate = false;
  }

  public flipToBack() {
    this.targetRotation.y = Math.PI;
    this.targetRotation.x = 0;
    this.autoRotate = false;
  }

  public resetView() {
    this.targetRotation.x = 0;
    this.targetRotation.y = 0;
    this.autoRotate = true;
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      this.isPointerDown = true;
      this.autoRotate = false;
      this.previousPointerPosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      this.spotLight.position.set(nx * 4, ny * 4 + 2, 4);

      if (!this.isPointerDown) return;

      const deltaX = e.clientX - this.previousPointerPosition.x;
      const deltaY = e.clientY - this.previousPointerPosition.y;

      this.targetRotation.y += deltaX * 0.008;
      this.targetRotation.x += deltaY * 0.008;

      this.targetRotation.x = Math.max(
        -1.2,
        Math.min(1.2, this.targetRotation.x),
      );

      this.previousPointerPosition = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      this.isPointerDown = false;
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    this.onWindowResize = () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      if (w === 0 || h === 0) return;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    window.addEventListener("resize", this.onWindowResize);
  }

  private onWindowResize: () => void = () => {};

  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);

    if (this.autoRotate) {
      this.targetRotation.y += 0.008;
    }

    this.currentRotation.x +=
      (this.targetRotation.x - this.currentRotation.x) * 0.08;
    this.currentRotation.y +=
      (this.targetRotation.y - this.currentRotation.y) * 0.08;

    this.rootGroup.rotation.x = this.currentRotation.x;
    this.rootGroup.rotation.y = this.currentRotation.y;

    this.renderer.render(this.scene, this.camera);
  };

  public destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener("resize", this.onWindowResize);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
