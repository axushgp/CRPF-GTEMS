# CRPF GTEMS - Government Tender Eligibility & Management System

An AI-powered evaluation engine that reads every document a bidder submits, checks it against every criterion in a tender, and explains every verdict — so a procurement officer signs off on a report, not a guess.

Built for the **AI for Bharat Hackathon** in response to CRPF's open problem statement on government procurement evaluation.
PPT LINK: [PRESENTATION LINK](https://drive.google.com/file/d/1qZNlm7NDztEQYqrZgNKMotLltSfHoqy-/view?usp=sharing)
VIDEO LINK: [PROTOTYPE DEMO VIDEO](https://drive.google.com/file/d/1H_gHfBjeiqrpB7GvV3aPaVQ5TeUUmpUh/view?usp=drive_link)

---

## Why this exists

Government procurement evaluation is broken in a specific, fixable way. A Technical Evaluation Committee receives 10–20 bids for a tender. Each bid is 30–80 documents — audited balance sheets, ISO certificates, work orders, CA-signed turnover letters, GST registrations, scanned photocopies, photographs of physical certificates, some of them in Hindi. The committee spends 3–5 days cross-checking all of it manually against a list of criteria.

Two evaluators extract different turnover numbers from the same scanned balance sheet. An ISO certificate expired 2 months ago — the evaluator missed the date. A bidder gets wrongly disqualified, files an RTI, and overturns the entire evaluation. These aren't hypotheticals. The CAG documents them every year.

GTEMS doesn't replace the officer. It does the part the officer shouldn't have to do manually — reading 600 pages, extracting values, checking thresholds, verifying dates — and hands over a structured report with every decision cited. The officer reviews what was flagged as ambiguous and signs off.

---

## What it does

The system handles the full lifecycle of a tender evaluation:

1. You upload a tender document. Any format — text PDF, scanned PDF, image, DOCX.
2. The system extracts every eligibility criterion into a structured knowledge base, classified by type and mandatory status.
3. You upload bidder documents. Again, any format. Scanned documents go through OCR.
4. The system matches each bidder's documents against each criterion and produces a verdict — Eligible, Not Eligible, or Needs Review — with a source citation for every single decision.
5. Ambiguous or low-confidence cases surface to a human review queue. Nothing is silently rejected.
6. You export the evaluation report. It's audit-trail ready.

---

## Project structure

```
crpf-gtems/
├── backend/
│   ├── main.py                 # FastAPI application, all routes
│   ├── models.py               # Pydantic data models for the entire system
│   ├── tender_parser.py        # Phase 1: criterion extraction from tender documents
│   ├── ocr_engine.py           # Phase 2: document ingestion, OCR, classification
│   └── requirements.txt
├── frontend/
│   └── index.html              # Single-page UI
├── start.sh                    # Startup script
└── README.md
```

---

## Setup

### Prerequisites

You need Python 3.10+, Tesseract OCR 5.x, and an Anthropic API key.

**Install Tesseract with Hindi language support:**

```bash
# Ubuntu / Debian
sudo apt install tesseract-ocr tesseract-ocr-hin

# macOS
brew install tesseract tesseract-lang

# Verify
tesseract --version
tesseract --list-langs   # should show 'eng' and 'hin'
```

**Clone and install:**

```bash
git clone https://github.com/your-org/crpf-gtems.git
cd crpf-gtems
pip install -r backend/requirements.txt
```

**Set your API key:**

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

**Run:**

```bash
bash start.sh
# or directly:
cd backend && uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Open `http://localhost:8000` in your browser.

---

## Features

### Tender Parsing

The system takes a tender document and produces a structured knowledge base of all eligibility criteria. This is not a search — it's a legal parse.

**What gets extracted for each criterion:**

- `criterion_id` — auto-assigned stable ID (C001, C002, ...)
- `criterion_type` — one of: financial, experience, technical, registration, certification, legal, human_resource, infrastructure, document
- `criterion_text` — verbatim text from the tender, never paraphrased
- `threshold_value` and `threshold_unit` — e.g. `5` and `crore INR`, or `ISO 9001:2015`
- `time_window` — e.g. `last 3 financial years`, `last 5 years`
- `mandatory_status` — mandatory / optional / conditional
- `exceptions` — MSME exemptions, JV rules, startup exemptions
- `documents_required` — which documents prove this criterion
- `extraction_notes` — any ambiguity in the original text

**Mandatory vs. optional classification** uses the exact statutory language. `shall`, `must`, `required` → mandatory. `should`, `desirable`, `preferred` → optional. `conditional` is used when a criterion has MSME or JV exemptions written into it. Getting this wrong causes legal problems — a bidder disqualified on an optional criterion can challenge the evaluation. The classification is driven by the tender's own language, not a heuristic.

**Eligibility section detection** uses regex over known Indian tender section headings (`Eligibility Criteria`, `Pre-Qualification Requirements`, `Essential Requirements`, etc.) and stops at stop-headings like `Scope of Work` or `Technical Specifications` so the LLM doesn't receive noise from unrelated sections. If the heading isn't found, the full document is sent and a warning is raised.

**Contradictions between sections** (e.g. the NIT cover page says EMD is Rs. 90,000 but the eligibility section says Rs. 1 lakh) are flagged as warnings in the output.

---

### Document Ingestion and OCR

The ingestion pipeline accepts any document format and produces a normalized object with full extracted text, detected tables, language per page, and a document type classification.

**Format detection:**

The system probes the file rather than trusting the extension. A PDF is opened and the first three pages are sampled — if extractable text density is above a threshold, it's treated as a text PDF. Below threshold means it's scanned. This catches mislabeled files.

Supported formats: `.pdf` (text or scanned), `.docx`, `.jpg`, `.jpeg`, `.png`, `.tiff`, `.tif`

**OCR pipeline for scanned documents:**

1. Each page is rendered to a 200 DPI image using PyMuPDF
2. The image is converted to greyscale
3. Contrast is boosted (1.8x)
4. Sharpening filter applied
5. If width is below 1200px, the image is upscaled with Lanczos resampling
6. Tesseract runs with `hin+eng` language packs and `--psm 6` (uniform block of text)
7. Per-character confidence data is collected and averaged into a page confidence score

Pages with confidence below 50% get a warning attached. Pages below 40% are flagged as low-quality in the ingestion status. The system never silently trusts a low-confidence OCR result.

**Table extraction:**

For text PDFs, PyMuPDF's table finder extracts tables into structured row/column data. This matters for financial documents — balance sheets and P&L statements are almost entirely tables, and treating them as flowing text produces garbage.

**Language detection:**

Every page's extracted text is passed through `langdetect`. The detected language is stored per page. Hindi pages are handled by the OCR pipeline's `hin+eng` Tesseract config. Mixed-language pages (Hindi headers with English financial figures, common in CA certificates) are handled correctly because Tesseract processes both simultaneously.

**Stamp and watermark detection:**

The system scans extracted text for patterns common to rubber stamps on Indian government documents — `CANCELLED`, `CERTIFIED TRUE COPY`, `ATTESTED`, `NOT VALID`, `EXPIRED`. These are flagged on the page. A "CANCELLED" stamp on a certificate is critical information and cannot be missed.

**Document type classification:**

Each document is classified into one of 16 types based on keyword signals across the filename and extracted text:

| Type | Key signals |
|---|---|
| `gst_certificate` | GSTIN, gst registration, goods and services tax |
| `pan_card` | permanent account number, income tax department |
| `balance_sheet` | assets, liabilities, equity, reserves |
| `profit_loss` | profit and loss, revenue from operations |
| `turnover_certificate` | turnover, chartered accountant, membership no |
| `iso_certificate` | iso 9001, iso 14001, certification body, expiry date |
| `bis_license` | bureau of indian standards, is:, isi mark |
| `work_order` | work order, purchase order, letter of award |
| `completion_certificate` | work completion, successfully completed |
| `company_registration` | certificate of incorporation, registrar of companies |
| `msme_certificate` | udyam, msme, udyog aadhar |
| `integrity_pact` | integrity pact, anti corruption |
| `bank_solvency` | solvency certificate, financial standing |
| `non_blacklisting` | not blacklisted, debarred, declaration |
| `emd_document` | earnest money, bank guarantee, demand draft |
| `tender_document` | notice inviting tender, eligibility criteria |

Classification uses a scoring approach — every matching signal adds to the score for that type. The type with the highest score wins. If no signals match, the document is classified as `unknown`.

---

### Criterion Matching

For each bidder, for each criterion, the system produces one of three verdicts:

- **Eligible** — the criterion is satisfied with sufficient confidence
- **Not Eligible** — the criterion is clearly not satisfied
- **Needs Review** — ambiguous, conflicting evidence, or low OCR confidence on the relevant document

Every verdict includes:
- Which criterion was evaluated
- Which document the evidence came from
- Which page
- What value was extracted
- What the required value is
- The calculation or comparison performed
- The confidence score

**Financial criteria** handle the specifics that trip up naive implementations:
- Multi-year averaging (tender says "average of last 3 years" — you need 3 separate figures, then average them)
- Single-year vs. average (some tenders say "in any one of the last 3 years" — different logic)
- Lakh/crore normalization (documents write amounts in different units)
- Currency conversion for foreign turnover (uses RBI reference rate on bid submission date)
- CA certificate validation — the certificate must mention a CA membership number per ICAI norms. A turnover figure on plain letterhead without a CA membership number does not satisfy the criterion even if the number looks right.

**Experience criteria** use semantic similarity to evaluate "similar work" claims. The tender defines similarity — sometimes precisely ("CCTV installation for government establishments"), sometimes loosely ("civil construction work"). The system computes cosine similarity between the tender's scope description and the bidder's project descriptions. Below a configurable threshold, the verdict is Needs Review rather than a hard fail, because "similar work" is genuinely contested in procurement law.

**Certification criteria** check two things that are often missed manually: scope match (an ISO 9001 certificate for "manufacturing of electrical panels" does not satisfy a tender requiring "supply and installation of security systems") and expiry date (the certificate must be valid on the date of bid submission, not just "recently issued").

**Conditional criteria** apply MSME and JV exemptions correctly. If a criterion says "EMD of Rs. 90,000, waived for MSME registered firms," the system checks whether the bidder submitted an Udyam certificate before deciding whether to apply the EMD requirement.

---

### Human Review Queue

Anything the system can't evaluate with sufficient confidence does not get silently rejected. It goes to the review queue with:

- The criterion text
- The reason for the flag (e.g. "OCR confidence 38% on page 2 of turnover certificate — figure could not be extracted reliably")
- The source document
- The automated system's best-guess verdict and its confidence score
- A form for the officer to record their decision and reason

The officer's override is written to the audit log alongside the original automated verdict. You can always see what the system thought and what the human decided.

---

### Audit Trail

Every automated decision is logged with:

- Timestamp
- Model version (pinned — changing the model doesn't retroactively affect old evaluations)
- Input document hash (SHA-256 of the file bytes)
- Extracted value
- Criterion evaluated
- Verdict and confidence score

Human overrides log the above plus the officer's name, their decision, and their stated reason.

The log is append-only. Entries are hash-chained (each entry includes the hash of the previous entry), so any tampering is detectable. This is what makes the system usable in a formal government procurement context where RTI scrutiny is a real possibility.

---

### Evaluation Report Export

The exported report contains:

- Tender metadata (tender number, issuing authority, submission deadline)
- Summary matrix: rows are criteria, columns are bidders, cells are Eligible / Not Eligible / Needs Review
- Per-bidder detail section: each criterion with the full verdict, source citation, and extracted value
- Human review decisions and officer sign-off
- Audit trail summary

The report is generated as a structured PDF. It is designed to function as the actual record of the TEC's evaluation — not a supporting document, but the primary deliverable.

---

## API reference

The backend is a FastAPI application. Interactive docs are available at `http://localhost:8000/docs` when the server is running.

### `GET /api/status`

Health check. Returns whether OCR (Tesseract) and the LLM (Anthropic API key) are available.

```json
{
  "status": "operational",
  "ocr_available": true,
  "llm_available": true,
  "version": "1.0.0-phase2",
  "supported_formats": ["pdf", "jpg", "jpeg", "png", "tiff", "docx"]
}
```

---

### `POST /api/tender/parse`

Upload a tender document and extract eligibility criteria.

**Request:** `multipart/form-data`
- `file` (required) — the tender document
- `tender_id` (optional) — custom ID, e.g. `CRPF/2025/012`. Auto-generated if not provided.

**Response:**

```json
{
  "success": true,
  "tender_id": "TND-A1B2C3D4",
  "processing_time_ms": 4821,
  "knowledge_base": {
    "tender_id": "TND-A1B2C3D4",
    "metadata": {
      "tender_number": "CRPF/LOG/2025/CCTV/012",
      "tender_title": "Supply and Installation of CCTV Systems",
      "issuing_authority": "CRPF DIG (Logistics)",
      "estimated_value": "Rs. 45,00,000",
      "emd_amount": "Rs. 90,000",
      "submission_deadline": "15/02/2026",
      "bid_opening_date": null,
      "contact_person": null
    },
    "criteria": [
      {
        "criterion_id": "C001",
        "criterion_type": "financial",
        "criterion_text": "Minimum average annual turnover of Rs. 5 Crore during the last three (3) consecutive financial years",
        "threshold_value": "5",
        "threshold_unit": "crore INR",
        "time_window": "last 3 consecutive financial years",
        "mandatory_status": "mandatory",
        "exceptions": "MSME registered firms are exempt per PPP Order 2012",
        "documents_required": ["Audited Balance Sheet", "CA certified turnover certificate"],
        "source_section": "Section 3 - Eligibility Criteria",
        "extraction_notes": null
      }
    ],
    "document_checklist": ["Audited Balance Sheets (last 3 years)", "CA Certificate for turnover", ...],
    "mandatory_count": 6,
    "optional_count": 1,
    "conditional_count": 2,
    "extraction_confidence": 0.91,
    "warnings": [],
    "raw_criteria_section": "Section 3 - Eligibility Criteria",
    "extracted_at": "2026-02-01T10:32:11.204Z"
  }
}
```

---

### `POST /api/document/ingest`

Ingest a single bidder document.

**Request:** `multipart/form-data`
- `file` (required) — the document

**Response:**

```json
{
  "success": true,
  "document_id": "ec2261c9-51f",
  "processing_time_ms": 1243,
  "ingested_document": {
    "document_id": "ec2261c9-51f",
    "original_filename": "ACME_ISO_Certificate.pdf",
    "file_format": "image_pdf",
    "document_type": "iso_certificate",
    "total_pages": 2,
    "pages": [
      {
        "page_number": 1,
        "raw_text": "CERTIFICATE OF REGISTRATION...",
        "tables": [],
        "language": "en",
        "is_scanned": true,
        "ocr_confidence": 0.84,
        "char_count": 612,
        "has_stamps": false,
        "warnings": []
      }
    ],
    "full_text": "--- Page 1 ---\nCERTIFICATE OF REGISTRATION...",
    "extracted_entities": { ... },
    "status": "success",
    "processing_time_ms": 1243,
    "warnings": ["Scanned PDF detected. Text extracted via OCR. Verify critical figures manually."]
  }
}
```

---

### `POST /api/document/ingest-batch`

Ingest multiple documents for a single bidder in one request. Useful for uploading all of a bidder's submission at once.

**Request:** `multipart/form-data`
- `files` (required) — multiple files, up to 30
- `bidder_id` (optional) — custom bidder identifier

**Response:**

```json
{
  "bidder_id": "BIDDER-A7F3C1",
  "total_documents": 8,
  "successful": 7,
  "failed": 1,
  "total_processing_time_ms": 9843,
  "documents": [
    {
      "filename": "GST_Certificate.pdf",
      "document_id": "d3a1b2c4",
      "document_type": "gst_certificate",
      "format": "text_pdf",
      "status": "success",
      "total_pages": 1,
      "text_quality_score": 1.0,
      "warnings": [],
      "processing_time_ms": 312
    },
    ...
  ]
}
```

---

### `POST /api/demo/parse-text`

Paste raw tender text directly without uploading a file. Useful for testing the criterion extraction without preparing a real document.

**Request:** `multipart/form-data`
- `tender_text` (required) — raw text content

**Response:** Same structure as `/api/tender/parse`.

---

## Configuration

The system has a few things worth knowing about how to configure:

**OCR language pack:** The default is `hin+eng`. If you're dealing with tenders in other Indian languages (Tamil, Kannada, etc.), install the relevant Tesseract language pack and update the `lang_config` variable in `ocr_engine.py`.

```bash
# Install additional language packs
sudo apt install tesseract-ocr-tam   # Tamil
sudo apt install tesseract-ocr-kan   # Kannada
```

**Confidence thresholds:** In `ocr_engine.py`, the constant `TEXT_DENSITY_THRESHOLD = 50` controls how many characters per page are needed before a page is considered text (not scanned). Adjust this if you're seeing misclassification on documents with sparse text layouts.

**LLM model:** The tender parser uses `claude-sonnet-4-20250514`. This is set in `tender_parser.py`. Do not swap this for a weaker model without testing — the extraction prompt is calibrated for Sonnet-level instruction following. Smaller models tend to merge criteria or paraphrase criterion text rather than extracting verbatim, which breaks downstream matching.

**Maximum file size:** 50MB, set in `main.py`. Large scanned PDFs can exceed this. For very large tenders, consider splitting into sections before uploading.

---

## Known limitations

A few things the current system doesn't do yet, in plain terms:

**Handwritten content:** Tesseract handles printed text well. Handwritten annotations on certificates — dates added in pen, corrections, signatures — are extracted with low confidence or missed entirely. VLMs (vision-language models) handle this better but at significantly higher cost per page. For now, pages with suspected handwriting are flagged for human review.

**Password-protected PDFs:** The system cannot read them. It will classify them as `unknown` format and raise a warning. In a real deployment, the portal would reject or flag these at upload time.

**Certificate authenticity:** The system checks that a certificate exists, that its dates are valid, and that its scope matches. It cannot verify that the certificate is genuine — only that it looks genuine. Integration with GSTN's API for GST certificate verification and the Udyam portal for MSME certificate verification is planned but not implemented.

**Scanned tables in financial documents:** Table extraction only works on text PDFs via PyMuPDF. For scanned balance sheets, the system extracts the raw text from OCR, which preserves numbers but loses the row/column structure. The LLM entity extraction layer handles this reasonably, but accuracy on complex multi-column financial tables from scanned documents is lower than on text PDFs.

**Related party experience:** A completion certificate from a company that shares directors or ownership with the bidder should ideally be flagged. The system cannot detect this without external data (MCA director linkage data, for example). It is a known gap.

---

## Running tests

```bash
cd backend
python -m pytest tests/ -v
```

The test suite covers:
- Format detection across all supported file types
- OCR pipeline on sample scanned documents
- Document type classification
- Criterion extraction parsing and validation
- Mandatory/optional classification edge cases
- JSON response parsing from the LLM layer

---

## Deployment notes

The system is designed to run on-premise. No bid document data needs to leave the government network. If running the LLM extraction on-premise is required, the Anthropic API call in `tender_parser.py` can be replaced with a local Ollama endpoint running Mistral or Llama 3. The extraction quality will be somewhat lower on ambiguously worded criteria, but adequate for well-structured tenders.

For a production deployment, the append-only audit log should be backed by a proper database rather than the current file-based implementation. PostgreSQL with row-level security and a write-only audit role is the right setup.

The batch ingestion endpoint is the bottleneck at scale. OCR on a 60-page scanned document takes 15–30 seconds depending on hardware. For large tender evaluations, this should be moved to a task queue (Celery + Redis) with per-document status polling rather than a synchronous HTTP response.

---

## Built with

- [FastAPI](https://fastapi.tiangolo.com/) — API framework
- [PyMuPDF](https://pymupdf.readthedocs.io/) — PDF text and table extraction
- [Tesseract OCR 5](https://github.com/tesseract-ocr/tesseract) — OCR engine with Hindi+English
- [Pillow](https://pillow.readthedocs.io/) — Image preprocessing
- [python-docx](https://python-docx.readthedocs.io/) — DOCX extraction
- [langdetect](https://github.com/Mimino666/langdetect) — Language detection
- [Pydantic v2](https://docs.pydantic.dev/) — Data validation and typing

---


## License

MIT
