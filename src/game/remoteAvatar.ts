import * as THREE from 'three';
import { PlayerPosePayload } from './multiplayer';
import { EmoteKind } from './types';

/**
 * Realistic Articulated 3D Human Survivor / Hospital Patient Character Mesh.
 * - Anatomically contoured LatheGeometry torso, rounded shoulders, neck, sculpted face (jaw, nose, brow, eyes, lips, ears), layered hair.
 * - Full hierarchical joints: Hips -> Spine/Torso -> Neck/Head, Left/Right Shoulders -> Elbows -> Hands, Left/Right Hips -> Knees -> Ankles/Boots.
 * - Right hand grips a detailed multi-part metallic flashlight with lightweight real SpotLight + soft volumetric beam.
 * - Natural human walk, run, crouch, and idle breathing kinematics.
 */
export class RemoteSurvivorAvatar {
  readonly id: string;
  readonly group = new THREE.Group();

  private readonly hipsPivot = new THREE.Group();
  private readonly torsoPivot = new THREE.Group();
  private readonly neckPivot = new THREE.Group();
  private readonly headGroup = new THREE.Group();

  private readonly leftShoulderPivot = new THREE.Group();
  private readonly leftElbowPivot = new THREE.Group();
  private readonly leftWristPivot = new THREE.Group();
  private readonly rightShoulderPivot = new THREE.Group();
  private readonly rightElbowPivot = new THREE.Group();
  private readonly rightWristPivot = new THREE.Group();

  private readonly leftHipPivot = new THREE.Group();
  private readonly leftKneePivot = new THREE.Group();
  private readonly rightHipPivot = new THREE.Group();
  private readonly rightKneePivot = new THREE.Group();

  private readonly flashlightSpot: THREE.SpotLight;
  private readonly flashlightTarget = new THREE.Object3D();
  private readonly beamMesh: THREE.Mesh;
  private readonly lensMat: THREE.MeshStandardMaterial;
  private readonly nameSprite: THREE.Sprite;
  private readonly reviveRing: THREE.Mesh;
  private readonly recallDeviceRig: THREE.Group;
  private readonly disposables: { dispose: () => void }[] = [];
  private readonly lodDetailParts: THREE.Object3D[] = [];

  private targetX = 0;
  private targetY = 0;
  private targetZ = 0;
  private targetYaw = 0;
  private targetPitch = 0;
  private prevYaw = 0;
  private floorIdx = 0;
  private crouching = false;
  private flashlightOn = false;
  private hiding = false;
  private downed = false;
  private downedLeft = 40;
  private carriedById: string | null = null;
  private ridingGurneyId: string | null = null;
  private boosted = false;
  private carryingRecallDevice = false;
  private activeEmote: EmoteKind | null = null;
  private emoteTimer = 0;
  private emoteTime = 0;
  private readonly memberName: string;
  private walkPhase = 0;
  private breathPhase = Math.random() * Math.PI * 2;
  private smoothSpeed = 0;
  private leftWristX = 0;
  private leftWristVelX = 0;
  private leftWristZ = 0;
  private leftWristVelZ = 0;
  private rightWristX = 0;
  private rightWristVelX = 0;
  private rightWristY = 0;
  private rightWristVelY = 0;
  private lodHigh = true;
  private fearLevel = 0; // 0..1 when monster passes near hiding survivor

  setFearLevel(level: number): void {
    this.fearLevel = THREE.MathUtils.clamp(level, 0, 1);
  }

  constructor(id: string, name: string, colorHex: string) {
    this.id = id;
    this.memberName = name;
    this.hipsPivot.position.set(0, 0.92, 0);
    this.group.add(this.hipsPivot);

    const reg = <T extends { dispose: () => void }>(r: T): T => {
      this.disposables.push(r);
      return r;
    };

    const accent = new THREE.Color(colorHex);
    const garmentColor = accent.clone().lerp(new THREE.Color(0x4b5b5f), 0.38);

    const fabricTex = reg(createClothTexture(garmentColor.getStyle()));
    const fabricBump = reg(createFabricBumpTexture());
    const skinBump = reg(createSkinBumpTexture());
    const garmentMat = reg(
      new THREE.MeshStandardMaterial({
        map: fabricTex,
        bumpMap: fabricBump,
        bumpScale: 0.012,
        color: 0xffffff,
        roughness: 0.95,
        metalness: 0.0,
      }),
    );
    const tornTrimMat = reg(
      new THREE.MeshStandardMaterial({
        color: garmentColor.clone().multiplyScalar(0.72),
        bumpMap: fabricBump,
        bumpScale: 0.015,
        roughness: 0.97,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );
    const pantsMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x242a2e,
        bumpMap: fabricBump,
        bumpScale: 0.01,
        roughness: 0.96,
        metalness: 0.0,
      }),
    );
    const skinMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0xd4a482,
        bumpMap: skinBump,
        bumpScale: 0.004,
        roughness: 0.72,
        metalness: 0.01,
      }),
    );
    const lipMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0xa2645a,
        roughness: 0.62,
        metalness: 0.02,
      }),
    );
    const hairMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x1b1512,
        roughness: 0.84,
        metalness: 0.04,
      }),
    );
    const bootMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x181513,
        roughness: 0.56,
        metalness: 0.1,
      }),
    );
    const soleMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x2c2926,
        roughness: 0.92,
      }),
    );
    const strapMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x2e2822,
        roughness: 0.82,
        metalness: 0.04,
      }),
    );
    const metalMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0x9aa6ac,
        roughness: 0.24,
        metalness: 0.9,
      }),
    );
    const badgeMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0xe6ecea,
        roughness: 0.46,
        metalness: 0.04,
      }),
    );
    const scleraMat = reg(new THREE.MeshStandardMaterial({ color: 0xebeae4, roughness: 0.22 }));
    const irisMat = reg(new THREE.MeshBasicMaterial({ color: 0x262f33 }));

    // --- PELVIS / HIPS (smooth contoured lathe) ---
    const pelvisPoints = [
      new THREE.Vector2(0.01, -0.09),
      new THREE.Vector2(0.14, -0.07),
      new THREE.Vector2(0.175, 0.0),
      new THREE.Vector2(0.16, 0.08),
      new THREE.Vector2(0.135, 0.11),
      new THREE.Vector2(0.01, 0.11),
    ];
    const pelvisGeo = reg(new THREE.LatheGeometry(pelvisPoints, 16));
    const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
    pelvis.scale.set(1.06, 1.0, 0.78);
    this.hipsPivot.add(pelvis);

    const belt = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.155, 0.16, 0.045, 16)), strapMat);
    belt.scale.set(1.08, 1, 0.78);
    belt.position.set(0, 0.075, 0);
    this.hipsPivot.add(belt);

    const buckle = new THREE.Mesh(reg(new THREE.BoxGeometry(0.055, 0.038, 0.02)), metalMat);
    buckle.position.set(0, 0.075, 0.128);
    this.hipsPivot.add(buckle);
    this.lodDetailParts.push(buckle);

    // --- TORSO / SPINE (curved organic chest + waist + shoulders) ---
    this.torsoPivot.position.set(0, 0.08, 0);
    this.hipsPivot.add(this.torsoPivot);

    const torsoPoints = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.145, 0.0),
      new THREE.Vector2(0.152, 0.12),
      new THREE.Vector2(0.172, 0.28),
      new THREE.Vector2(0.198, 0.42),
      new THREE.Vector2(0.175, 0.49),
      new THREE.Vector2(0.085, 0.52),
      new THREE.Vector2(0.01, 0.52),
    ];
    const torsoGeo = reg(new THREE.LatheGeometry(torsoPoints, 18));
    const torso = new THREE.Mesh(torsoGeo, garmentMat);
    torso.scale.set(1.08, 1.0, 0.72);
    this.torsoPivot.add(torso);

    // Lower jacket / hospital scrub hem draping over waist + torn ragged survivor strips
    const hemGeo = reg(new THREE.CylinderGeometry(0.16, 0.175, 0.12, 16, 1, true));
    const hem = new THREE.Mesh(hemGeo, garmentMat);
    hem.scale.set(1.06, 1, 0.76);
    hem.position.set(0, -0.02, 0);
    this.torsoPivot.add(hem);

    const tearGeo = reg(new THREE.PlaneGeometry(0.068, 0.11));
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.35;
      const strip = new THREE.Mesh(tearGeo, tornTrimMat);
      strip.position.set(Math.sin(ang) * 0.18, -0.095 - (i % 2) * 0.018, Math.cos(ang) * 0.13);
      strip.rotation.y = ang;
      strip.rotation.x = 0.12 + (i % 3) * 0.08;
      strip.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.18;
      this.torsoPivot.add(strip);
      this.lodDetailParts.push(strip);
    }

    // Rounded collarbone / shoulder yoke
    const yokeGeo = reg(new THREE.CapsuleGeometry(0.072, 0.3, 6, 12));
    const yoke = new THREE.Mesh(yokeGeo, garmentMat);
    yoke.rotation.z = Math.PI / 2;
    yoke.position.set(0, 0.455, 0);
    yoke.scale.set(0.95, 1.0, 1.06);
    this.torsoPivot.add(yoke);

    // Patient/Staff chest ID badge & pocket detail
    const badge = new THREE.Mesh(reg(new THREE.BoxGeometry(0.055, 0.072, 0.008)), badgeMat);
    badge.position.set(-0.085, 0.34, 0.132);
    badge.rotation.x = -0.08;
    this.torsoPivot.add(badge);

    const badgeStripe = new THREE.Mesh(
      reg(new THREE.BoxGeometry(0.048, 0.014, 0.01)),
      reg(new THREE.MeshBasicMaterial({ color: accent })),
    );
    badgeStripe.position.set(-0.085, 0.365, 0.134);
    this.torsoPivot.add(badgeStripe);
    this.lodDetailParts.push(badgeStripe);

    // Torn chest fabric patch for weathered survivor silhouette
    const ripPatch = new THREE.Mesh(reg(new THREE.PlaneGeometry(0.075, 0.032)), skinMat);
    ripPatch.position.set(0.08, 0.24, 0.138);
    ripPatch.rotation.z = -0.32;
    this.torsoPivot.add(ripPatch);
    this.lodDetailParts.push(ripPatch);

    // Slim contoured survival backpack on back
    const packBody = new THREE.Mesh(reg(new THREE.CapsuleGeometry(0.095, 0.18, 6, 10)), strapMat);
    packBody.scale.set(1.22, 1.0, 0.62);
    packBody.position.set(0, 0.29, -0.15);
    this.torsoPivot.add(packBody);

    // Backpack shoulder straps wrapping around front
    const strapGeo = reg(new THREE.TorusGeometry(0.11, 0.014, 6, 16, Math.PI * 0.95));
    for (const sx of [-0.115, 0.115]) {
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.rotation.y = Math.PI / 2;
      strap.rotation.z = 0.08;
      strap.position.set(sx, 0.36, 0.0);
      this.torsoPivot.add(strap);
      this.lodDetailParts.push(strap);
    }

    // --- NECK & REALISTIC SCULPTED HEAD ---
    this.neckPivot.position.set(0, 0.51, 0.005);
    this.torsoPivot.add(this.neckPivot);

    const neck = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 12)), skinMat);
    neck.position.set(0, 0.055, 0);
    this.neckPivot.add(neck);

    this.headGroup.position.set(0, 0.145, 0.01);
    this.neckPivot.add(this.headGroup);

    // Cranium + tapered jaw profile (LatheGeometry for natural human face contour!)
    const headPoints = [
      new THREE.Vector2(0.005, -0.105), // chin
      new THREE.Vector2(0.058, -0.09), // jawline
      new THREE.Vector2(0.092, -0.045), // cheeks
      new THREE.Vector2(0.106, 0.015), // temples
      new THREE.Vector2(0.108, 0.065), // forehead
      new THREE.Vector2(0.09, 0.112),
      new THREE.Vector2(0.052, 0.135),
      new THREE.Vector2(0.005, 0.14), // crown
    ];
    const headMesh = new THREE.Mesh(reg(new THREE.LatheGeometry(headPoints, 18)), skinMat);
    headMesh.scale.set(0.92, 1.0, 1.06);
    this.headGroup.add(headMesh);

    // Nose bridge & tip
    const nose = new THREE.Mesh(reg(new THREE.ConeGeometry(0.017, 0.048, 8)), skinMat);
    nose.rotation.x = Math.PI * 0.42;
    nose.position.set(0, -0.005, 0.112);
    this.headGroup.add(nose);

    // Subtle brow ridge & eyebrows
    const browGeo = reg(new THREE.BoxGeometry(0.036, 0.008, 0.012));
    for (const ex of [-0.038, 0.038]) {
      const brow = new THREE.Mesh(browGeo, hairMat);
      brow.position.set(ex, 0.036, 0.099);
      brow.rotation.z = ex < 0 ? 0.08 : -0.08;
      this.headGroup.add(brow);
      this.lodDetailParts.push(brow);
    }

    // Eyes (sclera + iris)
    const scleraGeo = reg(new THREE.SphereGeometry(0.015, 8, 8));
    const irisGeo = reg(new THREE.SphereGeometry(0.0085, 8, 6));
    for (const ex of [-0.036, 0.036]) {
      const sc = new THREE.Mesh(scleraGeo, scleraMat);
      sc.scale.set(1.15, 0.78, 0.7);
      sc.position.set(ex, 0.018, 0.098);
      this.headGroup.add(sc);
      const ir = new THREE.Mesh(irisGeo, irisMat);
      ir.position.set(ex, 0.018, 0.106);
      this.headGroup.add(ir);
      this.lodDetailParts.push(ir);
    }

    // Subtle mouth / lips
    const mouth = new THREE.Mesh(reg(new THREE.CapsuleGeometry(0.006, 0.036, 4, 6)), lipMat);
    mouth.rotation.z = Math.PI / 2;
    mouth.position.set(0, -0.048, 0.092);
    this.headGroup.add(mouth);

    // Ears
    const earGeo = reg(new THREE.SphereGeometry(0.022, 8, 6));
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(earGeo, skinMat);
      ear.scale.set(0.45, 1.1, 0.8);
      ear.position.set(sx * 0.098, 0.006, -0.005);
      this.headGroup.add(ear);
      this.lodDetailParts.push(ear);
    }

    // Layered swept realistic hair cap + back/side volume
    const hairCrown = new THREE.Mesh(
      reg(new THREE.SphereGeometry(0.114, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat,
    );
    hairCrown.scale.set(0.95, 1.04, 1.1);
    hairCrown.position.set(0, 0.032, -0.012);
    hairCrown.rotation.x = -0.22;
    this.headGroup.add(hairCrown);

    const hairBack = new THREE.Mesh(reg(new THREE.SphereGeometry(0.095, 12, 10)), hairMat);
    hairBack.scale.set(0.98, 1.05, 0.72);
    hairBack.position.set(0, 0.0, -0.068);
    this.headGroup.add(hairBack);

    const hairBang = new THREE.Mesh(reg(new THREE.CapsuleGeometry(0.032, 0.095, 4, 8)), hairMat);
    hairBang.rotation.z = Math.PI / 2 - 0.14;
    hairBang.position.set(0.01, 0.095, 0.068);
    hairBang.scale.set(1, 1, 0.65);
    this.headGroup.add(hairBang);

    // --- ARMS (Full Shoulder -> Upper Arm -> Elbow -> Forearm -> Sculpted Hand) ---
    const upperArmGeo = reg(new THREE.CapsuleGeometry(0.048, 0.21, 5, 10));
    const forearmGeo = reg(new THREE.CapsuleGeometry(0.038, 0.19, 5, 10));
    const palmGeo = reg(new THREE.BoxGeometry(0.062, 0.072, 0.03));
    const fingerGeo = reg(new THREE.CapsuleGeometry(0.016, 0.028, 3, 6));

    // Left Arm (natural relaxed hang & swing)
    this.leftShoulderPivot.position.set(-0.225, 0.445, 0);
    this.torsoPivot.add(this.leftShoulderPivot);
    const lUpper = new THREE.Mesh(upperArmGeo, garmentMat);
    lUpper.position.set(0, -0.145, 0);
    this.leftShoulderPivot.add(lUpper);

    this.leftElbowPivot.position.set(0, -0.28, 0);
    this.leftShoulderPivot.add(this.leftElbowPivot);
    const lForearm = new THREE.Mesh(forearmGeo, skinMat);
    lForearm.position.set(0, -0.125, 0);
    this.leftElbowPivot.add(lForearm);

    this.leftWristPivot.position.set(0, -0.225, 0);
    this.leftElbowPivot.add(this.leftWristPivot);
    const lHand = new THREE.Mesh(palmGeo, skinMat);
    lHand.position.set(0, -0.03, 0.005);
    this.leftWristPivot.add(lHand);
    const lFingers = new THREE.Mesh(fingerGeo, skinMat);
    lFingers.position.set(0, -0.075, 0.012);
    lFingers.rotation.z = Math.PI / 2;
    this.leftWristPivot.add(lFingers);
    this.lodDetailParts.push(lFingers);

    // Right Arm (bent elbow forward holding realistic metallic flashlight!)
    this.rightShoulderPivot.position.set(0.225, 0.445, 0);
    this.torsoPivot.add(this.rightShoulderPivot);
    const rUpper = new THREE.Mesh(upperArmGeo, garmentMat);
    rUpper.position.set(0, -0.145, 0);
    this.rightShoulderPivot.add(rUpper);

    this.rightElbowPivot.position.set(0, -0.28, 0);
    this.rightShoulderPivot.add(this.rightElbowPivot);
    const rForearm = new THREE.Mesh(forearmGeo, skinMat);
    rForearm.position.set(0, -0.125, 0);
    this.rightElbowPivot.add(rForearm);

    this.rightWristPivot.position.set(0, -0.225, 0);
    this.rightElbowPivot.add(this.rightWristPivot);
    const rHand = new THREE.Mesh(palmGeo, skinMat);
    rHand.position.set(0, -0.03, 0.01);
    this.rightWristPivot.add(rHand);

    // Multi-part Metallic Flashlight aligned along forearm forward axis (-Y in local hand space)
    const torchGroup = new THREE.Group();
    torchGroup.position.set(0, -0.05, 0.025);
    torchGroup.rotation.x = Math.PI;
    this.rightWristPivot.add(torchGroup);

    const torchGrip = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.022, 0.02, 0.17, 12)), metalMat);
    torchGroup.add(torchGrip);

    const torchBezel = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.036, 0.024, 0.058, 12)), metalMat);
    torchBezel.position.set(0, 0.11, 0);
    torchGroup.add(torchBezel);

    const torchCap = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.021, 0.021, 0.024, 10)), strapMat);
    torchCap.position.set(0, -0.092, 0);
    torchGroup.add(torchCap);

    this.lensMat = reg(
      new THREE.MeshStandardMaterial({
        color: 0xfff5dc,
        emissive: 0xffebb8,
        emissiveIntensity: 0,
        roughness: 0.12,
        metalness: 0.1,
      }),
    );
    const lens = new THREE.Mesh(reg(new THREE.CircleGeometry(0.031, 12)), this.lensMat);
    lens.rotation.x = -Math.PI / 2;
    lens.position.set(0, 0.141, 0);
    torchGroup.add(lens);

    // Lightweight real SpotLight (castShadow = false -> preserves 60 FPS on Android!)
    this.flashlightSpot = new THREE.SpotLight(0xffeec8, 0, 14, Math.PI * 0.2, 0.55, 1.6);
    this.flashlightSpot.castShadow = false;
    this.flashlightSpot.position.set(0, 0.15, 0);
    this.flashlightTarget.position.set(0, 7.2, 0);
    torchGroup.add(this.flashlightSpot);
    torchGroup.add(this.flashlightTarget);
    this.flashlightSpot.target = this.flashlightTarget;

    // Soft additive volumetric cone (narrow apex at lens, widening outward along +Y)
    const beamGeo = reg(new THREE.ConeGeometry(1.15, 5.2, 14, 1, true));
    beamGeo.rotateX(Math.PI);
    beamGeo.translate(0, 2.6, 0);
    const beamMat = reg(
      new THREE.MeshBasicMaterial({
        color: 0xfff2d2,
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    this.beamMesh = new THREE.Mesh(beamGeo, beamMat);
    this.beamMesh.position.set(0, 0.15, 0);
    this.beamMesh.visible = false;
    torchGroup.add(this.beamMesh);

    // Pose right arm forward holding flashlight naturally
    this.rightShoulderPivot.rotation.set(-0.55, -0.06, -0.06);
    this.rightElbowPivot.rotation.set(-0.98, 0, 0);

    // --- LEGS (Full Hip -> Thigh -> Knee -> Calf/Shin -> Sculpted Boot) ---
    const thighGeo = reg(new THREE.CapsuleGeometry(0.076, 0.29, 5, 10));
    const shinGeo = reg(new THREE.CapsuleGeometry(0.058, 0.29, 5, 10));
    const bootUpperGeo = reg(new THREE.CapsuleGeometry(0.056, 0.11, 4, 8));
    const bootSoleGeo = reg(new THREE.BoxGeometry(0.115, 0.036, 0.24));

    const buildLeg = (hipPivot: THREE.Group, kneePivot: THREE.Group, offsetX: number) => {
      hipPivot.position.set(offsetX, -0.04, 0);
      this.hipsPivot.add(hipPivot);

      const thigh = new THREE.Mesh(thighGeo, pantsMat);
      thigh.position.set(0, -0.21, 0);
      hipPivot.add(thigh);

      kneePivot.position.set(0, -0.43, 0);
      hipPivot.add(kneePivot);

      const shin = new THREE.Mesh(shinGeo, pantsMat);
      shin.position.set(0, -0.21, 0);
      kneePivot.add(shin);

      const ankle = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.054, 0.058, 0.09, 10)), bootMat);
      ankle.position.set(0, -0.372, 0);
      kneePivot.add(ankle);

      const bootUpper = new THREE.Mesh(bootUpperGeo, bootMat);
      bootUpper.rotation.x = Math.PI / 2;
      bootUpper.position.set(0, -0.404, 0.055);
      bootUpper.scale.set(1.0, 1.0, 0.72);
      kneePivot.add(bootUpper);

      const sole = new THREE.Mesh(bootSoleGeo, soleMat);
      sole.position.set(0, -0.432, 0.045);
      kneePivot.add(sole);
    };

    buildLeg(this.leftHipPivot, this.leftKneePivot, -0.102);
    buildLeg(this.rightHipPivot, this.rightKneePivot, 0.102);

    // Floating Name Badge above head
    const spriteTex = reg(createNameSpriteTexture(name, colorHex));
    const spriteMat = reg(new THREE.SpriteMaterial({ map: spriteTex, transparent: true, depthTest: false }));
    this.nameSprite = new THREE.Sprite(spriteMat);
    this.nameSprite.position.set(0, 2.02, 0);
    this.nameSprite.scale.set(1.12, 0.27, 1);
    this.group.add(this.nameSprite);

    // Pulsing Crimson Revive Ring Halo when downed
    const ringGeo = reg(new THREE.RingGeometry(0.45, 0.62, 24));
    const ringMat = reg(
      new THREE.MeshBasicMaterial({
        color: 0xff5a52,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      }),
    );
    this.reviveRing = new THREE.Mesh(ringGeo, ringMat);
    this.reviveRing.rotation.x = -Math.PI / 2;
    this.reviveRing.position.set(0, 0.06, 0);
    this.reviveRing.visible = false;
    this.group.add(this.reviveRing);

    // Massive Recall Device chest/back rig shown when carrying assembled 8-piece device
    this.recallDeviceRig = new THREE.Group();
    const rdBodyMat = reg(new THREE.MeshStandardMaterial({ color: 0x2c3c42, roughness: 0.42, metalness: 0.72 }));
    const rdTrimMat = reg(new THREE.MeshStandardMaterial({ color: 0x9aa6ac, roughness: 0.28, metalness: 0.85 }));
    const rdGlowMat = reg(
      new THREE.MeshStandardMaterial({ color: 0x4ef2be, emissive: 0x2cd4ab, emissiveIntensity: 1.2 }),
    );
    const rdBox = new THREE.Mesh(reg(new THREE.BoxGeometry(0.56, 0.44, 0.34)), rdBodyMat);
    rdBox.position.set(0, 0.28, -0.26);
    this.recallDeviceRig.add(rdBox);
    const rdScreen = new THREE.Mesh(reg(new THREE.PlaneGeometry(0.36, 0.14)), rdGlowMat);
    rdScreen.rotation.y = Math.PI;
    rdScreen.position.set(0, 0.34, -0.432);
    this.recallDeviceRig.add(rdScreen);
    for (const sx of [-0.21, 0.21]) {
      const ant = new THREE.Mesh(reg(new THREE.CylinderGeometry(0.012, 0.018, 0.54, 8)), rdTrimMat);
      ant.position.set(sx, 0.74, -0.28);
      this.recallDeviceRig.add(ant);
      const tip = new THREE.Mesh(reg(new THREE.SphereGeometry(0.026, 8, 8)), rdGlowMat);
      tip.position.set(sx, 1.02, -0.28);
      this.recallDeviceRig.add(tip);
    }
    this.recallDeviceRig.visible = false;
    this.torsoPivot.add(this.recallDeviceRig);
  }

  get currentFloorIdx(): number {
    return this.floorIdx;
  }

  get currentX(): number {
    return this.group.position.x;
  }

  get currentZ(): number {
    return this.group.position.z;
  }

  get isHiding(): boolean {
    return this.hiding;
  }

  get isDowned(): boolean {
    return this.downed;
  }

  get downedSecondsLeft(): number {
    return this.downedLeft;
  }

  get displayName(): string {
    return this.memberName;
  }

  playEmote(emote: EmoteKind): void {
    this.activeEmote = emote;
    this.emoteTimer = emote === 'dance' ? 4.2 : 2.8;
    this.emoteTime = 0;
  }

  applyPose(pose: PlayerPosePayload, snap = false): void {
    this.targetX = pose.x;
    this.targetY = pose.y;
    this.targetZ = pose.z;
    // Camera yaw faces -Z when yaw=0; human model faces +Z, so add PI
    this.targetYaw = pose.yaw + Math.PI;
    this.targetPitch = pose.pitch;
    this.floorIdx = pose.floorIdx;
    this.crouching = pose.crouching;
    this.flashlightOn = pose.flashlightOn;
    this.hiding = pose.hiding;
    this.downed = Boolean(pose.downed);
    this.downedLeft = pose.downedLeft ?? 40;
    this.carriedById = pose.carriedById ?? null;
    this.ridingGurneyId = pose.ridingGurneyId ?? null;
    this.boosted = Boolean(pose.boosted);
    this.carryingRecallDevice = Boolean(pose.carryingRecallDevice);
    this.recallDeviceRig.visible = this.carryingRecallDevice;
    if (snap) {
      this.group.position.set(pose.x, pose.y, pose.z);
      this.group.rotation.y = this.targetYaw;
    }
  }

  update(dt: number, distToCamera = 4): void {
    const wantHighLod = distToCamera <= 10.0;
    if (wantHighLod !== this.lodHigh) {
      this.lodHigh = wantHighLod;
      for (let i = 0; i < this.lodDetailParts.length; i++) {
        this.lodDetailParts[i].visible = wantHighLod;
      }
    }

    const prevX = this.group.position.x;
    const prevZ = this.group.position.z;
    this.group.position.x = THREE.MathUtils.damp(this.group.position.x, this.targetX, 13, dt);
    this.group.position.y = THREE.MathUtils.damp(this.group.position.y, this.targetY, 13, dt);
    this.group.position.z = THREE.MathUtils.damp(this.group.position.z, this.targetZ, 13, dt);

    // Shortest-angle yaw interpolation
    let diff = this.targetYaw - this.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.group.rotation.y += diff * (1 - Math.exp(-15 * dt));

    let yawDelta = this.group.rotation.y - this.prevYaw;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    this.prevYaw = this.group.rotation.y;
    const yawRate = THREE.MathUtils.clamp(yawDelta / Math.max(dt, 0.001), -6, 6);

    const instSpeed = Math.hypot(this.group.position.x - prevX, this.group.position.z - prevZ) / Math.max(dt, 0.001);
    this.smoothSpeed = THREE.MathUtils.damp(this.smoothSpeed, instSpeed, 10, dt);
    this.breathPhase += dt * 1.9;
    const breath = Math.sin(this.breathPhase) * 0.015;

    const moving = this.smoothSpeed > 0.18;
    const runFactor = THREE.MathUtils.clamp((this.smoothSpeed - 1.8) / 2.2, 0, 1);

    let hipY = this.crouching ? 0.68 : 0.92;
    let hipSwingL = 0;
    let hipSwingR = 0;
    let kneeBendL = this.crouching ? 0.72 : 0.04;
    let kneeBendR = this.crouching ? 0.72 : 0.04;
    let leftArmSwing = -0.05;
    let leftElbowBend = -0.18;
    let torsoTwist = 0;
    let torsoLeanX = this.crouching ? 0.24 : 0.02 + breath * 0.4;
    let hipRollZ = 0;

    if (moving) {
      this.walkPhase += dt * (4.8 + this.smoothSpeed * 1.45);
      const s = Math.sin(this.walkPhase);
      const c = Math.cos(this.walkPhase);
      const amp = THREE.MathUtils.clamp(this.smoothSpeed * 0.19, 0.22, 0.72);

      hipSwingL = s * amp;
      hipSwingR = -s * amp;

      // Natural human knee flexion during leg recovery & weight transfer
      const recL = Math.max(0, -c);
      const recR = Math.max(0, c);
      kneeBendL = (this.crouching ? 0.52 : 0.08) + recL * (0.58 + runFactor * 0.45);
      kneeBendR = (this.crouching ? 0.52 : 0.08) + recR * (0.58 + runFactor * 0.45);

      // Opposing left arm swing + bent elbow while running
      leftArmSwing = -s * (amp * 0.78);
      leftElbowBend = -0.25 - runFactor * 0.55 - Math.max(0, -s) * 0.22;

      // Realistic vertical hip bob (double frequency) & pelvic counter-twist
      hipY += Math.abs(s) * (0.028 + runFactor * 0.032) - (this.crouching ? 0.02 : 0);
      torsoTwist = s * (0.08 + runFactor * 0.07);
      torsoLeanX = (this.crouching ? 0.26 : 0.05) + runFactor * 0.14;
      hipRollZ = c * (0.03 + runFactor * 0.025);
    } else if (this.crouching) {
      hipSwingL = -0.38;
      hipSwingR = -0.38;
      kneeBendL = 0.76;
      kneeBendR = 0.76;
    }

    // Apply smooth anatomical joint rotations
    this.hipsPivot.position.y = THREE.MathUtils.damp(this.hipsPivot.position.y, hipY, 12, dt);
    this.hipsPivot.rotation.z = THREE.MathUtils.damp(this.hipsPivot.rotation.z, hipRollZ, 12, dt);

    this.leftHipPivot.rotation.x = THREE.MathUtils.damp(this.leftHipPivot.rotation.x, -hipSwingL, 14, dt);
    this.rightHipPivot.rotation.x = THREE.MathUtils.damp(this.rightHipPivot.rotation.x, -hipSwingR, 14, dt);
    this.leftKneePivot.rotation.x = THREE.MathUtils.damp(this.leftKneePivot.rotation.x, kneeBendL, 14, dt);
    this.rightKneePivot.rotation.x = THREE.MathUtils.damp(this.rightKneePivot.rotation.x, kneeBendR, 14, dt);

    this.torsoPivot.rotation.y = THREE.MathUtils.damp(this.torsoPivot.rotation.y, torsoTwist, 12, dt);
    this.torsoPivot.rotation.x = THREE.MathUtils.damp(this.torsoPivot.rotation.x, torsoLeanX, 12, dt);

    this.leftShoulderPivot.rotation.x = THREE.MathUtils.damp(this.leftShoulderPivot.rotation.x, -leftArmSwing, 12, dt);
    this.leftShoulderPivot.rotation.z = THREE.MathUtils.damp(this.leftShoulderPivot.rotation.z, 0.07, 10, dt);
    this.leftElbowPivot.rotation.x = THREE.MathUtils.damp(this.leftElbowPivot.rotation.x, leftElbowBend, 12, dt);

    // Carried, Gurney Riding, Boosted, or Downed poses
    if (this.carriedById) {
      this.hipsPivot.position.y = THREE.MathUtils.damp(this.hipsPivot.position.y, 1.28, 12, dt);
      this.hipsPivot.rotation.x = THREE.MathUtils.damp(this.hipsPivot.rotation.x, 1.48, 12, dt);
      this.reviveRing.visible = true;
      this.nameSprite.position.y = THREE.MathUtils.damp(this.nameSprite.position.y, 1.95, 10, dt);
      this.flashlightSpot.intensity = 0;
      this.lensMat.emissiveIntensity = 0;
      this.beamMesh.visible = false;
      return;
    } else if (this.ridingGurneyId) {
      this.hipsPivot.position.y = THREE.MathUtils.damp(this.hipsPivot.position.y, 0.88, 12, dt);
      this.hipsPivot.rotation.x = THREE.MathUtils.damp(this.hipsPivot.rotation.x, -0.35, 12, dt);
      this.leftHipPivot.rotation.x = THREE.MathUtils.damp(this.leftHipPivot.rotation.x, -1.15, 12, dt);
      this.rightHipPivot.rotation.x = THREE.MathUtils.damp(this.rightHipPivot.rotation.x, -1.15, 12, dt);
      this.leftKneePivot.rotation.x = THREE.MathUtils.damp(this.leftKneePivot.rotation.x, 0.55, 12, dt);
      this.rightKneePivot.rotation.x = THREE.MathUtils.damp(this.rightKneePivot.rotation.x, 0.55, 12, dt);
      this.reviveRing.visible = false;
      this.nameSprite.position.y = THREE.MathUtils.damp(this.nameSprite.position.y, 1.78, 10, dt);
      const active = this.flashlightOn && !this.hiding;
      this.flashlightSpot.intensity = active ? 3.8 : 0;
      this.lensMat.emissiveIntensity = active ? 3.2 : 0;
      this.beamMesh.visible = active;
      return;
    } else if (this.downed) {
      this.hipsPivot.position.y = THREE.MathUtils.damp(this.hipsPivot.position.y, 0.22, 10, dt);
      this.hipsPivot.rotation.x = THREE.MathUtils.damp(this.hipsPivot.rotation.x, -1.35, 10, dt);
      this.leftHipPivot.rotation.x = THREE.MathUtils.damp(this.leftHipPivot.rotation.x, 0.35, 10, dt);
      this.rightHipPivot.rotation.x = THREE.MathUtils.damp(this.rightHipPivot.rotation.x, 0.22, 10, dt);
      this.leftKneePivot.rotation.x = THREE.MathUtils.damp(this.leftKneePivot.rotation.x, 0.45, 10, dt);
      this.rightKneePivot.rotation.x = THREE.MathUtils.damp(this.rightKneePivot.rotation.x, 0.3, 10, dt);
      this.reviveRing.visible = true;
      const pulse = 1.0 + Math.sin(this.breathPhase * 3.5) * 0.14;
      this.reviveRing.scale.set(pulse, pulse, 1);
      this.nameSprite.position.y = THREE.MathUtils.damp(this.nameSprite.position.y, 1.05, 10, dt);
      this.flashlightSpot.intensity = 0;
      this.lensMat.emissiveIntensity = 0;
      this.beamMesh.visible = false;
      return;
    } else {
      this.reviveRing.visible = false;
      this.hipsPivot.rotation.x = THREE.MathUtils.damp(this.hipsPivot.rotation.x, 0, 10, dt);
    }

    // Active PUBG/Free Fire-style Emote & Dance Kinematics
    let rightArmOverride = false;
    if (this.activeEmote) {
      this.emoteTimer -= dt;
      this.emoteTime += dt;
      const t = this.emoteTime;
      if (this.activeEmote === 'wave') {
        this.leftShoulderPivot.rotation.z = THREE.MathUtils.damp(this.leftShoulderPivot.rotation.z, 2.45, 14, dt);
        this.leftElbowPivot.rotation.z = Math.sin(t * 10) * 0.45;
      } else if (this.activeEmote === 'dance') {
        rightArmOverride = true;
        this.hipsPivot.position.y = 0.92 + Math.abs(Math.sin(t * 8.5)) * 0.08;
        this.hipsPivot.rotation.z = Math.sin(t * 4.25) * 0.16;
        this.torsoPivot.rotation.y = Math.sin(t * 4.25) * 0.38;
        this.leftShoulderPivot.rotation.x = -1.1 + Math.sin(t * 8.5) * 0.55;
        this.leftShoulderPivot.rotation.z = 0.9 + Math.cos(t * 4.25) * 0.35;
        this.rightShoulderPivot.rotation.x = -1.1 - Math.sin(t * 8.5) * 0.55;
        this.rightShoulderPivot.rotation.z = -0.9 - Math.cos(t * 4.25) * 0.35;
        this.leftKneePivot.rotation.x = Math.max(0, Math.sin(t * 8.5)) * 0.48;
        this.rightKneePivot.rotation.x = Math.max(0, -Math.sin(t * 8.5)) * 0.48;
      } else if (this.activeEmote === 'clap') {
        rightArmOverride = true;
        const c = Math.abs(Math.sin(t * 9.5));
        this.leftShoulderPivot.rotation.x = -1.1;
        this.leftShoulderPivot.rotation.z = 0.35 - c * 0.25;
        this.rightShoulderPivot.rotation.x = -1.1;
        this.rightShoulderPivot.rotation.z = -0.35 + c * 0.25;
        this.leftElbowPivot.rotation.x = -0.8;
        this.rightElbowPivot.rotation.x = -0.8;
      } else if (this.activeEmote === 'salute') {
        rightArmOverride = true;
        this.rightShoulderPivot.rotation.x = -1.65;
        this.rightShoulderPivot.rotation.z = -0.45;
        this.rightElbowPivot.rotation.x = -1.45;
        this.torsoPivot.rotation.x = -0.04;
      } else if (this.activeEmote === 'laugh') {
        this.torsoPivot.rotation.x = 0.14 + Math.sin(t * 14) * 0.08;
        this.headGroup.rotation.x = -0.18 + Math.sin(t * 14) * 0.1;
      }
      if (this.emoteTimer <= 0) {
        this.activeEmote = null;
        this.leftShoulderPivot.rotation.z = 0.07;
        this.leftElbowPivot.rotation.z = 0;
        this.rightShoulderPivot.rotation.z = -0.06;
      }
    } else {
      this.leftElbowPivot.rotation.z = THREE.MathUtils.damp(this.leftElbowPivot.rotation.z, 0, 10, dt);
      this.rightShoulderPivot.rotation.z = THREE.MathUtils.damp(this.rightShoulderPivot.rotation.z, -0.06, 10, dt);
    }

    // Head & flashlight arm track real player look pitch smoothly!
    // Realistic hiding fear tremble when a monster passes close (smoothly calms when gone!)
    const tremble = this.hiding && this.fearLevel > 0.08 ? this.fearLevel : 0;
    const trembleYaw = tremble > 0 ? Math.sin(this.breathPhase * 28.0) * 0.065 * tremble : 0;
    const tremblePitch = tremble > 0 ? Math.cos(this.breathPhase * 23.0) * 0.04 * tremble : 0;
    this.headGroup.rotation.y = THREE.MathUtils.damp(this.headGroup.rotation.y, trembleYaw, 18, dt);
    this.torsoPivot.rotation.z = THREE.MathUtils.damp(
      this.torsoPivot.rotation.z,
      tremble > 0 ? Math.sin(this.breathPhase * 32.0) * 0.032 * tremble : 0,
      16,
      dt,
    );
    if (!rightArmOverride) {
      const clampedPitch = THREE.MathUtils.clamp(-this.targetPitch, -0.62, 0.58) + tremblePitch;
      this.headGroup.rotation.x = THREE.MathUtils.damp(this.headGroup.rotation.x, clampedPitch, 14, dt);
      this.rightShoulderPivot.rotation.x = THREE.MathUtils.damp(
        this.rightShoulderPivot.rotation.x,
        -0.55 + clampedPitch * 0.72 + (moving ? Math.sin(this.walkPhase) * 0.05 : breath * 0.5),
        14,
        dt,
      );
      this.rightElbowPivot.rotation.x = THREE.MathUtils.damp(
        this.rightElbowPivot.rotation.x,
        -0.98 + clampedPitch * 0.28,
        14,
        dt,
      );
    }

    // Spring-interpolated wrists & hands for organic fluid motion
    const safeDt = Math.min(dt, 0.05);
    const stiffness = 120;
    const damping = 13;
    const targetLWX = moving ? Math.sin(this.walkPhase - 0.55) * (0.22 + runFactor * 0.16) : breath * 1.4;
    const targetLWZ = -yawRate * 0.045 + (this.activeEmote === 'wave' ? Math.sin(this.emoteTime * 11) * 0.35 : 0);
    const targetRWX = moving ? -Math.sin(this.walkPhase - 0.45) * (0.09 + runFactor * 0.06) : -breath * 0.9;
    const targetRWY = -yawRate * 0.065;

    this.leftWristVelX += ((targetLWX - this.leftWristX) * stiffness - this.leftWristVelX * damping) * safeDt;
    this.leftWristX += this.leftWristVelX * safeDt;
    this.leftWristVelZ += ((targetLWZ - this.leftWristZ) * stiffness - this.leftWristVelZ * damping) * safeDt;
    this.leftWristZ += this.leftWristVelZ * safeDt;
    this.rightWristVelX += ((targetRWX - this.rightWristX) * stiffness - this.rightWristVelX * damping) * safeDt;
    this.rightWristX += this.rightWristVelX * safeDt;
    this.rightWristVelY += ((targetRWY - this.rightWristY) * stiffness - this.rightWristVelY * damping) * safeDt;
    this.rightWristY += this.rightWristVelY * safeDt;

    this.leftWristPivot.rotation.set(this.leftWristX, 0, this.leftWristZ);
    this.rightWristPivot.rotation.set(this.rightWristX, this.rightWristY, 0);

    this.nameSprite.position.y = THREE.MathUtils.damp(
      this.nameSprite.position.y,
      this.crouching ? 1.62 : 2.02,
      10,
      dt,
    );

    const active = this.flashlightOn && !this.hiding;
    this.flashlightSpot.intensity = active ? 3.8 : 0;
    this.lensMat.emissiveIntensity = active ? 3.2 : 0;
    this.beamMesh.visible = active;
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables.length = 0;
  }
}

function createClothTexture(baseColor: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle fabric weave, stitched seams, grime & torn wear patches
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 128, 1);
  }
  ctx.strokeStyle = 'rgba(20,18,16,0.22)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 128);
  ctx.stroke();
  ctx.setLineDash([]);
  // Subtle grime & frayed tear smudges
  for (let i = 0; i < 6; i++) {
    const gx = Math.random() * 128;
    const gy = Math.random() * 128;
    const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 18 + Math.random() * 14);
    grad.addColorStop(0, 'rgba(28,22,16,0.24)');
    grad.addColorStop(1, 'rgba(28,22,16,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - 32, gy - 32, 64, 64);
  }
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    const alpha = Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(20,16,12,${alpha})` : `rgba(235,235,225,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) {
    for (let x = 0; x < 64; x += 2) {
      const v = ((x + y) % 4 === 0 ? 152 : 104) + Math.floor((Math.random() - 0.5) * 18);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createSkinBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 600; i++) {
    const v = 112 + Math.floor(Math.random() * 32);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 64, Math.random() * 64, 1, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createNameSpriteTexture(label: string, colorHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = 'rgba(6, 12, 13, 0.82)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(12, 10, 232, 44, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 26px "Cairo", system-ui, sans-serif';
  ctx.fillStyle = '#f2f7f5';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
