# **Vymed UI/UX & Frontend Specification**

## **1\. Project Background & Solution**

### **The Problem**

In emerging markets, counterfeit medication is a life-threatening crisis. Estimates suggest that 1 in 10 medical products in developing countries are substandard or falsified. Current supply chain solutions are often inaccessible to patients because they require digital wallets, cryptocurrency for "gas fees," or high-end devices, creating a barrier to safety.

### **The Vymed Solution**

Vymed provides a trustless, pharmaceutical provenance layer built on the **Stellar Blockchain**.

* **Zero-Cost Verification**: Through Stellar Fee-Bump Transactions, the manufacturer sponsors the cost of every scan, making safety free for the patient.  
* **Privacy-First**: Identity masking ensures distributors remain anonymous on the public ledger while maintaining a full audit trail.  
* **Mobile-First Security**: A secure, throttled scanning interface that provides instant "Green/Red" provenance feedback, even in low-connectivity zones.

## **2\. Design Tokens: The "Whisper" Aesthetic**

The "Whisper" vibe is rooted in **Sophisticated Minimalism**. It should feel invisible until needed—calm, precise, and high-end.

### **2.1 Color Palette**

The theme uses a "Neutral-Clinical" base with high-vibrancy semantic accents.

| Role | Light Mode (Default) | Dark Mode (Zinc) |
| :---- | :---- | :---- |
| **Background** | \#FAFAFA (Off-white) | \#09090B (Zinc-950) |
| **Surface (Glass)** | rgba(255, 255, 255, 0.7) | rgba(24, 24, 27, 0.7) |
| **Primary (Indigo)** | \#6366F1 | \#818CF8 |
| **Success (Emerald)** | \#10B981 | \#34D399 |
| **Error (Crimson)** | \#EF4444 | \#F87171 |
| **Text Primary** | \#18181B | \#F4F4F5 |
| **Text Secondary** | \#71717A | \#A1A1AA |
| **Border** | rgba(0, 0, 0, 0.08) | rgba(255, 255, 255, 0.1) |

### **2.2 Typography**

We utilize **Manrope**, a modern geometric sans-serif that balances functional readability with a premium, tech-forward feel.

* **Primary Font**: **Manrope** (Google Fonts).  
* **Scale**:  
  * **Display**: 32px / 1.1 leading / \-0.03em tracking / 700 weight (Bold).  
  * **Headline**: 24px / 1.2 leading / \-0.02em tracking / 600 weight (SemiBold).  
  * **Body**: 16px / 1.6 leading / 0.01em tracking / 400 weight (Regular).  
  * **Caption**: 12px / 1.4 leading / 0.05em tracking / 600 weight (Uppercase for utility/labels).

## **3\. Visual Identity & UI Elements**

* **Atmosphere**: High negative space, silent transitions, and a focus on clarity.  
* **Glassmorphism**: Use backdrop-filter: blur(16px) for cards and overlays.  
* **Depth**: Use ultra-low opacity shadows (shadow-sm) and 1px borders with a subtle gradient.  
* **Motion**: Linear, "weightless" transitions using Framer Motion (Duration: 0.2s \- 0.3s).

## **4\. Functional Sitemap**

* graph TD  
*     A\[Public Landing / Home\] \--\> B{Action}  
*     B \-- "Patient Scan" \--\> C\[Verification Portal\]  
*     B \-- "Partner Login" \--\> D\[Manufacturer Dashboard\]  
*       
*     subgraph "Verification Flow (Public)"  
*         C \--\> C1\[Camera Interface\]  
*         C1 \--\> C2\[Processing State / Shimmer\]  
*         C2 \--\> C3\[Provenance Result Card\]  
*         C3 \--\> C4\[Drug Details & Expiry\]  
*     end  
*       
*     subgraph "Management Flow (Authenticated)"  
*         D \--\> D1\[Batch Management\]  
*         D1 \--\> D2\[Inheritance View \- Carton to Bottle\]  
*         D1 \--\> D3\[Recall Action (Clawback)\]  
*         D \--\> D4\[Analytics & Scan Heatmap\]  
*     end

## **5\. Component Requirements**

### **5.1 The "Whisper" Scanner (Primary View)**

* **Viewport**: Full-screen camera feed with a "frosted glass" overlay.  
* **Target Area**: A rounded square in the center with a thin, pulsing white border.  
* **Feedback**: On successful capture, the border turns green and a soft haptic vibration is triggered.  
* **Offline Mode**: If offline, a "Syncing Later" toast appears in a subtle pill-shaped notification at the top.

### **5.2 Verification Result Card**

* **Styling**: A centered card with high blur and 20% opacity white background.  
* **Status Indicators**:  
  * **Verified**: A large, soft emerald checkmark with the text "Authentic Product."  
  * **Warning**: A soft amber glow with text "Scan Limit Reached \- High Security Risk."  
  * **Failed**: A crimson alert indicating "Recall" or "Counterfeit Suspected."

## **6\. Implementation Standards**

* **Framework**: React 18 / TypeScript.  
* **Styling**: Tailwind CSS.  
* **Animation**: Framer Motion (use layoutId for smooth card expansions).  
* **State**: Zustand for managing the offline scan queue.  
* **Responsive**: Strictly mobile-first. Desktop view should be a centered mobile container with a blurred background.

## **7\. Interaction Design Prompts**

* "When the user clicks the scan button, the background should gracefully blur into the camera feed."  
* "Avoid traditional alerts; use non-intrusive toast notifications that disappear after 3 seconds."  
* "The loading state for blockchain verification should be a thin, glowing progress line at the very top of the screen."

