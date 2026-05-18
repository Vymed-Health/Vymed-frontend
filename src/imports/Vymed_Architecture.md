# **Vymed Full Architecture Documentation**

## **1\. Executive Summary**

**Vymed** is a pharmaceutical provenance platform built on the **Stellar Blockchain**. It solves the problem of counterfeit medicine in emerging markets by providing a zero-cost, privacy-first verification layer. This document outlines the technical blueprint for the system using **React/TypeScript**, **Python/FastAPI**, and **PostgreSQL/Redis**.

## **2\. High-Level Architecture Overview**

The system utilizes a **Sponsorship Proxy Model** to ensure that patients never pay blockchain fees.

graph TD  
    User((Patient/Pharmacy)) \-- "Scan GS1 DataMatrix" \--\> App\[React Mobile App\]  
    App \-- "POST /verify (XDR \+ DeviceID)" \--\> API\[FastAPI Backend\]  
      
    subgraph "Security & Logic Layer"  
        API \-- "Check Rate Limit" \--\> Redis\[(Redis)\]  
        API \-- "Map Parent/Child" \--\> DB\[(PostgreSQL)\]  
        API \-- "Sign Fee Bump" \--\> Signer\[Manufacturer Secret Key\]  
    end  
      
    API \-- "Submit Transaction" \--\> Horizon\[Stellar Horizon API\]  
    Horizon \-- "Ledger Confirmation" \--\> API  
    API \-- "Provenance Result" \--\> App

## **3\. Technology Stack**

| Layer | Technology | Rationale |
| :---- | :---- | :---- |
| **Frontend** | React 18, TypeScript, Tailwind CSS | High-performance UI, type-safety, and mobile-first responsiveness. |
| **Backend** | Python 3.11, FastAPI | High-concurrency async support for blockchain operations. |
| **Blockchain** | Stellar (Mainnet/Testnet) | Low fees, native asset support, and Fee Bump transactions. |
| **Database** | PostgreSQL | Relational integrity for parent-child batch mappings. |
| **Cache** | Redis | Sub-millisecond throttling for security (3 scans / 10 mins). |
| **Mobile Bridge** | Capacitor or PWA | Access to native camera APIs for GS1 DataMatrix scanning. |

## **4\. Data Models & Schemas**

### **4.1 PostgreSQL Schema (Metadata)**

* **Table: batches**: Stores batch UUIDs, Stellar Asset Codes, and expiry dates.  
* **Table: distributor\_aliases**: Maps Stellar public keys to human-readable aliases (e.g., "Verified Distributor 08") for identity masking.  
* **Table: scan\_logs**: Audits verification attempts for security analytics.

### **4.2 Redis Schema (Security)**

* **Key**: throttle:{unit\_id}:{device\_id}  
* **Value**: Integer (scan count)  
* **TTL**: 600 seconds (10 minutes)

### **4.3 Stellar Asset Logic**

* **Asset Code**: 4-12 alphanumeric characters.  
* **Issuer Flags**: AUTH\_CLAWBACK\_ENABLED (for batch-level recalls).  
* **Fee Sponsorship**: All verification transactions are wrapped in a **Fee Bump** signed by the Manufacturer account.

## **5\. Security & Verification Workflow**

1. **Scanning**: Client decodes GS1 DataMatrix into a Unit\_ID.  
2. **Request**: Client sends Unit\_ID and Device\_ID to FastAPI.  
3. **Throttling**: FastAPI checks Redis; if count \> 3, return 429 Error (Security Warning).  
4. **Sponsorship**: FastAPI constructs a Stellar Transaction, signs it with the Manufacturer's key as the **Fee Payer**, and submits it.  
5. **Result**: UI displays Green (Verified), Yellow (Warning/Throttled), or Red (Counterfeit/Recall).

## **6\. Project Structure (Optimized for AI Agents)**

vymed-root/  
├── backend/                \# FastAPI  
│   ├── src/  
│   │   ├── api/            \# Routes (v1/verify.py)  
│   │   ├── core/           \# Security & Rate Limiting  
│   │   ├── services/       \# Stellar SDK & Fee Bump logic  
│   │   └── models/         \# SQLAlchemy schemas  
├── frontend/               \# React / TS  
│   ├── src/  
│   │   ├── components/     \# Scanner UI, Results Card  
│   │   ├── hooks/          \# useStellar, useOfflineQueue  
│   │   └── store/          \# Zustand State (Offline Queue)  
├── infra/                  \# Terraform & Docker Compose  
└── docs/                   \# API Ref & PRD

## **7\. Deployment Strategy**

* **CI/CD**: GitHub Actions (Lint \-\> Test \-\> Build \-\> Deploy).  
* **Host**: AWS App Runner (Backend) and AWS S3/CloudFront (Frontend).  
* **Environment**: Secrets stored in AWS Secrets Manager (Manufacturer Secret Key).

## **8\. Change Log**

| Version | Date | Description |
| :---- | :---- | :---- |
| 1.0 | 2026-05-02 | Finalized Architecture Doc (Python/React Stack) |

