# **Project Brief: Vymed (Pharma Provenance)**

## **1\. Project Vision**

**Vymed** is an open-source, mobile-first pharmaceutical provenance platform built on the **Stellar Blockchain**. It aims to eliminate counterfeit medicine in emerging markets (Africa, SE Asia, and South America) by providing a transparent, tamper-proof, and privacy-conscious ledger of a drug's journey from the factory to the patient.

## **2\. Core Value Propositions**

* **Proof of Origin:** Direct cryptographic verification of the manufacturer.  
* **Privacy-First Transparency:** A "Masked Identity" protocol where patients see the journey (Manufacturer → Dist. A → Dist. B → Pharmacy) without exposing the specific names of the logistics companies.  
* **Operational Efficiency:** A "Nested Scanning" model (Carton-to-Bottle inheritance) to prevent supply chain bottlenecks.  
* **Life-Saving Alerts:** Instant, batch-specific recall notifications pushed directly to users' smartphones.

## **3\. Technical Architecture**

### **Blockchain Layer (Stellar)**

* **Network:** Stellar (chosen for \<$0.01 transaction fees and \~5s settlement).  
* **Asset Logic:** Each drug batch is "minted" as a unique asset on the Stellar network.  
* **Clawback/Revocation:** Use Stellar's native features to flag or "freeze" batches in the event of a recall.

### **Application Layer**

* **Platform:** Mobile-First (React Native or Flutter).  
* **Scanning:** High-performance computer vision for standard smartphone cameras.  
* **Standards:** Integration with GS1 DataMatrix and standard QR codes.  
* **Offline Mode:** Local "Store-and-Forward" queue for scans in areas with poor connectivity.

## **4\. User Journeys**

### **A. The Manufacturer (Genesis)**

1. Registers a new batch.  
2. Defines the "Parent-Child" relationship (e.g., 1 Carton \= 50 Bottles).  
3. Mints the batch on Stellar and prints the unique IDs.

### **B. The Distributor (Handoff)**

1. Receives a pallet or carton.  
2. Scans the **Carton QR**.  
3. The app automatically updates the ownership/status of all 50 internal bottles on-chain.  
4. Identity is logged as an alias (e.g., "Verified Distributor") to protect trade secrets.

### **C. The Patient (Verification)**

1. Scans the individual bottle at the pharmacy.  
2. **Green Status:** "Authentic. Produced by \[Manufacturer Name\]. 4 Verified Handoffs."  
3. **Red Status:** "Warning: Origin not verified" or "RECALLED: Do not consume."

## **5\. Development Roadmap (MVP)**

* **Phase 1:** Stellar Smart Contract (Asset Minting) & Basic Scan Logic.  
* **Phase 2:** Parent-Child Inheritance logic & Distributor Identity Masking.  
* **Phase 3:** Mobile UI (Minimalist Aesthetic) & Global Recall Notification System.  
* **Phase 4:** Open-source release and pilot in regional pharmacies.

## **6\. Success Metrics**

* **Verification Speed:** Scan-to-result in under 5 seconds.  
* **Transaction Cost:** Maintaining a cost per bottle of less than $0.001.  
* **Trust Score:** High user confidence ratings in pilot regions.

*Vymed is an open-source project dedicated to global health integrity.*