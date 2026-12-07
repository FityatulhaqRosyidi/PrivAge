pragma circom 2.1.6;
include "../node_modules/circomlib/circuits/eddsaposeidon.circom";
include "../node_modules/circomlib/circuits/comparators.circom";

// The issuer authenticates the encoded calendar date and holder secret.
// The verifier supplies and checks cutoffDate, policy, issuer key and challenge.
template Age() {
    signal input birthDate;
    signal input secret;
    signal input R8x;
    signal input R8y;
    signal input S;
    signal input issuerAx;
    signal input issuerAy;
    signal input cutoffDate;
    signal input referenceDate;
    signal input minimumAge;
    signal input challenge;
    signal output sessionBinding;

    component dobBits = Num2Bits(32);
    dobBits.in <== birthDate;
    component cutoffBits = Num2Bits(32);
    cutoffBits.in <== cutoffDate;
    component refBits = Num2Bits(32);
    refBits.in <== referenceDate;
    component ageBits = Num2Bits(8);
    ageBits.in <== minimumAge;

    component eligible = LessEqThan(32);
    eligible.in[0] <== birthDate;
    eligible.in[1] <== cutoffDate;
    eligible.out === 1;

    component holder = Poseidon(1);
    holder.inputs[0] <== secret;
    component message = Poseidon(2);
    message.inputs[0] <== birthDate;
    message.inputs[1] <== holder.out;
    component signature = EdDSAPoseidonVerifier();
    signature.enabled <== 1;
    signature.Ax <== issuerAx;
    signature.Ay <== issuerAy;
    signature.R8x <== R8x;
    signature.R8y <== R8y;
    signature.S <== S;
    signature.M <== message.out;

    // Bind every public policy parameter to the same proof and session.
    // Calendar policy consistency is also checked independently by the verifier.
    component binding = Poseidon(5);
    binding.inputs[0] <== secret;
    binding.inputs[1] <== challenge;
    binding.inputs[2] <== referenceDate;
    binding.inputs[3] <== minimumAge;
    binding.inputs[4] <== cutoffDate;
    sessionBinding <== binding.out;
}
component main {public [issuerAx, issuerAy, cutoffDate, referenceDate, minimumAge, challenge]} = Age();
