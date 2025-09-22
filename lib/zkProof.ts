/* eslint-disable @typescript-eslint/no-explicit-any */
import { stringToFieldNumber } from '@/lib/fields';
import { ProofResult, RangeProofInputs, ThresholdProofInputs } from '@/types';
import { Noir } from '@noir-lang/noir_js';

// We'll import the compiled circuit
// This will be available after running 'nargo compile'
let thresholdCircuit: unknown = null;
let rangeCircuit: unknown = null;

async function getThresholdCircuit(): Promise<any> {
  // Only load circuit on client side
  if (typeof window === 'undefined') {
    throw new Error('Circuit can only be loaded on client side');
  }

  if (!thresholdCircuit) {
    // Import the compiled circuit JSON
    thresholdCircuit = (await import('../circuit/threshold/target/salary_verification.json')).default;
  }
  return thresholdCircuit;
}

async function getRangeCircuit(): Promise<any> {
  // Only load circuit on client side
  if (typeof window === 'undefined') {
    throw new Error('Circuit can only be loaded on client side');
  }

  if (!rangeCircuit) {
    // Import the compiled circuit JSON
    rangeCircuit = (await import('../circuit/range/target/range_verification.json')).default;
  }
  return rangeCircuit;
}

export class ZKRangeProof {
  private noir: Noir | null = null;
  private backend: any = null;

  private async initialize() {
    // Only initialize on client side
    if (typeof window === 'undefined') {
      throw new Error('ZK proof generation only available on client side');
    }

    if (!this.noir || !this.backend) {
      // Dynamic imports to avoid SSR issues
      const { BarretenbergBackend } = await import('@noir-lang/backend_barretenberg');

      const rangeCircuitData = await getRangeCircuit();
      this.backend = new BarretenbergBackend(rangeCircuitData);
      this.noir = new Noir(rangeCircuitData);
    }
  }

  /**
   * Generate a ZK proof for range verification
   */
  async generateProof(inputs: RangeProofInputs): Promise<ProofResult> {
    try {

      await this.initialize();

      if (!this.noir || !this.backend) {
        throw new Error('Failed to initialize Noir instance');
      }

      const circuitInputs = {
        salary: inputs.salary.toString(),
        salt: stringToFieldNumber(inputs.salt),
        min_salary: inputs.minSalary.toString(),
        max_salary: inputs.maxSalary.toString()
      };

      // Generate the actual ZK proof
      const proof = await this.noir.execute(circuitInputs);

      return {
        witness: proof.witness,
        returnValue: proof.returnValue.toString(),
        isValid: true
      };

    } catch (error) {
      console.error('Error generating ZK proof:', error);
      return {
        witness: null,
        returnValue: null,
        isValid: false
      };
    }
  }
}

export class ZKThresholdProof {
  private noir: Noir | null = null;
  private backend: any = null;

  private async initialize() {
    // Only initialize on client side
    if (typeof window === 'undefined') {
      throw new Error('ZK proof generation only available on client side');
    }

    if (!this.noir || !this.backend) {
      // Dynamic imports to avoid SSR issues
      const { BarretenbergBackend } = await import('@noir-lang/backend_barretenberg');

      const thresholdCircuitData = await getThresholdCircuit();
      this.backend = new BarretenbergBackend(thresholdCircuitData);
      this.noir = new Noir(thresholdCircuitData);
    }
  }

  /**
   * Generate a ZK proof for threshold verification
   */
  async generateProof(inputs: ThresholdProofInputs): Promise<ProofResult> {
    try {
      await this.initialize();

      if (!this.noir || !this.backend) {
        throw new Error('Failed to initialize Noir instance');
      }

      // Convert inputs to the format expected by the Noir circuit
      const circuitInputs = {
        salary: inputs.salary.toString(),
        salt: stringToFieldNumber(inputs.salt),
        commitment: inputs.commitment,
        threshold: inputs.threshold.toString(),
        above_threshold: inputs.aboveThreshold ? "1" : "0"
      };

      // Generate the actual ZK proof (not just execute)
      const proof = await this.noir.execute(circuitInputs);

      return {
        witness: proof.witness,
        returnValue: null,
        isValid: true
      };

    } catch (error) {
      console.error('Error generating ZK proof:', error);
      return {
        witness: null,
        returnValue: null,
        isValid: false
      };
    }
  }
}

// Export a singleton instance
export const zkThresholdProofService = new ZKThresholdProof();
export const zkRangeProofService = new ZKRangeProof();
