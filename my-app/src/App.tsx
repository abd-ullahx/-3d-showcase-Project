import { useState, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import ProductScene, { type ViewMode, type TextureMode } from "./components/ProductScene";

const COLORS = [
  { name: "Black", hex: "#111111" },
  { name: "Navy",  hex: "#1e3a5f" },
  { name: "Royal", hex: "#1a4b9e" },
  { name: "Red",   hex: "#b01e1e" },
  { name: "Green", hex: "#145c2f" },
  { name: "White", hex: "#e8e8e8" },
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export default function App() {
  const [view, setView]               = useState<ViewMode>("perspective");
  const [autoRotate, setAutoRotate]   = useState(true);
  const [isLoaded, setIsLoaded]       = useState(false);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [textureMode, setTextureMode] = useState<TextureMode>("padding");
  const [selectedSize, setSelectedSize] = useState("M");

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", fontFamily: "sans-serif" }}>
      
      <header style={{ padding: "0 24px", height: 60, background: "#fff", borderBottom: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong>3D Product Showcase</strong>
        <nav style={{ display: "flex", gap: 24 }}>
          {["Collection", "Materials", "Sizes", "Contact"].map((item) => (
            <button key={item} style={{ background: "none", border: "none", cursor: "pointer", color: "#555" }}>{item}</button>
          ))}
        </nav>
      </header>

      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>

  
        <aside style={{ width: 80, background: "#fafafa", borderRight: "1px solid #eee", display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 0", gap: 8 }}>
          {(["front", "back", "perspective"] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                width: 56, padding: "8px 0", borderRadius: 10, border: "none", cursor: "pointer",
                background: view === v ? "#111" : "transparent",
                color: view === v ? "#fff" : "#888",
                fontSize: 10, fontWeight: 600, textTransform: "uppercase",
              }}
            >
              {v === "perspective" ? "3D" : v}
            </button>
          ))}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            style={{
              width: 56, padding: "8px 0", borderRadius: 10, border: "none", cursor: "pointer",
              marginTop: "auto",
              background: autoRotate ? "#2563eb" : "transparent",
              color: autoRotate ? "#fff" : "#888",
              fontSize: 10, fontWeight: 600, textTransform: "uppercase",
            }}
          >
            Auto
          </button>
        </aside>

        
        <div style={{ flex: 1, position: "relative", background: "#f8f9fa" }}>
          {!isLoaded && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10, background: "rgba(255,255,255,0.85)" }}>
              <span style={{ color: "#888", fontSize: 14 }}>Loading 3D model...</span>
            </div>
          )}

          <Canvas
            shadows
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: false, failIfMajorPerformanceCaveat: false }}
            style={{ width: "100%", height: "100%" }}
            onCreated={({ gl }) => gl.setClearColor("#f8f8f8", 1)}
          >
            <Suspense fallback={null}>
              <ProductScene
                view={view}
                autoRotate={autoRotate}
                onLoaded={() => setIsLoaded(true)}
                colorHex={selectedColor.hex}
                textureMode={textureMode}
              />
            </Suspense>
          </Canvas>
        </div>

 
        <aside style={{ width: 300, background: "#fff", borderLeft: "1px solid #eee", overflowY: "auto", padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
          
          <div>
            <div style={{ fontSize: 11, color: "#2563eb", fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 4 }}>Premium Sportswear</div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Pro Soccer Shorts</h1>
            <p style={{ margin: "4px 0 0", color: "#888", fontSize: 13 }}>Match Day Collection 2025</p>
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontSize: 28, fontWeight: 800 }}>$49.99</span>
            <span style={{ color: "#aaa", textDecoration: "line-through" }}>$69.99</span>
            <span style={{ background: "#f0fdf4", color: "#15803d", padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 700 }}>28% OFF</span>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid #f0f0f0", margin: 0 }} />

       
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Material Texture</div>
            <div style={{ display: "flex", gap: 4, background: "#f5f5f5", padding: 4, borderRadius: 12 }}>
              {(["padding", "fabric"] as TextureMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setTextureMode(mode)}
                  style={{
                    flex: 1, padding: "8px 0", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600,
                    background: textureMode === mode ? "#fff" : "transparent",
                    color: textureMode === mode ? "#111" : "#888",
                    boxShadow: textureMode === mode ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
                  }}
                >
                  {mode === "padding" ? "Padding Panel" : "Smooth Fabric"}
                </button>
              ))}
            </div>
          </div>

          
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Color</span>
              <span style={{ fontSize: 13, color: "#666" }}>{selectedColor.name}</span>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {COLORS.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setSelectedColor(color)}
                  title={color.name}
                  style={{
                    width: 36, height: 36, borderRadius: "50%", cursor: "pointer",
                    background: color.hex,
                    border: selectedColor.name === color.name ? "3px solid #2563eb" : "2px solid #ddd",
                    transform: selectedColor.name === color.name ? "scale(1.1)" : "scale(1)",
                    transition: "all 0.15s",
                  }}
                />
              ))}
            </div>
          </div>

      
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Size</span>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  style={{
                    width: 44, height: 44, borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
                    background: selectedSize === size ? "#111" : "#fff",
                    color: selectedSize === size ? "#fff" : "#555",
                  
                    borderColor: selectedSize === size ? "#111" : "#ddd",
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

   
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button style={{ padding: "12px 0", background: "#111", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              Add to Cart
            </button>
            <button style={{ padding: "12px 0", background: "#2563eb", color: "#fff", border: "none", borderRadius: 12, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              Buy Now
            </button>
          </div>

        </aside>
      </div>
    </div>
  );
}