# 🔐 Zalary ChecK - Privacy-Preserving Salary Verification

A zero-knowledge application that enables users to prove their salary meets certain thresholds without revealing the exact amount, using cryptographic commitments and ZK proofs for complete privacy.

## 🎯 Problem Statement

Traditional salary verification requires sharing sensitive financial documents with third parties, exposing exact income amounts. This creates privacy concerns and limits adoption in scenarios like:

- **Loan Applications**: Banks require proof of income but don't need exact salary details
- **Housing Rentals**: Landlords need income verification but not precise amounts
- **Employment Negotiations**: Proving salary ranges without revealing current exact compensation
- **Regulatory Compliance**: Meeting income requirements while preserving financial privacy

## 💡 Solution

Zalary ChecK uses zero-knowledge proofs to enable **threshold verification** - proving your salary is above/below a certain amount without revealing the exact figure. The system uses:

- **Cryptographic Commitments**: Poseidon2 hash-based commitments to lock in salary data
- **Dual ZK Circuits**: Range verification and threshold comparison using Noir
- **Privacy-First Design**: Only salary ranges are stored, never exact amounts
- **XML Invoice Integration**: Real-world compatibility with tax invoice formats

## 🔄 ZK Proof Flow

```mermaid
  sequenceDiagram
      participant U as User
      participant A as App
      participant C as Circuit
      participant D as Database
      participant L as LocalStorage

      U->>A: Upload XML Invoice + Role public data
      A->>A: Extract Salary Data
      A->>C: Generate Salt
      C-->>A: Return Commitment Hash
      A->>D: Store Commitment + Range and Role data (PUBLIC)
      D->>A: submissionId
      A->>L: Store {submissionId, salt} (PRIVATE)
      A->>U: Show Commitment Success

      U->>A: Enter Threshold Proof Generator
      L->>A: Retrieve {submissionId, salt}
      D->>A: Retrieve Commitment + Range and Role data
      A->>C: Run Commitment + Threshold Verification Circuit
      C-->>A: Generate ZK Proof
      A->>U: Provide Verification Certificate
```

## 🏗️ Technical Architecture

### Dual Circuit Design

```mermaid
graph LR
    subgraph "Range Circuit"
        A1[Salary] --> B1[Range Check]
        A2[Salt] --> B1
        B1 --> C1[Poseidon2 Hash]
        C1 --> D1[Commitment]
    end

    subgraph "Threshold Circuit"
        E2[Salt] --> F0
        E3[Commitment] --> F0[Commitment Hash Check]
        E1[Salary] --> F1
        E1 --> F0
        E4[Threshold] --> F1[Threshold Check]
        F0 --> G1
        F1 --> G1[Commitment + Threshold Proof]
    end

    D1 --> E3
```

### Commitment Generation

The system generates cryptographic commitments using Poseidon2 hash:

```
commitment = Poseidon2([salary, salt])
```

This commitment serves as a privacy-preserving "lock" on the salary value, enabling later threshold proofs without revealing the exact amount.

### ZK Circuits (Noir)

1. **Range Circuit** (`circuit/range/src/main.nr`):
   - Validates salary is within realistic bounds
   - Generates commitment using Poseidon2 hash
   - Returns commitment as public output

2. **Threshold Circuit** (`circuit/threshold/src/main.nr`):
   - Verifies commitment matches salary + salt
   - Compares salary against threshold
   - Proves above/below relationship without revealing salary

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Noir/Nargo (for ZK circuits)
- Supabase account or credentials (for data storage)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd salarycheck
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Noir** (for ZK circuits)
   ```bash
   curl -L https://raw.githubusercontent.com/noir-lang/noirup/refs/heads/main/install | bash
   noirup
   ```

4. **Compile ZK circuits**
   ```bash
   # Compile range verification circuit
   cd circuit/range
   nargo compile

   # Compile threshold verification circuit
   cd ../threshold
   nargo compile

   # Return to project root
   cd ../..
   ```

   > **Note**: Make sure both circuits compile successfully before running the application. The compiled circuits generate JSON files that are imported by the frontend.

### Environment Configuration

Create a `.env.local` file in the project root:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Supabase Setup (For new projects)

1. Create a new Supabase project
2. Run the SQL migrations in your Supabase SQL editor:

```sql
  -- Create the salary_submissions table
  CREATE TABLE salary_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    commitment_hash TEXT NOT NULL UNIQUE,
    role_id TEXT NOT NULL,
    experience_years INTEGER NOT NULL,
    salary_range_min INTEGER NOT NULL,
    salary_range_max INTEGER NOT NULL,
    submission_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );

  -- Create indexes for efficient queries
  CREATE INDEX idx_salary_submissions_role_experience ON salary_submissions(role_id, experience_years);
  CREATE INDEX idx_salary_submissions_salary_range ON salary_submissions(salary_range_min, salary_range_max);
  CREATE INDEX idx_salary_submissions_date ON salary_submissions(submission_date);
  CREATE INDEX idx_salary_submissions_commitment ON salary_submissions(commitment_hash);
```

### Running the Application

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Open your browser**
   ```
   http://localhost:3000
   ```

### XML Invoice Generator

For testing purposes, you can generate sample XML invoices:

```bash
npm run generate-invoices
```

This creates a sample XML invoice in the Ecuador SRI format in the `public/xml/` directory. The generator creates realistic invoice data that can be used for testing the XML parsing functionality.

**Sample XML Structure:**
- **Company Info**: RUC, business name, address
- **Invoice Details**: Access key, issue date, totals
- **Salary Data**: Embedded in invoice totals for extraction

## 📱 User Flow

### 1. Create Submission
- Upload XML invoice
- Select job role and experience year
- Generate cryptographic commitment
- Store in database with privacy-preserving range

### 2. Generate Proof
- Select existing submission
- Enter threshold amount
- Choose comparison type (above/below)
- Generate ZK proof using Noir circuits
- Download verification certificate

### 3. Verify Proof
- Third parties can verify the downloaded certificate
- Proof validates threshold claim without revealing exact salary
- Cryptographically secure and tamper-proof

## 🔧 Tech Stack

- **Frontend**: Next.js 14, TypeScript, TailwindCSS
- **ZK Circuits**: Noir (PLONK-based proofs)
- **Hash Function**: Poseidon2 (for commitments)
- **Database**: Supabase (PostgreSQL)
- **Proof Generation**: Noir.js + BarretenbergBackend
- **XML Parsing**: Custom parser for Ecuador SRI format

## 🎨 Key Features

### ✅ Implemented
- **XML Invoice Processing**: Ecuador SRI format support
- **Cryptographic Commitments**: Poseidon2 hash-based privacy
- **Dual ZK Circuits**: Range + threshold verification
- **Multi-Page Application**: Complete user workflow
- **Proof Generation**: Client-side ZK proof creation
- **Certificate Download**: Exportable verification documents
- **Privacy Preservation**: Only ranges stored, never exact amounts

## 🛣️ Future Roadmap

### Phase 2: Analytics
- **Market Analytics Dashboard**
  - Privacy-preserving salary statistics by role
  - Anonymous market insights and trends
  - Comparative analysis tools
- **Multiple invoices support**
  - Upload multiple invoices and store commitments
  - Aggregate statistics from all invoices
  - Generate combined proofs

### Phase 3: Enterprise & Integration
- **API Integration**
  - RESTful API for third-party verification
  - Webhook support for real-time verification
  - SDKs for popular platforms
- **Advanced Circuits**
  - Multi-threshold proofs (salary ranges)
  - Time-based verification (employment duration)
  - Multi-party verification scenarios

### Phase 4: Global Expansion
- **International Support**
  - Multiple invoice formats (US W2, EU payslips)
  - Multi-currency support
  - Localization for different markets
- **Regulatory Compliance**
  - GDPR compliance tools
  - SOC2 certification
  - Audit trail capabilities

## 🎯 ZK Identity & Credentials
This project directly addresses the hackathon's goal of building verifiable credentials using ZK proofs:

- Complete salary privacy with only threshold disclosure
- Intuitive web interface requiring no crypto knowledge
- Robust Noir circuits with Poseidon2 commitments
- Real-world application for employment and financial verification

### Innovation Highlights
- **Dual Circuit Architecture**: Separation of range validation and threshold comparison
- **Real-World Integration**: Direct XML invoice processing for practical adoption
- **Privacy-First Design**: Mathematical guarantees through ZK proofs
- **Complete Workflow**: End-to-end user experience from upload to verification

## 🔧 Troubleshooting

### Common Issues

**Supabase Connection Issues**
- Verify your Supabase URL and API keys in `.env.local`
- Ensure the SQL migrations have been run in your Supabase project
- Check that RLS (Row Level Security) is properly configured

**Proof Generation Failures**
- Ensure circuits are compiled successfully before starting the app
- Check browser console for WebAssembly errors
- Verify that input values are within expected ranges

**XML Upload Problems**
- Use the provided generator: `npm run generate-invoices`
- Ensure XML follows the Ecuador SRI factura format
- Check file size limits (< 1MB recommended)
