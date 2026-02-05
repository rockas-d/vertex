const PHI = (1 + Math.sqrt(5)) / 2;

interface Vertex {
  x: number;
  y: number;
  z: number;
}

function generateVertices(): Vertex[] {
  const vertices: Vertex[] = [];

  const addEvenPermutations = (x: number, y: number, z: number) => {
    const coords: [number, number, number][] = [
      [x, y, z],
      [z, x, y],
      [y, z, x],
    ];

    for (const [a, b, c] of coords) {
      for (const sx of [1, -1]) {
        for (const sy of [1, -1]) {
          for (const sz of [1, -1]) {
            vertices.push({ x: a * sx, y: b * sy, z: c * sz });
          }
        }
      }
    }
  };

  const addEvenPermutationsWithZero = (x: number, y: number) => {
    const coords: [number, number, number][] = [
      [x, 0, y],
      [y, x, 0],
      [0, y, x],
    ];

    for (const [a, b, c] of coords) {
      for (const sx of [1, -1]) {
        for (const sz of [1, -1]) {
          if (b === 0) {
            vertices.push({ x: a * sx, y: 0, z: c * sz });
          } else {
            for (const sy of [1, -1]) {
              vertices.push({ x: a * sx, y: b * sy, z: c * sz });
            }
          }
        }
      }
    }
  };

  const phi2 = PHI * PHI;
  const phi3 = PHI * PHI * PHI;

  addEvenPermutations(1, 1, phi3);
  addEvenPermutations(phi2, PHI, 2 * PHI);
  addEvenPermutationsWithZero(2 + PHI, phi2);

  const seen = new Set<string>();
  const unique: Vertex[] = [];

  for (const v of vertices) {
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(v);
    }
  }

  return unique;
}

function rotateVertex(v: Vertex, rx: number, ry: number): Vertex {
  const { x, y, z } = v;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return { x: x1, y: y1, z: z2 };
}

function projectVertex(
  v: Vertex,
  scale: number,
  offsetX: number,
  offsetY: number,
): { x: number; y: number } {
  return {
    x: v.x * scale + offsetX,
    y: -v.y * scale + offsetY,
  };
}

function getEdges(vertices: Vertex[]): [number, number][] {
  const edges: [number, number][] = [];
  const edgeLength = 2.0;
  const tolerance = 0.1;

  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const dx = vertices[i].x - vertices[j].x;
      const dy = vertices[i].y - vertices[j].y;
      const dz = vertices[i].z - vertices[j].z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (Math.abs(dist - edgeLength) < tolerance) {
        edges.push([i, j]);
      }
    }
  }

  return edges;
}

const VERTICES_3D = generateVertices();
const EDGES = getEdges(VERTICES_3D);

function getProjectedData(
  rotationX: number,
  rotationY: number,
  scale: number,
  cx: number,
  cy: number,
) {
  const rotated = VERTICES_3D.map((v) => rotateVertex(v, rotationX, rotationY));
  const projected = rotated.map((v) => projectVertex(v, scale, cx, cy));
  return { projected, rotated };
}

interface LogoProps {
  size?: number;
  edgeColor?: string;
  vertexColor?: string;
  className?: string;
}

export function Logo({
  size = 32,
  edgeColor = "#d4ff00",
  vertexColor = "#ffffff",
  className = "",
}: LogoProps) {
  const viewBox = 100;
  const cx = viewBox / 2;
  const cy = viewBox / 2;
  const scale = 9;
  const rotationX = 0.5;
  const rotationY = 0.8;

  const { projected, rotated } = getProjectedData(
    rotationX,
    rotationY,
    scale,
    cx,
    cy,
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        {EDGES.map(([i, j], idx) => {
          const avgZ = (rotated[i].z + rotated[j].z) / 2;
          const opacity = 0.3 + (avgZ + 5) * 0.08;
          return (
            <line
              key={`edge-${idx}`}
              x1={projected[i].x}
              y1={projected[i].y}
              x2={projected[j].x}
              y2={projected[j].y}
              stroke={edgeColor}
              strokeWidth="0.8"
              opacity={Math.max(0.2, Math.min(0.9, opacity))}
            />
          );
        })}
        {projected.map((p, idx) => {
          const opacity = 0.4 + (rotated[idx].z + 5) * 0.1;
          return (
            <circle
              key={`vertex-${idx}`}
              cx={p.x}
              cy={p.y}
              r="1.2"
              fill={vertexColor}
              opacity={Math.max(0.3, Math.min(1, opacity))}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function LogoMark({
  size = 24,
  edgeColor = "#d4ff00",
  vertexColor = "#ffffff",
  className = "",
}: LogoProps) {
  const viewBox = 100;
  const cx = viewBox / 2;
  const cy = viewBox / 2;
  const scale = 9;
  const rotationX = 0.5;
  const rotationY = 0.8;

  const { projected, rotated } = getProjectedData(
    rotationX,
    rotationY,
    scale,
    cx,
    cy,
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        {EDGES.map(([i, j], idx) => {
          const avgZ = (rotated[i].z + rotated[j].z) / 2;
          const opacity = 0.3 + (avgZ + 5) * 0.08;
          return (
            <line
              key={`edge-${idx}`}
              x1={projected[i].x}
              y1={projected[i].y}
              x2={projected[j].x}
              y2={projected[j].y}
              stroke={edgeColor}
              strokeWidth="1"
              opacity={Math.max(0.2, Math.min(0.9, opacity))}
            />
          );
        })}
        {projected.map((p, idx) => {
          const opacity = 0.4 + (rotated[idx].z + 5) * 0.1;
          return (
            <circle
              key={`vertex-${idx}`}
              cx={p.x}
              cy={p.y}
              r="1.5"
              fill={vertexColor}
              opacity={Math.max(0.3, Math.min(1, opacity))}
            />
          );
        })}
      </g>
    </svg>
  );
}

export default Logo;
