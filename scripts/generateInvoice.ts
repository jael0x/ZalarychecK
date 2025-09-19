import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface InvoiceData {
  razonSocial: string;
  ruc: string;
  claveAcceso: string;
  fechaEmision: string;
  totalSinImpuestos: number;
}

export class InvoiceGenerator {
  private templatePath: string;

  constructor() {
    this.templatePath = path.join(process.cwd(), 'public', 'xml', 'invoice_template.xml');
  }

  /**
   * Generate a unique access key for the invoice
   */
  private generateClaveAcceso(): string {
    // Generate a random 49-digit access key (typical for Ecuador SRI)
    const timestamp = Date.now().toString();
    const random = crypto.randomBytes(10).toString('hex');
    return (timestamp + random).substring(0, 49);
  }

  /**
   * Format date to DD/MM/YYYY format
   */
  private formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Generate invoice XML from template and data
   */
  generateInvoice(data: InvoiceData): string {
    // Read the template
    const template = fs.readFileSync(this.templatePath, 'utf-8');

    // Generate access key
    const claveAcceso = this.generateClaveAcceso();

    // Replace placeholders with actual data
    const invoice = template
      .replace('[RazonSocial]', data.razonSocial)
      .replace('[RUC]', data.ruc)
      .replace('[ClaveAcceso]', claveAcceso)
      .replace('[FechaEmision]', data.fechaEmision)
      .replace('[TotalSinImpuestos]', data.totalSinImpuestos.toFixed(2))

    return invoice;
  }

  /**
   * Generate and save invoice to file
   */
  generateAndSaveInvoice(data: InvoiceData, filename: string): string {
    const invoice = this.generateInvoice(data);

    // Ensure filename has .xml extension
    if (!filename.endsWith('.xml')) {
      filename += '.xml';
    }

    // Save to public/xml/examples directory
    const outputDir = path.join(process.cwd(), 'public', 'xml', 'examples');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, filename);
    fs.writeFileSync(outputPath, invoice, 'utf-8');

    return outputPath;
  }

  /**
   * Generate multiple sample invoices for testing
   */
  generateSampleInvoices(count: number = 5): string[] {

    // Generator based on count
    const sampleCompanies = [];
    for (let i = 0; i < count; i++) {
      sampleCompanies.push({
        razonSocial: `Company ${(i + 1).toString().padStart(3, '0')}`,
        ruc: `00${(i + 1).toString().padStart(11, '0')}`,
        salary: Math.floor(Math.random() * (7000 - 500 + 1)) + 500,
      });
    }

    const generatedFiles: string[] = [];

    for (let i = 0; i < Math.min(count, sampleCompanies.length); i++) {
      const company = sampleCompanies[i];
      const today = new Date();

      // Generate random date within last 30 days
      const randomDays = Math.floor(Math.random() * 30);
      const invoiceDate = new Date(today.getTime() - randomDays * 24 * 60 * 60 * 1000);

      const invoiceData: InvoiceData = {
        razonSocial: company.razonSocial,
        ruc: company.ruc,
        claveAcceso: this.generateClaveAcceso(),
        fechaEmision: this.formatDate(invoiceDate),
        totalSinImpuestos: company.salary,
      };

      const filename = `${company.ruc}_${this.generateClaveAcceso()}.xml`;
      const filePath = this.generateAndSaveInvoice(invoiceData, filename);
      generatedFiles.push(filePath);
    }

    return generatedFiles;
  }
}

// CLI usage
if (require.main === module) {
  const generator = new InvoiceGenerator();

  // Check command line arguments
  const args = process.argv.slice(2);

  if (args.length === 0) {
    // Generate sample invoices
    console.log('Generating sample invoices...');
    const files = generator.generateSampleInvoices();
    console.log('Generated files:');
    files.forEach(file => console.log(`  - ${file}`));
  } else {
    // Generate custom invoice from command line arguments
    if (args.length < 1) {
      console.log('Usage: node generateInvoice.js <count>');
      process.exit(1);
    }

    const [count] = args;
    const files = generator.generateSampleInvoices(parseInt(count));
    console.log('Generated files:');
    files.forEach(file => console.log(`  - ${file}`));
  }
}