# Vocabulary & Pronunciation Data Sources (`data/`)

All vocabulary headwords, frequency-calibrated CEFR levels (`A1`, `A2`, `B1`), and phonemic IPA transcriptions in `data/vocab-a1.js`, `data/vocab-a2.js`, and `data/vocab-b1.js` are derived from openly licensed linguistic resources. **No IPA transcriptions are invented.**

---

## 1. Headword Selection & CEFR Calibration

- **Primary Source:** **New General Service List (NGSL) v1.2** — Charles Browne, Brent Culligan, and Joseph Phillips.
- **URL:** https://www.newgeneralservicelist.com/
- **License:** **Creative Commons Attribution-ShareAlike 4.0 International (`CC BY-SA 4.0`)** (https://creativecommons.org/licenses/by-sa/4.0/).
- **Usage in `sixsevenvocabulary`:**
  - High-frequency general English lemmas and core everyday concrete nouns (numbers, days, animals, food, household items, travel, health, study, work, and high-utility A2/B1 collocations composed of NGSL lemmas) are organized into 3 CEFR tiers:
    - **CEFR A1 (`data/vocab-a1.js`):** Top foundational concrete nouns, core verbs, adjectives, time/number words, and everyday greetings/routines (primarily NGSL SFI Rank 1–900 + essential A1 concrete nouns).
    - **CEFR A2 (`data/vocab-a2.js`):** Everyday travel, health, technology, hobbies, shopping, school, feelings, and common phrasal/collocation expressions (primarily NGSL SFI Rank 600–1,800).
    - **CEFR B1 (`data/vocab-b1.js`):** Intermediate academic, workplace, science, environment, society, communication, and abstract reasoning vocabulary (primarily NGSL SFI Rank 1,200–2,809).

---

## 2. Phonemic IPA Pronunciations

- **Primary Source:** **`open-dict-data/ipa-dict` (`en_US.txt`)** — Open phonemic pronunciation dictionary compiled from Wiktionary and the Carnegie Mellon University Pronouncing Dictionary (`CMUdict`).
- **Repository:** https://github.com/open-dict-data/ipa-dict
- **Licenses:**
  - `ipa-dict` compilation & tooling: **MIT License** (Copyright (c) `open-dict-data` contributors).
  - Underlying English pronunciation data: **Wiktionary** (**`CC BY-SA 4.0`**) and **CMU Pronouncing Dictionary (`CMUdict`)** (**BSD 2-Clause / Public Domain-compatible unrestricted license**, Carnegie Mellon University).
- **Verification Rule (`scripts/validate-vocab.mjs`):**
  - Every single-word entry's `ipa` field must match an attested General American (`en_US`) phonemic transcription in `ipa-dict` (`data/ipa-reference.json`, extracted solely for the active vocabulary headwords and constituent tokens).
  - Every multi-word collocation's `ipa` field is constructed strictly by joining the verified `en_US` IPA transcriptions of each constituent word (using weak forms such as `/ə/` for unstressed article `a` where attested in `en_US.txt`).
  - Any candidate headword lacking a verified transcription in `en_US.txt` is excluded from the dataset.

---

## 3. Contextual Examples & Bilingual Translations (`vi`, `tr`)

- Every `example.en` sentence (5–12 words) is authored specifically for its entry at or below the target CEFR level, capped by `scripts/validate-vocab.mjs` so no sentence frame is reused across more than 3 entries.
- Vietnamese (`vi`) and Turkish (`tr`) word meanings and example translations translate the exact contextual sense used in `example.en`.
- License for original examples and curriculum organization in this repository: **CC BY-SA 4.0** (matching NGSL 1.2 & Wiktionary share-alike terms) / **MIT** for code.
