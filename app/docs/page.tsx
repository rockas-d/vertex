"use client";

import { useState } from "react";
import { Header, Footer } from "@/components/layout";
import { Search, ChevronRight, Calculator, SlidersHorizontal, Shapes, Keyboard, HelpCircle } from "lucide-react";

interface Section {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

const sections: Section[] = [
  {
    id: "syntax",
    title: "Equation Syntax",
    icon: <Calculator className="h-5 w-5" />,
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground">
          Vertex uses standard mathematical notation. Equations are evaluated using the mathjs library with a secure sandbox.
        </p>
        
        <div>
          <h4 className="font-semibold mb-3">Variables</h4>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-primary">u</span> - First parameter (0 to 2π)</div>
              <div><span className="text-primary">v</span> - Second parameter (0 to 2π)</div>
              <div><span className="text-primary">x, y, z</span> - Cartesian coordinates</div>
              <div><span className="text-primary">t</span> - Time parameter</div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Trigonometric Functions</h4>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm space-y-2">
            <div><span className="text-primary">sin(x)</span> - Sine</div>
            <div><span className="text-primary">cos(x)</span> - Cosine</div>
            <div><span className="text-primary">tan(x)</span> - Tangent</div>
            <div><span className="text-primary">asin(x)</span> - Arc sine</div>
            <div><span className="text-primary">acos(x)</span> - Arc cosine</div>
            <div><span className="text-primary">atan(x)</span> - Arc tangent</div>
            <div><span className="text-primary">atan2(y, x)</span> - Two-argument arc tangent</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Mathematical Functions</h4>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm space-y-2">
            <div><span className="text-primary">sqrt(x)</span> - Square root</div>
            <div><span className="text-primary">pow(x, n)</span> - Power (x^n)</div>
            <div><span className="text-primary">exp(x)</span> - Exponential (e^x)</div>
            <div><span className="text-primary">log(x)</span> - Natural logarithm</div>
            <div><span className="text-primary">log10(x)</span> - Base-10 logarithm</div>
            <div><span className="text-primary">abs(x)</span> - Absolute value</div>
            <div><span className="text-primary">floor(x)</span> - Round down</div>
            <div><span className="text-primary">ceil(x)</span> - Round up</div>
            <div><span className="text-primary">round(x)</span> - Round to nearest</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Constants</h4>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm space-y-2">
            <div><span className="text-primary">pi</span> - π ≈ 3.14159</div>
            <div><span className="text-primary">e</span> - Euler&apos;s number ≈ 2.71828</div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Example Equations</h4>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm space-y-3">
            <div>
              <div className="text-muted-foreground text-xs mb-1">Saddle surface:</div>
              <code className="text-primary">u^2 - v^2</code>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">Wave pattern:</div>
              <code className="text-primary">sin(u) * cos(v)</code>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">Paraboloid:</div>
              <code className="text-primary">u^2 + v^2</code>
            </div>
            <div>
              <div className="text-muted-foreground text-xs mb-1">Ripple effect:</div>
              <code className="text-primary">sin(sqrt(u^2 + v^2))</code>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "parameters",
    title: "Parameters",
    icon: <SlidersHorizontal className="h-5 w-5" />,
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground">
          Parameters let you adjust visualization properties in real-time using sliders.
        </p>

        <div>
          <h4 className="font-semibold mb-3">Using Parameters in Equations</h4>
          <p className="text-muted-foreground mb-3">
            Add custom parameters to your equations using any letter (a-z). Then adjust them with sliders.
          </p>
          <div className="bg-card rounded-lg border border-border p-4 font-mono text-sm">
            <div className="text-muted-foreground text-xs mb-1">Amplitude-controlled wave:</div>
            <code className="text-primary">a * sin(u) * cos(v)</code>
            <div className="mt-2 text-muted-foreground text-xs">
              Where <span className="text-primary">a</span> controls the wave height
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Parameter Limits</h4>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Maximum 6 parameters per visualization</li>
            <li>Each parameter has configurable min/max range</li>
            <li>Default step size is 0.01 for smooth adjustments</li>
            <li>Parameters update in real-time (no delay)</li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Preset Parameters</h4>
          <p className="text-muted-foreground">
            Many presets come with pre-configured parameters. For example, the Lorenz attractor has σ (sigma), ρ (rho), and β (beta) parameters that control the chaotic behavior.
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "visualizations",
    title: "Visualization Types",
    icon: <Shapes className="h-5 w-5" />,
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground">
          Vertex supports several types of mathematical visualizations.
        </p>

        <div>
          <h4 className="font-semibold mb-3">Parametric Surfaces</h4>
          <p className="text-muted-foreground mb-2">
            3D surfaces defined by equations z = f(u, v). Great for exploring topology and calculus concepts.
          </p>
          <div className="text-sm text-muted-foreground">
            Examples: Sphere, Torus, Möbius strip, Klein bottle, custom surfaces
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Matrix Transformations</h4>
          <p className="text-muted-foreground mb-2">
            Visualize how matrices transform space. See basis vectors stretch, rotate, and shear.
          </p>
          <div className="text-sm text-muted-foreground">
            Examples: Rotation, scaling, shearing, projection, eigenvectors
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Strange Attractors</h4>
          <p className="text-muted-foreground mb-2">
            Chaotic dynamical systems that create beautiful, never-repeating patterns.
          </p>
          <div className="text-sm text-muted-foreground">
            Examples: Lorenz attractor, Rössler attractor, custom systems
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Calculus Visualizations</h4>
          <p className="text-muted-foreground mb-2">
            Understand calculus concepts visually with tangent planes, gradients, and surface normals.
          </p>
          <div className="text-sm text-muted-foreground">
            Examples: Tangent planes, gradient vectors, surface normals
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Grid Resolution</h4>
          <ul className="list-disc list-inside text-muted-foreground space-y-1">
            <li>Default: 64×64 grid points</li>
            <li>Minimum: 16×16</li>
            <li>Maximum: 128×128</li>
            <li>Higher resolution = more detail but slower performance</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "shortcuts",
    title: "Keyboard Shortcuts",
    icon: <Keyboard className="h-5 w-5" />,
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground">
          Speed up your workflow with keyboard shortcuts.
        </p>

        <div>
          <h4 className="font-semibold mb-3">Navigation</h4>
          <div className="bg-card rounded-lg border border-border divide-y divide-border">
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Focus equation editor</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">/</kbd>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Show help</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">?</kbd>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Equation Editor</h4>
          <div className="bg-card rounded-lg border border-border divide-y divide-border">
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Evaluate immediately</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">Enter</kbd>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Cancel edit</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">Escape</kbd>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">3D View Controls</h4>
          <div className="bg-card rounded-lg border border-border divide-y divide-border">
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Rotate view</span>
              <span className="text-xs text-muted-foreground">Click + drag</span>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Zoom</span>
              <span className="text-xs text-muted-foreground">Scroll wheel</span>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Pan</span>
              <span className="text-xs text-muted-foreground">Right-click + drag</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3">Onboarding</h4>
          <div className="bg-card rounded-lg border border-border divide-y divide-border">
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Next step</span>
              <div className="flex gap-1">
                <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">→</kbd>
                <span className="text-muted-foreground">or</span>
                <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">Enter</kbd>
              </div>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Previous step</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">←</kbd>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-muted-foreground">Skip onboarding</span>
              <kbd className="px-2 py-1 bg-secondary rounded text-xs font-mono">Escape</kbd>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "faq",
    title: "FAQ",
    icon: <HelpCircle className="h-5 w-5" />,
    content: (
      <div className="space-y-6">
        <div>
          <h4 className="font-semibold mb-2">Why is my equation showing an error?</h4>
          <p className="text-muted-foreground">
            Check for syntax errors like mismatched parentheses, undefined variables, or unsupported functions. The error message below the editor will tell you what went wrong.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Why is the visualization slow?</h4>
          <p className="text-muted-foreground">
            Complex equations or high grid resolutions can impact performance. Try reducing the grid resolution or simplifying your equation. Strange attractors with many points may also be slower.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Can I share my visualizations?</h4>
          <p className="text-muted-foreground">
            Yes! Sign in with Google or GitHub, save your visualization, and you&apos;ll get a shareable URL. Anyone with the link can view your creation.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">How many visualizations can I save?</h4>
          <p className="text-muted-foreground">
            You can save up to 50 visualizations per account. If you need more, consider deleting older ones you no longer need.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Does Vertex work on mobile?</h4>
          <p className="text-muted-foreground">
            Yes, Vertex is mobile-responsive. You can rotate the 3D view with touch gestures (drag to rotate, pinch to zoom). For the best experience, we recommend using a tablet or desktop.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">What browsers are supported?</h4>
          <p className="text-muted-foreground">
            Vertex works best on modern browsers with WebGL2 support: Chrome 90+, Firefox 88+, Safari 15+, and Edge 90+. Older browsers may show a fallback message.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Is my equation data private?</h4>
          <p className="text-muted-foreground">
            Your saved visualizations are public by default so they can be shared. The equation is evaluated entirely in your browser - we don&apos;t execute any code on our servers.
          </p>
        </div>
      </div>
    ),
  },
];

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState("syntax");

  const filteredSections = sections.filter(
    (section) =>
      section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (typeof section.content === "object" &&
        JSON.stringify(section.content)
          .toLowerCase()
          .includes(searchQuery.toLowerCase()))
  );

  const currentSection = sections.find((s) => s.id === activeSection) || sections[0];

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16">
        <div className="container-full section-padding">
          <div className="mb-8">
            <h1 className="display-large mb-4">Documentation</h1>
            <p className="body-lg text-muted-foreground max-w-2xl">
              Learn how to use Vertex, from equation syntax to keyboard shortcuts.
            </p>
          </div>

          <div className="relative mb-8 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search documentation..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            <nav className="lg:w-64 shrink-0">
              <ul className="space-y-1">
                {filteredSections.map((section) => (
                  <li key={section.id}>
                    <button
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        activeSection === section.id
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      {section.icon}
                      <span>{section.title}</span>
                      {activeSection === section.id && (
                        <ChevronRight className="ml-auto h-4 w-4" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <article className="flex-1 min-w-0">
              <div className="rounded-xl border border-border bg-card p-6 lg:p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    {currentSection.icon}
                  </div>
                  <h2 className="text-2xl font-semibold">{currentSection.title}</h2>
                </div>
                {currentSection.content}
              </div>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
