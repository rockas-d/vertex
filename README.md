# Vertex

A WebGL-powered mathematics visualization sandbox. Write equations, watch geometry respond instantly.

![Vertex](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Three.js](https://img.shields.io/badge/Three.js-latest-green) ![License](https://img.shields.io/badge/license-MIT-purple)

## Overview

Vertex bridges the gap between abstract mathematical notation and visual intuition. It's a real-time 3D environment where equations come alive — type a parametric function and watch a surface unfold, adjust matrix values and see basis vectors transform, trace particles through chaotic attractors.

Part educational tool, part creative playground, built for anyone who learns by seeing.

## Features

### Visualization Types

- **Parametric Surfaces** — Plot any `z = f(u, v)` equation in real-time
- **Matrix Transformations** — Visualize 2D/3D linear transformations with animated basis vectors
- **Strange Attractors** — Lorenz, Rössler, and custom chaotic systems
- **Calculus Tools** — Tangent planes, gradient vectors, surface normals

### Pages

- **Landing** — Scroll-synced 3D shape transitions showcasing capabilities
- **Playground** — Full equation editor with live visualization canvas
- **Presets** — Curated educational visualizations by category
- **Explore** — Browse public visualizations shared by the community
- **Docs** — Comprehensive documentation and examples

### Technical Highlights

- Live equation parsing with security sandbox
- 60fps rendering with Three.js and custom shaders
- Smooth scroll animations with Lenis
- Responsive design with mobile-optimized 3D positioning
- OAuth authentication (GitHub, Google, Microsoft, Apple, Phone)
- Supabase backend for data persistence

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| 3D Engine | Three.js + @react-three/fiber |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui |
| Animation | Motion (Framer Motion) |
| Smooth Scroll | Lenis |
| Auth & Database | Supabase |

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (for auth/database features)

### Installation

```bash
# Clone the repository
git clone https://github.com/rockas-d/vertex.git
cd vertex

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

## Project Structure

```
vertex/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Auth callback
│   ├── docs/              # Documentation page
│   ├── explore/           # Community visualizations
│   ├── login/             # Authentication
│   ├── playground/        # Main editor
│   ├── presets/           # Curated presets
│   └── v/[id]/            # Individual visualization view
├── components/
│   ├── auth/              # Authentication components
│   ├── landing/           # Landing page sections
│   ├── layout/            # Header, Footer, Nav
│   ├── onboarding/        # Help & onboarding modals
│   ├── scenes/            # Three.js scene components
│   ├── ui/                # Reusable UI components
│   └── visualizations/    # Math visualization components
├── lib/
│   ├── hooks/             # Custom React hooks
│   ├── math/              # Equation parser, matrices, attractors
│   ├── presets/           # Preset data and types
│   ├── providers/         # Context providers
│   ├── supabase/          # Supabase client configuration
│   └── visualizations/    # Visualization renderer
└── supabase/
    └── migrations/        # Database schema
```

## Preset Categories

### Linear Algebra
- Identity Matrix
- Rotation (45°)
- Shear Transform
- Scale Transform
- Reflection

### Calculus
- Saddle Surface
- Paraboloid
- Wave Surface
- Ripple
- Gaussian

### Chaos Theory
- Lorenz Attractor
- Rössler Attractor
- Parameter variations

### Artistic
- Torus
- Möbius Strip
- Custom parametric surfaces

## Usage

### Playground

1. Select a visualization type (Parametric Surface, Matrix, Attractor, etc.)
2. Enter an equation or adjust parameters
3. Use mouse to orbit, zoom, and pan the visualization
4. Load presets via URL: `/playground?preset=lorenz-attractor`

### Equation Syntax

```
# Parametric surfaces (variables: u, v)
sin(u) * cos(v)
u*u - v*v
exp(-(u*u + v*v))

# Calculus (variables: x, y)
x*x + y*y
sin(x) * cos(y)

# Supported functions
sin, cos, tan, exp, log, sqrt, abs, pow
```

## Database Schema

```sql
-- Visualizations table
CREATE TABLE visualizations (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  title TEXT NOT NULL,
  equation TEXT,
  visualization_type TEXT NOT NULL,
  parameters JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Three.js community for the incredible 3D library
- Vercel for Next.js and hosting
- Supabase for the backend infrastructure
- The mathematical visualization community for inspiration

---

**Vertex** — Where equations come alive.
