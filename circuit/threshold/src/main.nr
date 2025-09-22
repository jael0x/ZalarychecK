
use poseidon::poseidon2::Poseidon2::hash;

fn main(
    // Private inputs (never revealed)
    salary: Field, // User's actual salary (e.g., 3200)
    salt: Field, // Random salt for commitment
    // Public inputs (visible to verifier)
    commitment: pub Field, // Commitment from range verification circuit
    threshold: pub Field, // Threshold to compare against
    above_threshold: pub Field, // 1 if claiming above, 0 if below
) {
    // log inputs
    println(f"salary: {salary}");
    println(f"salt: {salt}");
    println(f"commitment: {commitment}");
    println(f"threshold: {threshold}");
    println(f"above_threshold: {above_threshold}");

    // 1. COMMITMENT VERIFICATION
    // Verify that the commitment was generated from the same salary and salt
    // This ensures the range verification was done with these exact values
    let computed_commitment = hash([salary, salt], 2);
    println(f"computed_commitment: {computed_commitment}");

    // The commitment must match what would be generated from these inputs
    assert(computed_commitment == commitment);

    // 2. RANGE VALIDATION (implicit)
    // Range validation is now done in the range verification circuit
    // The commitment itself proves the salary was in valid range

    // 3. THRESHOLD COMPARISON
    // Verify user's claim about being above/below threshold
    let threshold_u64 = threshold as u64;
    let salary_u64 = salary as u64;
    if above_threshold == 1 {
        assert(salary_u64 >= threshold_u64);
    } else {
        assert(salary_u64 < threshold_u64);
    }
}

#[test]
fn test_threshold_above() {
    // Test case: salary = 3200, threshold = 3000, claiming above
    let salary = 3200;
    let salt = 12345;
    let threshold = 3000;
    let above_threshold = 1;

    // Compute expected commitment
    let commitment = hash([salary, salt], 2);

    main(salary, salt, commitment, threshold, above_threshold);
}

#[test]
fn test_threshold_below() {
    // Test case: salary = 2800, threshold = 3000, claiming below
    let salary = 2800;
    let salt = 54321;
    let threshold = 3000;
    let above_threshold = 0;

    // Compute expected commitment
    let commitment = hash([salary, salt], 2);

    main(salary, salt, commitment, threshold, above_threshold);
}

#[test]
fn test_commitment_verification() {
    // Test that commitment verification works correctly
    let salary = 3200;
    let salt = 98765;
    let threshold = 3000;
    let above_threshold = 1;

    let commitment = hash([salary, salt], 2);

    main(salary, salt, commitment, threshold, above_threshold);
}
