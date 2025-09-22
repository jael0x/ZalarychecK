use poseidon::poseidon2::Poseidon2::hash;

fn main(
    salary: Field, // User's actual salary
    salt: Field, // Random salt
    min_salary: Field, // Minimum salary range
    max_salary: Field, // Maximum salary range
) -> pub Field {

    let salary_u64 = salary as u64;
    let min_salary_u64 = min_salary as u64;
    let max_salary_u64 = max_salary as u64;
    assert(salary_u64 >= min_salary_u64);
    assert(salary_u64 <= max_salary_u64);

    // Generate commitment using Poseidon hash
    let commitment = hash([salary, salt], 2);

    // Return the commitment as public output
    commitment
}

#[test]
fn test_range_verification_valid_salary() {
    // Test with valid salary in range
    let salary = 3200;
    let salt = 12345;
    let min_salary = 100;
    let max_salary = 50000;

    let commitment = main(salary, salt, min_salary, max_salary);

    // Verify the commitment is generated correctly
    let expected_commitment = hash([salary, salt], 2);
    assert(commitment == expected_commitment);
}

#[test]
fn test_range_verification_minimum_salary() {
    // Test with minimum valid salary
    let salary = 100;
    let salt = 54321;
    let min_salary = 100;
    let max_salary = 50000;

    let commitment = main(salary, salt, min_salary, max_salary);

    // Verify the commitment is generated correctly
    let expected_commitment = hash([salary, salt], 2);
    assert(commitment == expected_commitment);
}

#[test]
fn test_range_verification_maximum_salary() {
    // Test with maximum valid salary
    let salary = 50000;
    let salt = 98765;
    let min_salary = 100;
    let max_salary = 50000;

    let commitment = main(salary, salt, min_salary, max_salary);

    // Verify the commitment is generated correctly
    let expected_commitment = hash([salary, salt], 2);
    assert(commitment == expected_commitment);
}