# PHASE 2 — DESIGN SYSTEM

## 1. Visual Identity
- **Inspiration**: NekoJB, Dopamine, iOS 26/27 Liquid Glass
- **Core Principle**: Depth, Refraction, and Translucency
- **Material**: "Liquid Glass" (High-refraction blur with specular highlights)

## 2. Typography
- **Primary Font**: System (San Francisco)
- **Header**: 34pt Bold (Large Title)
- **Title**: 20pt Semibold
- **Body**: 17pt Regular
- **Caption**: 13pt Medium
- **Monospace**: SF Mono (for logs)

## 3. Spacing System
- **Padding**: 20pt (Standard), 16pt (Compact)
- **Corner Radius**: 24pt (Large Cards), 14pt (Buttons/Small Cards)
- **Stack Spacing**: 12pt (Vertical), 10pt (Horizontal)

## 4. Components

### Liquid Glass Cards
- **Backdrop**: `UIBlurEffect` (SystemUltraThinMaterialDark)
- **Border**: 0.5pt white with 0.1 alpha (Glass edge)
- **Shadow**: Inner glow (white, 0.05 alpha) + Drop shadow (black, 0.2 alpha)
- **Refraction**: Subtle offset gradient overlay

### Premium Buttons
- **Shape**: Continuous corner radius
- **Material**: Liquid Glass
- **Animation**: Spring (Damping: 0.8, Velocity: 0.5) + Scale (0.96 on press)

### Icons
- **Source**: SF Symbols 3.0+
- **Rendering**: Hierarchical or Palette color modes
- **Size**: 22pt (Menu), 28pt (Primary Action)

## 5. Seasonal Variations

### Normal (Black/Premium)
- **Primary Color**: #000000
- **Accent**: #FFFFFF (Silver)
- **Material**: Dark Glass

### Christmas (Blue/Winter)
- **Primary Color**: #0047AB (Classic Dopamine Blue)
- **Accent**: #FFFFFF (Snow White)
- **Material**: Frosted Blue Glass
- **Decor**: Snowfall particles

### Tết (Red/Gold)
- **Primary Color**: #D40000 (Traditional Red)
- **Accent**: #FFD700 (Gold)
- **Material**: Red Tinted Glass
- **Decor**: Fireworks, Petals, Lanterns

## 6. Implementation Strategy
- Create `DODesignSystem.h/m` for constants.
- Create `DOLiquidGlassView` as a reusable base component.
- Extend `DOGlobalAppearance` to support new tokens.
