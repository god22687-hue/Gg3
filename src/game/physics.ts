/**
 * Exact 2D circle-vs-AABB collision system on the XZ plane with smooth wall sliding.
 * Supports dynamic colliders (doors) via `enabled` and per-floor filtering via `floor`
 * so 4 stacked floors never interfere with each other and collisions remain ultra-fast.
 */
export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  enabled: boolean;
  floor?: number; // 0 = Floor 4 (y=0), 1 = Floor 3 (y=-4), 2 = Floor 2 (y=-8), 3 = Floor 1 (y=-12), undefined = all
}

export class CollisionWorld {
  private readonly boxes: BoxCollider[] = [];

  addBox(
    id: string,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    enabled = true,
    floor?: number,
  ): BoxCollider {
    const collider: BoxCollider = {
      id,
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minZ: Math.min(minZ, maxZ),
      maxZ: Math.max(minZ, maxZ),
      enabled,
      floor,
    };
    this.boxes.push(collider);
    return collider;
  }

  addCenterSize(
    id: string,
    cx: number,
    cz: number,
    width: number,
    depth: number,
    enabled = true,
    floor?: number,
  ): BoxCollider {
    return this.addBox(
      id,
      cx - width * 0.5,
      cx + width * 0.5,
      cz - depth * 0.5,
      cz + depth * 0.5,
      enabled,
      floor,
    );
  }

  setEnabled(id: string, enabled: boolean): void {
    for (let i = 0; i < this.boxes.length; i++) {
      if (this.boxes[i].id === id) {
        this.boxes[i].enabled = enabled;
      }
    }
  }

  /**
   * Resolves a horizontal player cylinder (center x, z and radius r) against all
   * enabled AABBs matching `activeFloor`.
   */
  resolveCircle(
    x: number,
    z: number,
    radius: number,
    out: { x: number; z: number },
    activeFloor?: number,
  ): { x: number; z: number } {
    let px = x;
    let pz = z;

    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < this.boxes.length; i++) {
        const b = this.boxes[i];
        if (!b.enabled) continue;
        if (b.floor !== undefined && activeFloor !== undefined && b.floor !== activeFloor) {
          continue;
        }

        const closestX = px < b.minX ? b.minX : px > b.maxX ? b.maxX : px;
        const closestZ = pz < b.minZ ? b.minZ : pz > b.maxZ ? b.maxZ : pz;

        const dx = px - closestX;
        const dz = pz - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq >= radius * radius) continue;

        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          px += (dx / dist) * overlap;
          pz += (dz / dist) * overlap;
        } else {
          const penLeft = px - b.minX;
          const penRight = b.maxX - px;
          const penTop = pz - b.minZ;
          const penBottom = b.maxZ - pz;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);

          if (minPen === penLeft) px = b.minX - radius;
          else if (minPen === penRight) px = b.maxX + radius;
          else if (minPen === penTop) pz = b.minZ - radius;
          else pz = b.maxZ + radius;
        }
      }
    }

    out.x = px;
    out.z = pz;
    return out;
  }
}
