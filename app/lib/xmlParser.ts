import { XMLParser } from 'fast-xml-parser';

export interface SalaryData {
  salary: number;
  company: string;
  ruc: string;
  keyAccess: string;
  invoiceDate: string;
  source: 'xml' | 'pdf';
}

export interface XMLParseResult {
  success: boolean;
  data?: SalaryData;
  error?: string;
  rawData?: unknown;
}

export class XMLSalaryParser {
  private parser: XMLParser;

  constructor() {
    this.parser = new XMLParser({
      ignoreAttributes: false,
      parseAttributeValue: false,
      trimValues: true,
      parseTagValue: false,
    });
  }

  /**
   * Parse XML content and extract salary information
   */
  extractSalaryData(xmlContent: string): XMLParseResult {
    try {
      const parsed = this.parser.parse(xmlContent);

      // Check if it matches our expected invoice structure
      if (!parsed.factura || !parsed.factura.infoTributaria || !parsed.factura.infoFactura) {
        return {
          success: false,
          error: 'Invalid invoice XML format. Expected factura structure with infoTributaria and infoFactura sections.',
          rawData: parsed
        };
      }

      const factura = parsed.factura;
      const infoTributaria = factura.infoTributaria;
      const infoFactura = factura.infoFactura;

      // Extract required fields
      const razonSocial = infoTributaria.razonSocial;
      const ruc = infoTributaria.ruc;
      const claveAcceso = infoTributaria.claveAcceso;
      const fechaEmision = infoFactura.fechaEmision;
      const totalSinImpuestos = infoFactura.totalSinImpuestos;

      // Validate required fields
      if (!razonSocial || !ruc || !claveAcceso || !fechaEmision || !totalSinImpuestos) {
        return {
          success: false,
          error: 'Missing required fields in invoice XML. Required: razonSocial, ruc, claveAcceso, fechaEmision, totalSinImpuestos',
          rawData: parsed
        };
      }

      // Parse salary amount
      const salary = this.parseNumericValue(totalSinImpuestos);
      if (salary === null || salary <= 0) {
        return {
          success: false,
          error: 'Invalid salary amount in totalSinImpuestos field',
          rawData: parsed
        };
      }

      const salaryData: SalaryData = {
        salary,
        company: String(razonSocial).trim(),
        ruc: String(ruc).trim(),
        keyAccess: String(claveAcceso).trim(),
        invoiceDate: String(fechaEmision).trim(),
        source: 'xml'
      };

      return {
        success: true,
        data: salaryData,
        rawData: parsed
      };

    } catch (error) {
      return {
        success: false,
        error: `Failed to parse XML: ${error instanceof Error ? error.message : 'Unknown error'}`,
        rawData: null
      };
    }
  }


  /**
   * Parse a value to extract numeric content
   */
  private parseNumericValue(value: unknown): number | null {
    if (value === null || value === undefined) return null;

    // If already a number
    if (typeof value === 'number') {
      return isNaN(value) ? null : value;
    }

    // If string, try to extract number
    if (typeof value === 'string') {
      // Remove common currency symbols and separators
      const cleaned = value
        .replace(/[$€£¥₹₦]/g, '') // Currency symbols
        .replace(/[,\s]/g, '') // Commas and spaces
        .replace(/[^\d.-]/g, ''); // Keep only digits, dots, and minus

      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? null : parsed;
    }

    return null;
  }

}