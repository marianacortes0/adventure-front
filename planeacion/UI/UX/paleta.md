# Project Brief: AdventureWorks GraphQL Redesign

## 1. Project Overview
AdventureWorks GraphQL is a modern web application designed to demonstrate a high-performance frontend architecture (services → hooks → components → pages) powered by Apollo Client and a GraphQL backend. The project focuses on scalability, real-time data streaming, and secure administrative control.

## 2. Brand Identity: Oceanic Data Stream
- **Core Aesthetic:** High-tech, data-centric, and professional.
- **Color Palette:**
  - Primary: `#14b8a6` (Teal/Emerald)
  - Surface: `#001716` (Deep Dark Green/Teal)
  - Accents: Gradient overlays, glowing indicators, and data-driven status colors.
- **Typography:** *Plus Jakarta Sans* (Modern sans-serif for readability and technical feel).
- **Visual Language:** Rounded corners (8px), subtle borders, and a focus on data visualization.

## 3. Core Features & Screen List
The application consists of six primary modules:

### A. Landing Page (Home)
- **Purpose:** Overview of technical scenarios.
- **Key Elements:** Informational cards for Scenarios A-D (Products, Dashboard, Real-time, Admin).
- **Navigation:** Quick links to explore schema and documentation.

### B. Analytics Dashboard
- **Purpose:** Performance monitoring and business intelligence.
- **Key Visuals:** Sales over time (Line charts), Active Users, Real-time Connection latency, and Inventory levels.
- **Interactions:** Time-range toggles (7D, 30D, 1Y) and audit log views.

### C. Product Catalog
- **Purpose:** Inventory management with advanced querying.
- **Technical Focus:** Cursor-based pagination and DataLoader patterns.
- **Key Elements:** Global search, category filtering, "In Stock" vs "Low Stock" indicators.

### D. Real-Time Activity Feed
- **Purpose:** Live monitoring of system events.
- **Technical Focus:** WebSocket subscriptions.
- **Key Elements:** Live latency graph, event stream (Product Created, Price Updated), and scalability metrics.

### E. Admin Control Panel
- **Purpose:** Secure data mutations.
- **Technical Focus:** JWT-protected mutations and RBAC (Role-Based Access Control).
- **Key Elements:** Active query stats, mutation error rates, product registry table, and mutation audit logs.

### F. Authentication (Login)
- **Purpose:** Secure entry point for managers.
- **Key Elements:** JWT token input field, environment indicators (Production/Secure), and role-based access validation.

## 4. Technical Constraints
- **Framework:** React with Apollo Client.
- **API:** GraphQL with WebSocket support for subscriptions.
- **Authentication:** JWT-based with Role-Based Access Control (RBAC).
- **Optimization:** Implementation of DataLoader pattern for efficient batching.

## 5. Design Principles
1. **Data Density:** Presenting maximum information without overwhelming the user through clear hierarchy.
2. **Immediacy:** Real-time feedback for all interactions and data streams.
3. **Security:** Clear visual cues for protected areas and authentication status.
4. **Consistency:** Unified navigation and shell layout across all modules.
