/**
 * Multilingual Internationalization (i18n) Module (VH-F07)
 *
 * Provides localized strings for English (en), French (fr), and Swahili (sw)
 * tailored to emerging pharmaceutical markets across Africa and Southeast Asia.
 */

import React, { createContext, useContext, useState } from "react";

export type Language = "en" | "fr" | "sw";

export const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.partnerLogin": "Partner Login",
    "hero.poweredBy": "Powered by Stellar Blockchain",
    "hero.title1": "Eliminate",
    "hero.title2": "Counterfeit Medicine",
    "hero.desc": "Verify your medication in seconds. A transparent, tamper-proof provenance layer protecting patients across emerging markets.",
    "hero.verifyBtn": "Verify Medication",
    "feature.originTitle": "Proof of Origin",
    "feature.originDesc": "Direct cryptographic verification from manufacturer to pharmacy",
    "feature.privacyTitle": "Privacy-First",
    "feature.privacyDesc": "Masked identity protocol protects supply chain while ensuring transparency",
    "feature.recallsTitle": "Instant Recalls",
    "feature.recallsDesc": "Batch-specific alerts pushed directly to patient smartphones",
    "footer.tagline": "Open-source project dedicated to global health integrity",

    "scanner.title": "Scan Medication Packaging",
    "scanner.verifying": "Verifying on Stellar Blockchain...",
    "scanner.instruction": "Position QR code or DataMatrix within frame",
    "scanner.offlineNotice": "Offline Mode Active",
    "scanner.privacyNotice": "Privacy Disclosure",

    "result.authentic": "Authentic Product",
    "result.authenticDesc": "This medication has been verified on the Stellar blockchain.",
    "result.securityWarning": "Security Warning",
    "result.securityWarningDesc": "High scan frequency detected for this serial number. Potential diversion risk.",
    "result.recalled": "PRODUCT RECALLED",
    "result.recalledDesc": "DO NOT CONSUME. This batch has been officially recalled by manufacturer or regulatory authorities.",
    "result.counterfeit": "Counterfeit Suspected",
    "result.counterfeitDesc": "Origin could not be verified on Stellar ledger. High probability of counterfeit product.",
    "result.expired": "MEDICATION EXPIRED",
    "result.expiredDesc": "This medication has passed its expiration date. Dispensing is locked.",
    "result.product": "Product",
    "result.manufacturer": "Manufacturer",
    "result.batchNumber": "Batch Number",
    "result.expiryDate": "Expiry Date",
    "result.blockchainVerified": "Cryptographically Verified on Stellar Ledger",

    "batch.title": "Batch Management",
    "batch.subtitle": "Register and manage pharmaceutical batches and nested packaging hierarchies",
    "batch.createBatch": "Create New Batch",

    "privacy.title": "Zero-Knowledge Patient Privacy",
    "privacy.body": "Vymed uses your camera strictly to decode the 2D DataMatrix barcode on medication packaging. No facial imagery, photos, video streams, or personal health records (PHI) are captured, stored, or transmitted to the Stellar blockchain.",
    "privacy.confirm": "I understand only packaging barcodes are scanned for verification.",
    "privacy.acceptBtn": "Confirm & Enable Camera",

    "offline.title": "Offline Store-and-Forward Queue",
    "offline.badge": "Offline Scans Queued",
    "offline.syncNow": "Sync Now",
    "offline.synced": "All scans synced to ledger",
  },
  fr: {
    "nav.partnerLogin": "Connexion Partenaire",
    "hero.poweredBy": "Propulsé par la Blockchain Stellar",
    "hero.title1": "Éliminer les",
    "hero.title2": "Médicaments Falsifiés",
    "hero.desc": "Vérifiez vos médicaments en quelques secondes. Une couche de traçabilité infalsifiable protégeant les patients.",
    "hero.verifyBtn": "Vérifier le Médicament",
    "feature.originTitle": "Preuve d'Origine",
    "feature.originDesc": "Vérification cryptographique directe du fabricant à la pharmacie",
    "feature.privacyTitle": "Confidentialité Totale",
    "feature.privacyDesc": "Protocole d'identité masquée protégeant la chaîne logistique",
    "feature.recallsTitle": "Rappels Immédiats",
    "feature.recallsDesc": "Alertes transmises directement en temps réel aux professionnels de santé",
    "footer.tagline": "Projet open-source dédié à l'intégrité de la santé mondiale",

    "scanner.title": "Scanner le Conditionnement",
    "scanner.verifying": "Vérification sur la blockchain Stellar...",
    "scanner.instruction": "Positionnez le code QR ou DataMatrix dans le cadre",
    "scanner.offlineNotice": "Mode Hors-ligne Actif",
    "scanner.privacyNotice": "Politique de Confidentialité",

    "result.authentic": "Produit Authentique",
    "result.authenticDesc": "Ce médicament a été certifié sur la blockchain Stellar.",
    "result.securityWarning": "Avertissement de Sécurité",
    "result.securityWarningDesc": "Fréquence élevée de scans détectée pour ce numéro de série.",
    "result.recalled": "PRODUIT RAPPELÉ",
    "result.recalledDesc": "NE PAS CONSOMMER. Ce lot fait l'objet d'un rappel réglementaire.",
    "result.counterfeit": "Contrefaçon Suspectée",
    "result.counterfeitDesc": "Origine non vérifiable sur le registre Stellar.",
    "result.expired": "MÉDICAMENT EXPIRÉ",
    "result.expiredDesc": "Ce médicament a dépassé sa date de péremption.",
    "result.product": "Produit",
    "result.manufacturer": "Fabricant",
    "result.batchNumber": "Numéro de Lot",
    "result.expiryDate": "Date d'Expiration",
    "result.blockchainVerified": "Certifié Cryptographiquement sur Stellar",

    "batch.title": "Gestion des Lots",
    "batch.subtitle": "Enregistrer et gérer les lots pharmaceutiques et hiérarchies d'emballage",
    "batch.createBatch": "Créer un Lot",

    "privacy.title": "Confidentialité Patient Zéro-Connaissance",
    "privacy.body": "Vymed utilise la caméra exclusivement pour lire le code DataMatrix de l'emballage. Aucune photo, vidéo ou donnée médicale n'est stockée.",
    "privacy.confirm": "Je comprends que seuls les codes d'emballage sont analysés.",
    "privacy.acceptBtn": "Confirmer & Activer la Caméra",

    "offline.title": "File d'attente Hors-Ligne",
    "offline.badge": "Scans en attente",
    "offline.syncNow": "Synchroniser",
    "offline.synced": "Tous les scans sont synchronisés",
  },
  sw: {
    "nav.partnerLogin": "Kuingia kwa Mshirika",
    "hero.poweredBy": "Inaendeshwa na Blockchain ya Stellar",
    "hero.title1": "Komesha",
    "hero.title2": "Dawa Bandia",
    "hero.desc": "Thibitisha dawa yako kwa sekunde chache. Mfumo salama wa kufuatilia asili ya dawa unaolinda wagonjwa.",
    "hero.verifyBtn": "Changanua Dawa",
    "feature.originTitle": "Uthibitisho wa Asili",
    "feature.originDesc": "Uthibitisho wa moja kwa moja kutoka kiwandani hadi duka la dawa",
    "feature.privacyTitle": "Faragha ya Kwanza",
    "feature.privacyDesc": "Mfumo wa siri unaolinda taarifa bila kuathiri uwazi",
    "feature.recallsTitle": "Urejeshaji wa Haraka",
    "feature.recallsDesc": "Taarifa za dharura za kundi la dawa zinawasilishwa moja kwa moja",
    "footer.tagline": "Mradi wa chanzo huria unaolinda usalama wa afya ulimwenguni",

    "scanner.title": "Changanua Kifungashio cha Dawa",
    "scanner.verifying": "Inathibitishwa kwenye Mtandao wa Stellar...",
    "scanner.instruction": "Weka msimbo wa QR au DataMatrix ndani ya fremu",
    "scanner.offlineNotice": "Hali ya Nje ya Mtandao",
    "scanner.privacyNotice": "Taarifa ya Faragha",

    "result.authentic": "Dawa Halisi",
    "result.authenticDesc": "Dawa hii imethibitishwa kwenye blockchain ya Stellar.",
    "result.securityWarning": "Onyo la Usalama",
    "result.securityWarningDesc": "Idadi kubwa ya ukaguzi imegunduliwa kwa nambari hii ya seriali.",
    "result.recalled": "DAWA IMEONDOLEWA SOKONI",
    "result.recalledDesc": "USITUMIE. Kundi hili limetangazwa kurudishwa na mamlaka husika.",
    "result.counterfeit": "Inashukiwa Kuwa Bandia",
    "result.counterfeitDesc": "Asili haijaweza kuthibitishwa kwenye mtandao wa Stellar.",
    "result.expired": "DAWA IMEKWISHA MUDA",
    "result.expiredDesc": "Dawa hii imepitwa na tarehe ya kumalizika muda wake.",
    "result.product": "Bidhaa",
    "result.manufacturer": "Mzalishaji",
    "result.batchNumber": "Nambari ya Kundi",
    "result.expiryDate": "Tarehe ya Kumalizika",
    "result.blockchainVerified": "Imethibitishwa kwenye Blockchain ya Stellar",

    "batch.title": "Usimamizi wa Makundi ya Dawa",
    "batch.subtitle": "Sajili na usimamie makundi ya dawa na mpangilio wa vifungashio",
    "batch.createBatch": "Sajili Kundi Jipya",

    "privacy.title": "Faragha Kamili ya Mgonjwa",
    "privacy.body": "Vymed inatumia kamera yako kusoma tu msimbo wa DataMatrix kwenye kifurushi cha dawa. Hakuna picha wala taarifa binafsi inayohifadhiwa.",
    "privacy.confirm": "Naelewa kuwa msimbo wa kifurushi pekee ndio unaochanganuliwa.",
    "privacy.acceptBtn": "Kubali & Washa Kamera",

    "offline.title": "Hifadhi ya Nje ya Mtandao",
    "offline.badge": "Ukaguzi Uliosubiri",
    "offline.syncNow": "Sawazisha Sasa",
    "offline.synced": "Ukaguzi wote umesawazishwa",
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string, fallback?: string) => fallback || key,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vymed_lang");
      if (saved === "en" || saved === "fr" || saved === "sw") return saved;
    }
    return "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("vymed_lang", lang);
    }
  };

  const t = (key: string, fallback?: string): string => {
    const langDict = translations[language] || translations.en;
    if (langDict[key]) return langDict[key];
    if (translations.en[key]) return translations.en[key];
    return fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
