# **Vymed Product Requirements Document (PRD)**

## **1\. Project Overview**

**Vymed** is an open-source, mobile-first pharmaceutical provenance platform built on the **Stellar Blockchain**. It provides a transparent, tamper-proof, and privacy-conscious ledger for tracking medication from manufacturer to patient.

### **1.1 Problem Statement**

In emerging markets, counterfeit medicine is a life-threatening issue. Existing supply chain solutions are either too expensive for patients or lack the privacy protections required by logistics providers.

### **1.2 Vision**

To create a trustless verification layer that is free for the end-user, cost-effective for the manufacturer, and secure against systemic abuse.

## **2\. Core Value Propositions & Requirements**

### **2.1 Manufacturer-Funded Verification (Sponsored Fees)**

To ensure the platform is accessible to all patients, the cost of verification must not fall on the consumer.

* **Requirement:** Implement Stellar **Fee Bump Transactions**.  
* **Logic:** The Manufacturer maintains a "Sponsorship Account" that pays the network fees for any verification scan initiated by a patient or pharmacy app.  
* **Benefit:** Removes the need for patients to hold cryptocurrency or pay gas fees.

### **2.2 Security & Anti-Fraud (Scan Throttling)**

Prevent "scan-spamming" where a single bottle is scanned repeatedly to spoof data or scrape supply chain intelligence.

* **Requirement:** Implement a Redis-based rate limiter.  
* **Logic:** Track Asset\_ID \+ Client\_IP/Device\_ID.  
* **Threshold:** Max 3 scans per 10 minutes for a single unique bottle.  
* **Action:** If the threshold is exceeded, the system triggers a "Security Warning" or a CAPTCHA challenge rather than showing provenance data.

### **2.3 Nested Scanning & Privacy**

* **Parent-Child Inheritance:** Scanning a carton (Parent) automatically updates the status of all internal bottles (Children) on the blockchain.  
* **Masked Identity:** Distributors are identified on the public ledger via cryptographic aliases (e.g., "Verified Distributor 08") to protect trade secrets while maintaining a verifiable chain of custody.

## **3\. MVP Scope (Epics)**

### **Epic 1: Blockchain & Sponsored Infrastructure**

*Goal: Setup Stellar assets and fee-sponsorship logic.*

* **Story 1.1:** Develop asset minting script for Batch IDs.  
* **Story 1.2:** Implement Fee Bump logic allowing the Manufacturer account to sign as the fee payer for user-initiated scans.  
* **Story 1.3:** Setup "Clawback" flags for batch-level recalls.

### **Epic 2: Supply Chain Logic**

*Goal: Handle the movement of goods and identity masking.*

* **Story 2.1:** Build the mapping service for Parent (Carton) to Child (Bottle) asset IDs.  
* **Story 2.2:** Create the "Alias Manager" to mask distributor identities on the public ledger.

### **Epic 3: Security & Mobile Interface**

*Goal: Deliver the scanner and protect it from abuse.*

* **Story 3.1: Anti-Spam Throttling:** Build the backend service to limit scan frequency per Asset ID.  
* **Story 3.2: Verification Scanner:** Develop the mobile UI for GS1 DataMatrix scanning with immediate Green/Red feedback.  
* **Story 3.3: Offline Queue:** Implement "Store-and-Forward" for distributors in low-connectivity zones.

## **4\. Technical Constraints**

* **Blockchain:** Stellar (Mainnet/Testnet).  
* **Target Performance:** \< 5 seconds from scan to blockchain verification result.  
* **Cost Target:** \< $0.001 per bottle (sponsored by manufacturer).  
* **Security:** Rate-limiting must be enforced at the API Gateway level.

## **5\. Success Metrics**

* **Zero-Cost Verification:** 100% of patient scans successfully sponsored by manufacturer accounts.  
* **Fraud Prevention:** Successful detection and blocking of simulated scan-spamming attacks.  
* **Scalability:** System handles a 1:50 parent-child update in a single transaction cycle (\~5s).