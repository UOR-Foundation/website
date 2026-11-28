var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// vendor/prism-code/src/errors.mjs
var errors_exports = {};
__export(errors_exports, {
  AttestationNotFoundError: () => AttestationNotFoundError,
  CapabilityDeniedError: () => CapabilityDeniedError,
  DeterminismViolationError: () => DeterminismViolationError,
  DigestMismatchError: () => DigestMismatchError,
  ERROR_CLASSES: () => ERROR_CLASSES,
  EXIT_CODES: () => EXIT_CODES,
  ExportMismatchError: () => ExportMismatchError,
  IdentityMismatchError: () => IdentityMismatchError,
  ManifestNotFoundError: () => ManifestNotFoundError,
  MiddlewareError: () => MiddlewareError,
  PolicyDeniedError: () => PolicyDeniedError,
  PolicyEvaluationError: () => PolicyEvaluationError,
  PolicyParseError: () => PolicyParseError,
  PrismCodeError: () => PrismCodeError,
  PrismError: () => PrismError,
  ProofMismatchError: () => ProofMismatchError,
  ProviderError: () => ProviderError,
  ProviderFailedError: () => ProviderFailedError,
  ProviderNotFoundError: () => ProviderNotFoundError,
  ProviderReplyError: () => ProviderReplyError,
  PullVerificationError: () => PullVerificationError,
  ReferenceInvalidError: () => ReferenceInvalidError,
  ReferrersUnsupportedError: () => ReferrersUnsupportedError,
  RegistryAuthError: () => RegistryAuthError,
  RegistryError: () => RegistryError,
  ReplayError: () => ReplayError,
  SignatureInvalidError: () => SignatureInvalidError,
  SigningError: () => SigningError,
  SubjectMismatchError: () => SubjectMismatchError,
  TransparencyError: () => TransparencyError,
  TrustRootError: () => TrustRootError,
  VerificationError: () => VerificationError,
  WorldMismatchError: () => WorldMismatchError,
  classForCheck: () => classForCheck,
  errorForReason: () => errorForReason,
  errorFromVerdict: () => errorFromVerdict,
  exitCodeFor: () => exitCodeFor,
  fail: () => fail
});
function classForCheck(check) {
  if (check === "policy.parse") return PolicyParseError;
  if (check === "policy.evaluation") return PolicyEvaluationError;
  if (check.startsWith("policy.") && !/^policy\.(level|effects|invalid|unreadable|digests(\..*)?)$/.test(check)) return PolicyDeniedError;
  if (check.startsWith("proof.")) return ProofMismatchError;
  if (check === "world.capabilities" || check.startsWith("capabilities.")) return CapabilityDeniedError;
  if (check === "world.contract" || check === "world.hash") return WorldMismatchError;
  if (check === "replay.divergence") return DeterminismViolationError;
  if (check.startsWith("replay.")) return ReplayError;
  return VerificationError;
}
function errorForReason(reason, verdict = void 0) {
  const Class = classForCheck(reason.check);
  return new Class(reason.message, {
    check: reason.check,
    diagnostic: reason.code,
    verdict,
    reasons: verdict ? verdict.reasons : [reason]
  });
}
function errorFromVerdict(verdict, ranks) {
  if (verdict.passed) return null;
  const minimum = ranks[verdict.policy.minimum];
  const damaged = verdict.reasons.find((r) => r.check === "holo.integrity");
  if (damaged) return errorForReason(damaged, verdict);
  const pinned2 = verdict.reasons.find((r) => r.withholds === null && r.check !== "policy.level");
  const outside = verdict.reasons.find((r) => r.check === "world.capabilities");
  const blocking = verdict.reasons.find((r) => r.withholds && ranks[r.withholds] <= minimum);
  const reason = pinned2 ?? outside ?? blocking ?? verdict.reasons.find((r) => r.check !== "policy.level") ?? verdict.reasons[0];
  return errorForReason(reason, verdict);
}
function exitCodeFor(error) {
  if (error === null || error === void 0) return 0;
  if (!(error instanceof PrismError)) return 70;
  if (error instanceof PrismCodeError && error.code.startsWith("lock.")) return 64;
  if (error.code === "attest.unavailable") return 3;
  return EXIT_CODES.find((row) => {
    const Class = row.error === null ? void 0 : classNamed(row.error);
    if (!Class || !(error instanceof Class)) return false;
    if (row.when === "with a verdict") return error.verdict !== void 0;
    if (row.when === "no verdict") return error.verdict === void 0;
    return true;
  }).exit;
}
function fail(code, message, details) {
  throw new PrismCodeError(code, message, details);
}
var PrismError, PrismCodeError, VerificationError, PolicyParseError, PolicyEvaluationError, PolicyDeniedError, ProofMismatchError, CapabilityDeniedError, WorldMismatchError, DeterminismViolationError, ReplayError, SigningError, SignatureInvalidError, IdentityMismatchError, TransparencyError, SubjectMismatchError, AttestationNotFoundError, TrustRootError, RegistryError, RegistryAuthError, ReferrersUnsupportedError, ManifestNotFoundError, DigestMismatchError, PullVerificationError, ReferenceInvalidError, ProviderError, ProviderNotFoundError, ProviderReplyError, ProviderFailedError, ExportMismatchError, MiddlewareError, ERROR_CLASSES, EXIT_CODES, classNamed;
var init_errors = __esm({
  "vendor/prism-code/src/errors.mjs"() {
    PrismError = class extends Error {
      /**
       * @param {string} message
       * @param {{ code?: string, check?: string, diagnostic?: string, details?: unknown, verdict?: object, reasons?: object[], cause?: unknown }} [options]
       */
      constructor(message, options = {}) {
        super(message, options.cause === void 0 ? void 0 : { cause: options.cause });
        this.name = new.target.name;
        this.code = options.code ?? new.target.code;
        if (options.check !== void 0) this.check = options.check;
        if (options.diagnostic !== void 0) this.diagnostic = options.diagnostic;
        if (options.details !== void 0) this.details = options.details;
        if (options.verdict !== void 0) this.verdict = options.verdict;
        if (options.reasons !== void 0) this.reasons = options.reasons;
      }
    };
    PrismError.code = "prism_error";
    PrismCodeError = class extends PrismError {
      constructor(code, message, details = void 0) {
        super(message, { code, details });
      }
    };
    VerificationError = class extends PrismError {
    };
    VerificationError.code = "verification_failed";
    PolicyParseError = class extends VerificationError {
    };
    PolicyParseError.code = "policy_parse_failed";
    PolicyEvaluationError = class extends VerificationError {
    };
    PolicyEvaluationError.code = "policy_evaluation_failed";
    PolicyDeniedError = class extends VerificationError {
    };
    PolicyDeniedError.code = "policy_denied";
    ProofMismatchError = class extends PrismError {
    };
    ProofMismatchError.code = "proof_mismatch";
    CapabilityDeniedError = class extends PrismError {
    };
    CapabilityDeniedError.code = "capability_denied";
    WorldMismatchError = class extends PrismError {
    };
    WorldMismatchError.code = "world_mismatch";
    DeterminismViolationError = class extends PrismError {
    };
    DeterminismViolationError.code = "determinism_violation";
    ReplayError = class extends PrismError {
    };
    ReplayError.code = "replay_failed";
    SigningError = class extends PrismError {
    };
    SigningError.code = "signing_failed";
    SignatureInvalidError = class extends PrismError {
    };
    SignatureInvalidError.code = "signature_invalid";
    IdentityMismatchError = class extends PrismError {
    };
    IdentityMismatchError.code = "identity_mismatch";
    TransparencyError = class extends PrismError {
    };
    TransparencyError.code = "transparency_failed";
    SubjectMismatchError = class extends PrismError {
    };
    SubjectMismatchError.code = "subject_mismatch";
    AttestationNotFoundError = class extends PrismError {
    };
    AttestationNotFoundError.code = "attestation_not_found";
    TrustRootError = class extends PrismError {
    };
    TrustRootError.code = "trust_root_invalid";
    RegistryError = class extends PrismError {
    };
    RegistryError.code = "registry_failed";
    RegistryAuthError = class extends PrismError {
    };
    RegistryAuthError.code = "registry_auth_failed";
    ReferrersUnsupportedError = class extends PrismError {
    };
    ReferrersUnsupportedError.code = "referrers_unsupported";
    ManifestNotFoundError = class extends PrismError {
    };
    ManifestNotFoundError.code = "manifest_not_found";
    DigestMismatchError = class extends PrismError {
    };
    DigestMismatchError.code = "digest_mismatch";
    PullVerificationError = class extends PrismError {
    };
    PullVerificationError.code = "pull_verification_failed";
    ReferenceInvalidError = class extends PrismError {
    };
    ReferenceInvalidError.code = "reference_invalid";
    ProviderError = class extends PrismError {
    };
    ProviderError.code = "provider_error";
    ProviderNotFoundError = class extends ProviderError {
    };
    ProviderNotFoundError.code = "provider_not_found";
    ProviderReplyError = class extends ProviderError {
    };
    ProviderReplyError.code = "provider_reply_invalid";
    ProviderFailedError = class extends ProviderError {
    };
    ProviderFailedError.code = "provider_failed";
    ExportMismatchError = class extends PrismError {
    };
    ExportMismatchError.code = "export_mismatch";
    MiddlewareError = class extends PrismError {
    };
    MiddlewareError.code = "middleware_failed";
    ERROR_CLASSES = Object.freeze({
      [VerificationError.code]: VerificationError,
      [PolicyParseError.code]: PolicyParseError,
      [PolicyEvaluationError.code]: PolicyEvaluationError,
      [PolicyDeniedError.code]: PolicyDeniedError,
      [ProofMismatchError.code]: ProofMismatchError,
      [CapabilityDeniedError.code]: CapabilityDeniedError,
      [WorldMismatchError.code]: WorldMismatchError,
      [DeterminismViolationError.code]: DeterminismViolationError,
      [ReplayError.code]: ReplayError,
      [SigningError.code]: SigningError,
      [SignatureInvalidError.code]: SignatureInvalidError,
      [IdentityMismatchError.code]: IdentityMismatchError,
      [TransparencyError.code]: TransparencyError,
      [SubjectMismatchError.code]: SubjectMismatchError,
      [AttestationNotFoundError.code]: AttestationNotFoundError,
      [TrustRootError.code]: TrustRootError,
      [RegistryError.code]: RegistryError,
      [RegistryAuthError.code]: RegistryAuthError,
      [ReferrersUnsupportedError.code]: ReferrersUnsupportedError,
      [ManifestNotFoundError.code]: ManifestNotFoundError,
      [DigestMismatchError.code]: DigestMismatchError,
      [PullVerificationError.code]: PullVerificationError,
      [ReferenceInvalidError.code]: ReferenceInvalidError,
      [ProviderNotFoundError.code]: ProviderNotFoundError,
      [ProviderReplyError.code]: ProviderReplyError,
      [ProviderFailedError.code]: ProviderFailedError,
      [ExportMismatchError.code]: ExportMismatchError,
      [MiddlewareError.code]: MiddlewareError
    });
    EXIT_CODES = Object.freeze(
      [
        { exit: 0, error: null, meaning: "The guest returned its output." },
        { exit: 1, error: "VerificationError", when: "with a verdict", meaning: "The holo failed check, for an archive, document, provenance or policy reason." },
        { exit: 2, error: "VerificationError", when: "no verdict", meaning: "Check could not reach a verdict: an unreadable policy, a closure, an unknown format revision." },
        { exit: 2, error: "PrismCodeError", meaning: "The artifact was refused, or dispatch refused the request: a bad archive, a request over the guest allocation." },
        { exit: 2, error: "CapabilityDeniedError", meaning: "The world exceeds the granted capabilities, or the runtime denied an import or a resource." },
        { exit: 3, error: "SigningError", meaning: "A signature could not be produced." },
        { exit: 10, error: "ProofMismatchError", meaning: "A proof check failed: the statement is absent, malformed, or about another holo." },
        { exit: 11, error: "WorldMismatchError", meaning: "The guest does not have the interface of its declared world, or the world is not the one pinned." },
        { exit: 12, error: "DeterminismViolationError", meaning: "A replay produced output that differs from the recorded history." },
        { exit: 13, error: "ReplayError", meaning: "A replay could not be carried out, or the replay statement failed." },
        { exit: 1, error: "SignatureInvalidError", meaning: "An attestation did not verify: its signature." },
        { exit: 1, error: "IdentityMismatchError", meaning: "An attestation did not verify: its signer." },
        { exit: 1, error: "TransparencyError", meaning: "An attestation did not verify: its log entry or timestamp." },
        { exit: 1, error: "SubjectMismatchError", meaning: "An attestation did not verify: its subject." },
        { exit: 1, error: "AttestationNotFoundError", meaning: "An attestation did not verify: there is none." },
        { exit: 1, error: "TrustRootError", meaning: "An attestation did not verify: the trusted root is unusable." },
        { exit: 1, error: "PolicyDeniedError", when: "with a verdict", meaning: "A policy rule denied the holo." },
        { exit: 2, error: "PolicyParseError", when: "no verdict", meaning: "A policy did not parse." },
        { exit: 2, error: "PolicyEvaluationError", when: "no verdict", meaning: "A policy could not be evaluated." },
        { exit: 2, error: "RegistryError", meaning: "The registry or store failed." },
        { exit: 2, error: "RegistryAuthError", meaning: "The registry refused the credentials." },
        { exit: 2, error: "ReferrersUnsupportedError", meaning: "No referrers API or tag." },
        { exit: 2, error: "ManifestNotFoundError", meaning: "The reference names nothing." },
        { exit: 1, error: "DigestMismatchError", meaning: "Bytes differ from their digest." },
        { exit: 1, error: "PullVerificationError", meaning: "A pulled holo failed verification." },
        { exit: 1, error: "ReferenceInvalidError", meaning: "Not a registry or store reference." },
        { exit: 2, error: "ProviderNotFoundError", meaning: "No provider on the PATH." },
        { exit: 2, error: "ProviderReplyError", meaning: "A provider broke the protocol." },
        { exit: 2, error: "ProviderFailedError", meaning: "A provider failed." },
        { exit: 2, error: "ExportMismatchError", meaning: "A browser export differs from its release." },
        { exit: 1, error: "MiddlewareError", meaning: "A middleware threw something untyped." },
        { exit: 1, error: "PrismError", meaning: "Any other typed error." },
        { exit: 70, error: "anything else", meaning: "Dispatch threw something untyped: a guest trap, or a bug in the runtime." }
      ].map(Object.freeze)
    );
    classNamed = (name) => name === "PrismError" ? PrismError : name === "PrismCodeError" ? PrismCodeError : Object.values(ERROR_CLASSES).find((C) => C.name === name);
  }
});

// vendor/prism-code/src/blake3.mjs
function compress(cv, cvAt, m, counterLow, counterHigh, blockLen, flags, out, outAt, wide) {
  let s0 = cv[cvAt + 0] | 0;
  let s1 = cv[cvAt + 1] | 0;
  let s2 = cv[cvAt + 2] | 0;
  let s3 = cv[cvAt + 3] | 0;
  let s4 = cv[cvAt + 4] | 0;
  let s5 = cv[cvAt + 5] | 0;
  let s6 = cv[cvAt + 6] | 0;
  let s7 = cv[cvAt + 7] | 0;
  let s8 = IV[0] | 0;
  let s9 = IV[1] | 0;
  let s10 = IV[2] | 0;
  let s11 = IV[3] | 0;
  let s12 = counterLow | 0;
  let s13 = counterHigh | 0;
  let s14 = blockLen | 0;
  let s15 = flags | 0;
  for (let at = 0; at < 112; at += 16) {
    s0 = s0 + s4 + m[SCHEDULE[at + 0]] | 0;
    s12 ^= s0;
    s12 = s12 >>> 16 | s12 << 16;
    s8 = s8 + s12 | 0;
    s4 ^= s8;
    s4 = s4 >>> 12 | s4 << 20;
    s0 = s0 + s4 + m[SCHEDULE[at + 1]] | 0;
    s12 ^= s0;
    s12 = s12 >>> 8 | s12 << 24;
    s8 = s8 + s12 | 0;
    s4 ^= s8;
    s4 = s4 >>> 7 | s4 << 25;
    s1 = s1 + s5 + m[SCHEDULE[at + 2]] | 0;
    s13 ^= s1;
    s13 = s13 >>> 16 | s13 << 16;
    s9 = s9 + s13 | 0;
    s5 ^= s9;
    s5 = s5 >>> 12 | s5 << 20;
    s1 = s1 + s5 + m[SCHEDULE[at + 3]] | 0;
    s13 ^= s1;
    s13 = s13 >>> 8 | s13 << 24;
    s9 = s9 + s13 | 0;
    s5 ^= s9;
    s5 = s5 >>> 7 | s5 << 25;
    s2 = s2 + s6 + m[SCHEDULE[at + 4]] | 0;
    s14 ^= s2;
    s14 = s14 >>> 16 | s14 << 16;
    s10 = s10 + s14 | 0;
    s6 ^= s10;
    s6 = s6 >>> 12 | s6 << 20;
    s2 = s2 + s6 + m[SCHEDULE[at + 5]] | 0;
    s14 ^= s2;
    s14 = s14 >>> 8 | s14 << 24;
    s10 = s10 + s14 | 0;
    s6 ^= s10;
    s6 = s6 >>> 7 | s6 << 25;
    s3 = s3 + s7 + m[SCHEDULE[at + 6]] | 0;
    s15 ^= s3;
    s15 = s15 >>> 16 | s15 << 16;
    s11 = s11 + s15 | 0;
    s7 ^= s11;
    s7 = s7 >>> 12 | s7 << 20;
    s3 = s3 + s7 + m[SCHEDULE[at + 7]] | 0;
    s15 ^= s3;
    s15 = s15 >>> 8 | s15 << 24;
    s11 = s11 + s15 | 0;
    s7 ^= s11;
    s7 = s7 >>> 7 | s7 << 25;
    s0 = s0 + s5 + m[SCHEDULE[at + 8]] | 0;
    s15 ^= s0;
    s15 = s15 >>> 16 | s15 << 16;
    s10 = s10 + s15 | 0;
    s5 ^= s10;
    s5 = s5 >>> 12 | s5 << 20;
    s0 = s0 + s5 + m[SCHEDULE[at + 9]] | 0;
    s15 ^= s0;
    s15 = s15 >>> 8 | s15 << 24;
    s10 = s10 + s15 | 0;
    s5 ^= s10;
    s5 = s5 >>> 7 | s5 << 25;
    s1 = s1 + s6 + m[SCHEDULE[at + 10]] | 0;
    s12 ^= s1;
    s12 = s12 >>> 16 | s12 << 16;
    s11 = s11 + s12 | 0;
    s6 ^= s11;
    s6 = s6 >>> 12 | s6 << 20;
    s1 = s1 + s6 + m[SCHEDULE[at + 11]] | 0;
    s12 ^= s1;
    s12 = s12 >>> 8 | s12 << 24;
    s11 = s11 + s12 | 0;
    s6 ^= s11;
    s6 = s6 >>> 7 | s6 << 25;
    s2 = s2 + s7 + m[SCHEDULE[at + 12]] | 0;
    s13 ^= s2;
    s13 = s13 >>> 16 | s13 << 16;
    s8 = s8 + s13 | 0;
    s7 ^= s8;
    s7 = s7 >>> 12 | s7 << 20;
    s2 = s2 + s7 + m[SCHEDULE[at + 13]] | 0;
    s13 ^= s2;
    s13 = s13 >>> 8 | s13 << 24;
    s8 = s8 + s13 | 0;
    s7 ^= s8;
    s7 = s7 >>> 7 | s7 << 25;
    s3 = s3 + s4 + m[SCHEDULE[at + 14]] | 0;
    s14 ^= s3;
    s14 = s14 >>> 16 | s14 << 16;
    s9 = s9 + s14 | 0;
    s4 ^= s9;
    s4 = s4 >>> 12 | s4 << 20;
    s3 = s3 + s4 + m[SCHEDULE[at + 15]] | 0;
    s14 ^= s3;
    s14 = s14 >>> 8 | s14 << 24;
    s9 = s9 + s14 | 0;
    s4 ^= s9;
    s4 = s4 >>> 7 | s4 << 25;
  }
  if (wide) {
    out[outAt + 8] = s8 ^ cv[cvAt + 0];
    out[outAt + 9] = s9 ^ cv[cvAt + 1];
    out[outAt + 10] = s10 ^ cv[cvAt + 2];
    out[outAt + 11] = s11 ^ cv[cvAt + 3];
    out[outAt + 12] = s12 ^ cv[cvAt + 4];
    out[outAt + 13] = s13 ^ cv[cvAt + 5];
    out[outAt + 14] = s14 ^ cv[cvAt + 6];
    out[outAt + 15] = s15 ^ cv[cvAt + 7];
  }
  out[outAt + 0] = s0 ^ s8;
  out[outAt + 1] = s1 ^ s9;
  out[outAt + 2] = s2 ^ s10;
  out[outAt + 3] = s3 ^ s11;
  out[outAt + 4] = s4 ^ s12;
  out[outAt + 5] = s5 ^ s13;
  out[outAt + 6] = s6 ^ s14;
  out[outAt + 7] = s7 ^ s15;
}
function loadBlock(m, bytes, at) {
  for (let i = 0, o = at; i < 16; i++, o += 4) m[i] = bytes[o] | bytes[o + 1] << 8 | bytes[o + 2] << 16 | bytes[o + 3] << 24;
}
function blake3(bytes, length = 32) {
  return new Blake3().update(bytes).digest(length);
}
function toHex(bytes) {
  let s = "";
  for (const b of bytes) s += HEX[b];
  return s;
}
var IV, MSG_PERMUTATION, SCHEDULE, BLOCK_LEN, BLOCKS_IN_CHUNK, CHUNK_START, CHUNK_END, PARENT, ROOT, TWO_32, Blake3, HEX;
var init_blake3 = __esm({
  "vendor/prism-code/src/blake3.mjs"() {
    IV = new Uint32Array([
      1779033703,
      3144134277,
      1013904242,
      2773480762,
      1359893119,
      2600822924,
      528734635,
      1541459225
    ]);
    MSG_PERMUTATION = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
    SCHEDULE = (() => {
      const rows = [[...Array(16).keys()]];
      for (let round = 1; round < 7; round++) rows.push(MSG_PERMUTATION.map((from) => rows[round - 1][from]));
      return Uint8Array.from(rows.flat());
    })();
    BLOCK_LEN = 64;
    BLOCKS_IN_CHUNK = 16;
    CHUNK_START = 1;
    CHUNK_END = 2;
    PARENT = 4;
    ROOT = 8;
    TWO_32 = 4294967296;
    Blake3 = class {
      constructor() {
        this.cv = Uint32Array.from(IV);
        this.blocks = 0;
        this.chunks = 0;
        this.block = new Uint8Array(BLOCK_LEN);
        this.blockLen = 0;
        this.stack = new Uint32Array(8 * 54);
        this.depth = 0;
        this.m = new Uint32Array(16);
        this.pair = new Uint32Array(16);
        this.top = new Uint32Array(8);
      }
      /** Compress the block at `bytes[at..]`, which more input follows. */
      full(bytes, at) {
        const m = this.m;
        loadBlock(m, bytes, at);
        const low = this.chunks >>> 0;
        const high = this.chunks / TWO_32 >>> 0;
        const start = this.blocks === 0 ? CHUNK_START : 0;
        if (this.blocks < BLOCKS_IN_CHUNK - 1) {
          compress(this.cv, 0, m, low, high, BLOCK_LEN, start, this.cv, 0, false);
          this.blocks++;
          return;
        }
        const top = this.top;
        compress(this.cv, 0, m, low, high, BLOCK_LEN, start | CHUNK_END, top, 0, false);
        const pair = this.pair;
        for (let total = this.chunks + 1; total % 2 === 0; total /= 2) {
          this.depth--;
          pair.set(this.stack.subarray(this.depth * 8, this.depth * 8 + 8), 0);
          pair.set(top, 8);
          compress(IV, 0, pair, 0, 0, BLOCK_LEN, PARENT, top, 0, false);
        }
        this.stack.set(top, this.depth * 8);
        this.depth++;
        this.cv.set(IV);
        this.blocks = 0;
        this.chunks++;
      }
      update(input) {
        const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
        const end = bytes.length;
        let at = 0;
        while (at < end) {
          if (this.blockLen === BLOCK_LEN) {
            this.full(this.block, 0);
            this.blockLen = 0;
          }
          if (this.blockLen === 0) for (; end - at > BLOCK_LEN; at += BLOCK_LEN) this.full(bytes, at);
          const take = Math.min(BLOCK_LEN - this.blockLen, end - at);
          this.block.set(bytes.subarray(at, at + take), this.blockLen);
          this.blockLen += take;
          at += take;
        }
        return this;
      }
      /** The digest of what was read so far. Reading may go on after it. */
      digest(length = 32) {
        const last = new Uint8Array(BLOCK_LEN);
        last.set(this.block.subarray(0, this.blockLen));
        const m = new Uint32Array(16);
        loadBlock(m, last, 0);
        let cv = Uint32Array.from(this.cv);
        let low = this.chunks >>> 0;
        let high = this.chunks / TWO_32 >>> 0;
        let blockLen = this.blockLen;
        let flags = (this.blocks === 0 ? CHUNK_START : 0) | CHUNK_END;
        for (let d = this.depth - 1; d >= 0; d--) {
          const right = new Uint32Array(8);
          compress(cv, 0, m, low, high, blockLen, flags, right, 0, false);
          m.set(this.stack.subarray(d * 8, d * 8 + 8), 0);
          m.set(right, 8);
          cv = IV;
          low = 0;
          high = 0;
          blockLen = BLOCK_LEN;
          flags = PARENT;
        }
        const out = new Uint8Array(length);
        const words = new Uint32Array(16);
        for (let written = 0, block = 0; written < length; block++) {
          compress(cv, 0, m, block >>> 0, block / TWO_32 >>> 0, blockLen, flags | ROOT, words, 0, true);
          for (let i = 0; i < 16 && written < length; i++) {
            const w = words[i];
            for (let b = 0; b < 4 && written < length; b++) out[written++] = w >>> 8 * b & 255;
          }
        }
        return out;
      }
    };
    HEX = Array.from({ length: 256 }, (_, b) => b.toString(16).padStart(2, "0"));
  }
});

// vendor/prism-code/src/sha256.mjs
async function sha256Hex(bytes) {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  let s = "";
  for (const b of new Uint8Array(digest)) s += b.toString(16).padStart(2, "0");
  return s;
}
function sha256HexSync(bytes) {
  const padded = new Uint8Array(bytes.length + 72 & ~63);
  padded.set(bytes);
  padded[bytes.length] = 128;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(bytes.length / 2 ** 29));
  view.setUint32(padded.length - 4, bytes.length << 3 >>> 0);
  const h = Uint32Array.of(1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225);
  const w = new Uint32Array(64);
  for (let block = 0; block < padded.length; block += 64) {
    for (let t = 0; t < 16; t += 1) w[t] = view.getUint32(block + t * 4);
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ w[t - 15] >>> 3;
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ w[t - 2] >>> 10;
      w[t] = w[t - 16] + s0 + w[t - 7] + s1;
    }
    let [a, b, c, d, e, f, g, i] = h;
    for (let t = 0; t < 64; t += 1) {
      const t1 = i + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + (e & f ^ ~e & g) + K[t] + w[t] | 0;
      const t2 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      i = g;
      g = f;
      f = e;
      e = d + t1 | 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 | 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += i;
  }
  let s = "";
  for (const word of h) s += word.toString(16).padStart(8, "0");
  return s;
}
var K, rotr;
var init_sha256 = __esm({
  "vendor/prism-code/src/sha256.mjs"() {
    K = Uint32Array.of(
      1116352408,
      1899447441,
      3049323471,
      3921009573,
      961987163,
      1508970993,
      2453635748,
      2870763221,
      3624381080,
      310598401,
      607225278,
      1426881987,
      1925078388,
      2162078206,
      2614888103,
      3248222580,
      3835390401,
      4022224774,
      264347078,
      604807628,
      770255983,
      1249150122,
      1555081692,
      1996064986,
      2554220882,
      2821834349,
      2952996808,
      3210313671,
      3336571891,
      3584528711,
      113926993,
      338241895,
      666307205,
      773529912,
      1294757372,
      1396182291,
      1695183700,
      1986661051,
      2177026350,
      2456956037,
      2730485921,
      2820302411,
      3259730800,
      3345764771,
      3516065817,
      3600352804,
      4094571909,
      275423344,
      430227734,
      506948616,
      659060556,
      883997877,
      958139571,
      1322822218,
      1537002063,
      1747873779,
      1955562222,
      2024104815,
      2227730452,
      2361852424,
      2428436474,
      2756734187,
      3204031479,
      3329325298
    );
    rotr = (x, n) => x >>> n | x << 32 - n;
  }
});

// hash/wasm.mjs
var LABEL, SIZE, PROBE_LENGTH, PROBE_BLAKE3, PROBE_SHA256, BASE64;
var init_wasm = __esm({
  "hash/wasm.mjs"() {
    LABEL = "blake3:99e65c5a73aec42b2d3d601c907ee9532ee9f36bbd86632c753417225d1bdabf";
    SIZE = 39908;
    PROBE_LENGTH = 66567;
    PROBE_BLAKE3 = "8af09ae7e354d0a5a963a9f1c20adf72b9429af3c8d9a07c373f40fc33db3b00";
    PROBE_SHA256 = "f97543ca696c49966d2d7542710c754e456875de0661f39bbaa154d5ad5d6110";
    BASE64 = "AGFzbQEAAAABXw5gAn9/AX9gA39/fwF/YAABf2ADf39/AGABfwBgBX9/f35/AGAAAGABfgBgB39/fn9/f38Bf2AGf39/f39/AX9gBH9/f38AYAh/f35/f39/fwBgBH9/f38Bf2ACf38AAx8eAgMEBQUGBAMBBwMICQoCAwYEAgILBAABAAwGAA0GBAUBcAEEBAUDAQAhBgkBfwFBgIDAAAsHcwkGbWVtb3J5AgAJYjNfZmluaXNoAAAIYjNfcmVzZXQABQliM191cGRhdGUABg1zaGEyNTZfZmluaXNoAA4Mc2hhMjU2X3Jlc2V0ABANc2hhMjU2X3VwZGF0ZQARBndpbmRvdwASC3dpbmRvd19zaXplABMJCQEAQQELAxYbGAr6nQIe3QwFAn8CewZ/AX4CfyOAgICAAEGgEWsiACSAgICAAEEALQCbicCAACEBQQBBAjoAm4nAgAACQAJAAkACQAJAAkACQAJAAkAgAUECRw0AIAD9DAAAAAAAAAAAAAAAAAAAAAAiAv0LA6AQIAAgAv0LA5AQIAAgAv0LA4AQIAAgAv0LA/APIABBAP0AA4CAwIAAIgL9CwOwECAAQQD9AAOQgMCAACID/QsDwBAgACAD/QsDgAEgACAC/QsDcCAAIABB8A9qQeAA/AoAACAAQQA2ApgBIABCADcDkAEgAEIANwNgIABBADYAZ0EBIQEgAEEBOgBrDAELIABBsIjAgABB6wD8CgAAIABB7ABqQZyJwIAAQZQO/AoAACAAIAE6AGsgACkDkAFCAFINAQsCQAJAAkAgACgCmAEiBEUNACAALQBoIgUgAC0AaSIGckH/AXENASAEQX5qIQcgBEEBRg0CIAAgAP0AA4AB/QsD0A8gACAA/QADcP0LA8APIAAtAGohBiAAIABBnAFqIgggB0EFdGoiCf0AABD9CwOQDyAAIAn9AAAA/QsDgA8gACAIIARBBXRqQWBqIgj9AAAQ/QsDsA8gACAI/QAAAP0LA6APIABB8A9qIABBgA9qQeAA/AoAACAAIAE6ANoQIAAgBkEEciIJOgDZEEHAACEFIABBwAA6ANgQQgAhCiAAQgA3A9AQIAkhCyAHRQ0FDAQLIAAgAP0AA0AiAv0LA8APIAAgAP0AA1AiA/0LA9APIAAgAP0AAwD9CwOADyAAIAD9AAMQ/QsDkA8gACAA/QADIP0LA6APIAAgAP0AAzD9CwOwDyAAIAAtAGgiBDoA6A8gAC0AaiEHIAAtAGkhBiAAIAApA2A3A+APIAAgByAGRXIiB0ECcjoA6Q8gACABOgDqDyAAIAP9CwSAECAAIAL9CwTwDyAHQQpyIQcgAUEBcUUNBQwHCyAAIAD9AANA/QsDwA8gACAA/QADUP0LA9APIAAgAP0AAwD9CwOADyAAIAD9AAMQ/QsDkA8gACAA/QADIP0LA6APIAAgAP0AAzD9CwOwDyAALQBqIQcgACkDYCEKIABB8A9qIABBgA9qQeAA/AoAACAAIAE6ANoQIAAgBToA2BAgACAKNwPQECAAIAcgBkH/AXFFckECciILOgDZECAHQQRyIQkgBCEHDAILIAdBAUHUhsCAABCBgICAAAALIABBkAFqEIKAgIAAAAsgB0F/aiIGIARPDQIgAEHwAGohCCAAIABBsBBqIgT9AAMQ/QsEkA8gACAE/QADAP0LBIAPIABBnAFqIAZBBXRqIQwCQAJAIAFBAXENACAAQYAPaiAAQfAPaiAFIAogCxCDgICAAAwBCyAAQYAPaiAAQfAPaiAFIAogCxCEgICAAAsgAP0ABIAPIQIgAP0ABJAPIQMgBCAI/QADAP0LAwAgBCAI/QADEP0LAxAgACAD/QsDoBAgACAC/QsDkBAgAEIANwPQECAAQcAAOgDYECAAIAE6ANoQIAAgCToA2RAgACAM/QACAP0LA/APIAAgDP0AAhD9CwOAECAGRQ0AIAdBBXQgAGpB3ABqIQcgAUEBcSEFA0AgACAE/QADEP0LBJAPIAAgBP0AAwD9CwSADwJAAkAgBUUNACAAQYAPaiAAQfAPakHAAEIAIAkQhICAgAAMAQsgAEGAD2ogAEHwD2pBwABCACAJEIOAgIAACyAA/QAEgA8hAiAA/QAEkA8hAyAEIAj9AAMA/QsDACAEIAj9AAMQ/QsDECAAIAP9CwOgECAAIAL9CwOQECAAQgA3A9AQIABBwAA6ANgQIAAgAToA2hAgACAJOgDZECAAIAf9AAIA/QsD8A8gACAH/QACEP0LA4AQIAdBYGohByAGQX9qIgYNAAsLIABBgA9qIABB8A9qQfAA/AoAACAALQDoDyEEIAAtAOoPIQYgAC0A6Q8hByAAIAD9AAPQD/0LBIAQIAAgAP0AA8AP/QsE8A8gB0EIciEHIAYNAgsgAEHwD2ogAEGAD2ogBEIAIAcQg4CAgAAMAgsgBiAEQeSGwIAAEIGAgIAAAAsgAEHwD2ogAEGAD2ogBEIAIAcQhICAgAALQQAgAP0ABIAQ/QsEwJeAgQBBACAA/QAE8A/9CwSwl4CBACAAQaARaiSAgICAAEGwl4CBAAsmAQF/I4CAgIAAQRBrIgMkgICAgABByIDAgAAgAyACEIeAgIAAAAsmAQF/I4CAgIAAQRBrIgEkgICAgAAgAUEIaiABQQxqEJyAgIAAAAuJGwEgfyAAIAAoAgQgASgACCIFaiAAKAIUIgZqIgcgASgADCIIaiAHIANCIIinc0EQdyIJQYXdntt7aiIKIAZzQRR3IgtqIgwgASgAKCIGaiAAKAIIIAEoABAiB2ogACgCGCINaiIOIAEoABQiD2ogDiACQf8BcXNBEHciAkHy5rvjA2oiDiANc0EUdyINaiIQIAJzQRh3IhEgDmoiEiANc0EZdyITaiIUIAEoACwiAmogFCAAKAIAIAEoAAAiDWogACgCECIVaiIWIAEoAAQiDmogFiADp3NBEHciFkHnzKfQBmoiFyAVc0EUdyIYaiIZIBZzQRh3IhZzQRB3IhogACgCDCABKAAYIhRqIAAoAhwiG2oiHCABKAAcIhVqIBwgBEH/AXFzQRB3IgRBuuq/qnpqIhwgG3NBFHciG2oiHSAEc0EYdyIeIBxqIhxqIh8gE3NBFHciE2oiICAIaiAZIAEoACAiBGogDCAJc0EYdyIMIApqIhkgC3NBGXciCmoiCyABKAAkIglqIAsgHnNBEHciCyASaiISIApzQRR3IgpqIh4gC3NBGHciISASaiISIApzQRl3IiJqIiMgBmogIyAQIAEoADAiCmogHCAbc0EZdyIQaiIbIAEoADQiC2ogGyAMc0EQdyIMIBYgF2oiFmoiFyAQc0EUdyIQaiIbIAxzQRh3IhxzQRB3IiMgHSABKAA4IgxqIBYgGHNBGXciFmoiGCABKAA8IgFqIBggEXNBEHciESAZaiIYIBZzQRR3IhZqIhkgEXNBGHciESAYaiIYaiIdICJzQRR3IiJqIiQgCmogGyAVaiAgIBpzQRh3IhogH2oiGyATc0EZdyITaiIfIA1qIB8gEXNBEHciESASaiISIBNzQRR3IhNqIh8gEXNBGHciESASaiISIBNzQRl3IhNqIiAgD2ogICAeIAVqIBggFnNBGXciFmoiGCAUaiAYIBpzQRB3IhggHCAXaiIXaiIaIBZzQRR3IhZqIhwgGHNBGHciGHNBEHciHiAZIAdqIBcgEHNBGXciEGoiFyALaiAXICFzQRB3IhcgG2oiGSAQc0EUdyIQaiIbIBdzQRh3IhcgGWoiGWoiICATc0EUdyITaiIhIAZqIBwgDmogJCAjc0EYdyIcIB1qIh0gInNBGXciImoiIyACaiAjIBdzQRB3IhcgEmoiEiAic0EUdyIiaiIjIBdzQRh3IhcgEmoiEiAic0EZdyIiaiIkIApqICQgHyAJaiAZIBBzQRl3IhBqIhkgDGogGSAcc0EQdyIZIBggGmoiGGoiGiAQc0EUdyIQaiIcIBlzQRh3IhlzQRB3Ih8gGyABaiAYIBZzQRl3IhZqIhggBGogGCARc0EQdyIRIB1qIhggFnNBFHciFmoiGyARc0EYdyIRIBhqIhhqIh0gInNBFHciImoiJCAJaiAcIAtqICEgHnNBGHciHCAgaiIeIBNzQRl3IhNqIiAgBWogICARc0EQdyIRIBJqIhIgE3NBFHciE2oiICARc0EYdyIRIBJqIhIgE3NBGXciE2oiISANaiAhICMgCGogGCAWc0EZdyIWaiIYIAdqIBggHHNBEHciGCAZIBpqIhlqIhogFnNBFHciFmoiHCAYc0EYdyIYc0EQdyIhIBsgFWogGSAQc0EZdyIQaiIZIAxqIBkgF3NBEHciFyAeaiIZIBBzQRR3IhBqIhsgF3NBGHciFyAZaiIZaiIeIBNzQRR3IhNqIiMgCmogHCAUaiAkIB9zQRh3IhwgHWoiHSAic0EZdyIfaiIiIA9qICIgF3NBEHciFyASaiISIB9zQRR3Ih9qIiIgF3NBGHciFyASaiISIB9zQRl3Ih9qIiQgCWogJCAgIAJqIBkgEHNBGXciEGoiGSABaiAZIBxzQRB3IhkgGCAaaiIYaiIaIBBzQRR3IhBqIhwgGXNBGHciGXNBEHciICAbIARqIBggFnNBGXciFmoiGCAOaiAYIBFzQRB3IhEgHWoiGCAWc0EUdyIWaiIbIBFzQRh3IhEgGGoiGGoiHSAfc0EUdyIfaiIkIAJqIBwgDGogIyAhc0EYdyIcIB5qIh4gE3NBGXciE2oiISAIaiAhIBFzQRB3IhEgEmoiEiATc0EUdyITaiIhIBFzQRh3IhEgEmoiEiATc0EZdyITaiIjIAVqICMgIiAGaiAYIBZzQRl3IhZqIhggFWogGCAcc0EQdyIYIBkgGmoiGWoiGiAWc0EUdyIWaiIcIBhzQRh3IhhzQRB3IiIgGyALaiAZIBBzQRl3IhBqIhkgAWogGSAXc0EQdyIXIB5qIhkgEHNBFHciEGoiGyAXc0EYdyIXIBlqIhlqIh4gE3NBFHciE2oiIyAJaiAcIAdqICQgIHNBGHciHCAdaiIdIB9zQRl3Ih9qIiAgDWogICAXc0EQdyIXIBJqIhIgH3NBFHciH2oiICAXc0EYdyIXIBJqIhIgH3NBGXciH2oiJCACaiAkICEgD2ogGSAQc0EZdyIQaiIZIARqIBkgHHNBEHciGSAYIBpqIhhqIhogEHNBFHciEGoiHCAZc0EYdyIZc0EQdyIhIBsgDmogGCAWc0EZdyIWaiIYIBRqIBggEXNBEHciESAdaiIYIBZzQRR3IhZqIhsgEXNBGHciESAYaiIYaiIdIB9zQRR3Ih9qIiQgD2ogHCABaiAjICJzQRh3IhwgHmoiHiATc0EZdyITaiIiIAZqICIgEXNBEHciESASaiISIBNzQRR3IhNqIiIgEXNBGHciESASaiISIBNzQRl3IhNqIiMgCGogIyAgIApqIBggFnNBGXciFmoiGCALaiAYIBxzQRB3IhggGSAaaiIZaiIaIBZzQRR3IhZqIhwgGHNBGHciGHNBEHciICAbIAxqIBkgEHNBGXciEGoiGSAEaiAZIBdzQRB3IhcgHmoiGSAQc0EUdyIQaiIbIBdzQRh3IhcgGWoiGWoiHiATc0EUdyITaiIjIAJqIBwgFWogJCAhc0EYdyIcIB1qIh0gH3NBGXciH2oiISAFaiAhIBdzQRB3IhcgEmoiEiAfc0EUdyIfaiIhIBdzQRh3IhcgEmoiEiAfc0EZdyIfaiIkIA9qICQgIiANaiAZIBBzQRl3IhBqIhkgDmogGSAcc0EQdyIZIBggGmoiGGoiGiAQc0EUdyIQaiIcIBlzQRh3IhlzQRB3IiIgGyAUaiAYIBZzQRl3IhZqIhggB2ogGCARc0EQdyIRIB1qIhggFnNBFHciFmoiGyARc0EYdyIRIBhqIhhqIh0gH3NBFHciH2oiJCANaiAcIARqICMgIHNBGHciHCAeaiIeIBNzQRl3IhNqIiAgCmogICARc0EQdyIRIBJqIhIgE3NBFHciE2oiICARc0EYdyIRIBJqIhIgE3NBGXciE2oiIyAGaiAjICEgCWogGCAWc0EZdyIWaiIYIAxqIBggHHNBEHciGCAZIBpqIhlqIhogFnNBFHciFmoiHCAYc0EYdyIYc0EQdyIhIBsgAWogGSAQc0EZdyIQaiIZIA5qIBkgF3NBEHciFyAeaiIZIBBzQRR3IhBqIhsgF3NBGHciFyAZaiIZaiIeIBNzQRR3IhNqIiMgD2ogHCALaiAkICJzQRh3Ig8gHWoiHCAfc0EZdyIdaiIfIAhqIB8gF3NBEHciFyASaiISIB1zQRR3Ih1qIh8gF3NBGHciFyASaiISIB1zQRl3Ih1qIiIgDWogIiAgIAVqIBkgEHNBGXciDWoiECAUaiAQIA9zQRB3Ig8gGCAaaiIQaiIYIA1zQRR3Ig1qIhkgD3NBGHciD3NBEHciGiAbIAdqIBAgFnNBGXciEGoiFiAVaiAWIBFzQRB3IhEgHGoiFiAQc0EUdyIQaiIbIBFzQRh3IhEgFmoiFmoiHCAdc0EUdyIdaiIgIAVqIBkgDmogIyAhc0EYdyIFIB5qIg4gE3NBGXciE2oiGSAJaiAZIBFzQRB3IgkgEmoiESATc0EUdyISaiITIAlzQRh3IgkgEWoiESASc0EZdyISaiIZIApqIBkgHyACaiAWIBBzQRl3IgJqIgogAWogCiAFc0EQdyIBIA8gGGoiBWoiDyACc0EUdyICaiIKIAFzQRh3IgFzQRB3IhAgGyAEaiAFIA1zQRl3IgVqIg0gFGogDSAXc0EQdyINIA5qIg4gBXNBFHciBWoiFCANc0EYdyINIA5qIg5qIgQgEnNBFHciEmoiFiAQc0EYdyIQIARqIgQgFCAVaiABIA9qIgEgAnNBGXciD2oiAiALaiACIAlzQRB3IgIgICAac0EYdyIUIBxqIhVqIgkgD3NBFHciD2oiC3M2AgwgACAGIAogDGogFSAdc0EZdyIVaiIKaiAKIA1zQRB3IgYgEWoiDSAVc0EUdyIVaiIKIAZzQRh3IgYgDWoiDSAHIBMgCGogDiAFc0EZdyIFaiIIaiAIIBRzQRB3IgggAWoiASAFc0EUdyIFaiIHczYCCCAAIAsgAnNBGHciAiAJaiIOIBZzNgIEIAAgByAIc0EYdyIIIAFqIgEgCnM2AgAgACABIAVzQRl3IAZzNgIcIAAgBCASc0EZdyACczYCGCAAIA0gFXNBGXcgCHM2AhQgACAOIA9zQRl3IBBzNgIQC9YeAQ57IAAgAP0AAhAiBSAA/QACAP2uASAB/QAAACIGIAH9AAAQIgf9DQABAgMICQoLEBESExgZGhv9rgEiCCAD/RIgAkH/AXH9HAIgBEH/AXH9HAP9USAH/Q0CAwABBgcEBQoLCAkODwwNIgn9DGfmCWqFrme7cvNuPDr1T6X9rgEiCiAIIAYgB/0NBAUGBwwNDg8UFRYXHB0eHyIL/a4BIAogBf1RIgVBFP2rASAFQQz9rQH9UCIF/a4BIgggCf1RIAf9DQECAwAFBgcECQoLCA0ODwwiCf2uASIKIAf9DQQFBgcICQoLDA0ODwABAgMgCiAF/VEiBUEZ/asBIAVBB/2tAf1QIgUgCCAH/Q0MDQ4PAAECAwQFBgcICQoLIAH9AAAgIgggAf0AADAiDP0NGBkaGwABAgMICQoLEBESE/2uAf2uASIKIAkgB/0NCAkKCwwNDg8AAQIDBAUGB/1RIAf9DQIDAAEGBwQFCgsICQ4PDA0iCf2uASINIAogDCAI/Q0MDQ4PFBUWFxwdHh8EBQYHIg79rgEgDSAF/VEiBUEU/asBIAVBDP2tAf1QIgX9rgEiCiAJ/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIJ/a4BIg0gB/0NDA0ODwABAgMEBQYHCAkKCyANIAX9USIFQRn9qwEgBUEH/a0B/VAiDSAKIAf9DQQFBgcICQoLDA0ODwABAgMgByAG/Q0YGRobHB0eHwwNDg8AAQID/a4B/a4BIgogCSAH/Q0ICQoLDA0ODwABAgMEBQYH/VEgB/0NAgMAAQYHBAUKCwgJDg8MDSIP/a4BIhAgCiAIIAz9DQgJCgsICQoLFBUWFxQVFhcgByAG/Q0ICQoLCAkKCxAREhMQERIT/QwAAAAA/////wAAAAD/////Ign9UiIF/a4BIBAgDf1RIgpBFP2rASAKQQz9rQH9UCIQ/a4BIgogD/1RIAf9DQECAwAFBgcECQoLCA0ODwwiD/2uASIRIAf9DQQFBgcICQoLDA0ODwABAgMgCiAH/Q0MDQ4PAAECAwQFBgcICQoLIAwgCP0NCAkKCxAREhMYGRobAAECAyISIA4gC/0NAAECAwQFBgcQERITFBUWF/0MAAAAAAAAAAAAAAAA/////yIK/VIiCyAH/Q0AAQIDCAkKCwwNDg8EBQYHIg39rgEgESAQ/VEiDkEZ/asBIA5BB/2tAf1QIg79rgEiECAPIAf9DQgJCgsMDQ4PAAECAwQFBgf9USAH/Q0CAwABBgcEBQoLCAkODwwNIg/9rgEiESAQIBIgByAI/Q0EBQYHHB0eHwABAgMAAQID/Q0EBQYHFBUWFxAREhMAAQIDIhL9rgEgESAO/VEiCEEU/asBIAhBDP2tAf1QIgj9rgEiDiAP/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIP/a4BIhAgB/0NDA0ODwABAgMEBQYHCAkKCyAQIAj9USIIQRn9qwEgCEEH/a0B/VAiECAOIAf9DQQFBgcICQoLDA0ODwABAgMgBiAH/Q0AAQIDDA0ODxwdHh8AAQIDIAX9DQQFBgcUFRYXHB0eHwgJCgv9rgH9rgEiDiAPIAf9DQgJCgsMDQ4PAAECAwQFBgf9USAH/Q0CAwABBgcEBQoLCAkODwwNIg/9rgEiESAOIAsgDP0NDA0ODwwNDg8YGRobGBkaGyAHIAb9DQABAgMAAQIDGBkaGxgZGhsgCf1SIgj9rgEgESAQ/VEiDEEU/asBIAxBDP2tAf1QIhD9rgEiDCAP/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIP/a4BIhEgB/0NBAUGBwgJCgsMDQ4PAAECAyAMIAf9DQwNDg8AAQIDBAUGBwgJCgsgDSASIAX9DQABAgMEBQYHEBESExQVFhcgCv1SIgwgB/0NAAECAwgJCgsMDQ4PBAUGByIO/a4BIBEgEP1RIhBBGf2rASAQQQf9rQH9UCIQ/a4BIhEgDyAH/Q0ICQoLDA0ODwABAgMEBQYH/VEgB/0NAgMAAQYHBAUKCwgJDg8MDSIP/a4BIhIgESANIAUgB/0NCAkKCxQVFhcAAQIDAAECA/0NBAUGBxQVFhcQERITAAECAyIN/a4BIBIgEP1RIhBBFP2rASAQQQz9rQH9UCIQ/a4BIhEgD/1RIAf9DQECAwAFBgcECQoLCA0ODwwiD/2uASISIAf9DQwNDg8AAQIDBAUGBwgJCgsgEiAQ/VEiEEEZ/asBIBBBB/2tAf1QIhAgESAH/Q0EBQYHCAkKCwwNDg8AAQIDIAUgCP0NBAUGBxQVFhccHR4fDA0OD/2uAf2uASIRIA8gB/0NCAkKCwwNDg8AAQIDBAUGB/1RIAf9DQIDAAEGBwQFCgsICQ4PDA0iD/2uASISIBEgDCAL/Q0MDQ4PDA0ODxAREhMQERITIAcgBv0NDA0ODwwNDg8cHR4fHB0eHyAJ/VIiB/2uASASIBD9USIGQRT9qwEgBkEM/a0B/VAiBv2uASILIA/9USAH/Q0BAgMABQYHBAkKCwgNDg8MIg/9rgEiECAH/Q0EBQYHCAkKCwwNDg8AAQIDIAsgB/0NDA0ODwABAgMEBQYHCAkKCyAOIA0gCP0NAAECAwQFBgcQERITFBUWFyAK/VIiCyAH/Q0AAQIDCAkKCwwNDg8EBQYHIg39rgEgECAG/VEiBkEZ/asBIAZBB/2tAf1QIgb9rgEiECAPIAf9DQgJCgsMDQ4PAAECAwQFBgf9USAH/Q0CAwABBgcEBQoLCAkODwwNIg/9rgEiESAQIA4gCCAF/Q0ICQoLGBkaGwABAgMAAQID/Q0EBQYHFBUWFxAREhMAAQIDIg79rgEgESAG/VEiBkEU/asBIAZBDP2tAf1QIgb9rgEiECAP/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIP/a4BIhEgB/0NDA0ODwABAgMEBQYHCAkKCyARIAb9USIGQRn9qwEgBkEH/a0B/VAiESAQIAf9DQQFBgcICQoLDA0ODwABAgMgCCAH/Q0EBQYHFBUWFxwdHh8MDQ4P/a4B/a4BIhAgDyAH/Q0ICQoLDA0ODwABAgMEBQYH/VEgB/0NAgMAAQYHBAUKCwgJDg8MDSIP/a4BIhIgECALIAz9DQwNDg8MDQ4PEBESExAREhMgBSAH/Q0MDQ4PDA0ODwQFBgcEBQYHIAn9UiIG/a4BIBIgEf1RIgVBFP2rASAFQQz9rQH9UCIF/a4BIgwgD/1RIAf9DQECAwAFBgcECQoLCA0ODwwiD/2uASIQIAf9DQQFBgcICQoLDA0ODwABAgMgDCAH/Q0MDQ4PAAECAwQFBgcICQoLIA0gDiAH/Q0AAQIDBAUGBxAREhMUFRYXIAr9UiIMIAf9DQABAgMICQoLDA0ODwQFBgciDv2uASAQIAX9USIFQRn9qwEgBUEH/a0B/VAiBf2uASIQIA8gB/0NCAkKCwwNDg8AAQIDBAUGB/1RIAf9DQIDAAEGBwQFCgsICQ4PDA0iD/2uASIRIBAgDSAHIAj9DQgJCgsYGRobAAECAwABAgP9DQQFBgcUFRYXEBESEwABAgMiDf2uASARIAX9USIFQRT9qwEgBUEM/a0B/VAiBf2uASIQIA/9USAH/Q0BAgMABQYHBAkKCwgNDg8MIg/9rgEiESAH/Q0MDQ4PAAECAwQFBgcICQoLIBEgBf1RIgVBGf2rASAFQQf9rQH9UCIRIBAgB/0NBAUGBwgJCgsMDQ4PAAECAyAHIAb9DQQFBgcUFRYXHB0eHwwNDg/9rgH9rgEiECAPIAf9DQgJCgsMDQ4PAAECAwQFBgf9USAH/Q0CAwABBgcEBQoLCAkODwwNIg/9rgEiEiAQIAwgC/0NDA0ODwwNDg8QERITEBESEyAIIAf9DQwNDg8MDQ4PBAUGBwQFBgcgCf1SIgX9rgEgEiAR/VEiCEEU/asBIAhBDP2tAf1QIgv9rgEiCCAP/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIP/a4BIhAgB/0NBAUGBwgJCgsMDQ4PAAECAyAIIAf9DQwNDg8AAQIDBAUGBwgJCgsgDiANIAb9DQABAgMEBQYHEBESExQVFhcgCv1SIg0gB/0NAAECAwgJCgsMDQ4PBAUGByII/a4BIBAgC/1RIgtBGf2rASALQQf9rQH9UCIL/a4BIhAgDyAH/Q0ICQoLDA0ODwABAgMEBQYH/VEgB/0NAgMAAQYHBAUKCwgJDg8MDSIP/a4BIhEgECAOIAYgB/0NCAkKCxgZGhsAAQIDAAECA/0NBAUGBxQVFhcQERITAAECAyIO/a4BIBEgC/1RIgtBFP2rASALQQz9rQH9UCIL/a4BIhAgD/1RIAf9DQECAwAFBgcECQoLCA0ODwwiD/2uASIRIAf9DQwNDg8AAQIDBAUGBwgJCgsgESAL/VEiC0EZ/asBIAtBB/2tAf1QIgsgECAH/Q0EBQYHCAkKCwwNDg8AAQIDIAYgBf0NBAUGBxQVFhccHR4fDA0OD/2uAf2uASIQIA8gB/0NCAkKCwwNDg8AAQIDBAUGB/1RIAf9DQIDAAEGBwQFCgsICQ4PDA0iD/2uASIRIBAgDSAM/Q0MDQ4PDA0ODxAREhMQERITIAcgB/0NDA0ODwwNDg8EBQYHBAUGByAJ/VL9rgEgESAL/VEiB0EU/asBIAdBDP2tAf1QIgf9rgEiCSAP/VEgB/0NAQIDAAUGBwQJCgsIDQ4PDCIM/a4BIgsgB/0NBAUGBwgJCgsMDQ4PAAECAyAJIAf9DQwNDg8AAQIDBAUGBwgJCgsgCCAOIAX9DQABAgMEBQYHEBESExQVFhcgCv1SIAf9DQABAgMICQoLDA0ODwQFBgf9rgEgCyAH/VEiB0EZ/asBIAdBB/2tAf1QIgf9rgEiCSAMIAf9DQgJCgsMDQ4PAAECAwQFBgf9USAH/Q0CAwABBgcEBQoLCAkODwwNIgr9rgEiDCAJIAggBSAG/Q0ICQoLGBkaGwABAgMAAQID/Q0EBQYHFBUWFxAREhMAAQID/a4BIAwgB/1RIgdBFP2rASAHQQz9rQH9UCIH/a4BIgYgCv1RIAf9DQECAwAFBgcECQoLCA0ODwwiBf2uASIIIAf9DQwNDg8AAQIDBAUGBwgJCgsgBiAH/Q0EBQYHCAkKCwwNDg8AAQID/VH9CwIAIAAgCCAH/VEiB0EZ/asBIAdBB/2tAf1QIAUgB/0NCAkKCwwNDg8AAQIDBAUGB/1R/QsCEAvQAQIBfwF7I4CAgIAAQeAAayIA/QwAAAAAAAAAAAAAAAAAAAAAIgH9CwMwIAAgAf0LAyAgACAB/QsDECAAIAH9CwMAIABBAP0AA4CAwIAA/QsDQCAAQQD9AAOQgMCAAP0LA1BBsIjAgAAgAEHgAPwKAABBAEIANwOQicCAAEEAQQE6AJuJwIAAQQBCADcDwInAgABBAEEA/QADgIDAgAD9CwOgicCAAEEAQQD9AAOQgMCAAP0LA7CJwIAAQQBBADYAl4nAgABBAEEANgLIicCAAAvmEAYCfwJ+BH8CewR/AX4jgICAgABBsAJrIgEkgICAgAACQEEALQCbicCAAEECRg0AIABBgIDAACAAQYCAwABJGyECAkACQEEAKQPAicCAACIDQv////////8fgyIEQgBSDQBBAC0AmInAgAAhAEEALQCZicCAACEFDAELIANBACkDkInAgAB9QgqGQoAIIAR6hnxBAC0AmYnAgAAiBa1C/wGDQgaGQQAtAJiJwIAAIgCtQv8Bg3x9IAKtWg0AQfaDwIAAIAFBsAFqQZiFwIAAEIeAgIAAAAsCQAJAIAVB/wFxQQZ0IABB/wFxaiIADQBBsJfAgAAhBgwBC0GwiMCAAEGwl8CAACACQYAIIABrIgAgAiAASRsiABCIgICAABogAiAAayICRQ0BIAFBAP0AA/CIwIAA/QsD8AEgAUEA/QADgInAgAD9CwOAAiABQQD9AAOwiMCAAP0LA7ABIAFBAP0AA8CIwIAA/QsDwAEgAUEA/QAD0IjAgAD9CwPQASABQQD9AAPgiMCAAP0LA+ABQQAtAJqJwIAAIQdBAC0AmYnAgAAhCEEALQCbicCAACEFQQAtAJiJwIAAIQYgAUEAKQOQicCAACIDNwOQAiABIAY6AJgCIAEgBToAmgIgASAHIAhFckECciIHOgCZAiABQQD9AAOAicCAAP0LBBAgAUEA/QAD8IjAgAD9CwQAAkACQCAFQQFHDQAgASABQbABaiAGIAMgBxCEgICAAAwBCyABIAFBsAFqIAYgAyAHEIOAgIAACyAB/QAEECEJIAH9AAQAIQogAxCJgICAAAJAQQAoAsiJwIAAIgVBN08NACAAQbCXwIAAaiEGIAVBBXQiACAJ/QsC3InAgAAgACAK/QsCzInAgABBACAFQQFqNgLIicCAACABQQD9AAOgicCAAP0LA/ABIAFBAP0AA7CJwIAA/QsDgAIgAf0MAAAAAAAAAAAAAAAAAAAAACIJ/QsDsAEgASAJ/QsDwAEgASAJ/QsD0AEgASAJ/QsD4AFBACkDkInAgAAhA0GwiMCAACABQbABakHgAPwKAABBACADQgF8NwOQicCAAEEAQQA7AZiJwIAADAELIAFBsAFqQdSHwIAAQZSHwIAAEIqAgIAAAAsCQCACQYEISQ0AQQApA5CJwIAAIQQgAUHAAGohCyABQbABakHAAGohByABQZABaiEMAkACQAJAAkACQAJAAkADQCAEQgqGIQNBfyACQQF2Z3ZBAWohBQNAIAUiAEEBdiEFIAMgAEF/aq2DQgBSDQALIABBCnatIQMCQAJAIABBgQhJDQAgAiAASQ0JQQAtAJuJwIAAIQhBAC0AmonAgAAhDSABQbABakEAQYAB/AsAIAYgACAEIA0gCCABQbABakGAARCLgICAACEFIAH9DAAAAAAAAAAAAAAAAAAAAAAiCf0LAzAgASAJ/QsDICABIAn9CwMQIAEgCf0LAwACQCAFQQNJDQAgBUEFdCEOIAVBBU8NBSABQbABaiAOIA0gCCABQcAAEIyAgIAAIgVBBXQhCCAFQQVPDQYgBUEDTw0HIAhFDQAgAUGwAWogASAI/AoAAAsgASAB/QAA4AH9CwOgASABIAH9AADQAf0LA5ABIAEgAf0AAMAB/QsDgAEgASAB/QAAsAH9CwNwQQApA5CJwIAAEImAgIAAQQAoAsiJwIAAIgVBN08NByAFQQV0IgggAf0AA4AB/QsA3InAgAAgCCAB/QADcP0LAMyJwIAAQQAgBUEBajYCyInAgABBACkDkInAgAAgA0IBiHwQiYCAgABBACgCyInAgAAiBUE3Tw0IIAVBBXQiCCAM/QAAEP0LANyJwIAAIAggDP0AAAD9CwDMicCAAEEAIAVBAWo2AsiJwIAADAELIAFBADsBmAIgB0EA/QADoInAgAD9CwMAIAdBAP0AA7CJwIAA/QsDECAB/QwAAAAAAAAAAAAAAAAAAAAAIgn9CwOwASABIAn9CwPAASABIAn9CwPQASABIAn9CwPgASABIAQ3A5ACIAFBAC8BmonAgAA7AZoCIAFBsAFqIAYgABCIgICAACEFIAsgB/0AAwD9CwMAIAsgB/0AAxD9CwMQIAEgBf0AAwD9CwMAIAEgBf0AAxD9CwMQIAEgBf0AAyD9CwMgIAEgBf0AAzD9CwMwIAEtAJoCIQ0gAS0AmQIhDiABLQCbAiEFIAEtAJgCIQggASABKQOQAiIPNwNgIAEgCDoAaCABIAU6AGogASANIA5FckECciINOgBpIAEgB/0AAxD9CwSAASABIAf9AAMA/QsEcAJAAkAgBUEBRw0AIAFB8ABqIAEgCCAPIA0QhICAgAAMAQsgAUHwAGogASAIIA8gDRCDgICAAAsgAf0ABIABIQkgAf0ABHAhCiAEEImAgIAAQQAoAsiJwIAAIgVBN08NAiAFQQV0IgggCf0LAtyJwIAAIAggCv0LAsyJwIAAQQAgBUEBajYCyInAgAALQQBBACkDkInAgAAgA3wiBDcDkInAgAACQCACIABJDQAgBiAAaiEGIAIgAGsiAkGACEsNAQwJCwsgACACIAJBuIXAgAAQjYCAgAAACyABQfAAakHUh8CAAEGUh8CAABCKgICAAAALQQAgDkGAAUGIhcCAABCNgICAAAALQQAgCEGAAUH4hMCAABCNgICAAAALQQAgCEHAAEHohMCAABCNgICAAAALIAFBsAFqQdSHwIAAQZSHwIAAEIqAgIAAAAsgAUGwAWpB1IfAgABBlIfAgAAQioCAgAAAC0EAIAAgAkGohcCAABCNgICAAAALIAJFDQBBsIjAgAAgBiACEIiAgIAAGkEAKQOQicCAABCJgICAAAsgAUGwAmokgICAgAALAwAAC7IEAwJ/AX4BewJAAkAgAC0AaCIDRQ0AAkAgA0HBAE8NAAJAIAJBwAAgA2siBCACIARJGyIERQ0AIAAgA2ogASAE/AoAAAsgACAALQBoIARqIgM6AGggASAEaiEBAkAgAiAEayICDQBBACECDAMLIABBwABqIQQgAC0AaiAALQBpRXIhAyAAKQNgIQUCQAJAIAAtAGtBAUcNACAEIABBwAAgBSADEISAgIAADAELIAQgAEHAACAFIAMQg4CAgAALIABBADoAaCAA/QwAAAAAAAAAAAAAAAAAAAAAIgb9CwMAIAAgBv0LAxAgACAG/QsDICAAIAb9CwMwIAAgAC0AaUEBajoAaQwBCyADQcAAQcAAQcSGwIAAEI2AgIAAAAsCQCACQcEASQ0AIABBwABqIQMgAC0AaSEEAkAgAC0Aaw0AA0AgAyABQcAAIAApA2AgAC0AaiAEQf8BcUVyEIOAgIAAIAAgAC0AaUEBaiIEOgBpIAFBwABqIQEgAkFAaiICQcAASw0ADAILCwNAIAMgAUHAACAAKQNgIAAtAGogBEH/AXFFchCEgICAACAAIAAtAGlBAWoiBDoAaSABQcAAaiEBIAJBQGoiAkHAAEsNAAsLIAAtAGghAwsCQCADQf8BcSIEQcEATw0AAkAgAkHAACAEayIDIAIgA0kbIgJFDQAgACAEaiABIAL8CgAACyAAIAAtAGggAmo6AGggAA8LIARBwABBwABBxIbAgAAQjYCAgAAAC4YEAwh/AnsCfyOAgICAAEGwAWsiASSAgICAAAJAAkACQEEAKALIicCAACICIABBACkDwInAgAB9e6ciA00NACACQX9qIQQgAkEFdEGsicCAAGohBSABQcAAaiEGIAFBkAFqIQcgAkE5SSEIA0AgBEUNAkEAIARBf2oiBDYCyInAgAAgASAFQWBqIgL9AAAQIgn9CwOAASABIAL9AAAAIgr9CwNwIAcgBf0AAAD9CwAAIAcgBf0AABD9CwAQIAZBAP0AA6CJwIAA/QsDACAGQQD9AAOwicCAAP0LAxAgASAJ/QsDECABIAr9CwMAIAFBwAA6AGggASAB/QADoAH9CwMwIAEgAf0AA5AB/QsDIEEALQCaicCAACELIAFBAC0Am4nAgAAiDDoAaiABIAtBBHIiCzoAaSABQgA3A2AgAUEA/QADsInAgAD9CwSAASABQQD9AAOgicCAAP0LBHACQAJAIAxBAUcNACABQfAAaiABQcAAQgAgCxCEgICAAAwBCyABQfAAaiABQcAAQgAgCxCDgICAAAsgCEUNAyAB/QAEgAEhCSACIAH9AARw/QsCACAFQXBqIAn9CwIAQQAgBEEBaiILNgLIicCAACACIQUgCyADSw0ACwsgAUGwAWokgICAgAAPCxCagICAAAALIAFB8ABqQdSHwIAAQYSHwIAAEIqAgIAAAAsmAQF/I4CAgIAAQRBrIgMkgICAgABBvILAgAAgAyACEIeAgIAAAAu1EAQJfwF+AX8BeyOAgICAAEGwA2siBySAgICAAAJAAkACQAJAAkACQAJAAkACQAJAIAFBgCBBgAggBBtNDQAgAUJ/IAFBAWpBAXatQn98eYinIghNDQMgB0EAQYAC/AsAIAAgCEEBaiIIIAIgAyAEIAdBIEGAAUHAACAEGyAIQYAIRhsiCRCLgICAACEKIAAgCGogASAIayACIAhBCnatfCADIAQgByAJakGAAiAJaxCLgICAACEBIApBAUcNAiAGQT9LDQFBAEHAACAGQciEwIAAEI2AgIAAAAsCQCABQYA4cSILDQBBACEKQQAhDAwGCyAHQZACaiAANgIAQQAhCgJAIAtBgAhHDQBBASEMDAYLIAcgAEGACGo2ApQCAkAgC0GAEEcNAEECIQwMBgsgByAAQYAQajYCmAICQCALQYAYRw0AQQMhDAwGCyAHIABBgBhqNgKcAiALQYAgRw0EQQQhDEEBIQoMBQsgBSAH/QAAMP0LADAgBSAH/QAAIP0LACAgBSAH/QAAEP0LABAgBSAH/QAAAP0LAABBAiEMDAULIAEgCmoiAUEFdCEIIAFBCU8NASAHIAggAyAEIAUgBhCMgICAACEMDAQLQbiGwIAAQRNBuITAgAAQh4CAgAAAC0EAIAhBgAJB2ITAgAAQjYCAgAAACyAHQeSHwIAAQeiFwIAAEIqAgIAAAAsgB0GQAmohCSABQf8HcSENIAcgDDYCjAICQAJAIARFDQBBBCEOIAYhDyAFIQggAiEQIAwhAQJAIAogBkH/AEtxQQFHDQBBACEBIAlBECACQQAgA0EBQQIgBRCUgICAACACQgR8IRAgBkGAf2ohDyAFQYABaiEIQRQhDgsgD0EFdiIJIAEgCSABSRsiCkUNASADQQJyIQ8gA0EBciERIAdBjAJqIA5qIQkDQCAJKAIAIQEgB0EA/QADsInAgAD9CwMQIAdBAP0AA6CJwIAA/QsDACAHIAFBwAAgECAREISAgIAAIAcgAUHAAGpBwAAgECADEISAgIAAIAcgAUGAAWpBwAAgECADEISAgIAAIAcgAUHAAWpBwAAgECADEISAgIAAIAcgAUGAAmpBwAAgECADEISAgIAAIAcgAUHAAmpBwAAgECADEISAgIAAIAcgAUGAA2pBwAAgECADEISAgIAAIAcgAUHAA2pBwAAgECADEISAgIAAIAcgAUGABGpBwAAgECADEISAgIAAIAcgAUHABGpBwAAgECADEISAgIAAIAcgAUGABWpBwAAgECADEISAgIAAIAcgAUHABWpBwAAgECADEISAgIAAIAcgAUGABmpBwAAgECADEISAgIAAIAcgAUHABmpBwAAgECADEISAgIAAIAcgAUGAB2pBwAAgECADEISAgIAAIAcgAUHAB2pBwAAgECAPEISAgIAAIAggB/0AAxD9CwAQIAggB/0AAwD9CwAAIAlBBGohCSAIQSBqIQggEEIBfCEQIApBf2oiCg0ADAILCyAGQQV2IgEgDCABIAxJGyIKRQ0AIANBAnIhDyADQQFyIREgBSEIIAIhEANAIAkoAgAhASAHQQD9AAOwicCAAP0LBBAgB0EA/QADoInAgAD9CwQAIAcgAUHAACAQIBEQg4CAgAAgByABQcAAakHAACAQIAMQg4CAgAAgByABQYABakHAACAQIAMQg4CAgAAgByABQcABakHAACAQIAMQg4CAgAAgByABQYACakHAACAQIAMQg4CAgAAgByABQcACakHAACAQIAMQg4CAgAAgByABQYADakHAACAQIAMQg4CAgAAgByABQcADakHAACAQIAMQg4CAgAAgByABQYAEakHAACAQIAMQg4CAgAAgByABQcAEakHAACAQIAMQg4CAgAAgByABQYAFakHAACAQIAMQg4CAgAAgByABQcAFakHAACAQIAMQg4CAgAAgByABQYAGakHAACAQIAMQg4CAgAAgByABQcAGakHAACAQIAMQg4CAgAAgByABQYAHakHAACAQIAMQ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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
  }
});

// hash.mjs
function digestIn(prefix, bytes) {
  const e = wasm;
  e[`${prefix}_reset`]();
  for (let at = 0; at < bytes.length; at += e.size) {
    const part = bytes.subarray(at, Math.min(at + e.size, bytes.length));
    new Uint8Array(e.memory.buffer, e.at, part.length).set(part);
    e[`${prefix}_update`](part.length);
  }
  if (bytes.length === 0) e[`${prefix}_update`](0);
  return new Uint8Array(e.memory.buffer, e[`${prefix}_finish`](), 32).slice();
}
function blake32(bytes, length = 32) {
  if (wasm === null || length !== 32 || !isBytes(bytes) || bytes.length < SMALL) return blake3(bytes, length);
  return digestIn("b3", bytes);
}
function sha256HexSync2(bytes) {
  if (wasm === null || !isBytes(bytes) || bytes.length < SMALL) return sha256HexSync(bytes);
  return toHex(digestIn("sha256", bytes));
}
var SMALL, wasm, bytesOf, isBytes, ready, engine, blake3Hex, kappa;
var init_hash = __esm({
  "hash.mjs"() {
    init_blake3();
    init_sha256();
    init_wasm();
    SMALL = 1024;
    wasm = null;
    bytesOf = (base642) => {
      const text = atob(base642);
      const out = new Uint8Array(text.length);
      for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
      return out;
    };
    isBytes = (value) => value instanceof Uint8Array;
    ready = (async () => {
      try {
        if (typeof WebAssembly !== "object" || typeof atob !== "function") return "js";
        const code = bytesOf(BASE64);
        if (code.length !== SIZE || `blake3:${toHex(blake3(code))}` !== LABEL) return "js";
        const { instance } = await WebAssembly.instantiate(code, {});
        const e = instance.exports;
        const candidate = { memory: e.memory, at: e.window(), size: e.window_size(), b3_reset: e.b3_reset, b3_update: e.b3_update, b3_finish: e.b3_finish, sha256_reset: e.sha256_reset, sha256_update: e.sha256_update, sha256_finish: e.sha256_finish };
        const probe = new Uint8Array(PROBE_LENGTH);
        for (let i = 0; i < probe.length; i++) probe[i] = i * 151 + 7 & 255;
        wasm = candidate;
        if (toHex(digestIn("b3", probe)) !== PROBE_BLAKE3 || toHex(digestIn("sha256", probe)) !== PROBE_SHA256) {
          wasm = null;
          return "js";
        }
        return "wasm";
      } catch {
        wasm = null;
        return "js";
      }
    })();
    engine = () => wasm === null ? "js" : "wasm";
    blake3Hex = (bytes) => toHex(blake32(bytes));
    kappa = (bytes) => `blake3:${blake3Hex(bytes)}`;
  }
});

// vendor/prism-code/src/uorc.mjs
function fromHex(hex4) {
  const out = new Uint8Array(hex4.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(hex4.slice(2 * i, 2 * i + 2), 16);
  return out;
}
function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}
function kappa2(bytes) {
  return `sha256:${sha256HexSync2(bytes)}`;
}
function labelOf(format, bytes) {
  if (format === 6) return kappa(bytes);
  if (format === 5) return kappa2(bytes);
  return noFormat(format);
}
function formatOf(bytes) {
  if (bytes.length < 6 || !equal(bytes.subarray(0, 5), MAGIC.subarray(0, 5))) return null;
  return bytes[5] === 1 ? 5 : bytes[5] === 2 ? 6 : null;
}
function sealOf(format, preimage) {
  if (format === 6) return blake32(preimage);
  if (format === 5) return chain(preimage);
  return noFormat(format);
}
function isUorc(bytes) {
  return bytes.length >= 4 && bytes[0] === 85 && bytes[1] === 79 && bytes[2] === 82 && bytes[3] === 67;
}
function chain(preimage) {
  let c = sha256([TAG, Uint8Array.of(0)]);
  const whole = preimage.length - preimage.length % 64;
  for (let at = 0; at < whole; at += 64) c = sha256([TAG, Uint8Array.of(1), c, preimage.subarray(at, at + 64)]);
  const tail = preimage.subarray(whole);
  return sha256([TAG, Uint8Array.of(2), c, Uint8Array.of(tail.length), tail]);
}
function uleb(n) {
  const out = [];
  while (n >= 128) {
    out.push(n % 128 | 128);
    n = Math.floor(n / 128);
  }
  out.push(n);
  return Uint8Array.from(out);
}
function readUleb(bytes, at) {
  let value = 0;
  let scale = 1;
  const start = at;
  for (; ; ) {
    if (at >= bytes.length || at - start > 7) return null;
    const byte = bytes[at];
    at += 1;
    value += (byte & 127) * scale;
    scale *= 128;
    if (byte < 128) {
      if (byte === 0 && at - start > 1) return null;
      if (!Number.isSafeInteger(value)) return null;
      return [value, at];
    }
  }
}
function writeObjects(objects, format = 5) {
  const magic = format === 6 ? MAGIC_V6 : format === 5 ? MAGIC : noFormat(format);
  const header = [magic, Uint8Array.of(0, 0), uleb(objects.length)];
  for (const object of objects) header.push(uleb(object.length));
  header.push(uleb(objects.reduce((n, o) => n + o.length, 0)));
  const preimage = concat([...header, ...objects]);
  return concat([preimage, sealOf(format, preimage)]);
}
function equal(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
  return true;
}
function layout(bytes, budget = APPLICATION_BUDGET) {
  const format = formatOf(bytes);
  if (format === null) fail("archive.magic", "a holo v5 or v6 file is a UORC archive (format 2, profile 1 or 2)");
  if (bytes.length < 8 + SEAL_LENGTH) fail("archive.bounds", "UORC archive is truncated");
  const preimage = bytes.subarray(0, bytes.length - SEAL_LENGTH);
  const seal = bytes.subarray(bytes.length - SEAL_LENGTH);
  const sealed = equal(sealOf(format, preimage), seal);
  if (preimage[6] !== 0 || preimage[7] !== 0) fail("archive.bounds", "a holo is a self-contained archive whose objects are stored raw");
  let read = readUleb(preimage, 8);
  if (!read) fail("archive.bounds", "object count is not a ULEB128");
  const [count] = read;
  let at = read[1];
  if (count === 0 || count > budget.objects) fail("archive.bounds", `archive declares ${count} objects; a holo holds 1 to ${budget.objects}`);
  const lengths = [];
  let total = 0;
  for (let i = 0; i < count; i += 1) {
    read = readUleb(preimage, at);
    if (!read) fail("archive.bounds", "object length is not a ULEB128");
    total += read[0];
    if (total > budget.bytes) fail("archive.bounds", "archive exceeds the decode budget");
    lengths.push(read[0]);
    at = read[1];
  }
  read = readUleb(preimage, at);
  if (!read) fail("archive.bounds", "body length is not a ULEB128");
  const [bodyLength, start] = read;
  if (bodyLength !== total || preimage.length - start !== total) {
    fail("archive.bounds", "body length disagrees with the objects or the archive has trailing bytes");
  }
  const objects = [];
  let offset = start;
  for (const length of lengths) {
    objects.push({ offset, length, bytes: preimage.subarray(offset, offset + length) });
    offset += length;
  }
  return { format, objects, sealed, seal, preimage };
}
function readObjects(bytes, budget = APPLICATION_BUDGET) {
  const format = formatOf(bytes);
  if (format !== null && bytes.length >= SEAL_LENGTH) {
    const preimage = bytes.subarray(0, bytes.length - SEAL_LENGTH);
    if (!equal(sealOf(format, preimage), bytes.subarray(bytes.length - SEAL_LENGTH))) {
      throw new DigestMismatchError(`integrity failure: the holo was altered: its ${sealName(format)} seal does not match`, { check: "holo.integrity" });
    }
  }
  return layout(bytes, budget).objects.map((object) => object.bytes);
}
var MAGIC, MAGIC_V6, SEAL_LENGTH, APPLICATION_BUDGET, TAG, sha256, noFormat, sealName;
var init_uorc = __esm({
  "vendor/prism-code/src/uorc.mjs"() {
    init_errors();
    init_hash();
    init_hash();
    MAGIC = Uint8Array.of(85, 79, 82, 67, 2, 1);
    MAGIC_V6 = Uint8Array.of(85, 79, 82, 67, 2, 2);
    SEAL_LENGTH = 32;
    APPLICATION_BUDGET = Object.freeze({ objects: 16, bytes: 2 ** 30 });
    TAG = new TextEncoder().encode("UORC-SHA256-CHAIN-v1\0");
    sha256 = (parts) => fromHex(sha256HexSync2(concat(parts)));
    noFormat = (format) => fail("archive.version", `there is no holo format ${format}`);
    sealName = (format) => format === 6 ? "BLAKE3" : "UORC-SHA256-CHAIN-v1";
  }
});

// vendor/prism-code/src/archive.mjs
function isSourcePath(path) {
  if (typeof path !== "string" || path.length === 0 || path.length > 1024 || path.includes("\\") || /[\u0000-\u001f]/.test(path)) return false;
  const parts = path.split("/");
  if (parts.some((part) => part === "" || part === "." || part === "..")) return false;
  if (SOURCE_FILES.includes(path)) return true;
  if (parts[0] === "src" && parts.length >= 2 && path.endsWith(".lex.tex") && parts[parts.length - 1] !== ".lex.tex") return true;
  return parts[0] === "language" && parts.length >= 2;
}
function readSources(bytes) {
  let objects;
  try {
    objects = readObjects(bytes, { objects: 4097, bytes: 2 ** 28 });
  } catch (cause) {
    fail("archive.sources", `the sources object does not read: ${cause.message}`);
  }
  if (bytes[5] !== 2) fail("archive.sources", "the sources object is not a holo v6 container");
  let index;
  try {
    index = JSON.parse(decoder.decode(objects[0]));
  } catch {
    fail("archive.sources", "the sources index is not JSON");
  }
  if (canonicalJson(index) !== decoder.decode(objects[0]) || index?.schema !== SOURCES_SCHEMA || !Array.isArray(index.files) || Object.keys(index).length !== 2) {
    fail("archive.sources", `the sources index is not canonical ${SOURCES_SCHEMA}`);
  }
  if (index.files.length === 0) fail("archive.sources", "the sources index lists no file");
  if (index.files.length !== objects.length - 1) fail("archive.sources", "the sources index and the container hold different numbers of files");
  return index.files.map((file, i) => {
    if (!file || typeof file !== "object" || Object.keys(file).sort().join() !== "kappa,length,path") fail("archive.sources", `sources file ${i} is not { path, kappa, length }`);
    if (!isSourcePath(file.path)) fail("archive.sources", `sources file ${JSON.stringify(file.path)} is not a file that decides the model`);
    if (i > 0 && byBytes(index.files[i - 1].path, file.path) >= 0) fail("archive.sources", "the sources paths are not unique and sorted by their bytes");
    const content = objects[i + 1];
    if (file.kappa !== labelOf(6, content) || file.length !== content.length) fail("archive.sources", `sources file ${file.path} is not the bytes the index names`);
    return { path: file.path, bytes: content };
  });
}
function optionalRolesOf(manifest) {
  const listed = new Set(Array.isArray(manifest?.objects) ? manifest.objects.map((row) => row?.role) : []);
  return OPTIONAL_ROLES_V6.filter((role) => listed.has(role));
}
function asBytes(source) {
  if (source instanceof Uint8Array) return source;
  if (source instanceof ArrayBuffer) return new Uint8Array(source);
  if (ArrayBuffer.isView(source)) return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
  fail("archive.input", "expected bytes (Uint8Array or ArrayBuffer)");
}
function u64(view, offset) {
  const value = view.getBigUint64(offset, true);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) fail("archive.bounds", `field at ${offset} exceeds 2^53`);
  return Number(value);
}
function isLabel(bytes) {
  if (bytes.length !== LABEL_LENGTH) return false;
  for (let i = 0; i < 7; i++) if (bytes[i] !== "blake3:".charCodeAt(i)) return false;
  for (let i = 7; i < LABEL_LENGTH; i++) {
    const c = bytes[i];
    if (!(c >= 48 && c <= 57 || c >= 97 && c <= 102)) return false;
  }
  return true;
}
function parseArchive(source) {
  const bytes = asBytes(source);
  if (isUorc(bytes)) return parseArchiveV5(bytes);
  if (bytes.length < HEADER_LENGTH + FOOTER_LENGTH) fail("archive.bounds", "archive shorter than header and footer");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  if (magic !== MAGIC2) fail("archive.magic", `expected magic ${MAGIC2}, found ${JSON.stringify(magic)}`);
  const version = view.getUint16(4, true);
  if (version !== VERSION) fail("archive.version", `expected physical version ${VERSION}, found ${version}`);
  const flags = view.getUint16(6, true);
  if (flags !== 0) fail("archive.flags", `expected flags 0, found ${flags}`);
  const count = view.getUint16(8, true);
  const tableEnd = HEADER_LENGTH + count * TABLE_ENTRY_LENGTH;
  const bodyEnd = bytes.length - FOOTER_LENGTH;
  if (tableEnd > bodyEnd) fail("archive.bounds", `section table of ${count} entries overruns the archive`);
  const sections = [];
  let cursor = tableEnd;
  for (let i = 0; i < count; i++) {
    const at = HEADER_LENGTH + i * TABLE_ENTRY_LENGTH;
    const kind = u64(view, at);
    const offset = u64(view, at + 8);
    const length = u64(view, at + 16);
    if (offset !== cursor) fail("archive.bounds", `section ${i} starts at ${offset}, expected ${cursor}`);
    if (offset + length > bodyEnd) fail("archive.bounds", `section ${i} overruns the archive body`);
    sections.push({ index: i, kind, offset, length, body: bytes.subarray(offset, offset + length) });
    cursor = offset + length;
  }
  if (cursor !== bodyEnd) fail("archive.bounds", `sections end at ${cursor}, body ends at ${bodyEnd}`);
  const body = bytes.subarray(0, bodyEnd);
  const footer = blake3HexOf(bytes.subarray(bodyEnd));
  const fingerprint = blake3Hex(body);
  const labelMismatches = [];
  const text = (slice, check, what) => {
    try {
      return decoder.decode(slice);
    } catch {
      if (footer !== fingerprint) {
        throw new DigestMismatchError(`integrity failure: the holo was altered: the footer is not the BLAKE3 of the body, and ${what} is not UTF-8`, { check: "holo.integrity" });
      }
      return fail(check, `${what} is not UTF-8`);
    }
  };
  let manifest = null;
  let metadata = null;
  const extensions = [];
  const blobs = [];
  try {
    for (const section of sections) {
      const b = section.body;
      switch (section.kind) {
        case KIND.APP_MANIFEST: {
          if (b.length !== MANIFEST_LENGTH) fail("archive.manifest", `application manifest is ${b.length} bytes, expected ${MANIFEST_LENGTH}`);
          const nul = b.indexOf(0);
          if (nul !== MANIFEST_PREFIX_LENGTH - 5) fail("archive.manifest", "application manifest URI has the wrong length");
          const uri = text(b.subarray(0, nul), "archive.manifest", "the application manifest URI");
          if (uri !== APP_MANIFEST_URI) fail("archive.manifest", `application manifest URI is ${uri}`);
          const labelCount = new DataView(b.buffer, b.byteOffset + nul + 1, 4).getUint32(0, true);
          if (labelCount !== 3) fail("archive.manifest", `application manifest declares ${labelCount} labels, expected 3`);
          const labels = [];
          for (let i = 0; i < 3; i++) {
            const label2 = b.subarray(MANIFEST_PREFIX_LENGTH + i * LABEL_LENGTH, MANIFEST_PREFIX_LENGTH + (i + 1) * LABEL_LENGTH);
            if (!isLabel(label2)) fail("archive.manifest", `application manifest label ${i} is not a blake3 label`);
            labels.push(decoder.decode(label2));
          }
          const suffix = b.subarray(MANIFEST_PREFIX_LENGTH + 3 * LABEL_LENGTH);
          if (blake3HexOf(suffix) !== MANIFEST_SUFFIX_HEX) fail("archive.manifest", "application manifest layer suffix is not the Wire constant");
          if (manifest) fail("archive.manifest", "more than one application manifest");
          manifest = { uri, labels, suffix, section: section.index };
          break;
        }
        case KIND.METADATA: {
          if (metadata) fail("archive.metadata", "more than one metadata section");
          metadata = { text: text(b, "archive.metadata", `metadata section ${section.index}`), section: section.index };
          break;
        }
        case KIND.EXTENSION: {
          if (b.length < 2) fail("archive.extension", "extension shorter than its name length");
          const nameLength = b[0] | b[1] << 8;
          if (2 + nameLength > b.length) fail("archive.extension", "extension name overruns the section");
          const name = text(b.subarray(2, 2 + nameLength), "archive.extension", `the name of extension section ${section.index}`);
          const payload = b.subarray(2 + nameLength);
          extensions.push({ name, payload, text: text(payload, "archive.extension", `extension ${name}`), section: section.index });
          break;
        }
        case KIND.CONTENT_BLOB: {
          if (b.length < LABEL_LENGTH) fail("archive.blob", "content blob shorter than its label");
          const labelBytes = b.subarray(0, LABEL_LENGTH);
          if (!isLabel(labelBytes)) fail("archive.blob", `content blob ${blobs.length} has no blake3 label`);
          const label2 = decoder.decode(labelBytes);
          const content = b.subarray(LABEL_LENGTH);
          const actual = kappa(content);
          if (actual !== label2) labelMismatches.push({ section: section.index, label: label2, actual });
          blobs.push({ label: label2, content, section: section.index });
          break;
        }
        default:
          fail("archive.kind", `unknown section kind ${section.kind} at section ${section.index}`);
      }
    }
    if (!manifest) fail("archive.manifest", "no application manifest section");
  } catch (error) {
    if (footer !== fingerprint && error?.code !== DigestMismatchError.code && !(error instanceof DigestMismatchError)) {
      throw new DigestMismatchError(`integrity failure: the holo was altered: the footer is not the BLAKE3 of the body (${error.code ?? "parse"}: ${error.message})`, { check: "holo.integrity", cause: error });
    }
    throw error;
  }
  return {
    bytes,
    body,
    version,
    flags,
    sections,
    manifest,
    metadata,
    extensions,
    blobs,
    footer,
    fingerprint,
    verification: {
      footer: footer === fingerprint,
      labels: labelMismatches.length === 0,
      labelMismatches
    }
  };
}
function parseArchiveV5(bytes) {
  const { format, objects, sealed, seal, preimage } = layout(bytes);
  const kappa4 = (object) => labelOf(format, object);
  let optional = [];
  if (format === 6 && objects.length > 0) {
    try {
      optional = optionalRolesOf(JSON.parse(decoder.decode(objects[0].bytes)));
    } catch {
      optional = [];
    }
  }
  const base = ROLES_V5.length + optional.length;
  if (objects.length !== base && objects.length !== base + 1) {
    fail("archive.bounds", `a v${format} application holo holds ${base} objects, or ${base + 1} when signed; this one holds ${objects.length}`);
  }
  const roles = [...ROLES_V5, ...optional, ROLE_ATTESTATIONS];
  const sections = objects.map((object, index) => ({ index, kind: roles[index], offset: object.offset, length: object.length, body: object.bytes }));
  const text = (slice, what) => {
    try {
      return decoder.decode(slice);
    } catch {
      if (!sealed) throw new DigestMismatchError(`integrity failure: the holo was altered: its seal does not match, and ${what} is not UTF-8`, { check: "holo.integrity" });
      return fail("archive.manifest", `${what} is not UTF-8`);
    }
  };
  const manifestText = text(objects[0].bytes, "the manifest");
  let holoManifest;
  try {
    holoManifest = JSON.parse(manifestText);
  } catch (error) {
    if (!sealed) throw new DigestMismatchError("integrity failure: the holo was altered: its seal does not match", { check: "holo.integrity", cause: error });
    fail("archive.manifest", `the manifest is not JSON: ${error.message}`);
  }
  if (holoManifest?.schema !== MANIFEST_SCHEMA[format]) fail("archive.manifest", `the manifest schema is ${JSON.stringify(holoManifest?.schema)}, expected ${MANIFEST_SCHEMA[format]}`);
  const layer = (kind) => Array.isArray(holoManifest.layers) ? holoManifest.layers.find((l) => l.kind === kind) : void 0;
  const labels = [holoManifest.requires, layer("wasm")?.kappa, layer("view")?.kappa];
  const blobs = [3, 4, 5, 6, ...optional.map((_, i) => ROLES_V5.length + i)].map((index) => ({ label: kappa4(objects[index].bytes), content: objects[index].bytes, section: index }));
  const extensions = [
    { name: MODEL_EXTENSION, payload: objects[2].bytes, text: text(objects[2].bytes, "the provenance object"), section: 2 }
  ];
  if (objects.length > base) {
    const payload = objects[base].bytes;
    extensions.push({ name: "https://uor.foundation/extension/attestation-bundle/v1", payload, text: text(payload, "the attestation object"), section: base });
  }
  const metadataText = text(objects[1].bytes, "the source manifest");
  const listed = Array.isArray(holoManifest.objects) ? holoManifest.objects : [];
  const expected = [1, 3, 4, 5, 6, ...optional.map((_, i) => ROLES_V5.length + i)].map((index) => ({ role: roles[index], kappa: kappa4(objects[index].bytes), length: objects[index].length }));
  const labelMismatches = expected.filter((row, i) => listed[i]?.role !== row.role || listed[i]?.kappa !== row.kappa || listed[i]?.length !== row.length).map((row) => ({ section: roles.indexOf(row.role), label: listed.find((l) => l.role === row.role)?.kappa ?? null, actual: row.kappa }));
  if (listed.length !== expected.length) labelMismatches.push({ section: null, label: null, actual: null });
  const fingerprint = hexOf(seal);
  return {
    format,
    bytes,
    body: preimage,
    version: format,
    flags: 0,
    sections,
    manifest: { uri: MANIFEST_SCHEMA[format], labels, section: 0 },
    holoManifest,
    metadata: { text: metadataText, section: 1 },
    extensions,
    blobs,
    footer: fingerprint,
    fingerprint: sealed ? fingerprint : null,
    kappa: kappa4(bytes),
    optional,
    optionalProblem: optionalProblemOf(optional, objects, metadataText),
    verification: {
      footer: sealed,
      seal: sealed,
      labels: labelMismatches.length === 0,
      labelMismatches
    }
  };
}
function optionalProblemOf(optional, objects, metadataText) {
  const at = (role) => optional.includes(role) ? objects[ROLES_V5.length + optional.indexOf(role)].bytes : null;
  const snapshot = at("snapshot");
  if (snapshot) {
    let row;
    try {
      row = JSON.parse(metadataText)?.files?.find((file) => file.kind === SNAPSHOT_SOURCE_KIND);
    } catch {
      row = void 0;
    }
    if (!row) return `the holo carries a snapshot, and its source manifest names no ${SNAPSHOT_SOURCE_KIND}`;
    if (row.sha256 !== sha256HexSync2(snapshot)) return `the snapshot object's sha256 is not the source manifest's ${SNAPSHOT_SOURCE_KIND}`;
  }
  const sources = at("sources");
  if (sources) {
    try {
      readSources(sources);
    } catch (error) {
      return error.message;
    }
  }
  return null;
}
function blake3HexOf(bytes) {
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}
function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
function resolveArchive(parsed) {
  if (parsed.format >= 5) return resolveArchiveV5(parsed);
  const extension = (name) => parsed.extensions.find((e) => e.name === name);
  const directoryExtension = extension(DIRECTORY_EXTENSION);
  const modelExtension = extension(MODEL_EXTENSION);
  if (!directoryExtension) fail("archive.directory", `missing extension ${DIRECTORY_EXTENSION}`);
  if (!modelExtension) fail("archive.provenance", `missing extension ${MODEL_EXTENSION}`);
  const directory = JSON.parse(directoryExtension.text);
  const provenance = JSON.parse(modelExtension.text);
  const byLabel = new Map(parsed.blobs.map((b) => [b.label, b]));
  const blob = (label2, what) => {
    const found = byLabel.get(label2);
    if (!found) fail("archive.directory", `${what} ${label2} is not a content blob of this archive`);
    return found;
  };
  const layers = Array.isArray(directory.layers) ? directory.layers : [];
  const wasmLayer = layers.find((l) => l.kind === "wasm");
  const viewLayer = layers.find((l) => l.kind === "view");
  if (!wasmLayer) fail("archive.directory", "application directory has no wasm layer");
  if (!viewLayer) fail("archive.directory", "application directory has no view layer");
  if (wasmLayer.entry !== "holo_run") fail("archive.directory", `wasm layer entry is ${wasmLayer.entry}, expected holo_run`);
  if (typeof provenance.model_content_kappa !== "string") fail("archive.provenance", "model extension names no model_content_kappa");
  const guest = blob(wasmLayer.content_kappa, "wasm layer");
  const view = blob(viewLayer.content_kappa, "view layer");
  const model = blob(provenance.model_content_kappa, "model document");
  const capabilities2 = blob(directory.requires_kappa, "capability set");
  const consistent = provenance.guest_content_kappa === wasmLayer.content_kappa && parsed.manifest.labels.includes(wasmLayer.content_kappa) && parsed.manifest.labels.includes(viewLayer.content_kappa) && parsed.manifest.labels.includes(directory.requires_kappa) && parsed.manifest.uri === APP_MANIFEST_URI;
  let modelDocument;
  try {
    modelDocument = JSON.parse(decoder.decode(model.content));
  } catch (error) {
    fail("archive.model", `model document is not JSON: ${error.message}`);
  }
  return {
    directory,
    provenance,
    modelDocument,
    guest,
    view,
    model,
    capabilities: capabilities2,
    identities: {
      archiveFingerprint: parsed.fingerprint,
      footer: parsed.footer,
      guestKappa: guest.label,
      viewKappa: view.label,
      modelKappa: model.label,
      capabilitiesKappa: capabilities2.label,
      applicationKappa: provenance.application_kappa ?? null,
      verified: parsed.verification.footer && parsed.verification.labels && consistent,
      consistent
    }
  };
}
function resolveArchiveV5(parsed) {
  const manifest = parsed.holoManifest;
  const provenance = JSON.parse(parsed.extensions.find((e) => e.name === MODEL_EXTENSION).text);
  const [capabilities2, guest, view, model] = parsed.blobs;
  const wasmLayer = manifest.layers?.find((l) => l.kind === "wasm");
  const viewLayer = manifest.layers?.find((l) => l.kind === "view");
  const entry = ["hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"].includes(wasmLayer?.contract) ? "holo_step" : "holo_run";
  if (!wasmLayer || wasmLayer.entry !== entry) fail("archive.directory", `the manifest has no wasm layer entered at ${entry}`);
  if (!viewLayer) fail("archive.directory", "the manifest has no view layer");
  const applicationKappa = labelOf(parsed.format, parsed.sections[0].body);
  const consistent = canonicalJson(manifest) === decoder.decode(parsed.sections[0].body) && manifest.requires === capabilities2.label && wasmLayer.kappa === guest.label && viewLayer.kappa === view.label && (provenance.schema === PROVENANCE_SCHEMA[parsed.format] || parsed.format === 6 && provenance.schema === EVALUATOR_PROVENANCE_SCHEMA) && provenance.guest_content_kappa === guest.label && provenance.model_content_kappa === model.label && provenance.view_binding?.view_content_kappa === view.label && provenance.application_kappa === applicationKappa && canonicalJson(provenance) === parsed.extensions.find((e) => e.name === MODEL_EXTENSION).text && !parsed.optionalProblem;
  let modelDocument;
  try {
    modelDocument = JSON.parse(decoder.decode(model.content));
  } catch (error) {
    fail("archive.model", `model document is not JSON: ${error.message}`);
  }
  return {
    directory: { schema_version: parsed.format, primary_layer: 0, requires_kappa: manifest.requires, layers: manifest.layers.map((l) => ({ ...l, content_kappa: l.kappa })) },
    manifest,
    provenance,
    modelDocument,
    guest,
    view,
    model,
    capabilities: capabilities2,
    identities: {
      archiveFingerprint: parsed.fingerprint,
      footer: parsed.footer,
      archiveKappa: parsed.kappa,
      basis: manifest.basis ?? null,
      guestKappa: guest.label,
      viewKappa: view.label,
      modelKappa: model.label,
      capabilitiesKappa: capabilities2.label,
      applicationKappa,
      verified: parsed.verification.seal && parsed.verification.labels && consistent,
      consistent
    }
  };
}
var MAGIC2, VERSION, MANIFEST_SCHEMA_V5, PROVENANCE_SCHEMA_V5, MANIFEST_SCHEMA_V6, PROVENANCE_SCHEMA_V6, EVALUATOR_PROVENANCE_SCHEMA, MANIFEST_SCHEMA, OPTIONAL_ROLES_V6, SOURCES_SCHEMA, SNAPSHOT_SOURCE_KIND, SOURCE_FILES, byBytes, PROVENANCE_SCHEMA, ROLES_V5, ROLE_ATTESTATIONS, KIND, LABEL_LENGTH, FOOTER_LENGTH, HEADER_LENGTH, TABLE_ENTRY_LENGTH, DIRECTORY_EXTENSION, MODEL_EXTENSION, APP_MANIFEST_URI, MANIFEST_LENGTH, MANIFEST_PREFIX_LENGTH, MANIFEST_SUFFIX_HEX, decoder, hexOf, encoder;
var init_archive = __esm({
  "vendor/prism-code/src/archive.mjs"() {
    init_errors();
    init_hash();
    init_uorc();
    init_hash();
    MAGIC2 = "HOLO";
    VERSION = 4;
    MANIFEST_SCHEMA_V5 = "prism/holo/5";
    PROVENANCE_SCHEMA_V5 = "prismpm/model-provenance/2";
    MANIFEST_SCHEMA_V6 = "prism/holo/6";
    PROVENANCE_SCHEMA_V6 = "prismpm/model-provenance/3";
    EVALUATOR_PROVENANCE_SCHEMA = "prismpm/evaluator-provenance/1";
    MANIFEST_SCHEMA = { 5: MANIFEST_SCHEMA_V5, 6: MANIFEST_SCHEMA_V6 };
    OPTIONAL_ROLES_V6 = Object.freeze(["snapshot", "sources"]);
    SOURCES_SCHEMA = "prism/model-sources/1";
    SNAPSHOT_SOURCE_KIND = "lexlean-semantic-snapshot";
    SOURCE_FILES = Object.freeze(["prism.toml", "lexlean.toml", "lexlean.lock", "lakefile.toml", "lean-toolchain", "lake-manifest.json"]);
    byBytes = (a, b) => {
      const x = new TextEncoder().encode(a);
      const y = new TextEncoder().encode(b);
      for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
      return x.length - y.length;
    };
    PROVENANCE_SCHEMA = { 5: PROVENANCE_SCHEMA_V5, 6: PROVENANCE_SCHEMA_V6 };
    ROLES_V5 = Object.freeze(["manifest", "source-manifest", "provenance", "capabilities", "guest", "view", "model"]);
    ROLE_ATTESTATIONS = "attestations";
    KIND = Object.freeze({ APP_MANIFEST: 15, METADATA: 8, EXTENSION: 14, CONTENT_BLOB: 16 });
    LABEL_LENGTH = 71;
    FOOTER_LENGTH = 32;
    HEADER_LENGTH = 10;
    TABLE_ENTRY_LENGTH = 24;
    DIRECTORY_EXTENSION = "https://hologram.foundation/extension/application-directory/v1";
    MODEL_EXTENSION = "https://uor.foundation/extension/prismpm-model/v1";
    APP_MANIFEST_URI = "https://hologram.foundation/realization/app-manifest";
    MANIFEST_LENGTH = 356;
    MANIFEST_PREFIX_LENGTH = 57;
    MANIFEST_SUFFIX_HEX = "5200000000000000020000000008000000686f6c6f5f72756e1a000000686f6c6f6772616d3a67756573742f636f72652d7761736d4031030a000000696e6465782e68746d6c08000000706f727461626c6500000000";
    decoder = new TextDecoder("utf-8", { fatal: true });
    hexOf = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    encoder = new TextEncoder();
  }
});

// vendor/prism-code/src/attestations.mjs
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function parsedOf(source) {
  if (source && typeof source === "object" && Array.isArray(source.sections) && source.bytes instanceof Uint8Array) return source;
  return parseArchive(asBytes(source));
}
function base64Bytes(text, what) {
  if (typeof text !== "string" || !BASE642.test(text)) fail("attestation.envelope", `${what} is not base64`);
  let normal = text.replaceAll("-", "+").replaceAll("_", "/").replace(/=+$/, "");
  if (normal.length % 4 === 1) fail("attestation.envelope", `${what} has an impossible base64 length`);
  normal += "=".repeat((4 - normal.length % 4) % 4);
  const binary = atob(normal);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}
function attestationSection(source) {
  const parsed = parsedOf(source);
  const rows = parsed.extensions.filter((e) => e.name === ATTESTATION_EXTENSION);
  if (rows.length === 0) return null;
  if (rows.length > 1) fail("attestation.duplicate", `${rows.length} attestation sections, at most one is allowed`);
  const [row] = rows;
  if (row.section !== parsed.sections.length - 1) {
    fail("attestation.position", `attestation section is row ${row.section}, it must be the last row (${parsed.sections.length - 1})`);
  }
  return { section: row.section, payload: row.payload };
}
function splitLines(payload) {
  if (payload.length === 0) fail("attestation.lines", "attestation section holds no bundle");
  if (payload[payload.length - 1] !== LF) fail("attestation.lines", "the last bundle line does not end with LF");
  const lines = [];
  let start = 0;
  for (let i = 0; i < payload.length; i++) {
    if (payload[i] !== LF) continue;
    if (i === start) fail("attestation.lines", `line ${lines.length} is empty`);
    lines.push(payload.subarray(start, i));
    start = i + 1;
  }
  return lines;
}
function digestSet(digest, where, legacy) {
  if (!isObject(digest)) fail("attestation.subject", `${where} has no digest set`);
  const keys = Object.keys(digest).sort();
  if (!legacy) {
    if (keys.length !== 1 || keys[0] !== "sha256") {
      fail("attestation.subject", `${where} must carry exactly sha256, the \u03BA of the object it names (ADR-017), found ${keys.join(", ") || "none"}`);
    }
    if (typeof digest.sha256 !== "string" || !HEX64.test(digest.sha256)) fail("attestation.subject", `${where} sha256 is not 64 lowercase hex characters`);
    return { sha256: digest.sha256 };
  }
  if (keys.length !== 2 || keys[0] !== "blake3" || keys[1] !== "sha256") {
    fail("attestation.subject", `${where} must carry exactly blake3 and sha256 (ADR-015), found ${keys.join(", ") || "none"}`);
  }
  for (const key of keys) {
    if (typeof digest[key] !== "string" || !HEX64.test(digest[key])) fail("attestation.subject", `${where} ${key} is not 64 lowercase hex characters`);
  }
  return { blake3: digest.blake3, sha256: digest.sha256 };
}
function decodeBundle(line, labels = /* @__PURE__ */ new Set()) {
  const bytes = typeof line === "string" ? encoder2.encode(line) : asBytes(line);
  if (bytes.includes(LF)) fail("attestation.lines", "a bundle line contains LF; serialize each bundle on one line");
  let bundle;
  try {
    bundle = JSON.parse(decoder2.decode(bytes));
  } catch (error) {
    fail("attestation.bundle", `bundle line is not UTF-8 JSON: ${error.message}`);
  }
  if (!isObject(bundle)) fail("attestation.bundle", "bundle is not a JSON object");
  if (bundle.mediaType !== BUNDLE_MEDIA_TYPE) fail("attestation.bundle", `bundle mediaType is ${JSON.stringify(bundle.mediaType)}, expected ${BUNDLE_MEDIA_TYPE}`);
  if (!isObject(bundle.verificationMaterial)) fail("attestation.bundle", "bundle has no verificationMaterial");
  if ("messageSignature" in bundle) fail("attestation.bundle", "bundle carries a messageSignature; Prism bundles carry a DSSE envelope");
  const envelope = bundle.dsseEnvelope;
  if (!isObject(envelope)) fail("attestation.envelope", "bundle has no dsseEnvelope");
  if (envelope.payloadType !== DSSE_PAYLOAD_TYPE) fail("attestation.envelope", `DSSE payloadType is ${JSON.stringify(envelope.payloadType)}, expected ${DSSE_PAYLOAD_TYPE}`);
  if (!Array.isArray(envelope.signatures) || envelope.signatures.length === 0) fail("attestation.envelope", "DSSE envelope has no signature");
  for (const [i, signature] of envelope.signatures.entries()) {
    if (!isObject(signature)) fail("attestation.envelope", `DSSE signature ${i} is not an object`);
    base64Bytes(signature.sig, `DSSE signature ${i}`);
  }
  const payload = base64Bytes(envelope.payload, "DSSE payload");
  let statement;
  try {
    statement = JSON.parse(decoder2.decode(payload));
  } catch (error) {
    fail("attestation.statement", `DSSE payload is not UTF-8 JSON: ${error.message}`);
  }
  if (!isObject(statement) || statement._type !== STATEMENT_TYPE) fail("attestation.statement", `statement _type is not ${STATEMENT_TYPE}`);
  if (typeof statement.predicateType !== "string" || statement.predicateType.length === 0) fail("attestation.statement", "statement has no predicateType");
  if (!Array.isArray(statement.subject) || statement.subject.length === 0) fail("attestation.statement", "statement has no subject");
  const subjects = statement.subject.map((subject, i) => {
    const where = `subject ${i}`;
    if (!isObject(subject) || typeof subject.name !== "string" || subject.name.length === 0) fail("attestation.subject", `${where} has no name`);
    if (subject.name === OCI_MANIFEST_SUBJECT) {
      fail("attestation.subject", "a statement inside the holo cannot name the OCI manifest; that statement is signed at push");
    }
    const legacy = [...labels].some((label3) => label3.startsWith("blake3:"));
    const digest = digestSet(subject.digest, where, legacy);
    const label2 = legacy ? `blake3:${digest.blake3}` : `sha256:${digest.sha256}`;
    return { name: subject.name, digest, blob: labels.has(label2) ? label2 : null };
  });
  return {
    bytes,
    bundle,
    mediaType: bundle.mediaType,
    verificationMaterial: bundle.verificationMaterial,
    envelope,
    /** At least one signature is non-empty. An unsigned placeholder (#268) has one empty signature; no verifier accepts it. */
    signed: envelope.signatures.some((signature) => signature.sig !== ""),
    statement,
    predicateType: statement.predicateType,
    subjects,
    /** Every subject's blake3 equals the label of a content blob in this archive. sha256 is the verifier's check. */
    resolved: subjects.every((s) => s.blob !== null)
  };
}
function readAttestations(source) {
  const parsed = parsedOf(source);
  const row = attestationSection(parsed);
  if (!row) return [];
  const labels = new Set(parsed.blobs.map((b) => b.label));
  return splitLines(row.payload).map((line, index) => ({ index, ...decodeBundle(line, labels) }));
}
function encodeArchive(sections, { version = VERSION, flags = 0 } = {}) {
  if (sections.length > 65535) fail("archive.bounds", "more than 65535 sections");
  const tableEnd = HEADER_LENGTH + sections.length * TABLE_ENTRY_LENGTH;
  const bodyLength = sections.reduce((n, s) => n + s.body.length, tableEnd);
  const out = new Uint8Array(bodyLength + FOOTER_LENGTH);
  const view = new DataView(out.buffer);
  for (let i = 0; i < 4; i++) out[i] = MAGIC2.charCodeAt(i);
  view.setUint16(4, version, true);
  view.setUint16(6, flags, true);
  view.setUint16(8, sections.length, true);
  let offset = tableEnd;
  sections.forEach((section, i) => {
    const at = HEADER_LENGTH + i * TABLE_ENTRY_LENGTH;
    view.setBigUint64(at, BigInt(section.kind), true);
    view.setBigUint64(at + 8, BigInt(offset), true);
    view.setBigUint64(at + 16, BigInt(section.body.length), true);
    out.set(section.body, offset);
    offset += section.body.length;
  });
  out.set(blake32(out.subarray(0, bodyLength)), bodyLength);
  return out;
}
function stripAttestations(source) {
  const parsed = parsedOf(source);
  const existing = attestationSection(parsed);
  if (!existing) return parsed.bytes.slice();
  if (parsed.format >= 5) return writeObjects(parsed.sections.filter((s) => s.index !== existing.section).map((s) => s.body), parsed.format);
  const kept = parsed.sections.filter((s) => s.index !== existing.section).map(({ kind, body }) => ({ kind, body }));
  return encodeArchive(kept, { version: parsed.version, flags: parsed.flags });
}
var ATTESTATION_EXTENSION, BUNDLE_MEDIA_TYPE, STATEMENT_TYPE, DSSE_PAYLOAD_TYPE, OCI_MANIFEST_SUBJECT, encoder2, decoder2, LF, HEX64, BASE642;
var init_attestations = __esm({
  "vendor/prism-code/src/attestations.mjs"() {
    init_errors();
    init_uorc();
    init_archive();
    init_hash();
    ATTESTATION_EXTENSION = "https://uor.foundation/extension/attestation-bundle/v1";
    BUNDLE_MEDIA_TYPE = "application/vnd.dev.sigstore.bundle.v0.3+json";
    STATEMENT_TYPE = "https://in-toto.io/Statement/v1";
    DSSE_PAYLOAD_TYPE = "application/vnd.in-toto+json";
    OCI_MANIFEST_SUBJECT = "oci-manifest";
    encoder2 = new TextEncoder();
    decoder2 = new TextDecoder("utf-8", { fatal: true });
    LF = 10;
    HEX64 = /^[0-9a-f]{64}$/;
    BASE642 = /^[A-Za-z0-9+/_-]*={0,2}$/;
  }
});

// vendor/prism-code/src/view.mjs
function compareBytes(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
function decodeHoloview(bytes) {
  if (bytes.length < 8 + 2 + 4 + 4) fail("view.bounds", "HOLOVIEW shorter than its header");
  for (let i = 0; i < 8; i++) if (bytes[i] !== MAGIC3.charCodeAt(i)) fail("view.magic", "not a HOLOVIEW bundle");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const version = view.getUint16(8, false);
  if (version !== VERSION2) fail("view.version", `expected HOLOVIEW version ${VERSION2}, found ${version}`);
  let at = 10;
  const entryLength = view.getUint32(at, false);
  at += 4;
  if (at + entryLength > bytes.length) fail("view.bounds", "entry path overruns the bundle");
  const entry = decoder3.decode(bytes.subarray(at, at + entryLength));
  at += entryLength;
  const count = view.getUint32(at, false);
  at += 4;
  const files = /* @__PURE__ */ new Map();
  let previous = null;
  for (let i = 0; i < count; i++) {
    if (at + 4 > bytes.length) fail("view.bounds", `file ${i} overruns the bundle`);
    const pathLength = view.getUint32(at, false);
    at += 4;
    if (at + pathLength + 8 > bytes.length) fail("view.bounds", `file ${i} path overruns the bundle`);
    const pathBytes = bytes.subarray(at, at + pathLength);
    const path = decoder3.decode(pathBytes);
    at += pathLength;
    const length = view.getBigUint64(at, false);
    at += 8;
    if (length > BigInt(bytes.length - at)) fail("view.bounds", `file ${path} content overruns the bundle`);
    const size = Number(length);
    if (previous && compareBytes(previous, pathBytes) >= 0) fail("view.order", `file ${path} is not in strict lexical order`);
    if (files.has(path)) fail("view.order", `file ${path} appears twice`);
    files.set(path, bytes.subarray(at, at + size));
    at += size;
    previous = pathBytes;
  }
  if (at !== bytes.length) fail("view.bounds", `${bytes.length - at} trailing bytes after the last file`);
  if (!files.has(entry)) fail("view.entry", `entry ${entry} is not one of the bundled files`);
  return { entry, files };
}
var MAGIC3, VERSION2, decoder3, encoder3;
var init_view = __esm({
  "vendor/prism-code/src/view.mjs"() {
    init_errors();
    MAGIC3 = "HOLOVIEW";
    VERSION2 = 1;
    decoder3 = new TextDecoder("utf-8", { fatal: true });
    encoder3 = new TextEncoder();
  }
});

// vendor/prism-code/src/capabilities.mjs
function checkSet(name, set) {
  if (!isObject2(set)) invalid(`set ${name} must be an object`);
  for (const member of Object.keys(set)) {
    if (!MEMBERS.includes(member)) invalid(`set ${name} has an unknown member ${member}; a set has ${MEMBERS.join(", ")}`);
    const entries = set[member];
    const kind = member.slice(member.indexOf("-") + 1);
    if (!Array.isArray(entries)) invalid(`${name}.${member} must be an array`);
    for (const entry of entries) {
      if (typeof entry !== "string" || !ENTRY[kind].test(entry)) invalid(`${name}.${member} has a malformed entry ${JSON.stringify(entry)}`);
    }
    if (new Set(entries).size !== entries.length) invalid(`${name}.${member} repeats an entry`);
  }
}
function parseCapabilities(source) {
  let value = source;
  if (source instanceof Uint8Array) value = new TextDecoder("utf-8", { fatal: true }).decode(source);
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch (error) {
      invalid(`capability file is not JSON: ${error.message}`);
    }
  }
  if (!isObject2(value)) invalid("a capability file is a JSON object");
  for (const member of Object.keys(value)) {
    if (member !== "schema" && member !== "sets") invalid(`unknown member ${member}; a capability file has schema and sets`);
  }
  if (value.schema !== CAPABILITIES_SCHEMA) invalid(`schema must be ${CAPABILITIES_SCHEMA}, not ${JSON.stringify(value.schema)}`);
  if (!isObject2(value.sets)) invalid("sets must be an object of named sets");
  if (!Object.hasOwn(value.sets, DEFAULT_SET)) invalid(`sets has no ${DEFAULT_SET} set`);
  for (const [name, set] of Object.entries(value.sets)) {
    if (!SET_NAME.test(name)) invalid(`set name ${JSON.stringify(name)} must match ${SET_NAME.source}`);
    checkSet(name, set);
  }
  return Object.freeze({
    schema: value.schema,
    sets: Object.freeze(
      Object.fromEntries(Object.entries(value.sets).map(([name, set]) => [name, Object.freeze(Object.fromEntries(Object.entries(set).map(([m, e]) => [m, Object.freeze([...e])])))]))
    )
  });
}
function parseHostEntry(entry) {
  const [scheme, rest] = entry.split("://");
  const colon = rest.indexOf(":");
  return colon < 0 ? { scheme, host: rest, port: null } : { scheme, host: rest.slice(0, colon), port: rest.slice(colon + 1) };
}
function hostMatches(entry, url) {
  const e = parseHostEntry(entry);
  if (e.scheme !== "*" && e.scheme !== url.scheme) return false;
  if (e.host.startsWith("*.")) {
    if (!url.host.endsWith(e.host.slice(1))) return false;
  } else if (e.host !== "*" && e.host !== url.host) return false;
  if (e.port === "*") return true;
  if (e.port === null) return url.port === (DEFAULT_PORTS[url.scheme] ?? "");
  return e.port === url.port;
}
function requestedUrl(resource) {
  let url;
  try {
    url = new URL(resource);
  } catch {
    return null;
  }
  const scheme = url.protocol.slice(0, -1);
  if (!url.hostname) return null;
  return { scheme, host: url.hostname.toLowerCase(), port: url.port || DEFAULT_PORTS[scheme] || "" };
}
function matches(kind, entry, resource) {
  if (kind === "outbound-hosts") return hostMatches(entry, resource);
  return entry === "*" || entry === resource;
}
function grantOf(capabilities2, setName = DEFAULT_SET) {
  if (capabilities2 !== null && capabilities2 !== void 0 && !Object.hasOwn(capabilities2.sets, setName)) {
    invalid(`the capability file has no set ${setName}; it has ${Object.keys(capabilities2.sets).join(", ")}`);
  }
  const set = capabilities2 ? capabilities2.sets[setName] : {};
  const list = (member) => set[member] ?? [];
  const allows = (kind, resource) => {
    if (!CAPABILITY_KINDS.includes(kind)) fail("capabilities.kind", `unknown capability kind ${kind}; the kinds are ${CAPABILITY_KINDS.join(", ")}`);
    if (typeof resource !== "string") return false;
    const subject = kind === "outbound-hosts" ? requestedUrl(resource) : resource;
    if (subject === null) return false;
    return list(`allow-${kind}`).some((e) => matches(kind, e, subject)) && !list(`deny-${kind}`).some((e) => matches(kind, e, subject));
  };
  const name = capabilities2 ? setName : null;
  return Object.freeze({
    /** The set in force, or null when no capability file was given. */
    set: name,
    /** The members of that set (frozen), or null when no capability file was given (#283 compares the world with them). */
    members: capabilities2 ? set : null,
    allows,
    /** Throws `CapabilityDeniedError` (`capabilities.<kind>`) unless `allows(kind, resource)`. */
    assert(kind, resource) {
      if (allows(kind, resource)) return;
      throw new CapabilityDeniedError(
        name === null ? `${kind} ${JSON.stringify(resource)} is denied: no capability file grants anything` : `${kind} ${JSON.stringify(resource)} is denied by capability set ${name}`,
        { check: `capabilities.${kind}`, details: { kind, resource, set: name } }
      );
    },
    /**
     * Throws `CapabilityDeniedError` (`capabilities.import`) for a guest import
     * the grant does not link. The world `hologram:guest/core-wasm@1` lists no
     * imports, so no import names a capability kind and every import is denied.
     */
    linkImport(entry) {
      throw new CapabilityDeniedError(
        `guest import ${entry.module}.${entry.name} (${entry.kind}) is denied: the world hologram:guest/core-wasm@1 lists no imports, so no capability set can grant one`,
        { check: "capabilities.import", details: { import: { module: entry.module, name: entry.name, kind: entry.kind }, set: name } }
      );
    }
  });
}
var CAPABILITIES_SCHEMA, DEFAULT_SET, CAPABILITY_KINDS, SET_NAME, ENTRY, MEMBERS, DEFAULT_PORTS, isObject2, invalid, NO_CAPABILITIES;
var init_capabilities = __esm({
  "vendor/prism-code/src/capabilities.mjs"() {
    init_errors();
    CAPABILITIES_SCHEMA = "prism/capabilities/1";
    DEFAULT_SET = "default";
    CAPABILITY_KINDS = Object.freeze(["outbound-hosts", "key-value-stores", "variables", "providers"]);
    SET_NAME = /^[a-z][a-z0-9-]*$/;
    ENTRY = Object.freeze({
      "outbound-hosts": /^([*]|[a-z][a-z0-9+.-]*):\/\/([*]|([*][.])?[a-z0-9]([a-z0-9-]*[a-z0-9])?([.][a-z0-9]([a-z0-9-]*[a-z0-9])?)*)(:([*]|[0-9]{1,5}))?$/,
      "key-value-stores": /^([*]|[a-z0-9][a-z0-9_-]*)$/,
      variables: /^([*]|[a-z][a-z0-9_]*)$/,
      providers: /^([*]|[a-z][a-z0-9-]*)$/
    });
    MEMBERS = CAPABILITY_KINDS.flatMap((kind) => [`allow-${kind}`, `deny-${kind}`]);
    DEFAULT_PORTS = Object.freeze({ http: "80", https: "443", ws: "80", wss: "443" });
    isObject2 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    invalid = (message) => fail("capabilities.invalid", message);
    NO_CAPABILITIES = grantOf(null);
  }
});

// vendor/prism-code/src/session.mjs
function isSessionContract(contract) {
  return contract === SESSION_CONTRACT || contract === CHECKPOINT_CONTRACT;
}
function isCheckpointContract(contract) {
  return contract === CHECKPOINT_CONTRACT;
}
function readState(instance) {
  const { exports } = instance;
  const packed = BigInt.asUintN(64, exports.holo_state());
  const offset = Number(packed >> 32n);
  const length = Number(packed & 0xffffffffn);
  if (offset + length > exports.memory.buffer.byteLength) fail("core.response", `guest state ${offset}+${length} lies outside its memory`);
  return new Uint8Array(exports.memory.buffer.slice(offset, offset + length));
}
function restoreState(instance, state) {
  const { exports } = instance;
  const at = exports.holo_restore(state.length) >>> 0;
  new Uint8Array(exports.memory.buffer, at, state.length).set(state);
  return instance;
}
async function checkpointBytes(address, source, limits = {}) {
  if (typeof address !== "string" || !KAPPA.test(address)) fail("checkpoint.address", `a checkpoint is named by a BLAKE3 kappa label, not ${JSON.stringify(address)}`);
  const found = source instanceof Uint8Array ? source : await source?.get?.(address);
  if (!(found instanceof Uint8Array)) fail("checkpoint.address", `no state bytes were given for ${address}`);
  const state = Uint8Array.from(found);
  if (limits.state !== void 0 && state.length > limits.state) {
    fail("checkpoint.state", `the state of ${state.length} bytes is over the declared state maximum ${limits.state}`);
  }
  const actual = kappa(state);
  if (actual !== address) fail("checkpoint.address", `the state bytes hash to ${actual}, not ${address}`);
  return state;
}
function decodeResponses(buffer, offset, length, limits = {}) {
  if (offset + length > buffer.byteLength) fail("core.response", `guest responses ${offset}+${length} lie outside its memory`);
  const frame = new Uint8Array(buffer.slice(offset, offset + length));
  const view = new DataView(frame.buffer);
  if (frame.length < 4) fail("core.response", `the responses frame of ${frame.length} bytes has no count`);
  const count = view.getUint32(0);
  if (limits.responseCount !== void 0 && count > limits.responseCount) {
    fail("core.response", `the step returned ${count} responses, more than the declared ${limits.responseCount}`);
  }
  const responses = [];
  let at = 4;
  for (let index = 0; index < count; index++) {
    if (at + 4 > frame.length) fail("core.response", `response ${index} of ${count} has no length`);
    const size = view.getUint32(at);
    at += 4;
    if (limits.response !== void 0 && size > limits.response) {
      fail("core.response", `response ${index} has ${size} bytes, more than the declared ${limits.response}`);
    }
    if (at + size > frame.length) fail("core.response", `response ${index} runs past the end of the frame`);
    responses.push(frame.slice(at, at + size));
    at += size;
  }
  if (at !== frame.length) fail("core.response", `the responses frame has ${frame.length - at} bytes after its last response`);
  return responses;
}
function runStep(instance, request, limits = {}) {
  const { exports } = instance;
  const at = exports.holo_alloc(request.length) >>> 0;
  new Uint8Array(exports.memory.buffer, at, request.length).set(request);
  const packed = BigInt.asUintN(64, exports.holo_step(at, request.length));
  return decodeResponses(exports.memory.buffer, Number(packed >> 32n), Number(packed & 0xffffffffn), limits);
}
async function openSession({ instantiate: instantiate2, step, check = () => {
}, checkpoint = null }) {
  let instance = await instantiate2();
  let steps = 0;
  let busy = false;
  const end = () => {
    instance = null;
  };
  const dispatch = async (request) => {
    if (instance === null) fail("session.closed", `the session ended after ${steps} steps; open a new one`);
    if (busy) fail("session.busy", "a step of this session is still running; steps of one session are taken in order");
    busy = true;
    try {
      check(request);
      const responses = await step(instance, request);
      steps++;
      return responses;
    } catch (error) {
      end();
      throw error;
    } finally {
      busy = false;
    }
  };
  return Object.freeze({
    /** Take one step. Resolves to its responses, in order. */
    dispatch,
    /** Take one step and yield its responses one at a time, after the step has run. */
    async *stream(request) {
      for (const response of await dispatch(request)) yield response;
    },
    /**
     * The state after the steps taken so far, as `{ address, state }`: the BLAKE3
     * kappa label of the state bytes and a copy of them (HO-48). Only a guest of
     * the checkpoint world exports its state; any other fails `checkpoint.unsupported`.
     */
    checkpoint() {
      if (checkpoint === null) fail("checkpoint.unsupported", "only a guest of the checkpoint world hologram:guest/core-wasm@3 exports its state");
      if (instance === null) fail("session.closed", `the session ended after ${steps} steps; open a new one`);
      if (busy) fail("session.busy", "a step of this session is still running; checkpoint after it");
      const state = checkpoint(instance);
      return Object.freeze({ address: kappa(state), state });
    },
    /** End the session. Later steps fail with `session.closed`. */
    close: end,
    get closed() {
      return instance === null;
    },
    get steps() {
      return steps;
    }
  });
}
function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
async function runSessionAcceptance(sessions, open) {
  const failed = [];
  let total = 0;
  for (const [session, steps] of sessions.entries()) {
    const running = await open();
    for (const [index, expected] of steps.entries()) {
      total++;
      let actual;
      try {
        actual = await running.dispatch(expected.request);
      } catch (error) {
        failed.push({ session, index, request: expected.request, expected: expected.responses, error });
        continue;
      }
      if (actual.length !== expected.responses.length || actual.some((r, i) => !equalBytes(r, expected.responses[i]))) {
        failed.push({ session, index, request: expected.request, expected: expected.responses, actual });
      }
    }
    running.close();
  }
  return { total, passed: total - failed.length, failed };
}
var SESSION_CONTRACT, SESSION_EXPORTS, CHECKPOINT_CONTRACT, CHECKPOINT_EXPORTS, KAPPA;
var init_session = __esm({
  "vendor/prism-code/src/session.mjs"() {
    init_errors();
    init_hash();
    SESSION_CONTRACT = "hologram:guest/core-wasm@2";
    SESSION_EXPORTS = Object.freeze(["holo_alloc", "holo_step", "memory"]);
    CHECKPOINT_CONTRACT = "hologram:guest/core-wasm@3";
    CHECKPOINT_EXPORTS = Object.freeze(["holo_alloc", "holo_restore", "holo_state", "holo_step", "memory"]);
    KAPPA = /^blake3:[0-9a-f]{64}$/;
  }
});

// vendor/prism-code/src/core.mjs
async function compileGuest(wasmBytes, grant = NO_CAPABILITIES, contract = CORE_CONTRACT) {
  let module;
  try {
    module = await WebAssembly.compile(wasmBytes);
  } catch (error) {
    fail("core.compile", `guest does not compile: ${error.message}`);
  }
  for (const entry of WebAssembly.Module.imports(module)) grant.linkImport(entry);
  const exportNames = WebAssembly.Module.exports(module).map((e) => e.name).sort();
  const expected = [...REQUIRED_EXPORTS[contract] ?? REQUIRED_EXPORTS[CORE_CONTRACT]].sort();
  if (exportNames.length !== expected.length || exportNames.some((n, i) => n !== expected[i])) {
    fail("core.exports", `guest exports ${JSON.stringify(exportNames)}, expected ${JSON.stringify(expected)}`);
  }
  return module;
}
function checkRequest(request, limits = {}) {
  if (!(request instanceof Uint8Array)) fail("core.request", "request must be a Uint8Array");
  if (limits.guestAllocation !== void 0 && request.length > limits.guestAllocation) {
    fail("core.allocation", `request of ${request.length} bytes exceeds the guest allocation maximum ${limits.guestAllocation}`);
  }
}
function instantiateGuest(module, imports = {}) {
  return new WebAssembly.Instance(module, imports);
}
function runInstance(instance, request) {
  const { exports } = instance;
  const at = exports.holo_alloc(request.length) >>> 0;
  new Uint8Array(exports.memory.buffer, at, request.length).set(request);
  const packed = BigInt.asUintN(64, exports.holo_run(at, request.length));
  const offset = Number(packed >> 32n);
  const length = Number(packed & 0xffffffffn);
  if (offset + length > exports.memory.buffer.byteLength) {
    fail("core.response", `guest response ${offset}+${length} lies outside its memory`);
  }
  return new Uint8Array(exports.memory.buffer.slice(offset, offset + length));
}
function equalBytes2(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
async function runAcceptance(vectors, dispatch) {
  const failed = [];
  let index = 0;
  for (const vector of vectors) {
    let actual;
    try {
      actual = await dispatch(vector.request);
    } catch (error) {
      failed.push({ index, request: vector.request, expected: vector.response, error });
      index++;
      continue;
    }
    if (!equalBytes2(actual, vector.response)) {
      failed.push({ index, request: vector.request, expected: vector.response, actual });
    }
    index++;
  }
  return { total: vectors.length, passed: vectors.length - failed.length, failed };
}
var CORE_CONTRACT, REQUIRED_EXPORTS;
var init_core = __esm({
  "vendor/prism-code/src/core.mjs"() {
    init_errors();
    init_capabilities();
    init_session();
    CORE_CONTRACT = "hologram:guest/core-wasm@1";
    REQUIRED_EXPORTS = Object.freeze({
      [CORE_CONTRACT]: ["memory", "holo_alloc", "holo_run"],
      [SESSION_CONTRACT]: [...SESSION_EXPORTS],
      [CHECKPOINT_CONTRACT]: [...CHECKPOINT_EXPORTS]
    });
  }
});

// vendor/prism-code/src/closure.mjs
function closureStem(fileNames) {
  const wasm2 = fileNames.filter((n) => n.endsWith("_bg.wasm"));
  if (wasm2.length !== 1) fail("closure.files", `expected exactly one *_bg.wasm, found ${JSON.stringify(wasm2)}`);
  return wasm2[0].slice(0, -"_bg.wasm".length);
}
async function verifyClosure(files) {
  const names = [...files.keys()];
  for (const name of FIXED_FILES) if (!files.has(name)) fail("closure.files", `closure lacks ${name}`);
  const stem = closureStem(names);
  const glueName = `${stem}.js`;
  const wasmName = `${stem}_bg.wasm`;
  if (!files.has(glueName)) fail("closure.files", `closure lacks ${glueName}`);
  let provenance;
  try {
    provenance = JSON.parse(decoder4.decode(files.get("provenance.json")));
  } catch (error) {
    fail("closure.provenance", `provenance.json is not JSON: ${error.message}`);
  }
  if (provenance.schema !== PROVENANCE_SCHEMA2 && provenance.schema !== PROVENANCE_SCHEMA_V2) {
    fail("closure.provenance", `provenance schema is ${provenance.schema}, expected ${PROVENANCE_SCHEMA2} or ${PROVENANCE_SCHEMA_V2}`);
  }
  const checks = {
    adapter_wasm_sha256: await sha256Hex(files.get(wasmName)),
    binding_javascript_sha256: await sha256Hex(files.get(glueName))
  };
  if (files.has("view-manifest.json")) checks.view_manifest_sha256 = await sha256Hex(files.get("view-manifest.json"));
  const mismatches = [];
  for (const [field, actual] of Object.entries(checks)) {
    if (provenance[field] !== actual) mismatches.push({ field, declared: provenance[field], actual });
  }
  const unverifiable = ["model_id", "view_model_id", "generated_core_sha256", "adapter_lock_sha256"].filter(
    (f) => typeof provenance[f] === "string"
  );
  if (provenance.schema === PROVENANCE_SCHEMA_V2) {
    const listed = provenance.files && typeof provenance.files === "object" ? provenance.files : {};
    for (const name of names) {
      if (name === "provenance.json") continue;
      const actual = await sha256Hex(files.get(name));
      if (listed[name] !== actual) mismatches.push({ field: `files.${name}`, declared: listed[name], actual });
    }
    for (const name of Object.keys(listed)) if (!files.has(name)) unverifiable.push(`files.${name}`);
  }
  return { stem, glueName, wasmName, provenance, verification: { verified: mismatches.length === 0, mismatches, unverifiable } };
}
function numericRequest(text, operations) {
  const parts = text.split("	");
  if (parts.length !== 4) return { error: "malformed-request" };
  const [version, name, left, right] = parts;
  if (version !== NUMERIC_VERSION) return { error: "unsupported-version" };
  const operation = operations.find((o) => o.request_name === name);
  if (!operation) return { error: "unknown-operation" };
  const integer = /^(?:0|-?[1-9][0-9]*)$/;
  if (!integer.test(left) || !integer.test(right)) return { error: "malformed-request" };
  const min = -(2n ** 63n);
  const max = 2n ** 63n - 1n;
  for (const v of [left, right]) {
    const n = BigInt(v);
    if (n < min || n > max) return { error: "malformed-request" };
  }
  return { operation, left, right };
}
function closureDispatch(glue, { profile, model, limits }) {
  if (typeof glue.invoke_bytes === "function") {
    return (request) => {
      if (limits?.guestAllocation !== void 0 && request.length > limits.guestAllocation) {
        fail("core.allocation", `request of ${request.length} bytes exceeds the guest allocation maximum ${limits.guestAllocation}`);
      }
      const out = glue.invoke_bytes(request);
      return out instanceof Uint8Array ? out : new Uint8Array(out);
    };
  }
  if (typeof glue.calculate === "function") {
    const operations = model?.application?.view?.operations;
    if (!Array.isArray(operations)) {
      fail("closure.model", "numeric closure dispatch needs the model document (application.view.operations); pass { model }");
    }
    return (request) => {
      let text;
      try {
        text = decoder4.decode(request);
      } catch {
        return encoder4.encode(`${NUMERIC_VERSION}	error	malformed-request`);
      }
      const parsed = numericRequest(text, operations);
      if (parsed.error) return encoder4.encode(`${NUMERIC_VERSION}	error	${parsed.error}`);
      const answer = glue.calculate(parsed.operation.discriminant, parsed.left, parsed.right);
      if (answer && answer.kind === "ok") return encoder4.encode(`${NUMERIC_VERSION}	ok	${answer.value}`);
      return encoder4.encode(`${NUMERIC_VERSION}	error	${answer?.error ?? "malformed-request"}`);
    };
  }
  fail("closure.glue", `glue module exports neither invoke_bytes nor calculate (${profile ?? "unknown profile"})`);
}
function initializeGlue(glue, wasmBytes) {
  if (typeof glue.initSync === "function") {
    glue.initSync({ module: wasmBytes });
    return glue;
  }
  fail("closure.glue", "glue module has no initSync export");
}
var PROVENANCE_SCHEMA2, PROVENANCE_SCHEMA_V2, FIXED_FILES, BRAND_FILES, decoder4, encoder4, NUMERIC_VERSION;
var init_closure = __esm({
  "vendor/prism-code/src/closure.mjs"() {
    init_errors();
    init_hash();
    PROVENANCE_SCHEMA2 = "prismpm/browser-provenance/1";
    PROVENANCE_SCHEMA_V2 = "prismpm/browser-provenance/2";
    FIXED_FILES = ["index.html", "app.js", "app.css", "provenance.json"];
    BRAND_FILES = Object.freeze([
      "Archivo-SemiBold.woff2",
      "Geist-Medium.woff2",
      "Geist-Regular.woff2",
      "Geist-SemiBold.woff2",
      "GeistMono-Regular.woff2",
      "OFL-Archivo.txt",
      "OFL-Geist.txt",
      "icon-512.png",
      "icon.svg",
      "manifest.webmanifest"
    ]);
    decoder4 = new TextDecoder("utf-8", { fatal: true });
    encoder4 = new TextEncoder();
    NUMERIC_VERSION = "1";
  }
});

// vendor/prism-code/src/vendor/verify.mjs
var __vendor_assurance_levels, __vendor_spec, __vendor_blake3, __vendor_json_schema, __vendor_schemas, __sha256, __reader, __holo5, __asn1, __transparency, __level, __vendor_predicates, __statements, __world, __rego, __vendor_policies, __policy, __index, FORMAT_REVISION, ASSURANCE, POLICIES, POLICY_INPUT_SCHEMA, VerifyError, worldOf, worldPolicy, INSPECTION_SCHEMA, inspect, parsePolicy, evaluatePolicy, policyInput, verify, verifyTransparency;
var init_verify = __esm({
  "vendor/prism-code/src/vendor/verify.mjs"() {
    __vendor_assurance_levels = (() => {
      const freeze3 = Object.freeze;
      const ASSURANCE3 = freeze3({
        LEVELS: freeze3(["P0", "P1", "P2", "P3"]),
        RANK: freeze3({ P0: 0, P1: 1, P2: 2, P3: 3 }),
        /** The short name printed beside each level. */
        NAMES: freeze3({
          P0: "unverified",
          P1: "provenance",
          P2: "proof checked",
          P3: "proof, replay and world"
        }),
        /**
         * The evidence each level adds to the level below it. Every item must be
         * present and valid. `integrity` is the archive footer and every section
         * fingerprint; `world` is the declared world within the granted capabilities.
         */
        ADDS: freeze3({
          P0: freeze3([]),
          P1: freeze3(["integrity", "provenance"]),
          P2: freeze3(["proof"]),
          P3: freeze3(["replay", "world"])
        }),
        /** The predicate type whose statement carries each kind of attested evidence. */
        PREDICATES: freeze3({
          provenance: "https://slsa.dev/provenance/v1",
          proof: "https://uor.foundation/prism/proof/v1",
          replay: "https://uor.foundation/prism/replay/v1"
        }),
        /**
         * Claims reported beside the level, never rungs on it: each is on its own axis, and a policy requires it by name
         * (`require`), independent of `minimum`. Each is granted only by the check run again on the verifier's machine,
         * never from a record the holo carries. `reproved`: Lean's kernel accepted, just now, a proof of every theorem the
         * holo's snapshot states, within its declared axioms. `sources`: LexLean, run on the holo's sources, gave the
         * holo's snapshot.
         */
        CLAIMS: freeze3(["reproved", "sources"]),
        CLAIM_NAMES: freeze3({ reproved: "re-proved by the kernel", sources: "sources give the snapshot" }),
        /** The predicate type of the statement a claim's check reads: the kernel-proof statement a `reprove` re-checks. */
        CLAIM_PREDICATES: freeze3({ reproved: "https://uor.foundation/prism/kernel-proof/v1" }),
        /** The default policy: this level or above, and the declared world within the granted capabilities. */
        DEFAULT_MINIMUM: "P2",
        DEFAULT_POLICY: "default",
        /** Exit codes of `prism check`. NO_VERDICT means no verdict was reached and none is printed. */
        EXIT: freeze3({ PASSED: 0, FAILED: 1, NO_VERDICT: 2 }),
        /** The `schema` member of a verdict, and its JSON Schema. */
        VERDICT: "prism/verdict/1",
        VERDICT_SCHEMA: "schemas/verdict/verdict-v1.schema.json"
      });
      return Object.freeze({ ASSURANCE: ASSURANCE3 });
    })();
    __vendor_spec = (() => {
      const assuranceLevels = __vendor_assurance_levels;
      const freeze3 = Object.freeze;
      const FORMAT_REVISION3 = "2026-10-23";
      const MAGIC5 = "HOLO";
      const PHYSICAL_VERSION2 = 4;
      const FLAGS2 = 0;
      const HEADER_LENGTH3 = 10;
      const TABLE_ENTRY_LENGTH3 = 24;
      const SECTION_COUNT2 = 8;
      const BODY_OFFSET2 = 202;
      const FOOTER_LENGTH3 = 32;
      const SECTION_KIND2 = freeze3({ APP_MANIFEST: 15, METADATA: 8, EXTENSION: 14, CONTENT_BLOB: 16 });
      const SECTION_ORDER2 = freeze3([15, 8, 14, 14, 16, 16, 16, 16]);
      const LABEL_PREFIX2 = "blake3:";
      const LABEL_LENGTH3 = 71;
      const APP_MANIFEST2 = freeze3({
        URI: "https://hologram.foundation/realization/app-manifest",
        LENGTH: 356,
        PREFIX_LENGTH: 57,
        SUFFIX_LENGTH: 86,
        /** `wireManifestPrefix`: the URI, NUL, u32 3. */
        PREFIX_HEX: "68747470733a2f2f686f6c6f6772616d2e666f756e646174696f6e2f7265616c697a6174696f6e2f6170702d6d616e69666573740003000000",
        /** `wireManifestSuffix`. */
        SUFFIX_HEX: "5200000000000000020000000008000000686f6c6f5f72756e1a000000686f6c6f6772616d3a67756573742f636f72652d7761736d4031030a000000696e6465782e68746d6c08000000706f727461626c6500000000",
        /** The order of the three labels. */
        LABELS: freeze3(["capability-set", "guest", "view"])
      });
      const CAPABILITY_SET2 = freeze3({
        URI: "https://hologram.foundation/realization/capability-set",
        EMPTY_HEX: "68747470733a2f2f686f6c6f6772616d2e666f756e646174696f6e2f7265616c697a6174696f6e2f6361706162696c6974792d7365740000000000290000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"
      });
      const EXTENSION2 = freeze3({
        APPLICATION_DIRECTORY: "https://hologram.foundation/extension/application-directory/v1",
        PRISMPM_MODEL: "https://uor.foundation/extension/prismpm-model/v1"
      });
      const CORE_WASM2 = freeze3({
        CONTRACT: "hologram:guest/core-wasm@1",
        EXPORTS: freeze3(["holo_alloc", "holo_run", "memory"]),
        ALLOCATOR: "holo_alloc",
        ENTRY: "holo_run",
        WORLD: "worlds/core-wasm.wit"
      });
      const CORE_WASM_SESSION2 = freeze3({
        CONTRACT: "hologram:guest/core-wasm@2",
        EXPORTS: freeze3(["holo_alloc", "holo_step", "memory"]),
        ALLOCATOR: "holo_alloc",
        ENTRY: "holo_step",
        WORLD: "worlds/core-wasm-2.wit"
      });
      const CORE_WASM_CHECKPOINT2 = freeze3({
        CONTRACT: "hologram:guest/core-wasm@3",
        EXPORTS: freeze3(["holo_alloc", "holo_restore", "holo_state", "holo_step", "memory"]),
        ALLOCATOR: "holo_alloc",
        ENTRY: "holo_step",
        STATE: "holo_state",
        RESTORE: "holo_restore",
        WORLD: "worlds/core-wasm-3.wit"
      });
      const WORLDS2 = freeze3({
        [CORE_WASM2.CONTRACT]: freeze3({
          version: 1,
          package: "hologram:guest@1.0.0",
          world: "core-wasm",
          file: CORE_WASM2.WORLD,
          digest: freeze3({
            blake3: "0774a8ecbfa945a427712ee7d7ad406195b2d07492ceae15cca0067276c9ced8",
            sha256: "a566c87a359cadf98f652747f1b3574aa307ff5f652a190c6d99c350db9cf369"
          }),
          imports: freeze3([]),
          exports: freeze3([
            freeze3({ name: "holo_alloc", kind: "func", params: freeze3(["i32"]), results: freeze3(["i32"]) }),
            freeze3({ name: "holo_run", kind: "func", params: freeze3(["i32", "i32"]), results: freeze3(["i64"]) }),
            freeze3({ name: "memory", kind: "memory" })
          ])
        }),
        [CORE_WASM_SESSION2.CONTRACT]: freeze3({
          version: 1,
          package: "hologram:guest@2.0.0",
          world: "core-wasm",
          file: CORE_WASM_SESSION2.WORLD,
          digest: freeze3({
            blake3: "2e286db1e21243c244f807d7bbf21f158bac0f5c413d4e46007de7dbe9204a4d",
            sha256: "e5ee38e4f472f7616a291c83c17f272078cdf114e0106e39d71590aa1ac960f4"
          }),
          imports: freeze3([]),
          exports: freeze3([
            freeze3({ name: "holo_alloc", kind: "func", params: freeze3(["i32"]), results: freeze3(["i32"]) }),
            freeze3({ name: "holo_step", kind: "func", params: freeze3(["i32", "i32"]), results: freeze3(["i64"]) }),
            freeze3({ name: "memory", kind: "memory" })
          ])
        }),
        [CORE_WASM_CHECKPOINT2.CONTRACT]: freeze3({
          version: 1,
          package: "hologram:guest@3.0.0",
          world: "core-wasm",
          file: CORE_WASM_CHECKPOINT2.WORLD,
          digest: freeze3({
            blake3: "9f7f378fbcc5e1877352f1b0dcd5ed9d325eb9dab6b909ac07e0c8fde49357fa",
            sha256: "ff78688d4d0523ff98c8b4b9e9422abe5435242aaf97beae1dd10c06398a1c8c"
          }),
          imports: freeze3([]),
          exports: freeze3([
            freeze3({ name: "holo_alloc", kind: "func", params: freeze3(["i32"]), results: freeze3(["i32"]) }),
            freeze3({ name: "holo_restore", kind: "func", params: freeze3(["i32"]), results: freeze3(["i32"]) }),
            freeze3({ name: "holo_state", kind: "func", params: freeze3([]), results: freeze3(["i64"]) }),
            freeze3({ name: "holo_step", kind: "func", params: freeze3(["i32", "i32"]), results: freeze3(["i64"]) }),
            freeze3({ name: "memory", kind: "memory" })
          ])
        })
      });
      const HOLOVIEW2 = freeze3({
        MAGIC: "HOLOVIEW",
        VERSION: 1,
        ENTRY: "index.html",
        MAX_FILES: 4096,
        MAX_PATH_BYTES: 1024,
        MAX_FILE_BYTES: 67108864,
        MAX_TOTAL_BYTES: 268435456
      });
      const ATTESTATION2 = freeze3({
        STATEMENT_TYPE: "https://in-toto.io/Statement/v1",
        DSSE_PAYLOAD_TYPE: "application/vnd.in-toto+json",
        /** The subject name of the OCI manifest in a registry-facing statement. */
        OCI_MANIFEST_SUBJECT: "oci-manifest",
        STATEMENT_SCHEMA: "schemas/attestation/statement.schema.json",
        ENVELOPE_SCHEMA: "schemas/attestation/dsse-envelope.schema.json"
      });
      const ATTESTATION_BUNDLE2 = freeze3({
        EXTENSION: "https://uor.foundation/extension/attestation-bundle/v1",
        SECTION_KIND: 14,
        MEDIA_TYPE: "application/vnd.dev.sigstore.bundle.v0.3+json",
        /** Each bundle line ends with this byte, LF. */
        LINE_TERMINATOR: 10,
        SCHEMA: "schemas/attestation/sigstore-bundle.schema.json",
        /** The second predicate Prism stores beside `PROOF_PREDICATE_TYPE` (#268). */
        PROVENANCE_PREDICATE_TYPE: "https://slsa.dev/provenance/v1",
        /** Annotations on each bundle when pushed as an OCI referrer. */
        OCI_ANNOTATIONS: freeze3({
          CONTENT: "dev.sigstore.bundle.content",
          PREDICATE_TYPE: "dev.sigstore.bundle.predicateType"
        }),
        OCI_CONTENT: "dsse-envelope"
      });
      const OCI2 = freeze3({
        /** The artifact type of the manifest and the media type of its one layer, the whole `.holo` file. */
        HOLO_MEDIA_TYPE: "application/vnd.uor.prism.holo.v1",
        /** Every manifest's `org.opencontainers.image.created`. Fixed, so no clock enters the digest. */
        CREATED: "1970-01-01T00:00:00Z",
        ANNOTATIONS: freeze3({
          /** On the manifest: `blake3:<footer>`, the archive fingerprint. */
          FINGERPRINT: "foundation.uor.prism.holo.fingerprint",
          /** On the manifest: `application_kappa`, the identity that survives signing. */
          APPLICATION: "foundation.uor.prism.holo.application",
          /** On the layer: BLAKE3 of the same bytes as the layer's `sha256`. Not the footer. */
          BLAKE3: "foundation.uor.prism.digest.blake3"
        }),
        /** The tag a fingerprint is reachable through: this prefix and the 64 hex characters. */
        FINGERPRINT_TAG_PREFIX: "blake3-"
      });
      const FORMAT_REVISIONS3 = freeze3({
        "2026-10-23": freeze3({
          /** The holo versions that carry this revision: v4 (Holo/1), v5 (UORC, ADR-017) and v6 (UORC sealed by BLAKE3, ADR-018). */
          holoVersions: freeze3([4, 5, 6]),
          physicalVersion: PHYSICAL_VERSION2,
          flags: FLAGS2,
          sectionOrder: SECTION_ORDER2,
          appManifestUri: APP_MANIFEST2.URI,
          extensions: freeze3([EXTENSION2.APPLICATION_DIRECTORY, EXTENSION2.PRISMPM_MODEL]),
          /** The guest contracts a holo of this revision may name, in its directory and its provenance. */
          coreWasmContracts: freeze3([CORE_WASM2.CONTRACT]),
          holoviewVersion: HOLOVIEW2.VERSION,
          sourceManifestVersion: 4,
          provenanceSchema: "prismpm/model-provenance/1",
          /** The application profiles SPEC section 3 packs into a holo. /3 is a library and /4 a browser declaration. */
          modelDocumentSchemas: freeze3([
            "prismpm/model-document/1",
            "prismpm/model-document/2",
            "prismpm/model-document/5",
            "prismpm/model-document/6"
          ])
        }),
        /**
         * 2026-10-23 and the session worlds (#629, HO-47): a holo may also name the
         * session or the checkpoint contract, whose wasm layer is entered at
         * `holo_step`, and pack the binary application document (#630). Every v5
         * archive of 2026-10-23 is an archive of this revision too; a reader names
         * the first revision an archive matches, so those keep their date.
         */
        "2026-11-18": freeze3({
          /** Holo v5 and v6 only: a v4 application manifest is a fixed 356-byte suffix naming @1 and holo_run. */
          holoVersions: freeze3([5, 6]),
          physicalVersion: PHYSICAL_VERSION2,
          flags: FLAGS2,
          sectionOrder: SECTION_ORDER2,
          appManifestUri: APP_MANIFEST2.URI,
          extensions: freeze3([EXTENSION2.APPLICATION_DIRECTORY, EXTENSION2.PRISMPM_MODEL]),
          coreWasmContracts: freeze3([CORE_WASM2.CONTRACT, CORE_WASM_SESSION2.CONTRACT, CORE_WASM_CHECKPOINT2.CONTRACT]),
          holoviewVersion: HOLOVIEW2.VERSION,
          sourceManifestVersion: 4,
          provenanceSchema: "prismpm/model-provenance/1",
          modelDocumentSchemas: freeze3([
            "prismpm/model-document/1",
            "prismpm/model-document/2",
            "prismpm/model-document/5",
            "prismpm/model-document/6",
            "prismpm/model-document/9"
          ])
        })
      });
      const HOLO_V52 = freeze3({
        /** "UORC", format 2, profile 1, scope 0 (self-contained), representation 0 (raw). */
        MAGIC_HEX: "554f52430201",
        MANIFEST_SCHEMA: "prism/holo/5",
        PROVENANCE_SCHEMA: "prismpm/model-provenance/2",
        /** The objects in archive order; `attestations` follows only when the holo is signed. */
        ROLES: freeze3(["manifest", "source-manifest", "provenance", "capabilities", "guest", "view", "model"]),
        ROLE_ATTESTATIONS: "attestations",
        KAPPA_PREFIX: "sha256:"
      });
      const HOLO_V62 = freeze3({
        /** "UORC", format 2, profile 2, scope 0 (self-contained), representation 0 (raw). */
        MAGIC_HEX: "554f52430202",
        MANIFEST_SCHEMA: "prism/holo/6",
        PROVENANCE_SCHEMA: "prismpm/model-provenance/3",
        /**
         * The provenance of a holo built with nothing compiled, whose guest is the evaluator guest with the model's
         * program: it names what built it, since such a build has none of the SDK image's crates, commits or manifests.
         * A holo with this provenance has the source manifest of `HOLO_SCHEMAS.EVALUATOR_SOURCE_MANIFEST`. A reader
         * accepts either provenance in a holo v6, and checks each document against its own schema.
         */
        EVALUATOR_PROVENANCE_SCHEMA: "prismpm/evaluator-provenance/1",
        ROLES: HOLO_V52.ROLES,
        /**
         * The optional objects after `model`, in this order, each present only when the manifest's `objects` rows list
         * it: the model's LexLean semantic snapshot, and its sources. The attestations object, when any statement is
         * present, comes after them, always last. A reader takes the layout from the manifest's rows, not the count.
         */
        OPTIONAL_ROLES: freeze3(["snapshot", "sources"]),
        ROLE_ATTESTATIONS: "attestations",
        KAPPA_PREFIX: "blake3:",
        /** The source manifest's row that names the snapshot; its sha256 must equal the snapshot object's. */
        SNAPSHOT_SOURCE_KIND: "lexlean-semantic-snapshot",
        /**
         * The sources object: a nested holo v6 container (same magic, BLAKE3 seal) whose object 0 is the canonical JSON
         * index `{ schema, files: [{ path, kappa, length }] }`, paths unique and sorted by their bytes, and whose objects
         * 1..n are the files' bytes in index order. Only the files that decide the model, as `PATHS` states them; a
         * project file outside them is left out by a writer and refused by a reader. An empty index is not a sources object.
         */
        SOURCES: freeze3({
          SCHEMA: "prism/model-sources/1",
          /** Exact paths and path patterns, forward-slashed: `**` is any number of path segments, `*` any part of one. */
          PATHS: freeze3(["prism.toml", "lexlean.toml", "lexlean.lock", "lakefile.toml", "lean-toolchain", "lake-manifest.json", "src/**/*.lex.tex", "language/**"])
        })
      });
      const PROVENANCE2 = freeze3({
        /** The predicate type of the statement. Standard SLSA v1, not a Prism URI. */
        PREDICATE_TYPE: "https://slsa.dev/provenance/v1",
        /** The build type of a holo built by `prismpm build`. The URL names the document that defines the members below. */
        BUILD_TYPE: "https://uor.foundation/prism/holo-build/v1",
        /** JSON Schema of the predicate member of the statement. */
        SCHEMA: "schemas/attestation/provenance-v1.schema.json",
        /** `min` is the default and is always written; `max` is opt-in because it records build arguments. */
        MODES: freeze3({ MIN: "min", MAX: "max" }),
        DEFAULT_MODE: "min",
        /** The command line flags of `prismpm build`. `--no-provenance` is documented as unsafe. */
        FLAGS: freeze3({ MODE: "--provenance", DISABLE: "--no-provenance" }),
        /** The subjects of the statement: the four content blobs, in this order, with the build-manifest path that names each. */
        SUBJECTS: freeze3({
          GUEST: "core-wasm/<cargo_name with - as _>_core_wasm.wasm",
          VIEW: "view/hologram/view.holoview",
          MODEL: "model.prism.json",
          CAPABILITIES: "application/capability-request.bin"
        }),
        /** The `uri` of each resolved dependency row that is not an OCI reference, and the `mediaType` of the lock row. */
        DEPENDENCIES: freeze3({
          LOCK: "urn:prismpm:sdk-lock",
          STANDARDS_LOCK: "urn:prismpm:standards-lock",
          TOOLCHAIN: "urn:prismpm:toolchain:",
          GENERATOR: "urn:prismpm:generator:",
          LOCK_MEDIA_TYPES: freeze3({
            "prismpm/sdk-lock/2": "application/vnd.prismpm.sdk-lock.v2+json",
            "prismpm/sdk-lock/3": "application/vnd.prismpm.sdk-lock.v3+json"
          })
        }),
        /**
         * An unsigned statement is stored as a bundle whose envelope carries one
         * signature with an empty `sig` and whose verification material is an empty
         * `publicKey`. No verifier accepts it; `prism attest` replaces it.
         */
        UNSIGNED: freeze3({ SIGNATURE: "" })
      });
      const POLICY2 = freeze3({
        INPUT: "prism/policy-input/1",
        INPUT_SCHEMA: "schemas/policy/policy-input-v1.schema.json",
        LANGUAGE: "rego",
        PACKAGE: "prism.policy",
        SHIPPED: freeze3({
          default: "policies/default.rego",
          "pure-only": "policies/pure-only.rego",
          "provenance-only": "policies/provenance-only.rego"
        })
      });
      const ASSURANCE3 = assuranceLevels.ASSURANCE;
      const SCHEMAS = freeze3({
        "prismpm/evaluator-provenance/1": "schemas/documents/evaluator-provenance-v1.schema.json",
        "prismpm/model-document/1": "schemas/documents/model-document-v1.schema.json",
        "prismpm/model-document/2": "schemas/documents/model-document-v2.schema.json",
        "prismpm/model-document/5": "schemas/documents/model-document-v5.schema.json",
        "prismpm/model-document/6": "schemas/documents/model-document-v6.schema.json",
        "prismpm/model-document/9": "schemas/documents/model-document-v9.schema.json",
        "prismpm/model-provenance/1": "schemas/documents/model-provenance-v1.schema.json",
        "prismpm/model-provenance/2": "schemas/documents/model-provenance-v2.schema.json",
        "prismpm/model-provenance/3": "schemas/documents/model-provenance-v3.schema.json"
      });
      const HOLO_SCHEMAS = freeze3({
        "ARCHIVE": "schemas/holo/archive.schema.json",
        "APP_MANIFEST": "schemas/holo/app-manifest.schema.json",
        "SOURCE_MANIFEST": "schemas/holo/source-manifest.schema.json",
        "EVALUATOR_SOURCE_MANIFEST": "schemas/holo/evaluator-source-manifest.schema.json",
        "APPLICATION_DIRECTORY": "schemas/holo/application-directory.schema.json"
      });
      return Object.freeze({ FORMAT_REVISION: FORMAT_REVISION3, MAGIC: MAGIC5, PHYSICAL_VERSION: PHYSICAL_VERSION2, FLAGS: FLAGS2, HEADER_LENGTH: HEADER_LENGTH3, TABLE_ENTRY_LENGTH: TABLE_ENTRY_LENGTH3, SECTION_COUNT: SECTION_COUNT2, BODY_OFFSET: BODY_OFFSET2, FOOTER_LENGTH: FOOTER_LENGTH3, SECTION_KIND: SECTION_KIND2, SECTION_ORDER: SECTION_ORDER2, LABEL_PREFIX: LABEL_PREFIX2, LABEL_LENGTH: LABEL_LENGTH3, APP_MANIFEST: APP_MANIFEST2, CAPABILITY_SET: CAPABILITY_SET2, EXTENSION: EXTENSION2, CORE_WASM: CORE_WASM2, CORE_WASM_SESSION: CORE_WASM_SESSION2, CORE_WASM_CHECKPOINT: CORE_WASM_CHECKPOINT2, WORLDS: WORLDS2, HOLOVIEW: HOLOVIEW2, ATTESTATION: ATTESTATION2, ATTESTATION_BUNDLE: ATTESTATION_BUNDLE2, OCI: OCI2, FORMAT_REVISIONS: FORMAT_REVISIONS3, HOLO_V5: HOLO_V52, HOLO_V6: HOLO_V62, PROVENANCE: PROVENANCE2, POLICY: POLICY2, ASSURANCE: ASSURANCE3, SCHEMAS, HOLO_SCHEMAS });
    })();
    __vendor_blake3 = (() => {
      const IV2 = new Uint32Array([
        1779033703,
        3144134277,
        1013904242,
        2773480762,
        1359893119,
        2600822924,
        528734635,
        1541459225
      ]);
      const MSG_PERMUTATION2 = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
      const SCHEDULE2 = (() => {
        const rows = [[...Array(16).keys()]];
        for (let round = 1; round < 7; round++) rows.push(MSG_PERMUTATION2.map((from) => rows[round - 1][from]));
        return Uint8Array.from(rows.flat());
      })();
      const BLOCK_LEN2 = 64;
      const BLOCKS_IN_CHUNK2 = 16;
      const CHUNK_START2 = 1;
      const CHUNK_END2 = 2;
      const PARENT2 = 4;
      const ROOT2 = 8;
      const TWO_322 = 4294967296;
      function compress2(cv, cvAt, m, counterLow, counterHigh, blockLen, flags, out, outAt, wide) {
        let s0 = cv[cvAt + 0] | 0;
        let s1 = cv[cvAt + 1] | 0;
        let s2 = cv[cvAt + 2] | 0;
        let s3 = cv[cvAt + 3] | 0;
        let s4 = cv[cvAt + 4] | 0;
        let s5 = cv[cvAt + 5] | 0;
        let s6 = cv[cvAt + 6] | 0;
        let s7 = cv[cvAt + 7] | 0;
        let s8 = IV2[0] | 0;
        let s9 = IV2[1] | 0;
        let s10 = IV2[2] | 0;
        let s11 = IV2[3] | 0;
        let s12 = counterLow | 0;
        let s13 = counterHigh | 0;
        let s14 = blockLen | 0;
        let s15 = flags | 0;
        for (let at = 0; at < 112; at += 16) {
          s0 = s0 + s4 + m[SCHEDULE2[at + 0]] | 0;
          s12 ^= s0;
          s12 = s12 >>> 16 | s12 << 16;
          s8 = s8 + s12 | 0;
          s4 ^= s8;
          s4 = s4 >>> 12 | s4 << 20;
          s0 = s0 + s4 + m[SCHEDULE2[at + 1]] | 0;
          s12 ^= s0;
          s12 = s12 >>> 8 | s12 << 24;
          s8 = s8 + s12 | 0;
          s4 ^= s8;
          s4 = s4 >>> 7 | s4 << 25;
          s1 = s1 + s5 + m[SCHEDULE2[at + 2]] | 0;
          s13 ^= s1;
          s13 = s13 >>> 16 | s13 << 16;
          s9 = s9 + s13 | 0;
          s5 ^= s9;
          s5 = s5 >>> 12 | s5 << 20;
          s1 = s1 + s5 + m[SCHEDULE2[at + 3]] | 0;
          s13 ^= s1;
          s13 = s13 >>> 8 | s13 << 24;
          s9 = s9 + s13 | 0;
          s5 ^= s9;
          s5 = s5 >>> 7 | s5 << 25;
          s2 = s2 + s6 + m[SCHEDULE2[at + 4]] | 0;
          s14 ^= s2;
          s14 = s14 >>> 16 | s14 << 16;
          s10 = s10 + s14 | 0;
          s6 ^= s10;
          s6 = s6 >>> 12 | s6 << 20;
          s2 = s2 + s6 + m[SCHEDULE2[at + 5]] | 0;
          s14 ^= s2;
          s14 = s14 >>> 8 | s14 << 24;
          s10 = s10 + s14 | 0;
          s6 ^= s10;
          s6 = s6 >>> 7 | s6 << 25;
          s3 = s3 + s7 + m[SCHEDULE2[at + 6]] | 0;
          s15 ^= s3;
          s15 = s15 >>> 16 | s15 << 16;
          s11 = s11 + s15 | 0;
          s7 ^= s11;
          s7 = s7 >>> 12 | s7 << 20;
          s3 = s3 + s7 + m[SCHEDULE2[at + 7]] | 0;
          s15 ^= s3;
          s15 = s15 >>> 8 | s15 << 24;
          s11 = s11 + s15 | 0;
          s7 ^= s11;
          s7 = s7 >>> 7 | s7 << 25;
          s0 = s0 + s5 + m[SCHEDULE2[at + 8]] | 0;
          s15 ^= s0;
          s15 = s15 >>> 16 | s15 << 16;
          s10 = s10 + s15 | 0;
          s5 ^= s10;
          s5 = s5 >>> 12 | s5 << 20;
          s0 = s0 + s5 + m[SCHEDULE2[at + 9]] | 0;
          s15 ^= s0;
          s15 = s15 >>> 8 | s15 << 24;
          s10 = s10 + s15 | 0;
          s5 ^= s10;
          s5 = s5 >>> 7 | s5 << 25;
          s1 = s1 + s6 + m[SCHEDULE2[at + 10]] | 0;
          s12 ^= s1;
          s12 = s12 >>> 16 | s12 << 16;
          s11 = s11 + s12 | 0;
          s6 ^= s11;
          s6 = s6 >>> 12 | s6 << 20;
          s1 = s1 + s6 + m[SCHEDULE2[at + 11]] | 0;
          s12 ^= s1;
          s12 = s12 >>> 8 | s12 << 24;
          s11 = s11 + s12 | 0;
          s6 ^= s11;
          s6 = s6 >>> 7 | s6 << 25;
          s2 = s2 + s7 + m[SCHEDULE2[at + 12]] | 0;
          s13 ^= s2;
          s13 = s13 >>> 16 | s13 << 16;
          s8 = s8 + s13 | 0;
          s7 ^= s8;
          s7 = s7 >>> 12 | s7 << 20;
          s2 = s2 + s7 + m[SCHEDULE2[at + 13]] | 0;
          s13 ^= s2;
          s13 = s13 >>> 8 | s13 << 24;
          s8 = s8 + s13 | 0;
          s7 ^= s8;
          s7 = s7 >>> 7 | s7 << 25;
          s3 = s3 + s4 + m[SCHEDULE2[at + 14]] | 0;
          s14 ^= s3;
          s14 = s14 >>> 16 | s14 << 16;
          s9 = s9 + s14 | 0;
          s4 ^= s9;
          s4 = s4 >>> 12 | s4 << 20;
          s3 = s3 + s4 + m[SCHEDULE2[at + 15]] | 0;
          s14 ^= s3;
          s14 = s14 >>> 8 | s14 << 24;
          s9 = s9 + s14 | 0;
          s4 ^= s9;
          s4 = s4 >>> 7 | s4 << 25;
        }
        if (wide) {
          out[outAt + 8] = s8 ^ cv[cvAt + 0];
          out[outAt + 9] = s9 ^ cv[cvAt + 1];
          out[outAt + 10] = s10 ^ cv[cvAt + 2];
          out[outAt + 11] = s11 ^ cv[cvAt + 3];
          out[outAt + 12] = s12 ^ cv[cvAt + 4];
          out[outAt + 13] = s13 ^ cv[cvAt + 5];
          out[outAt + 14] = s14 ^ cv[cvAt + 6];
          out[outAt + 15] = s15 ^ cv[cvAt + 7];
        }
        out[outAt + 0] = s0 ^ s8;
        out[outAt + 1] = s1 ^ s9;
        out[outAt + 2] = s2 ^ s10;
        out[outAt + 3] = s3 ^ s11;
        out[outAt + 4] = s4 ^ s12;
        out[outAt + 5] = s5 ^ s13;
        out[outAt + 6] = s6 ^ s14;
        out[outAt + 7] = s7 ^ s15;
      }
      function loadBlock2(m, bytes, at) {
        for (let i = 0, o = at; i < 16; i++, o += 4) m[i] = bytes[o] | bytes[o + 1] << 8 | bytes[o + 2] << 16 | bytes[o + 3] << 24;
      }
      class Blake32 {
        constructor() {
          this.cv = Uint32Array.from(IV2);
          this.blocks = 0;
          this.chunks = 0;
          this.block = new Uint8Array(BLOCK_LEN2);
          this.blockLen = 0;
          this.stack = new Uint32Array(8 * 54);
          this.depth = 0;
          this.m = new Uint32Array(16);
          this.pair = new Uint32Array(16);
          this.top = new Uint32Array(8);
        }
        /** Compress the block at `bytes[at..]`, which more input follows. */
        full(bytes, at) {
          const m = this.m;
          loadBlock2(m, bytes, at);
          const low = this.chunks >>> 0;
          const high = this.chunks / TWO_322 >>> 0;
          const start = this.blocks === 0 ? CHUNK_START2 : 0;
          if (this.blocks < BLOCKS_IN_CHUNK2 - 1) {
            compress2(this.cv, 0, m, low, high, BLOCK_LEN2, start, this.cv, 0, false);
            this.blocks++;
            return;
          }
          const top = this.top;
          compress2(this.cv, 0, m, low, high, BLOCK_LEN2, start | CHUNK_END2, top, 0, false);
          const pair = this.pair;
          for (let total = this.chunks + 1; total % 2 === 0; total /= 2) {
            this.depth--;
            pair.set(this.stack.subarray(this.depth * 8, this.depth * 8 + 8), 0);
            pair.set(top, 8);
            compress2(IV2, 0, pair, 0, 0, BLOCK_LEN2, PARENT2, top, 0, false);
          }
          this.stack.set(top, this.depth * 8);
          this.depth++;
          this.cv.set(IV2);
          this.blocks = 0;
          this.chunks++;
        }
        update(input) {
          const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
          const end = bytes.length;
          let at = 0;
          while (at < end) {
            if (this.blockLen === BLOCK_LEN2) {
              this.full(this.block, 0);
              this.blockLen = 0;
            }
            if (this.blockLen === 0) for (; end - at > BLOCK_LEN2; at += BLOCK_LEN2) this.full(bytes, at);
            const take = Math.min(BLOCK_LEN2 - this.blockLen, end - at);
            this.block.set(bytes.subarray(at, at + take), this.blockLen);
            this.blockLen += take;
            at += take;
          }
          return this;
        }
        /** The digest of what was read so far. Reading may go on after it. */
        digest(length = 32) {
          const last = new Uint8Array(BLOCK_LEN2);
          last.set(this.block.subarray(0, this.blockLen));
          const m = new Uint32Array(16);
          loadBlock2(m, last, 0);
          let cv = Uint32Array.from(this.cv);
          let low = this.chunks >>> 0;
          let high = this.chunks / TWO_322 >>> 0;
          let blockLen = this.blockLen;
          let flags = (this.blocks === 0 ? CHUNK_START2 : 0) | CHUNK_END2;
          for (let d = this.depth - 1; d >= 0; d--) {
            const right = new Uint32Array(8);
            compress2(cv, 0, m, low, high, blockLen, flags, right, 0, false);
            m.set(this.stack.subarray(d * 8, d * 8 + 8), 0);
            m.set(right, 8);
            cv = IV2;
            low = 0;
            high = 0;
            blockLen = BLOCK_LEN2;
            flags = PARENT2;
          }
          const out = new Uint8Array(length);
          const words = new Uint32Array(16);
          for (let written = 0, block = 0; written < length; block++) {
            compress2(cv, 0, m, block >>> 0, block / TWO_322 >>> 0, blockLen, flags | ROOT2, words, 0, true);
            for (let i = 0; i < 16 && written < length; i++) {
              const w = words[i];
              for (let b = 0; b < 4 && written < length; b++) out[written++] = w >>> 8 * b & 255;
            }
          }
          return out;
        }
      }
      function blake33(bytes, length = 32) {
        return new Blake32().update(bytes).digest(length);
      }
      const HEX3 = Array.from({ length: 256 }, (_, b) => b.toString(16).padStart(2, "0"));
      function toHex3(bytes) {
        let s = "";
        for (const b of bytes) s += HEX3[b];
        return s;
      }
      function blake3Hex2(bytes) {
        return toHex3(blake33(bytes));
      }
      function kappa4(bytes) {
        return `blake3:${blake3Hex2(bytes)}`;
      }
      return Object.freeze({ Blake3: Blake32, blake3: blake33, toHex: toHex3, blake3Hex: blake3Hex2, kappa: kappa4 });
    })();
    __vendor_json_schema = (() => {
      const ANNOTATIONS = /* @__PURE__ */ new Set(["$schema", "$id", "$comment", "title", "description", "format", "$defs"]);
      const ASSERTIONS = /* @__PURE__ */ new Set([
        "$ref",
        "type",
        "const",
        "enum",
        "properties",
        "required",
        "additionalProperties",
        "minProperties",
        "propertyNames",
        "items",
        "prefixItems",
        "minItems",
        "maxItems",
        "uniqueItems",
        "minLength",
        "maxLength",
        "pattern",
        "minimum",
        "maximum",
        "multipleOf",
        "not",
        "oneOf",
        "anyOf",
        "allOf"
      ]);
      function canonical2(value) {
        if (Array.isArray(value)) return `[${value.map(canonical2).join(",")}]`;
        if (value !== null && typeof value === "object") {
          return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical2(value[k])}`).join(",")}}`;
        }
        return JSON.stringify(value);
      }
      function typeOf(value) {
        if (value === null) return "null";
        if (Array.isArray(value)) return "array";
        if (typeof value === "number") return Number.isInteger(value) ? "integer" : "number";
        return typeof value;
      }
      function matchesType(value, type) {
        const actual = typeOf(value);
        return actual === type || type === "number" && actual === "integer";
      }
      const patterns = /* @__PURE__ */ new Map();
      function regex(source) {
        let compiled = patterns.get(source);
        if (!compiled) {
          compiled = new RegExp(source, "u");
          patterns.set(source, compiled);
        }
        return compiled;
      }
      function assertSupported(schema, at = "#") {
        if (typeof schema === "boolean") return;
        for (const [key, value] of Object.entries(schema)) {
          if (!ANNOTATIONS.has(key) && !ASSERTIONS.has(key)) throw new Error(`unsupported keyword ${key} at ${at}`);
          if (key === "properties" || key === "$defs") {
            for (const [name, sub] of Object.entries(value)) assertSupported(sub, `${at}/${key}/${name}`);
          } else if (key === "prefixItems" || key === "oneOf" || key === "anyOf" || key === "allOf") {
            value.forEach((sub, i) => assertSupported(sub, `${at}/${key}/${i}`));
          } else if (key === "items" || key === "not" || key === "additionalProperties" || key === "propertyNames") {
            assertSupported(value, `${at}/${key}`);
          }
        }
      }
      function validate(root, value) {
        assertSupported(root);
        const errors2 = [];
        check(root, root, value, "$", errors2);
        return errors2;
      }
      function check(root, schema, value, path, errors2) {
        if (schema === true) return;
        if (schema === false) {
          errors2.push({ path, message: "no value is allowed here" });
          return;
        }
        const fail4 = (message) => errors2.push({ path, message });
        if (schema.$ref !== void 0) {
          const match = /^#\/\$defs\/([^/]+)$/.exec(schema.$ref);
          if (!match || !root.$defs || !(match[1] in root.$defs)) throw new Error(`unresolvable $ref ${schema.$ref}`);
          check(root, root.$defs[match[1]], value, path, errors2);
        }
        if (schema.type !== void 0) {
          const types = Array.isArray(schema.type) ? schema.type : [schema.type];
          if (!types.some((t) => matchesType(value, t))) {
            fail4(`expected ${types.join(" or ")}, found ${typeOf(value)}`);
            return;
          }
        }
        if ("const" in schema && canonical2(value) !== canonical2(schema.const)) fail4(`expected ${canonical2(schema.const)}`);
        if (schema.enum !== void 0 && !schema.enum.some((e) => canonical2(e) === canonical2(value))) {
          fail4(`expected one of ${canonical2(schema.enum)}`);
        }
        if (typeof value === "string") {
          const length = [...value].length;
          if (schema.minLength !== void 0 && length < schema.minLength) fail4(`shorter than ${schema.minLength}`);
          if (schema.maxLength !== void 0 && length > schema.maxLength) fail4(`longer than ${schema.maxLength}`);
          if (schema.pattern !== void 0 && !regex(schema.pattern).test(value)) fail4(`does not match ${schema.pattern}`);
        }
        if (typeof value === "number") {
          if (schema.minimum !== void 0 && value < schema.minimum) fail4(`below ${schema.minimum}`);
          if (schema.maximum !== void 0 && value > schema.maximum) fail4(`above ${schema.maximum}`);
          if (schema.multipleOf !== void 0 && value % schema.multipleOf !== 0) fail4(`not a multiple of ${schema.multipleOf}`);
        }
        if (Array.isArray(value)) {
          if (schema.minItems !== void 0 && value.length < schema.minItems) fail4(`fewer than ${schema.minItems} items`);
          if (schema.maxItems !== void 0 && value.length > schema.maxItems) fail4(`more than ${schema.maxItems} items`);
          if (schema.uniqueItems === true && new Set(value.map(canonical2)).size !== value.length) fail4("items are not unique");
          const prefix = schema.prefixItems ?? [];
          value.forEach((item, i) => {
            if (i < prefix.length) check(root, prefix[i], item, `${path}[${i}]`, errors2);
            else if (schema.items !== void 0) check(root, schema.items, item, `${path}[${i}]`, errors2);
          });
        }
        if (value !== null && typeof value === "object" && !Array.isArray(value)) {
          const keys = Object.keys(value);
          if (schema.minProperties !== void 0 && keys.length < schema.minProperties) fail4(`fewer than ${schema.minProperties} members`);
          for (const name of schema.required ?? []) if (!(name in value)) fail4(`missing member ${name}`);
          if (schema.propertyNames !== void 0) for (const key of keys) check(root, schema.propertyNames, key, `${path}{${key}}`, errors2);
          const properties = schema.properties ?? {};
          for (const key of keys) {
            if (key in properties) check(root, properties[key], value[key], `${path}.${key}`, errors2);
            else if (schema.additionalProperties !== void 0) check(root, schema.additionalProperties, value[key], `${path}.${key}`, errors2);
          }
        }
        if (schema.not !== void 0 && validateBranch(root, schema.not, value)) fail4("matches a schema it must not match");
        if (schema.allOf !== void 0) for (const sub of schema.allOf) check(root, sub, value, path, errors2);
        if (schema.anyOf !== void 0 && !schema.anyOf.some((sub) => validateBranch(root, sub, value))) fail4("matches no anyOf branch");
        if (schema.oneOf !== void 0) {
          const count = schema.oneOf.filter((sub) => validateBranch(root, sub, value)).length;
          if (count !== 1) fail4(`matches ${count} oneOf branches, expected exactly 1`);
        }
      }
      function validateBranch(root, schema, value) {
        const errors2 = [];
        check(root, schema, value, "$", errors2);
        return errors2.length === 0;
      }
      return Object.freeze({ assertSupported, validate });
    })();
    __vendor_schemas = (() => {
      const SCHEMA_FILES = Object.freeze({
        "schemas/documents/evaluator-provenance-v1.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prismpm/evaluator-provenance/1", "title": "EvaluatorProvenance", "description": "Object 2 of a holo v6 (ADR-018) that prism-code built with nothing compiled: its guest is the evaluator guest with the model's program, not Rust compiled from Lean's export. It names the same objects as the model provenance (prismpm/model-provenance/3) under the same member names, and in place of the SDK image's crates, commits and manifests, which such a build has none of, it names what built it. Every kappa is a blake3: label over the bytes it names; LexLean's ids are kept as LexLean writes them.", "type": "object", "additionalProperties": false, "required": ["application_kappa", "builder", "cargo_name", "cargo_version", "compiler_semantics_id", "core_wasm_contract", "guest_content_kappa", "model_content_kappa", "model_id", "schema", "semantic_id", "source_id", "view_binding"], "properties": { "application_kappa": { "description": "The kappa of the holo's manifest object.", "$ref": "#/$defs/Label" }, "builder": { "description": "What built the holo, and what it built: the evaluator guest it started from, the guest it linked the model's program into, the model document and the view it wrote, and the semantic snapshot it read when LexLean gave its bytes.", "type": "object", "additionalProperties": false, "required": ["evaluator_guest", "guest", "model", "name", "vectors", "view"], "properties": { "evaluator_guest": { "$ref": "#/$defs/Label" }, "guest": { "$ref": "#/$defs/Label" }, "model": { "$ref": "#/$defs/Label" }, "name": { "description": "The builder and its revision.", "const": "prism-code/evaluator-guest/1" }, "snapshot": { "$ref": "#/$defs/Label" }, "vectors": { "description": "What the build tested, not proved: the model's acceptance vectors it replayed through the guest, and the requests made from them whose answers it compared with the model's own definitions.", "type": "object", "additionalProperties": false, "required": ["compared", "replayed"], "properties": { "compared": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "replayed": { "type": "integer", "minimum": 1, "maximum": 9007199254740991 } } }, "view": { "$ref": "#/$defs/Label" } } }, "cargo_name": { "type": "string", "pattern": "^[A-Za-z0-9_-]{1,64}$" }, "cargo_version": { "type": "string", "minLength": 1, "maxLength": 128 }, "compiler_semantics_id": { "$ref": "#/$defs/Id" }, "core_wasm_contract": { "description": "The guest contract, as the manifest's wasm layer names it: the evaluator guest is of the stateless world.", "const": "hologram:guest/core-wasm@1" }, "guest_content_kappa": { "$ref": "#/$defs/Label" }, "model_content_kappa": { "$ref": "#/$defs/Label" }, "model_id": { "description": "The sha256 of the model document object.", "$ref": "#/$defs/Id" }, "schema": { "const": "prismpm/evaluator-provenance/1" }, "semantic_id": { "$ref": "#/$defs/Id" }, "source_id": { "$ref": "#/$defs/Id" }, "view_binding": { "description": "The view object the holo carries. The page is written from the model's view, so there is no browser projection and no view model to name.", "type": "object", "additionalProperties": false, "required": ["tag", "view_content_kappa"], "properties": { "tag": { "const": "present" }, "view_content_kappa": { "$ref": "#/$defs/Label" } } } }, "$defs": { "Label": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "Id": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } },
        "schemas/documents/model-document-v1.schema.json": { "$id": "prismpm/model-document/1", "$schema": "https://json-schema.org/draft/2020-12/schema", "additionalProperties": false, "properties": { "application": { "$ref": "#/$defs/application" }, "architecture": { "$ref": "#/$defs/architecture" }, "provenance": { "$ref": "#/$defs/provenance" }, "quality": { "$ref": "#/$defs/quality" }, "schema": { "const": "prismpm/model-document/1" }, "security": { "$ref": "#/$defs/security" }, "standards_profile": { "oneOf": [{ "const": [] }, { "const": ["ISO-25010-2023", "ISO-27005-2022", "ISO-27034-1-2011", "ISO-27034-5-2017", "ISO-42010-2022"] }] } }, "required": ["architecture", "provenance", "quality", "schema", "security", "standards_profile"], "title": "ModelDocument", "type": "object", "$defs": { "application": { "additionalProperties": false, "properties": { "acceptance_vectors": { "items": { "$ref": "#/$defs/application_acceptance_vector" }, "minItems": 1, "type": "array" }, "actions": { "items": { "type": "string" }, "minItems": 1, "type": "array", "uniqueItems": true }, "capabilities_empty": { "const": true }, "cargo_name": { "pattern": "^[a-z][a-z0-9_-]{0,63}$", "type": "string" }, "cargo_description": { "minLength": 1, "type": "string" }, "cargo_homepage": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_repository": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_version": { "pattern": "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$", "type": "string" }, "color": { "type": "string" }, "core_contract": { "type": "string" }, "entry_root": { "type": "string" }, "fat_archive": { "const": true }, "guest_allocation_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "input_grammar": { "type": "string" }, "layout": { "type": "string" }, "library_roots": { "items": { "type": "string" }, "minItems": 1, "type": "array", "uniqueItems": true }, "operation_type": { "pattern": "^[A-Za-z_][A-Za-z0-9_]*$", "type": "string" }, "error_type": { "pattern": "^[A-Za-z_][A-Za-z0-9_]*$", "type": "string" }, "function_name": { "pattern": "^[A-Za-z_][A-Za-z0-9_]*$", "type": "string" }, "live_mode": { "type": "string" }, "name": { "minLength": 1, "type": "string" }, "primary_layer": { "const": 0 }, "request_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "response_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "targets": { "items": { "type": "string" }, "minItems": 1, "type": "array", "uniqueItems": true }, "typography": { "type": "string" }, "view": { "$ref": "#/$defs/application_view" }, "view_layer": { "const": 1 } }, "required": ["acceptance_vectors", "actions", "capabilities_empty", "cargo_description", "cargo_homepage", "cargo_name", "cargo_repository", "cargo_version", "color", "core_contract", "entry_root", "error_type", "fat_archive", "function_name", "guest_allocation_maximum", "input_grammar", "layout", "library_roots", "live_mode", "name", "operation_type", "primary_layer", "request_maximum", "response_maximum", "targets", "typography", "view", "view_layer"], "type": "object" }, "application_acceptance_vector": { "additionalProperties": false, "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "response": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" } }, "required": ["request", "response"], "type": "object" }, "application_view": { "additionalProperties": false, "properties": { "division_error": { "type": "string" }, "heading": { "type": "string" }, "hologram_intent": { "const": true }, "input_error": { "type": "string" }, "initial_operation": { "maximum": 255, "minimum": 0, "type": "integer" }, "left_label": { "type": "string" }, "live_polite": { "const": true }, "operation_label": { "type": "string" }, "operations": { "items": { "$ref": "#/$defs/application_view_operation" }, "minItems": 1, "type": "array", "uniqueItems": true }, "overflow_error": { "type": "string" }, "pages_adapter": { "const": true }, "retain_focus": { "const": true }, "right_label": { "type": "string" }, "submit_label": { "type": "string" }, "submit_on_enter": { "const": true }, "title": { "type": "string" } }, "required": ["division_error", "heading", "hologram_intent", "initial_operation", "input_error", "left_label", "live_polite", "operation_label", "operations", "overflow_error", "pages_adapter", "retain_focus", "right_label", "submit_label", "submit_on_enter", "title"], "type": "object" }, "application_view_operation": { "additionalProperties": false, "properties": { "discriminant": { "maximum": 255, "minimum": 0, "type": "integer" }, "label": { "minLength": 1, "type": "string" }, "request_name": { "pattern": "^[a-z][a-z-]*$", "type": "string" }, "rust_variant": { "pattern": "^[A-Za-z_][A-Za-z0-9_]*$", "type": "string" } }, "required": ["discriminant", "label", "request_name", "rust_variant"], "type": "object" }, "activity": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["control_index", "id", "index"], "type": "object" }, "architecture": { "additionalProperties": false, "properties": { "component_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "components": { "items": { "$ref": "#/$defs/component" }, "type": "array" }, "concerns": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "edge_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "edges": { "items": { "$ref": "#/$defs/edge" }, "type": "array" }, "model_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "stakeholders": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "viewpoints": { "items": { "$ref": "#/$defs/viewpoint" }, "type": "array" }, "views": { "items": { "$ref": "#/$defs/view" }, "type": "array" } }, "required": ["component_kinds", "components", "concerns", "edge_kinds", "edges", "model_kinds", "stakeholders", "viewpoints", "views"], "type": "object" }, "asset": { "additionalProperties": false, "properties": { "component_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["component_index", "id", "index"], "type": "object" }, "catalog": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "component": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index", "kind_id"], "type": "object" }, "control": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "risk_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "risk_index"], "type": "object" }, "described": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index"], "type": "object" }, "edge": { "additionalProperties": false, "properties": { "from_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "to_index": { "$ref": "#/$defs/index" } }, "required": ["from_index", "id", "index", "kind_id", "to_index"], "type": "object" }, "facet": { "additionalProperties": false, "properties": { "content_id": { "$ref": "#/$defs/sha256" }, "package": { "enum": ["prism.arch", "prism.qual", "prism.sec"] }, "version": { "const": "1.0.0" } }, "required": ["content_id", "package", "version"], "type": "object" }, "index": { "maximum": 18446744073709552e3, "minimum": 0, "type": "integer" }, "indexed": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "measure": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "requirement_index": { "$ref": "#/$defs/index" }, "threshold": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "requirement_index", "threshold"], "type": "object" }, "measurement": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "passed": { "type": "boolean" } }, "required": ["control_index", "id", "index", "passed"], "type": "object" }, "provenance": { "additionalProperties": false, "properties": { "compiler_semantics_id": { "$ref": "#/$defs/sha256" }, "emitter_semantics_id": { "$ref": "#/$defs/sha256" }, "facet_packages": { "items": { "$ref": "#/$defs/facet" }, "maxItems": 3, "type": "array" }, "semantic_id": { "$ref": "#/$defs/sha256" }, "snapshot_id": { "$ref": "#/$defs/sha256" }, "source_id": { "$ref": "#/$defs/sha256" } }, "required": ["compiler_semantics_id", "emitter_semantics_id", "facet_packages", "semantic_id", "snapshot_id", "source_id"], "type": "object" }, "quality": { "additionalProperties": false, "properties": { "characteristics": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" }, "measures": { "items": { "$ref": "#/$defs/measure" }, "type": "array" }, "requirements": { "items": { "$ref": "#/$defs/requirement" }, "type": "array" }, "subcharacteristics": { "items": { "$ref": "#/$defs/subcharacteristic" }, "type": "array" } }, "required": ["characteristics", "measures", "requirements", "subcharacteristics"], "type": "object" }, "qualified_catalog": { "pattern": "^prism\\.(arch|qual|sec)@1\\.0\\.0::[A-Za-z][A-Za-z0-9_]*\\.[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "qualified_entity": { "pattern": "^[A-Za-z][A-Za-z0-9_.]*::[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "requirement": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "subcharacteristic_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "subcharacteristic_index"], "type": "object" }, "risk": { "additionalProperties": false, "properties": { "asset_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "impact_id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" }, "likelihood_id": { "$ref": "#/$defs/qualified_catalog" }, "threat_index": { "$ref": "#/$defs/index" } }, "required": ["asset_index", "id", "impact_id", "index", "likelihood_id", "threat_index"], "type": "object" }, "security": { "additionalProperties": false, "properties": { "activities": { "items": { "$ref": "#/$defs/activity" }, "type": "array" }, "assets": { "items": { "$ref": "#/$defs/asset" }, "type": "array" }, "controls": { "items": { "$ref": "#/$defs/control" }, "type": "array" }, "impacts": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "likelihoods": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "measurements": { "items": { "$ref": "#/$defs/measurement" }, "type": "array" }, "risks": { "items": { "$ref": "#/$defs/risk" }, "type": "array" }, "threats": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" } }, "required": ["activities", "assets", "controls", "impacts", "likelihoods", "measurements", "risks", "threats"], "type": "object" }, "sha256": { "pattern": "^[0-9a-f]{64}$", "type": "string" }, "subcharacteristic": { "additionalProperties": false, "properties": { "characteristic_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["characteristic_index", "id", "index"], "type": "object" }, "view": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "viewpoint_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "model_kind_index", "viewpoint_index"], "type": "object" }, "viewpoint": { "additionalProperties": false, "properties": { "concern_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "stakeholder_index": { "$ref": "#/$defs/index" } }, "required": ["concern_index", "id", "index", "model_kind_index", "stakeholder_index"], "type": "object" } } },
        "schemas/documents/model-document-v2.schema.json": { "$id": "prismpm/model-document/2", "$schema": "https://json-schema.org/draft/2020-12/schema", "title": "TextModelDocument", "type": "object", "additionalProperties": false, "properties": { "application": { "$ref": "#/$defs/application" }, "architecture": { "$ref": "#/$defs/architecture" }, "provenance": { "$ref": "#/$defs/provenance" }, "quality": { "$ref": "#/$defs/quality" }, "schema": { "const": "prismpm/model-document/2" }, "security": { "$ref": "#/$defs/security" }, "standards_profile": { "oneOf": [{ "const": [] }, { "const": ["ISO-25010-2023", "ISO-27005-2022", "ISO-27034-1-2011", "ISO-27034-5-2017", "ISO-42010-2022"] }] } }, "required": ["application", "architecture", "provenance", "quality", "schema", "security", "standards_profile"], "$defs": { "application": { "type": "object", "additionalProperties": false, "properties": { "profile": { "const": "prismpm/text-application/1" }, "name": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[A-Za-z0-9](?:[A-Za-z0-9_. -]*[A-Za-z0-9_-])?$" }, "cargo_name": { "pattern": "^[a-z][a-z0-9_-]{0,63}$", "type": "string" }, "cargo_version": { "pattern": "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$", "type": "string" }, "cargo_description": { "minLength": 1, "type": "string" }, "cargo_repository": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_homepage": { "format": "uri", "pattern": "^https://", "type": "string" }, "library_roots": { "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" } }, "acceptance_vectors": { "items": { "$ref": "#/$defs/application_acceptance_vector" }, "minItems": 1, "type": "array" }, "entry_root": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" }, "core_contract": { "const": "hologram:guest/core-wasm@1" }, "request_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "response_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "guest_allocation_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "capabilities_empty": { "const": true }, "fat_archive": { "const": true }, "primary_layer": { "const": 0 }, "view_layer": { "const": 1 }, "view": { "$ref": "#/$defs/text_view" } }, "required": ["acceptance_vectors", "capabilities_empty", "cargo_description", "cargo_homepage", "cargo_name", "cargo_repository", "cargo_version", "core_contract", "entry_root", "fat_archive", "guest_allocation_maximum", "library_roots", "name", "primary_layer", "profile", "request_maximum", "response_maximum", "view", "view_layer"] }, "application_acceptance_vector": { "additionalProperties": false, "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "response": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" } }, "required": ["request", "response"], "type": "object" }, "provenance": { "additionalProperties": false, "properties": { "compiler_semantics_id": { "$ref": "#/$defs/sha256" }, "emitter_semantics_id": { "$ref": "#/$defs/sha256" }, "facet_packages": { "items": { "$ref": "#/$defs/facet" }, "maxItems": 3, "type": "array" }, "semantic_id": { "$ref": "#/$defs/sha256" }, "snapshot_id": { "$ref": "#/$defs/sha256" }, "source_id": { "$ref": "#/$defs/sha256" } }, "required": ["compiler_semantics_id", "emitter_semantics_id", "facet_packages", "semantic_id", "snapshot_id", "source_id"], "type": "object" }, "sha256": { "pattern": "^[0-9a-f]{64}$", "type": "string" }, "text_view": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "heading": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "submit_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "output_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "response_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" } }, "required": ["title", "heading", "input_label", "submit_label", "output_label", "input_error", "response_error"] }, "activity": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["control_index", "id", "index"], "type": "object" }, "architecture": { "additionalProperties": false, "properties": { "component_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "components": { "items": { "$ref": "#/$defs/component" }, "type": "array" }, "concerns": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "edge_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "edges": { "items": { "$ref": "#/$defs/edge" }, "type": "array" }, "model_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "stakeholders": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "viewpoints": { "items": { "$ref": "#/$defs/viewpoint" }, "type": "array" }, "views": { "items": { "$ref": "#/$defs/view" }, "type": "array" } }, "required": ["component_kinds", "components", "concerns", "edge_kinds", "edges", "model_kinds", "stakeholders", "viewpoints", "views"], "type": "object" }, "asset": { "additionalProperties": false, "properties": { "component_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["component_index", "id", "index"], "type": "object" }, "catalog": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "component": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index", "kind_id"], "type": "object" }, "control": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "risk_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "risk_index"], "type": "object" }, "described": { "type": "object", "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index"] }, "edge": { "additionalProperties": false, "properties": { "from_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "to_index": { "$ref": "#/$defs/index" } }, "required": ["from_index", "id", "index", "kind_id", "to_index"], "type": "object" }, "facet": { "additionalProperties": false, "properties": { "content_id": { "$ref": "#/$defs/sha256" }, "package": { "enum": ["prism.arch", "prism.qual", "prism.sec"] }, "version": { "const": "1.0.0" } }, "required": ["content_id", "package", "version"], "type": "object" }, "index": { "maximum": 18446744073709552e3, "minimum": 0, "type": "integer" }, "indexed": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "measure": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "requirement_index": { "$ref": "#/$defs/index" }, "threshold": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "requirement_index", "threshold"], "type": "object" }, "measurement": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "passed": { "type": "boolean" } }, "required": ["control_index", "id", "index", "passed"], "type": "object" }, "qualified_catalog": { "pattern": "^prism\\.(arch|qual|sec)@1\\.0\\.0::[A-Za-z][A-Za-z0-9_]*\\.[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "qualified_entity": { "pattern": "^[A-Za-z][A-Za-z0-9_.]*::[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "quality": { "additionalProperties": false, "properties": { "characteristics": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" }, "measures": { "items": { "$ref": "#/$defs/measure" }, "type": "array" }, "requirements": { "items": { "$ref": "#/$defs/requirement" }, "type": "array" }, "subcharacteristics": { "items": { "$ref": "#/$defs/subcharacteristic" }, "type": "array" } }, "required": ["characteristics", "measures", "requirements", "subcharacteristics"], "type": "object" }, "requirement": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "subcharacteristic_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "subcharacteristic_index"], "type": "object" }, "risk": { "additionalProperties": false, "properties": { "asset_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "impact_id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" }, "likelihood_id": { "$ref": "#/$defs/qualified_catalog" }, "threat_index": { "$ref": "#/$defs/index" } }, "required": ["asset_index", "id", "impact_id", "index", "likelihood_id", "threat_index"], "type": "object" }, "security": { "additionalProperties": false, "properties": { "activities": { "items": { "$ref": "#/$defs/activity" }, "type": "array" }, "assets": { "items": { "$ref": "#/$defs/asset" }, "type": "array" }, "controls": { "items": { "$ref": "#/$defs/control" }, "type": "array" }, "impacts": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "likelihoods": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "measurements": { "items": { "$ref": "#/$defs/measurement" }, "type": "array" }, "risks": { "items": { "$ref": "#/$defs/risk" }, "type": "array" }, "threats": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" } }, "required": ["activities", "assets", "controls", "impacts", "likelihoods", "measurements", "risks", "threats"], "type": "object" }, "subcharacteristic": { "additionalProperties": false, "properties": { "characteristic_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["characteristic_index", "id", "index"], "type": "object" }, "view": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "viewpoint_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "model_kind_index", "viewpoint_index"], "type": "object" }, "viewpoint": { "additionalProperties": false, "properties": { "concern_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "stakeholder_index": { "$ref": "#/$defs/index" } }, "required": ["concern_index", "id", "index", "model_kind_index", "stakeholder_index"], "type": "object" } } },
        "schemas/documents/model-document-v5.schema.json": { "$id": "prismpm/model-document/5", "$schema": "https://json-schema.org/draft/2020-12/schema", "title": "BoundedTextModelDocument", "type": "object", "additionalProperties": false, "properties": { "application": { "$ref": "#/$defs/application" }, "architecture": { "$ref": "#/$defs/architecture" }, "provenance": { "$ref": "#/$defs/provenance" }, "quality": { "$ref": "#/$defs/quality" }, "schema": { "const": "prismpm/model-document/5" }, "security": { "$ref": "#/$defs/security" }, "standards_profile": { "oneOf": [{ "const": [] }, { "const": ["ISO-25010-2023", "ISO-27005-2022", "ISO-27034-1-2011", "ISO-27034-5-2017", "ISO-42010-2022"] }] } }, "required": ["application", "architecture", "provenance", "quality", "schema", "security", "standards_profile"], "$defs": { "application": { "type": "object", "additionalProperties": false, "properties": { "profile": { "const": "prismpm/text-application/2" }, "name": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[A-Za-z0-9](?:[A-Za-z0-9_. -]*[A-Za-z0-9_-])?$" }, "cargo_name": { "pattern": "^[a-z][a-z0-9_-]{0,63}$", "type": "string" }, "cargo_version": { "pattern": "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$", "type": "string" }, "cargo_description": { "minLength": 1, "type": "string" }, "cargo_repository": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_homepage": { "format": "uri", "pattern": "^https://", "type": "string" }, "library_roots": { "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" } }, "acceptance_vectors": { "items": { "$ref": "#/$defs/application_acceptance_vector" }, "minItems": 1, "type": "array" }, "entry_root": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" }, "core_contract": { "const": "hologram:guest/core-wasm@1" }, "request_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "response_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "guest_allocation_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "capabilities_empty": { "const": true }, "fat_archive": { "const": true }, "primary_layer": { "const": 0 }, "view_layer": { "const": 1 }, "view": { "$ref": "#/$defs/text_view" }, "core_memory_pages": { "maximum": 32767, "minimum": 1, "type": "integer" }, "core_stack_bytes": { "maximum": 4294967295, "minimum": 16, "multipleOf": 16, "type": "integer" } }, "required": ["acceptance_vectors", "capabilities_empty", "cargo_description", "cargo_homepage", "cargo_name", "cargo_repository", "cargo_version", "core_contract", "core_memory_pages", "core_stack_bytes", "entry_root", "fat_archive", "guest_allocation_maximum", "library_roots", "name", "primary_layer", "profile", "request_maximum", "response_maximum", "view", "view_layer"] }, "application_acceptance_vector": { "additionalProperties": false, "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "response": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" } }, "required": ["request", "response"], "type": "object" }, "provenance": { "additionalProperties": false, "properties": { "compiler_semantics_id": { "$ref": "#/$defs/sha256" }, "emitter_semantics_id": { "$ref": "#/$defs/sha256" }, "facet_packages": { "items": { "$ref": "#/$defs/facet" }, "maxItems": 3, "type": "array" }, "semantic_id": { "$ref": "#/$defs/sha256" }, "snapshot_id": { "$ref": "#/$defs/sha256" }, "source_id": { "$ref": "#/$defs/sha256" } }, "required": ["compiler_semantics_id", "emitter_semantics_id", "facet_packages", "semantic_id", "snapshot_id", "source_id"], "type": "object" }, "sha256": { "pattern": "^[0-9a-f]{64}$", "type": "string" }, "text_view": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "heading": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "submit_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "output_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "response_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" } }, "required": ["title", "heading", "input_label", "submit_label", "output_label", "input_error", "response_error"] }, "activity": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["control_index", "id", "index"], "type": "object" }, "architecture": { "additionalProperties": false, "properties": { "component_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "components": { "items": { "$ref": "#/$defs/component" }, "type": "array" }, "concerns": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "edge_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "edges": { "items": { "$ref": "#/$defs/edge" }, "type": "array" }, "model_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "stakeholders": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "viewpoints": { "items": { "$ref": "#/$defs/viewpoint" }, "type": "array" }, "views": { "items": { "$ref": "#/$defs/view" }, "type": "array" } }, "required": ["component_kinds", "components", "concerns", "edge_kinds", "edges", "model_kinds", "stakeholders", "viewpoints", "views"], "type": "object" }, "asset": { "additionalProperties": false, "properties": { "component_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["component_index", "id", "index"], "type": "object" }, "catalog": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "component": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index", "kind_id"], "type": "object" }, "control": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "risk_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "risk_index"], "type": "object" }, "described": { "type": "object", "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index"] }, "edge": { "additionalProperties": false, "properties": { "from_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "to_index": { "$ref": "#/$defs/index" } }, "required": ["from_index", "id", "index", "kind_id", "to_index"], "type": "object" }, "facet": { "additionalProperties": false, "properties": { "content_id": { "$ref": "#/$defs/sha256" }, "package": { "enum": ["prism.arch", "prism.qual", "prism.sec"] }, "version": { "const": "1.0.0" } }, "required": ["content_id", "package", "version"], "type": "object" }, "index": { "maximum": 18446744073709552e3, "minimum": 0, "type": "integer" }, "indexed": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "measure": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "requirement_index": { "$ref": "#/$defs/index" }, "threshold": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "requirement_index", "threshold"], "type": "object" }, "measurement": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "passed": { "type": "boolean" } }, "required": ["control_index", "id", "index", "passed"], "type": "object" }, "qualified_catalog": { "pattern": "^prism\\.(arch|qual|sec)@1\\.0\\.0::[A-Za-z][A-Za-z0-9_]*\\.[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "qualified_entity": { "pattern": "^[A-Za-z][A-Za-z0-9_.]*::[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "quality": { "additionalProperties": false, "properties": { "characteristics": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" }, "measures": { "items": { "$ref": "#/$defs/measure" }, "type": "array" }, "requirements": { "items": { "$ref": "#/$defs/requirement" }, "type": "array" }, "subcharacteristics": { "items": { "$ref": "#/$defs/subcharacteristic" }, "type": "array" } }, "required": ["characteristics", "measures", "requirements", "subcharacteristics"], "type": "object" }, "requirement": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "subcharacteristic_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "subcharacteristic_index"], "type": "object" }, "risk": { "additionalProperties": false, "properties": { "asset_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "impact_id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" }, "likelihood_id": { "$ref": "#/$defs/qualified_catalog" }, "threat_index": { "$ref": "#/$defs/index" } }, "required": ["asset_index", "id", "impact_id", "index", "likelihood_id", "threat_index"], "type": "object" }, "security": { "additionalProperties": false, "properties": { "activities": { "items": { "$ref": "#/$defs/activity" }, "type": "array" }, "assets": { "items": { "$ref": "#/$defs/asset" }, "type": "array" }, "controls": { "items": { "$ref": "#/$defs/control" }, "type": "array" }, "impacts": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "likelihoods": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "measurements": { "items": { "$ref": "#/$defs/measurement" }, "type": "array" }, "risks": { "items": { "$ref": "#/$defs/risk" }, "type": "array" }, "threats": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" } }, "required": ["activities", "assets", "controls", "impacts", "likelihoods", "measurements", "risks", "threats"], "type": "object" }, "subcharacteristic": { "additionalProperties": false, "properties": { "characteristic_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["characteristic_index", "id", "index"], "type": "object" }, "view": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "viewpoint_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "model_kind_index", "viewpoint_index"], "type": "object" }, "viewpoint": { "additionalProperties": false, "properties": { "concern_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "stakeholder_index": { "$ref": "#/$defs/index" } }, "required": ["concern_index", "id", "index", "model_kind_index", "stakeholder_index"], "type": "object" } } },
        "schemas/documents/model-document-v6.schema.json": { "$id": "prismpm/model-document/6", "$schema": "https://json-schema.org/draft/2020-12/schema", "title": "BoundedTextCommandModelDocument", "type": "object", "additionalProperties": false, "properties": { "application": { "$ref": "#/$defs/application" }, "architecture": { "$ref": "#/$defs/architecture" }, "provenance": { "$ref": "#/$defs/provenance" }, "quality": { "$ref": "#/$defs/quality" }, "schema": { "const": "prismpm/model-document/6" }, "security": { "$ref": "#/$defs/security" }, "standards_profile": { "oneOf": [{ "const": [] }, { "const": ["ISO-25010-2023", "ISO-27005-2022", "ISO-27034-1-2011", "ISO-27034-5-2017", "ISO-42010-2022"] }] } }, "required": ["application", "architecture", "provenance", "quality", "schema", "security", "standards_profile"], "$defs": { "application": { "type": "object", "additionalProperties": false, "properties": { "profile": { "const": "prismpm/text-application/3" }, "name": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[A-Za-z0-9](?:[A-Za-z0-9_. -]*[A-Za-z0-9_-])?$" }, "cargo_name": { "pattern": "^[a-z][a-z0-9_-]{0,63}$", "type": "string" }, "cargo_version": { "pattern": "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$", "type": "string" }, "cargo_description": { "minLength": 1, "type": "string" }, "cargo_repository": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_homepage": { "format": "uri", "pattern": "^https://", "type": "string" }, "library_roots": { "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" } }, "acceptance_vectors": { "items": { "$ref": "#/$defs/application_acceptance_vector" }, "minItems": 1, "type": "array" }, "entry_root": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" }, "core_contract": { "const": "hologram:guest/core-wasm@1" }, "request_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "response_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "guest_allocation_maximum": { "maximum": 4294967295, "minimum": 1, "type": "integer" }, "capabilities_empty": { "const": true }, "fat_archive": { "const": true }, "primary_layer": { "const": 0 }, "view_layer": { "const": 1 }, "view": { "$ref": "#/$defs/text_view" }, "core_memory_pages": { "maximum": 32767, "minimum": 1, "type": "integer", "description": "Absent means the V1 implicit budget of 32 pages." }, "core_stack_bytes": { "maximum": 4294967295, "minimum": 16, "multipleOf": 16, "type": "integer", "description": "Absent means the V1 implicit budget of 65536 bytes." }, "cli": { "$ref": "#/$defs/text_cli" }, "workbench": { "$ref": "#/$defs/WorkbenchView" } }, "required": ["acceptance_vectors", "capabilities_empty", "cargo_description", "cargo_homepage", "cargo_name", "cargo_repository", "cargo_version", "cli", "core_contract", "entry_root", "fat_archive", "guest_allocation_maximum", "library_roots", "name", "primary_layer", "profile", "request_maximum", "response_maximum", "view", "view_layer"] }, "application_acceptance_vector": { "additionalProperties": false, "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "response": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" } }, "required": ["request", "response"], "type": "object" }, "provenance": { "additionalProperties": false, "properties": { "compiler_semantics_id": { "$ref": "#/$defs/sha256" }, "emitter_semantics_id": { "$ref": "#/$defs/sha256" }, "facet_packages": { "items": { "$ref": "#/$defs/facet" }, "maxItems": 3, "type": "array" }, "semantic_id": { "$ref": "#/$defs/sha256" }, "snapshot_id": { "$ref": "#/$defs/sha256" }, "source_id": { "$ref": "#/$defs/sha256" } }, "required": ["compiler_semantics_id", "emitter_semantics_id", "facet_packages", "semantic_id", "snapshot_id", "source_id"], "type": "object" }, "sha256": { "pattern": "^[0-9a-f]{64}$", "type": "string" }, "text_view": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "heading": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "submit_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "output_label": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "input_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "response_error": { "type": "string", "minLength": 1, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" } }, "required": ["title", "heading", "input_label", "submit_label", "output_label", "input_error", "response_error"] }, "text_cli": { "type": "object", "additionalProperties": false, "properties": { "command": { "type": "string", "pattern": "^[a-z](?:[a-z0-9-]{0,30}[a-z0-9])?$", "not": { "const": "examples" } }, "description": { "type": "string", "minLength": 1, "maxLength": 16384, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]+$" }, "usage_code": { "type": "integer", "minimum": 0, "maximum": 125 }, "io_code": { "type": "integer", "minimum": 0, "maximum": 125 }, "limit_code": { "type": "integer", "minimum": 0, "maximum": 125, "description": "Exit code of a request refused over the request maximum. Absent means the code of the error outcome." }, "outcomes": { "type": "array", "minItems": 1, "maxItems": 16, "items": { "$ref": "#/$defs/text_cli_outcome" } }, "sections": { "type": "array", "maxItems": 32, "items": { "$ref": "#/$defs/text_cli_section" } }, "examples": { "type": "array", "maxItems": 64, "items": { "$ref": "#/$defs/text_cli_example" } } }, "required": ["command", "description", "examples", "io_code", "outcomes", "sections", "usage_code"] }, "text_cli_outcome": { "type": "object", "additionalProperties": false, "properties": { "name": { "type": "string", "pattern": "^[a-z](?:[a-z0-9-]{0,30}[a-z0-9])?$" }, "prefix": { "type": "string", "minLength": 1, "maxLength": 256, "pattern": "^[^\\u0000]+$" }, "exit_code": { "type": "integer", "minimum": 0, "maximum": 125 } }, "required": ["exit_code", "name", "prefix"] }, "text_cli_section": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "minLength": 1, "maxLength": 16384, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]+$" }, "body": { "type": "string", "minLength": 1, "maxLength": 16384, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]+$" } }, "required": ["body", "title"] }, "text_cli_example": { "type": "object", "additionalProperties": false, "properties": { "name": { "type": "string", "pattern": "^[a-z](?:[a-z0-9-]{0,30}[a-z0-9])?$" }, "text": { "type": "string", "minLength": 1, "maxLength": 16384, "pattern": "^[^\\u0000]+$" } }, "required": ["name", "text"] }, "activity": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["control_index", "id", "index"], "type": "object" }, "architecture": { "additionalProperties": false, "properties": { "component_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "components": { "items": { "$ref": "#/$defs/component" }, "type": "array" }, "concerns": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "edge_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "edges": { "items": { "$ref": "#/$defs/edge" }, "type": "array" }, "model_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "stakeholders": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "viewpoints": { "items": { "$ref": "#/$defs/viewpoint" }, "type": "array" }, "views": { "items": { "$ref": "#/$defs/view" }, "type": "array" } }, "required": ["component_kinds", "components", "concerns", "edge_kinds", "edges", "model_kinds", "stakeholders", "viewpoints", "views"], "type": "object" }, "asset": { "additionalProperties": false, "properties": { "component_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["component_index", "id", "index"], "type": "object" }, "catalog": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "component": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index", "kind_id"], "type": "object" }, "control": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "risk_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "risk_index"], "type": "object" }, "described": { "type": "object", "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index"] }, "edge": { "additionalProperties": false, "properties": { "from_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "to_index": { "$ref": "#/$defs/index" } }, "required": ["from_index", "id", "index", "kind_id", "to_index"], "type": "object" }, "facet": { "additionalProperties": false, "properties": { "content_id": { "$ref": "#/$defs/sha256" }, "package": { "enum": ["prism.arch", "prism.qual", "prism.sec"] }, "version": { "const": "1.0.0" } }, "required": ["content_id", "package", "version"], "type": "object" }, "index": { "maximum": 18446744073709552e3, "minimum": 0, "type": "integer" }, "indexed": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "measure": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "requirement_index": { "$ref": "#/$defs/index" }, "threshold": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "requirement_index", "threshold"], "type": "object" }, "measurement": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "passed": { "type": "boolean" } }, "required": ["control_index", "id", "index", "passed"], "type": "object" }, "qualified_catalog": { "pattern": "^prism\\.(arch|qual|sec)@1\\.0\\.0::[A-Za-z][A-Za-z0-9_]*\\.[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "qualified_entity": { "pattern": "^[A-Za-z][A-Za-z0-9_.]*::[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "quality": { "additionalProperties": false, "properties": { "characteristics": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" }, "measures": { "items": { "$ref": "#/$defs/measure" }, "type": "array" }, "requirements": { "items": { "$ref": "#/$defs/requirement" }, "type": "array" }, "subcharacteristics": { "items": { "$ref": "#/$defs/subcharacteristic" }, "type": "array" } }, "required": ["characteristics", "measures", "requirements", "subcharacteristics"], "type": "object" }, "requirement": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "subcharacteristic_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "subcharacteristic_index"], "type": "object" }, "risk": { "additionalProperties": false, "properties": { "asset_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "impact_id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" }, "likelihood_id": { "$ref": "#/$defs/qualified_catalog" }, "threat_index": { "$ref": "#/$defs/index" } }, "required": ["asset_index", "id", "impact_id", "index", "likelihood_id", "threat_index"], "type": "object" }, "security": { "additionalProperties": false, "properties": { "activities": { "items": { "$ref": "#/$defs/activity" }, "type": "array" }, "assets": { "items": { "$ref": "#/$defs/asset" }, "type": "array" }, "controls": { "items": { "$ref": "#/$defs/control" }, "type": "array" }, "impacts": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "likelihoods": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "measurements": { "items": { "$ref": "#/$defs/measurement" }, "type": "array" }, "risks": { "items": { "$ref": "#/$defs/risk" }, "type": "array" }, "threats": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" } }, "required": ["activities", "assets", "controls", "impacts", "likelihoods", "measurements", "risks", "threats"], "type": "object" }, "subcharacteristic": { "additionalProperties": false, "properties": { "characteristic_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["characteristic_index", "id", "index"], "type": "object" }, "view": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "viewpoint_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "model_kind_index", "viewpoint_index"], "type": "object" }, "viewpoint": { "additionalProperties": false, "properties": { "concern_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "stakeholder_index": { "$ref": "#/$defs/index" } }, "required": ["concern_index", "id", "index", "model_kind_index", "stakeholder_index"], "type": "object" }, "Choice": { "type": "object", "additionalProperties": false, "properties": { "value": { "type": "string", "maxLength": 1048576 }, "label": { "type": "string", "maxLength": 1048576 } }, "required": ["value", "label"] }, "Field": { "type": "object", "additionalProperties": false, "properties": { "id": { "type": "string", "maxLength": 1048576 }, "label": { "type": "string", "maxLength": 1048576 }, "kind": { "enum": ["text", "multiline", "natural", "choice"] }, "help": { "type": "string", "maxLength": 1048576 }, "placeholder": { "type": "string", "maxLength": 1048576 }, "initial_value": { "type": "string", "maxLength": 1048576 }, "required": { "type": "boolean" }, "choices": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Choice" } } }, "required": ["id", "label", "kind", "help", "placeholder", "initial_value", "required", "choices"] }, "Example": { "type": "object", "additionalProperties": false, "properties": { "id": { "type": "string", "maxLength": 1048576 }, "label": { "type": "string", "maxLength": 1048576 }, "description": { "type": "string", "maxLength": 1048576 }, "values": { "type": "array", "maxItems": 4096, "items": { "type": "string", "maxLength": 1048576 } }, "expected_response": { "type": "string", "maxLength": 1048576 }, "explanation": { "type": "string", "maxLength": 1048576 } }, "required": ["id", "label", "description", "values", "expected_response", "explanation"] }, "Operation": { "type": "object", "additionalProperties": false, "properties": { "id": { "type": "string", "maxLength": 1048576 }, "label": { "type": "string", "maxLength": 1048576 }, "summary": { "type": "string", "maxLength": 1048576 }, "help": { "type": "string", "maxLength": 1048576 }, "request_prefix": { "type": "string", "maxLength": 1048576 }, "fields": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Field" } }, "examples": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Example" } } }, "required": ["id", "label", "summary", "help", "request_prefix", "fields", "examples"] }, "Section": { "type": "object", "additionalProperties": false, "properties": { "id": { "type": "string", "maxLength": 1048576 }, "title": { "type": "string", "maxLength": 1048576 }, "paragraphs": { "type": "array", "maxItems": 4096, "items": { "type": "string", "maxLength": 1048576 } } }, "required": ["id", "title", "paragraphs"] }, "Link": { "type": "object", "additionalProperties": false, "properties": { "label": { "type": "string", "maxLength": 1048576 }, "https_url": { "type": "string", "maxLength": 1048576 } }, "required": ["label", "https_url"] }, "ErrorHint": { "type": "object", "additionalProperties": false, "properties": { "code": { "type": "string", "maxLength": 1048576 }, "title": { "type": "string", "maxLength": 1048576 }, "explanation": { "type": "string", "maxLength": 1048576 }, "recovery": { "type": "string", "maxLength": 1048576 }, "fields": { "type": "array", "maxItems": 4096, "items": { "type": "string", "maxLength": 1048576 } } }, "required": ["code", "title", "explanation", "recovery", "fields"] }, "StatusCopy": { "type": "object", "additionalProperties": false, "properties": { "initializing": { "type": "string", "maxLength": 1048576 }, "ready": { "type": "string", "maxLength": 1048576 }, "running": { "type": "string", "maxLength": 1048576 }, "cancelling": { "type": "string", "maxLength": 1048576 }, "cancelled": { "type": "string", "maxLength": 1048576 }, "timeout": { "type": "string", "maxLength": 1048576 }, "load_error": { "type": "string", "maxLength": 1048576 }, "compute_error": { "type": "string", "maxLength": 1048576 }, "input_error": { "type": "string", "maxLength": 1048576 }, "response_error": { "type": "string", "maxLength": 1048576 }, "script_required": { "type": "string", "maxLength": 16384 } }, "required": ["initializing", "ready", "running", "cancelling", "cancelled", "timeout", "load_error", "compute_error", "input_error", "response_error", "script_required"] }, "Design": { "type": "object", "additionalProperties": false, "properties": { "palette": { "enum": ["indigo", "ocean"] }, "density": { "enum": ["comfortable", "compact"] }, "width": { "enum": ["balanced", "wide"] }, "color_scheme": { "enum": ["system", "light", "dark"] } }, "required": ["palette", "density", "width", "color_scheme"] }, "RawEditor": { "type": "object", "additionalProperties": false, "properties": { "request_prefix": { "type": "string", "maxLength": 1048576 }, "label": { "type": "string", "maxLength": 1048576 }, "help": { "type": "string", "maxLength": 1048576 }, "placeholder": { "type": "string", "maxLength": 1048576 }, "initial_value": { "type": "string", "maxLength": 1048576 }, "submit_label": { "type": "string", "maxLength": 1048576 }, "response_label": { "type": "string", "maxLength": 1048576 }, "expanded": { "type": "boolean" } }, "required": ["request_prefix", "label", "help", "placeholder", "initial_value", "submit_label", "response_label", "expanded"] }, "DisplaySpec": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "maxLength": 1048576 }, "empty_text": { "type": "string", "maxLength": 1048576 }, "raw_label": { "type": "string", "maxLength": 1048576 }, "maximum_cells": { "type": "integer", "minimum": 0, "maximum": 4294967295 }, "maximum_details": { "type": "integer", "minimum": 0, "maximum": 4294967295 } }, "required": ["title", "empty_text", "raw_label", "maximum_cells", "maximum_details"] }, "Execution": { "type": "object", "additionalProperties": false, "properties": { "timeout_milliseconds": { "type": "integer", "minimum": 0, "maximum": 4294967295 }, "cancel_label": { "type": "string", "maxLength": 1048576 }, "retry_label": { "type": "string", "maxLength": 1048576 }, "wasm_cache_policy": { "type": "string", "enum": ["no-store"] } }, "required": ["timeout_milliseconds", "cancel_label", "retry_label", "wasm_cache_policy"] }, "WorkbenchView": { "type": "object", "additionalProperties": false, "properties": { "title": { "type": "string", "maxLength": 1048576 }, "heading": { "type": "string", "maxLength": 1048576 }, "purpose": { "type": "string", "maxLength": 1048576 }, "audience": { "type": "string", "maxLength": 1048576 }, "guidance": { "type": "array", "maxItems": 4096, "items": { "type": "string", "maxLength": 1048576 } }, "initial_operation": { "type": "string", "maxLength": 1048576 }, "initial_example": { "type": "string", "maxLength": 1048576 }, "operations": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Operation" } }, "sections": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Section" } }, "links": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/Link" } }, "errors": { "type": "array", "maxItems": 4096, "items": { "$ref": "#/$defs/ErrorHint" } }, "statuses": { "$ref": "#/$defs/StatusCopy" }, "design": { "$ref": "#/$defs/Design" }, "raw": { "$ref": "#/$defs/RawEditor" }, "response": { "$ref": "#/$defs/DisplaySpec" }, "execution": { "$ref": "#/$defs/Execution" }, "labels": { "$ref": "#/$defs/WorkbenchLabels" } }, "required": ["title", "heading", "purpose", "audience", "guidance", "initial_operation", "initial_example", "operations", "sections", "links", "errors", "statuses", "design", "raw", "response", "execution", "labels"] }, "WorkbenchLabels": { "type": "object", "additionalProperties": false, "properties": { "navigation": { "type": "string", "maxLength": 1048576 }, "operation": { "type": "string", "maxLength": 1048576 }, "examples": { "type": "string", "maxLength": 1048576 }, "load_example": { "type": "string", "maxLength": 1048576 }, "compute": { "type": "string", "maxLength": 1048576 }, "guide": { "type": "string", "maxLength": 1048576 }, "links": { "type": "string", "maxLength": 1048576 }, "fields": { "type": "string", "maxLength": 1048576 }, "expected_response": { "type": "string", "maxLength": 1048576 }, "details": { "type": "string", "maxLength": 1048576 }, "result_table": { "type": "string", "maxLength": 1048576 }, "row": { "type": "string", "maxLength": 1048576 }, "column": { "type": "string", "maxLength": 1048576 }, "request": { "type": "string", "maxLength": 1048576 }, "reset": { "type": "string", "maxLength": 1048576 }, "skip_to_workbench": { "type": "string", "maxLength": 1048576 } }, "required": ["navigation", "operation", "examples", "load_example", "compute", "guide", "links", "fields", "expected_response", "details", "result_table", "row", "column", "request", "reset", "skip_to_workbench"] } } },
        "schemas/documents/model-document-v9.schema.json": { "$id": "prismpm/model-document/9", "$schema": "https://json-schema.org/draft/2020-12/schema", "title": "BinaryApplicationModelDocument", "type": "object", "additionalProperties": false, "properties": { "application": { "$ref": "#/$defs/application" }, "architecture": { "$ref": "#/$defs/architecture" }, "provenance": { "$ref": "#/$defs/provenance" }, "quality": { "$ref": "#/$defs/quality" }, "schema": { "const": "prismpm/model-document/9" }, "security": { "$ref": "#/$defs/security" }, "standards_profile": { "oneOf": [{ "const": [] }, { "const": ["ISO-25010-2023", "ISO-27005-2022", "ISO-27034-1-2011", "ISO-27034-5-2017", "ISO-42010-2022"] }] } }, "required": ["application", "architecture", "provenance", "quality", "schema", "security", "standards_profile"], "$defs": { "application": { "type": "object", "additionalProperties": false, "properties": { "profile": { "const": "prismpm/binary-application/1" }, "name": { "type": "string", "minLength": 1, "maxLength": 128, "pattern": "^[A-Za-z0-9](?:[A-Za-z0-9_. -]*[A-Za-z0-9_-])?$" }, "cargo_name": { "pattern": "^[a-z][a-z0-9_-]{0,63}$", "type": "string" }, "cargo_version": { "pattern": "^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$", "type": "string" }, "cargo_description": { "minLength": 1, "type": "string" }, "cargo_repository": { "format": "uri", "pattern": "^https://", "type": "string" }, "cargo_homepage": { "format": "uri", "pattern": "^https://", "type": "string" }, "library_roots": { "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" } }, "entry_root": { "type": "string", "pattern": "^[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)+$" }, "core_contract": { "enum": ["hologram:guest/core-wasm@1", "hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"] }, "request_maximum": { "maximum": 67108864, "minimum": 1, "type": "integer" }, "response_maximum": { "maximum": 67108864, "minimum": 1, "type": "integer" }, "input_count_maximum": { "maximum": 64, "minimum": 0, "type": "integer" }, "input_maximum": { "maximum": 1073741824, "minimum": 0, "type": "integer" }, "input_total_maximum": { "maximum": 1073741824, "minimum": 0, "type": "integer" }, "core_memory_pages": { "maximum": 32767, "minimum": 1, "type": "integer" }, "core_stack_bytes": { "maximum": 4294967295, "minimum": 16, "multipleOf": 16, "type": "integer" }, "session": { "$ref": "#/$defs/binary_session" }, "acceptance_vectors": { "items": { "$ref": "#/$defs/binary_acceptance_vector" }, "type": "array" }, "acceptance_sessions": { "items": { "items": { "$ref": "#/$defs/binary_acceptance_step" }, "minItems": 1, "type": "array" }, "type": "array" }, "acceptance_inputs": { "items": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array", "maxItems": 1048576 }, "type": "array" }, "capabilities_empty": { "const": true }, "fat_archive": { "const": true }, "primary_layer": { "const": 0 }, "view_layer": { "const": 1 } }, "required": ["acceptance_inputs", "acceptance_sessions", "acceptance_vectors", "capabilities_empty", "cargo_description", "cargo_homepage", "cargo_name", "cargo_repository", "cargo_version", "core_contract", "core_memory_pages", "core_stack_bytes", "entry_root", "fat_archive", "input_count_maximum", "input_maximum", "input_total_maximum", "library_roots", "name", "primary_layer", "profile", "request_maximum", "response_maximum", "session", "view_layer"], "oneOf": [{ "properties": { "core_contract": { "const": "hologram:guest/core-wasm@1" }, "session": { "type": "null" }, "acceptance_vectors": { "minItems": 1 }, "acceptance_sessions": { "maxItems": 0 } } }, { "properties": { "core_contract": { "enum": ["hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"] }, "session": { "type": "object" }, "acceptance_vectors": { "maxItems": 0 }, "acceptance_sessions": { "minItems": 1 } } }] }, "provenance": { "additionalProperties": false, "properties": { "compiler_semantics_id": { "$ref": "#/$defs/sha256" }, "emitter_semantics_id": { "$ref": "#/$defs/sha256" }, "facet_packages": { "items": { "$ref": "#/$defs/facet" }, "maxItems": 3, "type": "array" }, "semantic_id": { "$ref": "#/$defs/sha256" }, "snapshot_id": { "$ref": "#/$defs/sha256" }, "source_id": { "$ref": "#/$defs/sha256" } }, "required": ["compiler_semantics_id", "emitter_semantics_id", "facet_packages", "semantic_id", "snapshot_id", "source_id"], "type": "object" }, "sha256": { "pattern": "^[0-9a-f]{64}$", "type": "string" }, "activity": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["control_index", "id", "index"], "type": "object" }, "architecture": { "additionalProperties": false, "properties": { "component_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "components": { "items": { "$ref": "#/$defs/component" }, "type": "array" }, "concerns": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "edge_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "edges": { "items": { "$ref": "#/$defs/edge" }, "type": "array" }, "model_kinds": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "stakeholders": { "items": { "$ref": "#/$defs/described" }, "type": "array" }, "viewpoints": { "items": { "$ref": "#/$defs/viewpoint" }, "type": "array" }, "views": { "items": { "$ref": "#/$defs/view" }, "type": "array" } }, "required": ["component_kinds", "components", "concerns", "edge_kinds", "edges", "model_kinds", "stakeholders", "viewpoints", "views"], "type": "object" }, "asset": { "additionalProperties": false, "properties": { "component_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["component_index", "id", "index"], "type": "object" }, "catalog": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "component": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index", "kind_id"], "type": "object" }, "control": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "risk_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "risk_index"], "type": "object" }, "described": { "type": "object", "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "name": { "type": "string", "maxLength": 256, "pattern": "^[^\\u0000-\\u001f\\u007f-\\u009f]*$" }, "text": { "type": "string", "maxLength": 4096, "pattern": "^[^\\u0000-\\u0009\\u000b-\\u001f\\u007f-\\u009f]*$" } }, "required": ["id", "index"] }, "edge": { "additionalProperties": false, "properties": { "from_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "kind_id": { "$ref": "#/$defs/qualified_catalog" }, "to_index": { "$ref": "#/$defs/index" } }, "required": ["from_index", "id", "index", "kind_id", "to_index"], "type": "object" }, "facet": { "additionalProperties": false, "properties": { "content_id": { "$ref": "#/$defs/sha256" }, "package": { "enum": ["prism.arch", "prism.qual", "prism.sec"] }, "version": { "const": "1.0.0" } }, "required": ["content_id", "package", "version"], "type": "object" }, "index": { "maximum": 18446744073709552e3, "minimum": 0, "type": "integer" }, "indexed": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["id", "index"], "type": "object" }, "measure": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "requirement_index": { "$ref": "#/$defs/index" }, "threshold": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "requirement_index", "threshold"], "type": "object" }, "measurement": { "additionalProperties": false, "properties": { "control_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "passed": { "type": "boolean" } }, "required": ["control_index", "id", "index", "passed"], "type": "object" }, "qualified_catalog": { "pattern": "^prism\\.(arch|qual|sec)@1\\.0\\.0::[A-Za-z][A-Za-z0-9_]*\\.[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "qualified_entity": { "pattern": "^[A-Za-z][A-Za-z0-9_.]*::[A-Za-z][A-Za-z0-9_]*$", "type": "string" }, "quality": { "additionalProperties": false, "properties": { "characteristics": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" }, "measures": { "items": { "$ref": "#/$defs/measure" }, "type": "array" }, "requirements": { "items": { "$ref": "#/$defs/requirement" }, "type": "array" }, "subcharacteristics": { "items": { "$ref": "#/$defs/subcharacteristic" }, "type": "array" } }, "required": ["characteristics", "measures", "requirements", "subcharacteristics"], "type": "object" }, "requirement": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "subcharacteristic_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "subcharacteristic_index"], "type": "object" }, "risk": { "additionalProperties": false, "properties": { "asset_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "impact_id": { "$ref": "#/$defs/qualified_catalog" }, "index": { "$ref": "#/$defs/index" }, "likelihood_id": { "$ref": "#/$defs/qualified_catalog" }, "threat_index": { "$ref": "#/$defs/index" } }, "required": ["asset_index", "id", "impact_id", "index", "likelihood_id", "threat_index"], "type": "object" }, "security": { "additionalProperties": false, "properties": { "activities": { "items": { "$ref": "#/$defs/activity" }, "type": "array" }, "assets": { "items": { "$ref": "#/$defs/asset" }, "type": "array" }, "controls": { "items": { "$ref": "#/$defs/control" }, "type": "array" }, "impacts": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "likelihoods": { "items": { "$ref": "#/$defs/catalog" }, "type": "array" }, "measurements": { "items": { "$ref": "#/$defs/measurement" }, "type": "array" }, "risks": { "items": { "$ref": "#/$defs/risk" }, "type": "array" }, "threats": { "items": { "$ref": "#/$defs/indexed" }, "type": "array" } }, "required": ["activities", "assets", "controls", "impacts", "likelihoods", "measurements", "risks", "threats"], "type": "object" }, "subcharacteristic": { "additionalProperties": false, "properties": { "characteristic_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" } }, "required": ["characteristic_index", "id", "index"], "type": "object" }, "view": { "additionalProperties": false, "properties": { "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "viewpoint_index": { "$ref": "#/$defs/index" } }, "required": ["id", "index", "model_kind_index", "viewpoint_index"], "type": "object" }, "viewpoint": { "additionalProperties": false, "properties": { "concern_index": { "$ref": "#/$defs/index" }, "id": { "$ref": "#/$defs/qualified_entity" }, "index": { "$ref": "#/$defs/index" }, "model_kind_index": { "$ref": "#/$defs/index" }, "stakeholder_index": { "$ref": "#/$defs/index" } }, "required": ["concern_index", "id", "index", "model_kind_index", "stakeholder_index"], "type": "object" }, "binary_input_digests": { "items": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array", "minItems": 32, "maxItems": 32 }, "maxItems": 64, "type": "array", "description": "The BLAKE3 digests of the inputs a request names, in order." }, "binary_acceptance_vector": { "additionalProperties": false, "type": "object", "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "inputs": { "$ref": "#/$defs/binary_input_digests" }, "response": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" } }, "required": ["inputs", "request", "response"] }, "binary_acceptance_step": { "additionalProperties": false, "type": "object", "properties": { "request": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "inputs": { "$ref": "#/$defs/binary_input_digests" }, "responses": { "items": { "items": { "maximum": 255, "minimum": 0, "type": "integer" }, "type": "array" }, "type": "array" } }, "required": ["inputs", "request", "responses"] }, "binary_session": { "oneOf": [{ "type": "null", "description": "No session: the guest is the stateless world @1." }, { "additionalProperties": false, "type": "object", "description": "The session bounds of the session world @2 or the checkpoint world @3 (#629, HO-47).", "properties": { "state_maximum": { "maximum": 4294967295, "minimum": 0, "type": "integer" }, "response_count_maximum": { "maximum": 65535, "minimum": 1, "type": "integer" } }, "required": ["response_count_maximum", "state_maximum"] }] } } },
        "schemas/documents/model-provenance-v1.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prismpm/model-provenance/1", "title": "ModelProvenance", "description": "The payload of the https://uor.foundation/extension/prismpm-model/v1 extension, section row 3 (Foundation.Holo.V1.PrismExtension.ModelProvenance, ModelProvenanceV1 in crates/prismpm/src/holo/archive.rs).", "type": "object", "additionalProperties": false, "required": ["application_kappa", "cargo_crate_sha256", "cargo_name", "cargo_version", "compiler_semantics_id", "core_wasm_contract", "generated_core_sha256", "guest_content_kappa", "hologram_live_commit", "lcnf_manifest_sha256", "lean4_prod_commit", "lean_manifest_sha256", "lexlean_commit", "lexlean_package_sha256", "model_content_kappa", "model_id", "prism_stdlib_crate_sha256", "schema", "semantic_id", "snapshot_id", "source_id", "stdlib_semantics_id", "target_profile_id", "uor_hologram_commit", "view_binding"], "properties": { "application_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "cargo_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "cargo_name": { "type": "string", "pattern": "^[A-Za-z0-9_-]{1,64}$" }, "cargo_version": { "type": "string", "minLength": 1, "maxLength": 128 }, "compiler_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "core_wasm_contract": { "const": "hologram:guest/core-wasm@1" }, "generated_core_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "guest_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "hologram_live_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lcnf_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lean4_prod_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lean_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lexlean_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lexlean_package_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "model_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "prism_stdlib_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "schema": { "const": "prismpm/model-provenance/1" }, "semantic_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "snapshot_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "source_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "stdlib_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "target_profile_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "uor_hologram_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "view_binding": { "description": "PrismPM requires the present form, with a present browser projection, for a portable view application.", "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "browser_projection", "view_content_kappa", "view_model_id"], "properties": { "tag": { "const": "present" }, "browser_projection": { "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "sha256"], "properties": { "tag": { "const": "present" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] }, "view_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "view_model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] } } },
        "schemas/documents/model-provenance-v2.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prismpm/model-provenance/2", "title": "ModelProvenance", "description": "Object 2 of a holo v5 (ADR-017): the model provenance, ModelProvenanceV1 in crates/prismpm/src/holo/archive.rs with every kappa a \u03BA-label, sha256: and the hex SHA-256 of the bytes it names.", "type": "object", "additionalProperties": false, "required": ["application_kappa", "cargo_crate_sha256", "cargo_name", "cargo_version", "compiler_semantics_id", "core_wasm_contract", "generated_core_sha256", "guest_content_kappa", "hologram_live_commit", "lcnf_manifest_sha256", "lean4_prod_commit", "lean_manifest_sha256", "lexlean_commit", "lexlean_package_sha256", "model_content_kappa", "model_id", "prism_stdlib_crate_sha256", "schema", "semantic_id", "snapshot_id", "source_id", "stdlib_semantics_id", "target_profile_id", "uor_hologram_commit", "view_binding"], "properties": { "application_kappa": { "type": "string", "pattern": "^sha256:[0-9a-f]{64}$" }, "cargo_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "cargo_name": { "type": "string", "pattern": "^[A-Za-z0-9_-]{1,64}$" }, "cargo_version": { "type": "string", "minLength": 1, "maxLength": 128 }, "compiler_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "core_wasm_contract": { "description": "The guest contract, as the manifest's wasm layer names it: the stateless world, or from format revision 2026-11-18 the session or checkpoint world (HO-49).", "enum": ["hologram:guest/core-wasm@1", "hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"] }, "generated_core_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "guest_content_kappa": { "type": "string", "pattern": "^sha256:[0-9a-f]{64}$" }, "hologram_live_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lcnf_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lean4_prod_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lean_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lexlean_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lexlean_package_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "model_content_kappa": { "type": "string", "pattern": "^sha256:[0-9a-f]{64}$" }, "model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "prism_stdlib_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "schema": { "const": "prismpm/model-provenance/2" }, "semantic_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "snapshot_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "source_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "stdlib_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "target_profile_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "uor_hologram_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "view_binding": { "description": "PrismPM requires the present form, with a present browser projection, for a portable view application.", "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "browser_projection", "view_content_kappa", "view_model_id"], "properties": { "tag": { "const": "present" }, "browser_projection": { "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "sha256"], "properties": { "tag": { "const": "present" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] }, "view_content_kappa": { "type": "string", "pattern": "^sha256:[0-9a-f]{64}$" }, "view_model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] } } },
        "schemas/documents/model-provenance-v3.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prismpm/model-provenance/3", "title": "ModelProvenance", "description": "Object 2 of a holo v6 (ADR-018): the model provenance of a holo v5 (prismpm/model-provenance/2) with every kappa a \u03BA-label, blake3: and the hex unkeyed BLAKE3 of the bytes it names. The build's *_sha256 fields and LexLean's ids are kept as they are.", "type": "object", "additionalProperties": false, "required": ["application_kappa", "cargo_crate_sha256", "cargo_name", "cargo_version", "compiler_semantics_id", "core_wasm_contract", "generated_core_sha256", "guest_content_kappa", "hologram_live_commit", "lcnf_manifest_sha256", "lean4_prod_commit", "lean_manifest_sha256", "lexlean_commit", "lexlean_package_sha256", "model_content_kappa", "model_id", "prism_stdlib_crate_sha256", "schema", "semantic_id", "snapshot_id", "source_id", "stdlib_semantics_id", "target_profile_id", "uor_hologram_commit", "view_binding"], "properties": { "application_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "cargo_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "cargo_name": { "type": "string", "pattern": "^[A-Za-z0-9_-]{1,64}$" }, "cargo_version": { "type": "string", "minLength": 1, "maxLength": 128 }, "compiler_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "core_wasm_contract": { "description": "The guest contract, as the manifest's wasm layer names it: the stateless world, or from format revision 2026-11-18 the session or checkpoint world (HO-49).", "enum": ["hologram:guest/core-wasm@1", "hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"] }, "generated_core_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "guest_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "hologram_live_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lcnf_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lean4_prod_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lean_manifest_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "lexlean_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "lexlean_package_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "model_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "prism_stdlib_crate_sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "schema": { "const": "prismpm/model-provenance/3" }, "semantic_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "snapshot_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "source_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "stdlib_semantics_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "target_profile_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "uor_hologram_commit": { "type": "string", "pattern": "^[0-9a-f]{40}$" }, "view_binding": { "description": "PrismPM requires the present form, with a present browser projection, for a portable view application.", "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "browser_projection", "view_content_kappa", "view_model_id"], "properties": { "tag": { "const": "present" }, "browser_projection": { "oneOf": [{ "type": "object", "additionalProperties": false, "required": ["tag"], "properties": { "tag": { "const": "none" } } }, { "type": "object", "additionalProperties": false, "required": ["tag", "sha256"], "properties": { "tag": { "const": "present" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] }, "view_content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "view_model_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }] } } },
        "schemas/holo/app-manifest.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/holo/app-manifest/1", "title": "HoloAppManifest", "description": "The decoded 356-byte application manifest, section kind 15 (Foundation.Holo.V1.Wire.validAppManifest).", "type": "object", "additionalProperties": false, "required": ["uri", "labels", "suffix"], "properties": { "uri": { "const": "https://hologram.foundation/realization/app-manifest" }, "labels": { "description": "The capability set, the Core-Wasm guest and the HOLOVIEW bundle, in that order.", "type": "array", "minItems": 3, "maxItems": 3, "prefixItems": [{ "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }], "items": false }, "suffix": { "description": "The fixed 86-byte layer suffix as lowercase hex (wireManifestSuffix).", "const": "5200000000000000020000000008000000686f6c6f5f72756e1a000000686f6c6f6772616d3a67756573742f636f72652d7761736d4031030a000000696e6465782e68746d6c08000000706f727461626c6500000000" } } },
        "schemas/holo/application-directory.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/holo/application-directory/1", "title": "HoloApplicationDirectory", "description": "The application-directory/v1 extension payload, section row 2, as PrismPM writes it (Directory in crates/prismpm/src/holo/archive.rs). Hologram owns the extension. Blobs are sorted by kappa.", "type": "object", "additionalProperties": false, "required": ["schema_version", "primary_layer", "requires_kappa", "layers", "children", "blobs"], "properties": { "schema_version": { "const": 1 }, "primary_layer": { "const": 0 }, "requires_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "layers": { "type": "array", "minItems": 2, "maxItems": 2, "prefixItems": [{ "type": "object", "additionalProperties": false, "required": ["position", "kind", "content_kappa", "entry", "contract", "architecture", "surface", "engine"], "properties": { "position": { "const": 0 }, "kind": { "const": "wasm" }, "content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "entry": { "const": "holo_run" }, "contract": { "const": "hologram:guest/core-wasm@1" }, "architecture": { "const": null }, "surface": { "const": null }, "engine": { "const": null } } }, { "type": "object", "additionalProperties": false, "required": ["position", "kind", "content_kappa", "entry", "contract", "architecture", "surface", "engine"], "properties": { "position": { "const": 1 }, "kind": { "const": "view" }, "content_kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "entry": { "const": "index.html" }, "contract": { "const": null }, "architecture": { "const": null }, "surface": { "const": "portable" }, "engine": { "const": null } } }], "items": false }, "children": { "type": "array", "maxItems": 0 }, "blobs": { "type": "array", "minItems": 4, "maxItems": 4, "uniqueItems": true, "items": { "type": "object", "additionalProperties": false, "required": ["kappa", "byte_length"], "properties": { "kappa": { "type": "string", "pattern": "^blake3:[0-9a-f]{64}$" }, "byte_length": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 } } } } } },
        "schemas/holo/archive.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/holo/archive/1", "title": "HoloArchive", "description": "The decoded header, section table and footer of a holo, format revision 2026-10-23 (Foundation.Holo.V1.Wire). Sections are contiguous from offset 202 and end 32 bytes before the end of the file; JSON Schema cannot state that, so readers check it.", "type": "object", "additionalProperties": false, "required": ["magic", "version", "flags", "sections", "footer"], "properties": { "magic": { "const": "HOLO" }, "version": { "const": 4 }, "flags": { "const": 0 }, "sections": { "type": "array", "minItems": 8, "maxItems": 8, "prefixItems": [{ "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 15 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991, "const": 202 }, "length": { "type": "integer", "minimum": 0, "maximum": 9007199254740991, "const": 356 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 8 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 14 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 14 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 16 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 71, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 16 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 71, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 16 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 71, "maximum": 9007199254740991 } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "offset", "length"], "properties": { "kind": { "const": 16 }, "offset": { "type": "integer", "minimum": 0, "maximum": 9007199254740991 }, "length": { "type": "integer", "minimum": 71, "maximum": 9007199254740991 } } }], "items": false }, "footer": { "type": "string", "pattern": "^[0-9a-f]{64}$", "description": "The 32-byte BLAKE3 footer as lowercase hex: the archive fingerprint." } } },
        "schemas/holo/evaluator-source-manifest.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/holo/evaluator-source-manifest/4", "title": "HoloEvaluatorSourceManifest", "description": "Object 1 of a holo v6 (ADR-018) whose provenance is prismpm/evaluator-provenance/1: canonical JSON naming the inputs of a build made with nothing compiled, by SHA-256. Such a build has no LexLean build manifest, coverage or kernel IR to name, so it names the model document and, when the holo carries its semantic snapshot, that snapshot, whose sha256 is the snapshot object's.", "type": "object", "additionalProperties": false, "required": ["files", "semantic_id", "source_id", "version"], "properties": { "files": { "type": "array", "description": "The model document, then the semantic snapshot when the holo carries it.", "minItems": 1, "maxItems": 2, "prefixItems": [{ "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "model-document" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "lexlean-semantic-snapshot" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }], "items": false }, "semantic_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "source_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "version": { "const": 4 } } },
        "schemas/holo/source-manifest.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/holo/source-manifest/4", "title": "HoloSourceManifest", "description": "The metadata section, kind 8: canonical JSON naming the proof and build inputs by SHA-256 (source_manifest in crates/prismpm/src/application_build.rs).", "type": "object", "additionalProperties": false, "required": ["files", "semantic_id", "source_id", "version"], "properties": { "files": { "type": "array", "description": "The four inputs of a build, in this order, and in a holo v6 that carries its semantic snapshot a fifth row naming it, whose sha256 is the snapshot object's (ADR-018).", "minItems": 4, "maxItems": 5, "prefixItems": [{ "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "lexlean-build-manifest" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "lean4-prod-coverage" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "lean4-prod-kernel-ir" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "model-document" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, { "type": "object", "additionalProperties": false, "required": ["kind", "sha256"], "properties": { "kind": { "const": "lexlean-semantic-snapshot" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }], "items": false }, "semantic_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "source_id": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "version": { "const": 4 } } }
      });
      return Object.freeze({ SCHEMA_FILES });
    })();
    __sha256 = (() => {
      const K2 = new Uint32Array([
        1116352408,
        1899447441,
        3049323471,
        3921009573,
        961987163,
        1508970993,
        2453635748,
        2870763221,
        3624381080,
        310598401,
        607225278,
        1426881987,
        1925078388,
        2162078206,
        2614888103,
        3248222580,
        3835390401,
        4022224774,
        264347078,
        604807628,
        770255983,
        1249150122,
        1555081692,
        1996064986,
        2554220882,
        2821834349,
        2952996808,
        3210313671,
        3336571891,
        3584528711,
        113926993,
        338241895,
        666307205,
        773529912,
        1294757372,
        1396182291,
        1695183700,
        1986661051,
        2177026350,
        2456956037,
        2730485921,
        2820302411,
        3259730800,
        3345764771,
        3516065817,
        3600352804,
        4094571909,
        275423344,
        430227734,
        506948616,
        659060556,
        883997877,
        958139571,
        1322822218,
        1537002063,
        1747873779,
        1955562222,
        2024104815,
        2227730452,
        2361852424,
        2428436474,
        2756734187,
        3204031479,
        3329325298
      ]);
      const H0 = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
      function ror(x, n) {
        return x >>> n | x << 32 - n;
      }
      function compress2(h, w, block, at) {
        for (let i = 0; i < 16; i++) {
          const j = at + i * 4;
          w[i] = (block[j] << 24 | block[j + 1] << 16 | block[j + 2] << 8 | block[j + 3]) >>> 0;
        }
        for (let i = 16; i < 64; i++) {
          const a2 = w[i - 15];
          const b2 = w[i - 2];
          const s0 = ror(a2, 7) ^ ror(a2, 18) ^ a2 >>> 3;
          const s1 = ror(b2, 17) ^ ror(b2, 19) ^ b2 >>> 10;
          w[i] = w[i - 16] + s0 + w[i - 7] + s1 >>> 0;
        }
        let [a, b, c, d, e, f, g, k] = h;
        for (let i = 0; i < 64; i++) {
          const t1 = k + (ror(e, 6) ^ ror(e, 11) ^ ror(e, 25)) + (e & f ^ ~e & g) + K2[i] + w[i] >>> 0;
          const t2 = (ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + (a & b ^ a & c ^ b & c) >>> 0;
          k = g;
          g = f;
          f = e;
          e = d + t1 >>> 0;
          d = c;
          c = b;
          b = a;
          a = t1 + t2 >>> 0;
        }
        h[0] = h[0] + a >>> 0;
        h[1] = h[1] + b >>> 0;
        h[2] = h[2] + c >>> 0;
        h[3] = h[3] + d >>> 0;
        h[4] = h[4] + e >>> 0;
        h[5] = h[5] + f >>> 0;
        h[6] = h[6] + g >>> 0;
        h[7] = h[7] + k >>> 0;
      }
      function sha256Hex2(bytes) {
        const h = H0.slice();
        const w = new Uint32Array(64);
        const whole = bytes.length - bytes.length % 64;
        for (let at = 0; at < whole; at += 64) compress2(h, w, bytes, at);
        const rest = bytes.length - whole;
        const tail = new Uint8Array(rest < 56 ? 64 : 128);
        tail.set(bytes.subarray(whole));
        tail[rest] = 128;
        const bits = bytes.length * 8;
        const view = new DataView(tail.buffer);
        view.setUint32(tail.length - 8, Math.floor(bits / 4294967296), false);
        view.setUint32(tail.length - 4, bits >>> 0, false);
        for (let at = 0; at < tail.length; at += 64) compress2(h, w, tail, at);
        let s = "";
        for (const word of h) s += word.toString(16).padStart(8, "0");
        return s;
      }
      return Object.freeze({ sha256Hex: sha256Hex2 });
    })();
    __reader = (() => {
      const { MAGIC: MAGIC5, PHYSICAL_VERSION: PHYSICAL_VERSION2, FLAGS: FLAGS2, HEADER_LENGTH: HEADER_LENGTH3, TABLE_ENTRY_LENGTH: TABLE_ENTRY_LENGTH3, FOOTER_LENGTH: FOOTER_LENGTH3, SECTION_ORDER: SECTION_ORDER2, SECTION_KIND: SECTION_KIND2, LABEL_PREFIX: LABEL_PREFIX2, LABEL_LENGTH: LABEL_LENGTH3, APP_MANIFEST: APP_MANIFEST2, CAPABILITY_SET: CAPABILITY_SET2, EXTENSION: EXTENSION2, ATTESTATION_BUNDLE: ATTESTATION_BUNDLE2 } = __vendor_spec;
      function u643(view, offset) {
        const value = view.getBigUint64(offset, true);
        return value > BigInt(Number.MAX_SAFE_INTEGER) ? null : Number(value);
      }
      function readStructure(bytes) {
        const checks = [];
        const result = { checks, ok: false, sections: [], bodyEnd: Math.max(0, bytes.length - FOOTER_LENGTH3) };
        const pass = (id, detail) => checks.push({ id, status: "pass", detail });
        const fail4 = (id, detail) => {
          checks.push({ id, status: "fail", detail });
          return result;
        };
        if (bytes.length < 4) return fail4("archive.magic", `the input is ${bytes.length} bytes, too short for the ${MAGIC5} magic`);
        const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
        if (magic !== MAGIC5) return fail4("archive.magic", `expected magic ${MAGIC5}, found ${JSON.stringify(magic)}`);
        pass("archive.magic", `magic ${MAGIC5}`);
        if (bytes.length < HEADER_LENGTH3 + FOOTER_LENGTH3) {
          return fail4("archive.version", `the archive is ${bytes.length} bytes, shorter than its header and footer`);
        }
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const version = view.getUint16(4, true);
        if (version !== PHYSICAL_VERSION2) return fail4("archive.version", `expected physical version ${PHYSICAL_VERSION2}, found ${version}`);
        pass("archive.version", `physical version ${version}`);
        const flags = view.getUint16(6, true);
        if (flags !== FLAGS2) return fail4("archive.flags", `expected flags ${FLAGS2}, found ${flags}`);
        pass("archive.flags", `flags ${flags}`);
        const count = view.getUint16(8, true);
        const tableEnd = HEADER_LENGTH3 + count * TABLE_ENTRY_LENGTH3;
        const bodyEnd = bytes.length - FOOTER_LENGTH3;
        if (tableEnd > bodyEnd) return fail4("archive.table", `a table of ${count} sections needs ${tableEnd} bytes; the body has ${bodyEnd}`);
        let cursor = tableEnd;
        for (let i = 0; i < count; i++) {
          const at = HEADER_LENGTH3 + i * TABLE_ENTRY_LENGTH3;
          const kind = u643(view, at);
          const offset = u643(view, at + 8);
          const length = u643(view, at + 16);
          if (kind === null || offset === null || length === null) return fail4("archive.table", `section ${i} has a field above 2^53`);
          if (offset !== cursor) return fail4("archive.table", `section ${i} starts at ${offset}, expected ${cursor}`);
          if (offset + length > bodyEnd) return fail4("archive.table", `section ${i} ends at ${offset + length}, past the body end ${bodyEnd}: the archive is truncated`);
          result.sections.push({ index: i, kind, offset, length });
          cursor = offset + length;
        }
        if (cursor !== bodyEnd) {
          return fail4("archive.table", `the sections end at ${cursor} but the footer starts at ${bodyEnd}: the archive is truncated or padded`);
        }
        const refused2 = wireProblem(bytes, result.sections);
        if (refused2) return fail4("archive.table", `the section table is not one the Holo/1 wire model admits: ${refused2}`);
        pass("archive.table", `${count} sections, contiguous, ending at the footer, admitted by the Wire codec`);
        result.ok = true;
        return result;
      }
      const ascii = (text2) => Uint8Array.from(text2, (c) => c.charCodeAt(0));
      const fromHex3 = (hex4) => Uint8Array.from(hex4.match(/../g), (pair) => parseInt(pair, 16));
      const extensionPrefix = (name) => Uint8Array.from([name.length & 255, name.length >> 8, ...ascii(name)]);
      const DIRECTORY_PREFIX = extensionPrefix(EXTENSION2.APPLICATION_DIRECTORY);
      const PROVENANCE_PREFIX = extensionPrefix(EXTENSION2.PRISMPM_MODEL);
      const ATTESTATION_PREFIX = extensionPrefix(ATTESTATION_BUNDLE2.EXTENSION);
      const MANIFEST_PREFIX = fromHex3(APP_MANIFEST2.PREFIX_HEX);
      const MANIFEST_SUFFIX = fromHex3(APP_MANIFEST2.SUFFIX_HEX);
      const EMPTY_CAPABILITIES = fromHex3(CAPABILITY_SET2.EMPTY_HEX);
      const LF2 = ATTESTATION_BUNDLE2.LINE_TERMINATOR;
      const HEX_DIGIT = /^[0-9a-f]$/;
      const startsWith = (value, prefix) => value.length >= prefix.length && prefix.every((byte, i) => value[i] === byte);
      const equal2 = (a, b) => a.length === b.length && startsWith(a, b);
      function less(a, b) {
        for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i];
        return a.length < b.length;
      }
      const kappa4 = (value) => value.length === LABEL_LENGTH3 && startsWith(value, ascii(LABEL_PREFIX2)) && [...value.subarray(LABEL_PREFIX2.length)].every((b) => HEX_DIGIT.test(String.fromCharCode(b)));
      const text = (value) => String.fromCharCode(...value);
      function wireProblem(bytes, rows) {
        const count = rows.length;
        if (count !== SECTION_ORDER2.length && count !== SECTION_ORDER2.length + 1) {
          return `it has ${count} rows; the wire model admits ${SECTION_ORDER2.length}, or ${SECTION_ORDER2.length + 1} with the attestation row last`;
        }
        const kinds = count === SECTION_ORDER2.length ? SECTION_ORDER2 : [...SECTION_ORDER2, ATTESTATION_BUNDLE2.SECTION_KIND];
        for (const row of rows) {
          if (row.kind !== kinds[row.index]) return `row ${row.index} is kind ${row.kind}, where the wire model puts kind ${kinds[row.index]}`;
        }
        const payload = (row) => bytes.subarray(row.offset, row.offset + row.length);
        if (rows[1].length === 0) return "the metadata row is empty";
        if (!startsWith(payload(rows[2]), DIRECTORY_PREFIX)) return `row 2 is not the ${EXTENSION2.APPLICATION_DIRECTORY} extension`;
        if (!startsWith(payload(rows[3]), PROVENANCE_PREFIX)) return `row 3 is not the ${EXTENSION2.PRISMPM_MODEL} extension`;
        const manifest = payload(rows[0]);
        if (manifest.length !== APP_MANIFEST2.LENGTH) return `the application manifest is ${manifest.length} bytes, not ${APP_MANIFEST2.LENGTH}`;
        if (!startsWith(manifest, MANIFEST_PREFIX)) return "the application manifest does not start with the Wire manifest prefix";
        if (!equal2(manifest.subarray(APP_MANIFEST2.LENGTH - APP_MANIFEST2.SUFFIX_LENGTH), MANIFEST_SUFFIX)) return "the application manifest does not end with the Wire manifest suffix";
        const references = APP_MANIFEST2.LABELS.map((role, i) => {
          const at = APP_MANIFEST2.PREFIX_LENGTH + i * LABEL_LENGTH3;
          return { role, label: manifest.subarray(at, at + LABEL_LENGTH3) };
        });
        const malformed = references.find((r) => !kappa4(r.label));
        if (malformed) return `the application manifest's ${malformed.role} reference is not a blake3 label`;
        const blobs = rows.filter((row) => row.kind === SECTION_KIND2.CONTENT_BLOB).map(payload);
        for (const [i, blob] of blobs.entries()) {
          if (!kappa4(blob.subarray(0, LABEL_LENGTH3))) return `content blob ${i} does not start with a blake3 label`;
          if (i > 0 && !less(blobs[i - 1].subarray(0, LABEL_LENGTH3), blob.subarray(0, LABEL_LENGTH3))) {
            return `content blob ${i} (${text(blob.subarray(0, LABEL_LENGTH3))}) is not after ${text(blobs[i - 1].subarray(0, LABEL_LENGTH3))}: blobs are in ascending label order`;
          }
        }
        for (const { role, label: label2 } of references) {
          const blob = blobs.find((b) => equal2(b.subarray(0, LABEL_LENGTH3), label2));
          if (!blob) return `the application manifest's ${role} reference ${text(label2)} names no content blob`;
          if (role === APP_MANIFEST2.LABELS[0] && !equal2(blob.subarray(LABEL_LENGTH3), EMPTY_CAPABILITIES)) {
            return `the capability set blob ${text(label2)} is not the empty capability set the wire model admits`;
          }
        }
        if (count > SECTION_ORDER2.length) {
          const row = payload(rows[SECTION_ORDER2.length]);
          if (!startsWith(row, ATTESTATION_PREFIX)) return `row ${SECTION_ORDER2.length} is not the ${ATTESTATION_BUNDLE2.EXTENSION} extension`;
          if (row.length < ATTESTATION_PREFIX.length + 2) return "the attestation row holds no bundle line";
          if (row[row.length - 1] !== LF2) return "the attestation row does not end with LF";
          if (row[ATTESTATION_PREFIX.length] === LF2) return "the attestation row starts with a blank line";
          for (let i = 0; i + 1 < row.length; i++) if (row[i] === LF2 && row[i + 1] === LF2) return "the attestation row holds a blank line";
        }
        return null;
      }
      return Object.freeze({ readStructure });
    })();
    __holo5 = (() => {
      const { sha256Hex: sha256Hex2 } = __sha256;
      const { blake3Hex: blake3Hex2 } = __vendor_blake3;
      const MANIFEST_SCHEMA2 = "prism/holo/5";
      const PROVENANCE_SCHEMA3 = "prismpm/model-provenance/2";
      const FORMATS = Object.freeze({
        5: Object.freeze({ profile: 1, manifest: MANIFEST_SCHEMA2, provenance: PROVENANCE_SCHEMA3, kappa: /^sha256:[0-9a-f]{64}$/, prefix: "sha256:", hash: sha256Hex2, seal: "UORC-SHA256-CHAIN-v1" }),
        6: Object.freeze({ profile: 2, manifest: "prism/holo/6", provenance: "prismpm/model-provenance/3", kappa: /^blake3:[0-9a-f]{64}$/, prefix: "blake3:", hash: blake3Hex2, seal: "BLAKE3" })
      });
      const ROLES = Object.freeze(["manifest", "source-manifest", "provenance", "capabilities", "guest", "view", "model"]);
      const ROLE_ATTESTATIONS2 = "attestations";
      const CONTENT = Object.freeze({ capabilities: 3, guest: 4, view: 5, model: 6 });
      const OPTIONAL_ROLES = Object.freeze(["snapshot", "sources"]);
      const SOURCES_SCHEMA2 = "prism/model-sources/1";
      const SNAPSHOT_SOURCE_KIND2 = "lexlean-semantic-snapshot";
      const SOURCE_FILES2 = Object.freeze(["prism.toml", "lexlean.toml", "lexlean.lock", "lakefile.toml", "lean-toolchain", "lake-manifest.json"]);
      function optionalRolesOf2(manifestBytes) {
        try {
          const rows = JSON.parse(utf83.decode(manifestBytes))?.objects;
          if (!Array.isArray(rows)) return [];
          const listed = new Set(rows.map((row) => row?.role));
          return OPTIONAL_ROLES.filter((role) => listed.has(role));
        } catch {
          return [];
        }
      }
      function isSourcePath2(path) {
        if (typeof path !== "string" || path.length === 0 || path.length > 1024 || path.includes("\\") || /[\u0000-\u001f]/.test(path)) return false;
        const parts = path.split("/");
        if (parts.some((part) => part === "" || part === "." || part === "..")) return false;
        if (SOURCE_FILES2.includes(path)) return true;
        if (parts[0] === "src" && parts.length >= 2 && path.endsWith(".lex.tex") && parts[parts.length - 1] !== ".lex.tex") return true;
        return parts[0] === "language" && parts.length >= 2;
      }
      const compareBytes2 = (a, b) => {
        const x = new TextEncoder().encode(a);
        const y = new TextEncoder().encode(b);
        for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
        return x.length - y.length;
      };
      function sourcesProblem(bytes) {
        if (versionOf(bytes) !== 6) return "the sources object is not a holo v6 container";
        const nested = readArchive(bytes, SOURCES_BUDGET);
        if (nested.problem) return `the sources object does not read: ${nested.problem}`;
        if (!nested.sealed) return "the sources object's BLAKE3 seal does not match";
        const decoded = decode2(nested.objects[0].bytes);
        if (decoded.error) return `the sources index ${decoded.error}`;
        const index = decoded.value;
        if (canonical2(index) !== utf83.decode(nested.objects[0].bytes)) return "the sources index is not canonical JSON";
        if (index.schema !== SOURCES_SCHEMA2 || !Array.isArray(index.files) || Object.keys(index).length !== 2) return `the sources index is not ${SOURCES_SCHEMA2}`;
        if (index.files.length === 0) return "the sources index lists no file";
        if (index.files.length !== nested.objects.length - 1) return `the sources index lists ${index.files.length} files and the container holds ${nested.objects.length - 1}`;
        for (const [i, file] of index.files.entries()) {
          if (!file || typeof file !== "object" || Object.keys(file).sort().join() !== "kappa,length,path") return `sources file ${i} is not { path, kappa, length }`;
          if (!isSourcePath2(file.path)) return `sources file ${JSON.stringify(file.path)} is not a file that decides the model`;
          if (i > 0 && compareBytes2(index.files[i - 1].path, file.path) >= 0) return "the sources paths are not unique and sorted by their bytes";
          const content = nested.objects[i + 1].bytes;
          if (file.kappa !== kappa4(content, 6) || file.length !== content.length) return `sources file ${file.path} is not the bytes the index names`;
        }
        return null;
      }
      const BUDGET = Object.freeze({ objects: 16, bytes: 2 ** 30 });
      const SOURCES_BUDGET = Object.freeze({ objects: 4097, bytes: 2 ** 28 });
      const SEAL_LENGTH2 = 32;
      const TAG2 = Uint8Array.from("UORC-SHA256-CHAIN-v1\0", (c) => c.charCodeAt(0));
      const utf83 = new TextDecoder("utf-8", { fatal: true });
      const isUorc2 = (bytes) => bytes.length >= 4 && bytes[0] === 85 && bytes[1] === 79 && bytes[2] === 82 && bytes[3] === 67;
      const kappa4 = (bytes, version = 5) => `${FORMATS[version].prefix}${FORMATS[version].hash(bytes)}`;
      function versionOf(bytes) {
        if (bytes.length < 6 || bytes[4] !== 2) return null;
        if (bytes[5] === 1) return 5;
        return bytes[5] === 2 ? 6 : null;
      }
      const fromHex3 = (hex4) => Uint8Array.from(hex4.match(/../g), (pair) => parseInt(pair, 16));
      function concat2(parts) {
        const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
        let at = 0;
        for (const part of parts) {
          out.set(part, at);
          at += part.length;
        }
        return out;
      }
      const sha = (parts) => fromHex3(sha256Hex2(concat2(parts)));
      function chainHex(preimage) {
        let c = sha([TAG2, Uint8Array.of(0)]);
        const whole = preimage.length - preimage.length % 64;
        for (let at = 0; at < whole; at += 64) c = sha([TAG2, Uint8Array.of(1), c, preimage.subarray(at, at + 64)]);
        const tail = preimage.subarray(whole);
        return sha256Hex2(concat2([TAG2, Uint8Array.of(2), c, Uint8Array.of(tail.length), tail]));
      }
      function readUleb2(bytes, at) {
        let value = 0;
        let scale = 1;
        for (const start = at; ; ) {
          if (at >= bytes.length || at - start > 7) return null;
          const byte = bytes[at++];
          value += (byte & 127) * scale;
          scale *= 128;
          if (byte < 128) return byte === 0 && at - start > 1 || !Number.isSafeInteger(value) ? null : [value, at];
        }
      }
      function readArchive(bytes, budget = BUDGET) {
        const refuse12 = (problem, check = "archive.table") => ({ problem, check });
        const version = versionOf(bytes);
        if (version === null) return refuse12("a holo v5 or v6 file is a UORC archive (format 2, profile 1 or 2)", "archive.version");
        if (bytes.length < 8 + SEAL_LENGTH2) return refuse12("the UORC archive is truncated");
        const preimage = bytes.subarray(0, bytes.length - SEAL_LENGTH2);
        const seal = Array.from(bytes.subarray(bytes.length - SEAL_LENGTH2), (b) => b.toString(16).padStart(2, "0")).join("");
        if (preimage[6] !== 0 || preimage[7] !== 0) return refuse12("a holo is a self-contained archive whose objects are stored raw", "archive.flags");
        let read = readUleb2(preimage, 8);
        if (!read) return refuse12("the object count is not a ULEB128");
        const [count] = read;
        if (count === 0 || count > budget.objects) return refuse12(`the archive declares ${count} objects; a holo holds 1 to ${budget.objects}`);
        let at = read[1];
        const lengths = [];
        let total = 0;
        for (let i = 0; i < count; i++) {
          read = readUleb2(preimage, at);
          if (!read) return refuse12("an object length is not a ULEB128");
          total += read[0];
          if (total > budget.bytes) return refuse12("the archive exceeds the decode budget");
          lengths.push(read[0]);
          at = read[1];
        }
        read = readUleb2(preimage, at);
        if (!read) return refuse12("the body length is not a ULEB128");
        if (read[0] !== total || preimage.length - read[1] !== total) return refuse12("the body length disagrees with the objects, or the archive has trailing bytes");
        let offset = read[1];
        const objects = lengths.map((length, index) => {
          const object = { index, offset, length, bytes: preimage.subarray(offset, offset + length) };
          offset += length;
          return object;
        });
        return { version, objects, seal, sealed: (version === 6 ? blake3Hex2(preimage) : chainHex(preimage)) === seal };
      }
      function uleb2(n) {
        const out = [];
        do {
          let byte = n % 128;
          n = Math.floor(n / 128);
          if (n > 0) byte |= 128;
          out.push(byte);
        } while (n > 0);
        return Uint8Array.from(out);
      }
      function withoutRecords(bytes) {
        const version = versionOf(bytes);
        if (version === null) return null;
        const archive = readArchive(bytes);
        if (archive.problem || !archive.sealed) return null;
        const base = ROLES.length + (version === 6 ? optionalRolesOf2(archive.objects[0].bytes).length : 0);
        if (archive.objects.length !== base + 1) return null;
        let text;
        try {
          text = utf83.decode(archive.objects[base].bytes);
        } catch {
          return null;
        }
        if (text === "" || !text.endsWith("\n")) return null;
        for (const line of text.slice(0, -1).split("\n")) {
          const decoded = decode2(new TextEncoder().encode(line));
          const signatures = decoded.value?.dsseEnvelope?.signatures;
          if (decoded.error || !Array.isArray(signatures) || signatures.length === 0 || signatures.some((signature) => signature?.sig !== "")) return null;
        }
        const kept = archive.objects.slice(0, base).map((object) => object.bytes);
        const total = kept.reduce((n, object) => n + object.length, 0);
        const preimage = concat2([bytes.subarray(0, 8), uleb2(kept.length), ...kept.map((object) => uleb2(object.length)), uleb2(total), ...kept]);
        const seal = fromHex3(version === 6 ? blake3Hex2(preimage) : chainHex(preimage));
        return { bytes: concat2([preimage, seal]), holo: kappa4(bytes, version) };
      }
      function canonical2(value) {
        if (Array.isArray(value)) return `[${value.map(canonical2).join(",")}]`;
        if (value && typeof value === "object") {
          return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical2(value[key])}`).join(",")}}`;
        }
        return JSON.stringify(value);
      }
      function decode2(bytes) {
        try {
          const value = JSON.parse(utf83.decode(bytes));
          return value && typeof value === "object" && !Array.isArray(value) ? { value } : { error: "is not a JSON object" };
        } catch (error) {
          return { error: `is not JSON: ${error.message}` };
        }
      }
      function analyzeV5(bytes, context) {
        const { spec, schemaErrors, checkWorld } = context;
        const version = versionOf(bytes) ?? 5;
        const format = FORMATS[version];
        const KAPPA3 = format.kappa;
        const admitted = new Set(Object.values(spec.FORMAT_REVISIONS).filter((r) => r.holoVersions.includes(version)).flatMap((r) => r.coreWasmContracts));
        const entryOf = (contract2) => contract2 === spec.CORE_WASM_SESSION.CONTRACT || contract2 === spec.CORE_WASM_CHECKPOINT.CONTRACT ? spec.CORE_WASM_SESSION.ENTRY : spec.CORE_WASM.ENTRY;
        const layersOf = (guest2, view, contract2 = spec.CORE_WASM.CONTRACT) => [
          { contract: admitted.has(contract2) ? contract2 : spec.CORE_WASM.CONTRACT, entry: entryOf(admitted.has(contract2) ? contract2 : spec.CORE_WASM.CONTRACT), kappa: guest2, kind: "wasm" },
          { entry: spec.HOLOVIEW.ENTRY, kappa: view, kind: "view", surface: "portable" }
        ];
        const checks = [{ id: "archive.magic", level: "archive", status: "pass", detail: "magic UORC" }];
        const facts = { v5: true, holoVersion: version, structure: { ok: false }, sections: [], documents: {}, roles: {}, revision: null, layoutRevision: null, footer: null, fingerprint: null, newestDifferences: [] };
        const add = (level, id, ok, detail) => checks.push({ id, level, status: ok ? "pass" : "fail", detail });
        const skip = (level, id, detail) => checks.push({ id, level, status: "skip", detail });
        const archive = readArchive(bytes);
        if (archive.problem) {
          for (const id of context.structureIds.slice(1)) {
            if (id === archive.check) add("archive", id, false, archive.problem);
            else if (!checks.some((c) => c.id === archive.check)) add("archive", id, true, `UORC format 2, profile ${format.profile}`);
          }
          for (const id of context.archiveIds) if (!checks.some((c) => c.id === id)) skip("archive", id, `not checked: ${archive.check} failed`);
          for (const id of context.documentIds) skip("documents", id, `not checked: ${archive.check} failed`);
          return { checks, facts };
        }
        add("archive", "archive.version", true, `UORC format 2, profile ${format.profile}`);
        add("archive", "archive.flags", true, "a self-contained archive, objects stored raw");
        add("archive", "archive.table", true, `${archive.objects.length} objects, contiguous, ending at the seal`);
        facts.structure.ok = true;
        facts.footer = { stored: archive.seal, computed: archive.sealed ? archive.seal : null, matches: archive.sealed };
        facts.fingerprint = kappa4(bytes, version);
        add(
          "archive",
          "archive.footer",
          archive.sealed,
          archive.sealed ? `the seal is the ${format.seal} of the archive, ${archive.seal}` : `the seal ${archive.seal} is not the ${format.seal} of the archive: the archive was altered`
        );
        const optional = version === 6 ? optionalRolesOf2(archive.objects[0]?.bytes ?? new Uint8Array()) : [];
        const base = ROLES.length + optional.length;
        const known = archive.objects.length === base || archive.objects.length === base + 1;
        const contentRoles = new Map([...Object.entries(CONTENT).map(([role, index]) => [index, role]), ...optional.map((role, i) => [ROLES.length + i, role])]);
        const roleAt = (index) => ROLES[index] ?? (index < base ? optional[index - ROLES.length] : ROLE_ATTESTATIONS2);
        facts.sections = archive.objects.map((object) => {
          const role = roleAt(object.index);
          const section = { index: object.index, kind: null, kindName: role, role, offset: object.offset, length: object.length, payload: object.bytes };
          if (contentRoles.has(object.index)) {
            section.label = kappa4(object.bytes, version);
            section.content = object.bytes;
            section.digests = version === 6 ? { sha256: sha256Hex2(object.bytes), blake3: section.label.slice(format.prefix.length) } : { sha256: section.label.slice(format.prefix.length) };
            section.labelMatches = true;
          }
          return section;
        });
        const at = (index) => known ? facts.sections[index] : void 0;
        const labelOf3 = (index) => at(index)?.label ?? (at(index) ? kappa4(at(index).payload, version) : void 0);
        {
          const problems = [];
          const decoded = at(0) ? decode2(at(0).payload) : { error: "is missing: the archive does not hold the objects of a holo" };
          const manifest = decoded.value;
          if (decoded.error) problems.push(`the holo manifest ${decoded.error}`);
          else {
            if (manifest.schema !== format.manifest) problems.push(`the manifest names schema ${JSON.stringify(manifest.schema)}`);
            if (typeof manifest.name !== "string" || manifest.name.length === 0) problems.push("the manifest names no application");
            if (manifest.basis !== void 0 && !FORMATS[5].kappa.test(manifest.basis)) problems.push("the manifest basis is not a \u03BA-label");
            if (!KAPPA3.test(manifest.requires)) problems.push("the manifest requires no \u03BA-label");
            const named = (i) => Array.isArray(manifest.layers) ? manifest.layers[i]?.kappa : void 0;
            const declared = Array.isArray(manifest.layers) ? manifest.layers[0]?.contract : void 0;
            if (canonical2(manifest.layers) !== canonical2(layersOf(named(0), named(1), declared)) || ![named(0), named(1)].every((k) => KAPPA3.test(k))) problems.push("the manifest layers are not the wasm and view layers of a holo");
            if (canonical2(manifest) !== utf83.decode(at(0).payload)) problems.push("the manifest is not canonical JSON");
          }
          if (problems.length === 0) facts.documents.manifest = manifest;
          add("documents", "manifest.wire", problems.length === 0, problems.length === 0 ? `the holo manifest is canonical ${format.manifest}` : problems.join("; "));
          if (manifest && problems.length === 0) {
            const expected = [1, 3, 4, 5, 6, ...optional.map((_, i) => ROLES.length + i)].map((i) => ({ kappa: labelOf3(i), length: at(i).length, role: roleAt(i) }));
            const ok = canonical2(manifest.objects) === canonical2(expected) && manifest.requires === labelOf3(3) && canonical2(manifest.layers) === canonical2(layersOf(labelOf3(4), labelOf3(5), manifest.layers[0]?.contract));
            add("archive", "blob.labels", ok, ok ? `all ${expected.length} objects match the \u03BA the manifest gives them` : "the manifest's \u03BA-labels and lengths are not those of the objects in their roles");
          } else skip("archive", "blob.labels", "not checked: manifest.wire failed");
        }
        const documentCheck = (id, what, object, schemaPath, key, check) => {
          if (!object) return add("documents", id, false, `${what} is missing`);
          const decoded = decode2(object.payload ?? object.content);
          if (decoded.error) return add("documents", id, false, `${what} ${decoded.error}`);
          const path = typeof schemaPath === "function" ? schemaPath(decoded.value) : schemaPath;
          if (!path) return add("documents", id, false, `${what} names schema ${JSON.stringify(decoded.value?.schema)}, which no known format revision packs into a holo`);
          const errors2 = schemaErrors(path, decoded.value) || (check ? check(decoded.value) : "");
          if (errors2) return add("documents", id, false, `${what} does not match ${path}: ${errors2}`);
          facts.documents[key] = decoded.value;
          return add("documents", id, true, `${what} matches ${path}`);
        };
        const revisions = Object.values(spec.FORMAT_REVISIONS);
        const modelSchemas = new Set(revisions.flatMap((r) => r.modelDocumentSchemas));
        const evaluatorProvenance = version === 6 ? spec.HOLO_V6.EVALUATOR_PROVENANCE_SCHEMA : null;
        const byEvaluator = evaluatorProvenance !== null && at(2) !== void 0 && decode2(at(2).payload).value?.schema === evaluatorProvenance;
        documentCheck("metadata.schema", "the source manifest", at(1), byEvaluator ? spec.HOLO_SCHEMAS.EVALUATOR_SOURCE_MANIFEST : spec.HOLO_SCHEMAS.SOURCE_MANIFEST, "sourceManifest");
        skip("documents", "directory.schema", `not checked: a holo v${version} names its layers in the manifest`);
        documentCheck(
          "provenance.schema",
          "the model provenance",
          at(2),
          (v) => v?.schema === format.provenance || evaluatorProvenance !== null && v?.schema === evaluatorProvenance ? spec.SCHEMAS[v.schema] : null,
          "provenance",
          (v) => canonical2(v) === utf83.decode(at(2).payload) ? "" : "it is not canonical JSON"
        );
        const provenance = facts.documents.provenance;
        const modelBlob = at(CONTENT.model);
        if (!provenance) skip("documents", "model.schema", "not checked: provenance.schema failed");
        else documentCheck("model.schema", "the model document", modelBlob, (v) => modelSchemas.has(v?.schema) ? spec.SCHEMAS[v.schema] : null, "modelDocument");
        if (known) for (const [role, index] of Object.entries(CONTENT)) facts.roles[role] = labelOf3(index);
        const optionalProblems = [];
        if (known) {
          const optionalAt = (role) => optional.includes(role) ? at(ROLES.length + optional.indexOf(role)) : void 0;
          const snapshot = optionalAt("snapshot");
          if (snapshot) {
            const files = at(1) ? decode2(at(1).payload).value?.files : void 0;
            const row = Array.isArray(files) ? files.find((f) => f?.kind === SNAPSHOT_SOURCE_KIND2) : void 0;
            if (!row) optionalProblems.push(`the holo carries a snapshot, and its source manifest names no ${SNAPSHOT_SOURCE_KIND2}`);
            else if (row.sha256 !== sha256Hex2(snapshot.payload)) optionalProblems.push(`the snapshot object's sha256 is not the source manifest's ${SNAPSHOT_SOURCE_KIND2} ${row.sha256}`);
          }
          const sources = optionalAt("sources");
          if (sources) {
            const problem = sourcesProblem(sources.payload);
            if (problem) optionalProblems.push(problem);
            else facts.sourcesPresent = true;
          }
        }
        if (!provenance || !known) {
          if (optionalProblems.length > 0) add("documents", "references", false, optionalProblems.join("; "));
          else skip("documents", "references", "not checked: the provenance did not decode");
        } else {
          const problems = [];
          for (const [role, recorded, actual] of [
            ["guest", provenance.guest_content_kappa, labelOf3(4)],
            ["model", provenance.model_content_kappa, labelOf3(6)],
            ["application", provenance.application_kappa, labelOf3(0)]
          ]) {
            if (recorded !== actual) problems.push(`the provenance ${role} ${recorded} is not the ${role} object ${actual}`);
          }
          const binding = provenance.view_binding;
          if (binding?.tag === "present" && binding.view_content_kappa !== labelOf3(5)) problems.push(`the provenance view ${binding.view_content_kappa} is not the view object ${labelOf3(5)}`);
          problems.push(...optionalProblems);
          add("documents", "references", problems.length === 0, problems.length === 0 ? "the manifest and the provenance name the same objects" : problems.join("; "));
        }
        if (!provenance || !modelBlob) skip("documents", "model.sha256", "not checked: no model document");
        else {
          const actual = modelBlob.digests.sha256;
          const problems = [];
          if (provenance.model_id !== actual) problems.push(`the provenance model_id ${provenance.model_id} differs from the model document's sha256 ${actual}`);
          const listed = facts.documents.sourceManifest?.files?.find((f) => f.kind === "model-document");
          if (listed && listed.sha256 !== actual) problems.push(`the source manifest lists model-document sha256 ${listed.sha256}, the blob hashes to ${actual}`);
          add("documents", "model.sha256", problems.length === 0, problems.length === 0 ? `the model document's sha256 ${actual} equals the recorded model_id` : problems.join("; "));
        }
        const contract = provenance?.core_wasm_contract;
        const guest = at(CONTENT.guest);
        if (!contract || !guest) skip("documents", "world.contract", "not checked: the provenance or the guest is missing");
        else {
          const world = checkWorld(contract, guest.content);
          if (!world.known) skip("documents", "world.contract", `not checked: this package has no world for the contract ${contract}`);
          else add("documents", "world.contract", world.conforms, world.conforms ? `the guest has exactly the imports and exports of the ${contract} world` : `the guest does not match the ${contract} world: ${world.problems.join("; ")}`);
        }
        {
          const differencesFrom = (revision) => {
            const differences2 = [];
            if (!known) differences2.push(`the archive holds ${archive.objects.length} objects, expected ${ROLES.length} or ${ROLES.length + 1} when signed`);
            if (archive.objects.length === base + 1) differences2.push(`the archive carries an ${ROLE_ATTESTATIONS2} object, which this package does not read; check reads it`);
            if (contract && !revision.coreWasmContracts.includes(contract)) differences2.push(`the guest contract is ${contract}, expected one of ${revision.coreWasmContracts.join(", ")}`);
            const modelDocument = facts.documents.modelDocument;
            if (modelDocument?.schema && !revision.modelDocumentSchemas.includes(modelDocument.schema)) differences2.push(`the model document schema ${modelDocument.schema} is not packed by this revision`);
            const sourceManifest = facts.documents.sourceManifest;
            if (sourceManifest && sourceManifest.version !== revision.sourceManifestVersion) differences2.push(`the source manifest version is ${sourceManifest.version}, expected ${revision.sourceManifestVersion}`);
            const view = at(CONTENT.view)?.content;
            if (view) {
              const magic = view.length >= 10 ? String.fromCharCode(...view.subarray(0, 8)) : "";
              const version2 = view.length >= 10 ? view[8] << 8 | view[9] : null;
              if (magic !== spec.HOLOVIEW.MAGIC || version2 !== revision.holoviewVersion) differences2.push(`the view is not a HOLOVIEW version ${revision.holoviewVersion} bundle`);
            }
            return differences2;
          };
          let matched = null;
          let differences = [];
          for (const [date, revision] of Object.entries(spec.FORMAT_REVISIONS).filter(([, r]) => r.holoVersions.includes(version))) {
            const found = differencesFrom(revision);
            if (found.length === 0) {
              matched = date;
              break;
            }
            if (date === spec.FORMAT_REVISION) differences = found;
          }
          if (known && archive.objects.length === base) facts.layoutRevision = matched ?? spec.FORMAT_REVISION;
          if (matched !== null) {
            facts.revision = matched;
            differences = [];
          }
          facts.newestDifferences = differences;
          add("documents", "format.revision", matched !== null, matched !== null ? `holo v${version}, format revision ${matched}` : `the archive matches no format revision this package knows (holo v${version}): ${differences.join("; ")}`);
        }
        checks.sort((a, b) => context.order.indexOf(a.id) - context.order.indexOf(b.id));
        return { checks, facts };
      }
      return Object.freeze({ MANIFEST_SCHEMA: MANIFEST_SCHEMA2, PROVENANCE_SCHEMA: PROVENANCE_SCHEMA3, ROLES, ROLE_ATTESTATIONS: ROLE_ATTESTATIONS2, OPTIONAL_ROLES, isSourcePath: isSourcePath2, sourcesProblem, isUorc: isUorc2, kappa: kappa4, versionOf, chainHex, readArchive, withoutRecords, analyzeV5 });
    })();
    __asn1 = (() => {
      class DerError extends Error {
        constructor(message) {
          super(message);
          this.name = "DerError";
        }
      }
      const OID = Object.freeze({
        ECDSA_SHA256: "1.2.840.10045.4.3.2",
        ECDSA_SHA384: "1.2.840.10045.4.3.3",
        ECDSA_SHA512: "1.2.840.10045.4.3.4",
        EC_PUBLIC_KEY: "1.2.840.10045.2.1",
        P256: "1.2.840.10045.3.1.7",
        P384: "1.3.132.0.34",
        ED25519: "1.3.101.112",
        RSA_ENCRYPTION: "1.2.840.113549.1.1.1",
        RSA_SHA256: "1.2.840.113549.1.1.11",
        RSA_SHA384: "1.2.840.113549.1.1.12",
        RSA_SHA512: "1.2.840.113549.1.1.13",
        SHA256: "2.16.840.1.101.3.4.2.1",
        SHA384: "2.16.840.1.101.3.4.2.2",
        SHA512: "2.16.840.1.101.3.4.2.3",
        SIGNED_DATA: "1.2.840.113549.1.7.2",
        TST_INFO: "1.2.840.113549.1.9.16.1.4",
        CONTENT_TYPE: "1.2.840.113549.1.9.3",
        MESSAGE_DIGEST: "1.2.840.113549.1.9.4",
        SUBJECT_KEY_IDENTIFIER: "2.5.29.14",
        EXTENDED_KEY_USAGE: "2.5.29.37",
        TIME_STAMPING: "1.3.6.1.5.5.7.3.8"
      });
      function parse(bytes, offset = 0) {
        if (offset + 2 > bytes.length) throw new DerError("truncated element");
        const tag = bytes[offset];
        if ((tag & 31) === 31) throw new DerError("high tag numbers are not supported");
        let length = bytes[offset + 1];
        let at = offset + 2;
        if (length === 128) throw new DerError("indefinite length (BER) is not DER");
        if (length & 128) {
          const count = length & 127;
          if (count > 4) throw new DerError("length does not fit");
          if (at + count > bytes.length) throw new DerError("truncated length");
          length = 0;
          for (let i = 0; i < count; i++) length = length * 256 + bytes[at++];
        }
        const end = at + length;
        if (end > bytes.length) throw new DerError("element runs past its container");
        return { tag, constructed: (tag & 32) !== 0, tlv: bytes.subarray(offset, end), body: bytes.subarray(at, end), end };
      }
      function children(node) {
        if (!node.constructed) throw new DerError(`tag 0x${node.tag.toString(16)} is not constructed`);
        const out = [];
        for (let at = 0; at < node.body.length; ) {
          const child = parse(node.body, at);
          out.push(child);
          at = child.end;
        }
        return out;
      }
      function expect(node, tag, what) {
        if (!node || node.tag !== tag) throw new DerError(`${what} is not tag 0x${tag.toString(16)}`);
        return node;
      }
      function oid(node) {
        expect(node, 6, "object identifier");
        const body = node.body;
        if (body.length === 0) throw new DerError("empty object identifier");
        const parts = [Math.floor(body[0] / 40), body[0] % 40];
        let value = 0;
        for (let i = 1; i < body.length; i++) {
          value = value * 128 + (body[i] & 127);
          if (!(body[i] & 128)) {
            parts.push(value);
            value = 0;
          }
        }
        return parts.join(".");
      }
      function integerHex(node) {
        expect(node, 2, "integer");
        return Array.from(node.body, (b) => b.toString(16).padStart(2, "0")).join("");
      }
      function bitString(node) {
        expect(node, 3, "bit string");
        if (node.body.length < 1 || node.body[0] !== 0) throw new DerError("bit string with unused bits");
        return node.body.subarray(1);
      }
      function time(node) {
        const text = String.fromCharCode(...node.body);
        if (node.tag === 23) {
          const match = /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)Z$/.exec(text);
          if (!match) throw new DerError("malformed UTCTime");
          const year = Number(match[1]) >= 50 ? 1900 + Number(match[1]) : 2e3 + Number(match[1]);
          return Date.UTC(year, Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6]));
        }
        if (node.tag === 24) {
          const match = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(?:\.(\d{1,9}))?Z$/.exec(text);
          if (!match) throw new DerError("malformed GeneralizedTime");
          const millis = match[7] ? Math.floor(Number(`0.${match[7]}`) * 1e3) : 0;
          return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), Number(match[4]), Number(match[5]), Number(match[6])) + millis;
        }
        throw new DerError("not a time");
      }
      function algorithm(node) {
        const [id, params] = children(expect(node, 48, "algorithm identifier"));
        return { oid: oid(id), params: params ?? null };
      }
      function scheme(id) {
        switch (id) {
          case OID.ECDSA_SHA256:
            return { kind: "ecdsa", hash: "SHA-256" };
          case OID.ECDSA_SHA384:
            return { kind: "ecdsa", hash: "SHA-384" };
          case OID.ECDSA_SHA512:
            return { kind: "ecdsa", hash: "SHA-512" };
          case OID.EC_PUBLIC_KEY:
            return { kind: "ecdsa", hash: null };
          case OID.ED25519:
            return { kind: "ed25519", hash: null };
          case OID.RSA_SHA256:
            return { kind: "rsa", hash: "SHA-256" };
          case OID.RSA_SHA384:
            return { kind: "rsa", hash: "SHA-384" };
          case OID.RSA_SHA512:
            return { kind: "rsa", hash: "SHA-512" };
          case OID.RSA_ENCRYPTION:
            return { kind: "rsa", hash: null };
          default:
            return null;
        }
      }
      function hashName(id) {
        return { [OID.SHA256]: "SHA-256", [OID.SHA384]: "SHA-384", [OID.SHA512]: "SHA-512" }[id] ?? null;
      }
      function equalBytes3(a, b) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
      }
      function parseCertificate(der) {
        const outer = expect(parse(der), 48, "certificate");
        const [tbs, signatureAlgorithm, signatureValue] = children(outer);
        const fields = children(expect(tbs, 48, "tbsCertificate"));
        let at = 0;
        if (fields[at].tag === 160) at++;
        const serial = integerHex(fields[at++]);
        at++;
        const issuer = fields[at++];
        const [notBefore, notAfter] = children(fields[at++]);
        const subject = fields[at++];
        const spki = fields[at++];
        const extensions = /* @__PURE__ */ new Map();
        for (const field of fields.slice(at)) {
          if (field.tag !== 163) continue;
          for (const extension of children(children(field)[0])) {
            const [id, ...rest] = children(extension);
            extensions.set(oid(id), { critical: rest.length === 2 && rest[0].body[0] === 255, value: rest[rest.length - 1].body });
          }
        }
        return {
          der: outer.tlv,
          tbs: tbs.tlv,
          serial,
          issuer: issuer.tlv,
          subject: subject.tlv,
          notBefore: time(notBefore),
          notAfter: time(notAfter),
          spki: spki.tlv,
          signatureAlgorithm: algorithm(signatureAlgorithm),
          signature: bitString(signatureValue),
          extensions
        };
      }
      function keyOf(spki) {
        const [id, bits] = children(expect(parse(spki), 48, "SubjectPublicKeyInfo"));
        const { oid: type, params } = algorithm(id);
        return { type, curve: params && params.tag === 6 ? oid(params) : null, bits: bitString(bits) };
      }
      function ecdsaToRaw(der, size) {
        const [r, s] = children(expect(parse(der), 48, "ECDSA signature"));
        const out = new Uint8Array(size * 2);
        [r, s].forEach((integer, index) => {
          expect(integer, 2, "ECDSA integer");
          let body = integer.body;
          while (body.length > size && body[0] === 0) body = body.subarray(1);
          if (body.length > size) throw new DerError("ECDSA integer is too wide for the curve");
          out.set(body, index * size + (size - body.length));
        });
        return out;
      }
      return Object.freeze({ DerError, OID, parse, children, expect, oid, integerHex, bitString, time, algorithm, scheme, hashName, equalBytes: equalBytes3, parseCertificate, keyOf, ecdsaToRaw });
    })();
    __transparency = (() => {
      const der = __asn1;
      const { sha256Hex: sha256Hex2 } = __sha256;
      class TrustedRootError extends Error {
        constructor(message) {
          super(message);
          this.name = "TrustedRootError";
        }
      }
      const BASE643 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      const BASE64_VALUE = (() => {
        const table2 = {};
        for (let i = 0; i < 64; i++) table2[BASE643[i]] = i;
        table2["-"] = 62;
        table2._ = 63;
        return table2;
      })();
      function fromBase64(text) {
        if (typeof text !== "string") throw new Error("base64 text expected");
        const clean = text.replace(/\s+/g, "").replace(/={0,2}$/, "");
        const out = new Uint8Array(Math.floor(clean.length * 6 / 8));
        let bits = 0;
        let value = 0;
        let at = 0;
        for (const ch of clean) {
          const digit = BASE64_VALUE[ch];
          if (digit === void 0) throw new Error("not base64");
          value = value << 6 | digit;
          bits += 6;
          if (bits >= 8) {
            bits -= 8;
            out[at++] = value >> bits & 255;
          }
        }
        return out;
      }
      const toHex3 = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      const fromHex3 = (hex4) => Uint8Array.from(hex4.match(/../g) ?? [], (h) => parseInt(h, 16));
      function utf83(text) {
        const bytes = [];
        for (const ch of text) {
          const code = ch.codePointAt(0);
          if (code < 128) bytes.push(code);
          else if (code < 2048) bytes.push(192 | code >> 6, 128 | code & 63);
          else if (code < 65536) bytes.push(224 | code >> 12, 128 | code >> 6 & 63, 128 | code & 63);
          else bytes.push(240 | code >> 18, 128 | code >> 12 & 63, 128 | code >> 6 & 63, 128 | code & 63);
        }
        return Uint8Array.from(bytes);
      }
      const concat2 = (...parts) => {
        const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
        let at = 0;
        for (const part of parts) {
          out.set(part, at);
          at += part.length;
        }
        return out;
      };
      async function digest(subtle, name, bytes) {
        if (name === "SHA-256") return fromHex3(sha256Hex2(bytes));
        if (!subtle) throw new Unavailable();
        return new Uint8Array(await subtle.digest(name, bytes));
      }
      class Unavailable extends Error {
      }
      async function verifySignature(subtle, spki, sch, fallbackHash, data, signature) {
        if (!subtle) throw new Unavailable();
        try {
          const key = der.keyOf(spki);
          if (sch.kind === "ed25519") {
            const imported = await subtle.importKey("spki", spki, { name: "Ed25519" }, false, ["verify"]);
            return await subtle.verify({ name: "Ed25519" }, imported, signature, data);
          }
          const hash = sch.hash ?? fallbackHash;
          if (sch.kind === "ecdsa") {
            const named = { [der.OID.P256]: ["P-256", 32], [der.OID.P384]: ["P-384", 48] }[key.curve];
            if (!named) return false;
            const imported = await subtle.importKey("spki", spki, { name: "ECDSA", namedCurve: named[0] }, false, ["verify"]);
            return await subtle.verify({ name: "ECDSA", hash: hash ?? (named[1] === 32 ? "SHA-256" : "SHA-384") }, imported, der.ecdsaToRaw(signature, named[1]), data);
          }
          if (sch.kind === "rsa" && hash) {
            const imported = await subtle.importKey("spki", spki, { name: "RSASSA-PKCS1-v1_5", hash }, false, ["verify"]);
            return await subtle.verify("RSASSA-PKCS1-v1_5", imported, signature, data);
          }
          return false;
        } catch {
          return false;
        }
      }
      const inRange = (ms, validFor) => validFor.start <= ms && (validFor.end === null || ms <= validFor.end);
      function readValidFor(value, where) {
        const start = Date.parse(value?.start);
        if (Number.isNaN(start)) throw new TrustedRootError(`${where} has no validFor.start`);
        let end = null;
        if (value.end !== void 0) {
          end = Date.parse(value.end);
          if (Number.isNaN(end)) throw new TrustedRootError(`${where} has a validFor.end that is not a time`);
        }
        return { start, end };
      }
      function readChain(value, where) {
        const list = value?.certChain?.certificates;
        if (!Array.isArray(list) || list.length === 0) throw new TrustedRootError(`${where} has no certificates`);
        try {
          return list.map((c) => der.parseCertificate(fromBase64(c.rawBytes)));
        } catch (error) {
          throw new TrustedRootError(`${where} has a certificate that does not parse: ${error.message}`);
        }
      }
      function readTrustedRoot(root) {
        if (root === null || typeof root !== "object") throw new TrustedRootError("the trusted root must be an object");
        if (typeof root.mediaType !== "string" || !root.mediaType.startsWith("application/vnd.dev.sigstore.trustedroot+json")) {
          throw new TrustedRootError("mediaType is not application/vnd.dev.sigstore.trustedroot+json");
        }
        const list = (name) => {
          if (root[name] !== void 0 && !Array.isArray(root[name])) throw new TrustedRootError(`${name} must be an array`);
          return root[name] ?? [];
        };
        const tlogs = list("tlogs").map((log, i) => {
          const where = `tlogs[${i}]`;
          try {
            return {
              keyId: toHex3(fromBase64(log.logId.keyId)),
              spki: fromBase64(log.publicKey.rawBytes),
              baseUrl: typeof log.baseUrl === "string" ? log.baseUrl : null,
              validFor: readValidFor(log.publicKey.validFor, where)
            };
          } catch (error) {
            if (error instanceof TrustedRootError) throw error;
            throw new TrustedRootError(`${where} is malformed: ${error.message}`);
          }
        });
        const authority = (name) => list(name).map((a, i) => ({ certs: readChain(a, `${name}[${i}]`), validFor: readValidFor(a.validFor, `${name}[${i}]`) }));
        return { tlogs, certificateAuthorities: authority("certificateAuthorities"), timestampAuthorities: authority("timestampAuthorities") };
      }
      async function certificateSignatureHolds(subtle, cert, issuer) {
        const sch = der.scheme(cert.signatureAlgorithm.oid);
        return sch !== null && await verifySignature(subtle, issuer.spki, sch, null, cert.tbs, cert.signature);
      }
      async function chainProblem(subtle, cert, pool, at, depth = 0) {
        if (at < cert.notBefore || at > cert.notAfter) return "a certificate in the chain was not valid at the signed time";
        if (depth > 6) return "the chain is longer than six certificates";
        if (der.equalBytes(cert.issuer, cert.subject)) {
          if (!pool.some((c) => der.equalBytes(c.der, cert.der))) return "the chain ends in a root that is not pinned";
          return await certificateSignatureHolds(subtle, cert, cert) ? null : "a root certificate is not validly self-signed";
        }
        let reason = "no pinned certificate issued it";
        for (const issuer of pool) {
          if (!der.equalBytes(issuer.subject, cert.issuer)) continue;
          if (!await certificateSignatureHolds(subtle, cert, issuer)) {
            reason = "a certificate signature does not verify under the pinned issuer";
            continue;
          }
          const above = await chainProblem(subtle, issuer, pool, at, depth + 1);
          if (above === null) return null;
          reason = above;
        }
        return reason;
      }
      const find = (nodes, tag) => nodes.find((n) => n.tag === tag);
      async function checkTimestamp(subtle, encoded, signature, trusted) {
        let info;
        let signer;
        try {
          let token = der.expect(der.parse(fromBase64(encoded)), 48, "timestamp");
          const [first, second] = der.children(token);
          if (first.tag === 48 && second) {
            const status = der.children(first)[0];
            if (status?.tag !== 2 || status.body.length !== 1 || status.body[0] > 1) return { problem: "the timestamp response was not granted" };
            token = der.expect(second, 48, "TimeStampToken");
          }
          const contentInfo = der.children(token);
          if (der.oid(contentInfo[0]) !== der.OID.SIGNED_DATA) return { problem: "the timestamp is not CMS SignedData" };
          const signedData = der.children(der.expect(der.children(der.expect(contentInfo[1], 160, "content"))[0], 48, "SignedData"));
          const encapsulated = der.children(signedData[2]);
          if (der.oid(encapsulated[0]) !== der.OID.TST_INFO) return { problem: "the timestamp does not carry a TSTInfo" };
          const content = der.expect(der.children(der.expect(encapsulated[1], 160, "eContent"))[0], 4, "eContent").body;
          const embedded = find(signedData, 160) ? der.children(find(signedData, 160)).map((c) => der.parseCertificate(c.tlv)) : [];
          const signerInfos = der.children(der.expect(signedData[signedData.length - 1], 49, "signerInfos"));
          if (signerInfos.length !== 1) return { problem: "the timestamp must have exactly one signer" };
          const fields = der.children(signerInfos[0]);
          const sid = fields[1];
          const digestAlgorithm = der.hashName(der.algorithm(fields[2]).oid);
          const attributes = find(fields, 160);
          if (!digestAlgorithm || !attributes) return { problem: "the signer has no signed attributes or an unknown digest" };
          const after = fields.indexOf(attributes);
          const signatureAlgorithm = der.scheme(der.algorithm(fields[after + 1]).oid);
          const signatureBytes = der.expect(fields[after + 2], 4, "signature").body;
          if (!signatureAlgorithm) return { problem: "the signature algorithm is not supported" };
          const attribute2 = (id) => {
            const found = der.children(attributes).find((a) => der.oid(der.children(a)[0]) === id);
            return found ? der.children(der.children(found)[1])[0] : null;
          };
          const claimed = attribute2(der.OID.MESSAGE_DIGEST);
          if (!claimed || !der.equalBytes(claimed.body, await digest(subtle, digestAlgorithm, content))) {
            return { problem: "the signed message digest does not match the TSTInfo" };
          }
          const contentType = attribute2(der.OID.CONTENT_TYPE);
          if (!contentType || der.oid(contentType) !== der.OID.TST_INFO) return { problem: "the signed content type is not TSTInfo" };
          const tst = der.children(der.expect(der.parse(content), 48, "TSTInfo"));
          const imprint = der.children(tst[2]);
          info = { genTime: der.time(tst[4]), hash: der.hashName(der.algorithm(imprint[0]).oid), hashed: imprint[1].body };
          const matches2 = (cert) => {
            if (sid.tag === 48) {
              const [issuer, serial] = der.children(sid);
              return der.equalBytes(cert.issuer, issuer.tlv) && cert.serial === der.integerHex(serial);
            }
            const ski = cert.extensions.get(der.OID.SUBJECT_KEY_IDENTIFIER);
            return sid.tag === 128 && ski !== void 0 && der.equalBytes(der.parse(ski.value).body, sid.body);
          };
          const pool = trusted.flatMap((t) => t.certs);
          signer = [...embedded, ...pool].find(matches2);
          if (!signer) return { problem: "the signing certificate is neither embedded nor pinned" };
          const eku = signer.extensions.get(der.OID.EXTENDED_KEY_USAGE);
          const purposes = eku ? der.children(der.parse(eku.value)).map(der.oid) : [];
          if (!purposes.includes(der.OID.TIME_STAMPING)) return { problem: "the signing certificate is not for time stamping" };
          const covered = attributes.tlv.slice();
          covered[0] = 49;
          if (!await verifySignature(subtle, signer.spki, signatureAlgorithm, digestAlgorithm, covered, signatureBytes)) {
            return { problem: "the timestamp signature does not verify" };
          }
        } catch (error) {
          if (error instanceof Unavailable) throw error;
          return { problem: `the timestamp does not parse: ${error.message}` };
        }
        const authorities = trusted.filter((t) => inRange(info.genTime, t.validFor));
        if (authorities.length === 0) return { problem: "no pinned timestamp authority was valid at the signed time" };
        let reason = "no pinned timestamp authority vouches for the signer";
        let vouched = false;
        for (const authority of authorities) {
          const problem = await chainProblem(subtle, signer, authority.certs, info.genTime);
          if (problem === null) {
            vouched = true;
            break;
          }
          reason = problem;
        }
        if (!vouched) return { problem: reason };
        if (!info.hash) return { problem: "the timestamp imprint uses an unknown hash" };
        if (!der.equalBytes(info.hashed, await digest(subtle, info.hash, signature))) {
          return { problem: "the timestamp does not cover this bundle's signature" };
        }
        return { time: info.genTime };
      }
      const node = (left, right) => fromHex3(sha256Hex2(concat2(Uint8Array.of(1), left, right)));
      function inclusionHolds(entry, index, size, path, root) {
        let fn = BigInt(index);
        let sn = BigInt(size) - 1n;
        if (fn > sn) return false;
        let hash = fromHex3(sha256Hex2(concat2(Uint8Array.of(0), entry)));
        for (const sibling of path) {
          if (sn === 0n) return false;
          if ((fn & 1n) === 1n || fn === sn) {
            hash = node(sibling, hash);
            while ((fn & 1n) === 0n && fn !== 0n) {
              fn >>= 1n;
              sn >>= 1n;
            }
          } else {
            hash = node(hash, sibling);
          }
          fn >>= 1n;
          sn >>= 1n;
        }
        return sn === 0n && der.equalBytes(hash, root);
      }
      function readCheckpoint(text) {
        const split = text.indexOf("\n\n");
        if (split < 0) return null;
        const lines = text.slice(0, split + 1).split("\n");
        lines.pop();
        if (lines.length < 3 || lines[0] === "" || !/^(0|[1-9][0-9]*)$/.test(lines[1])) return null;
        let root;
        try {
          root = fromBase64(lines[2]);
        } catch {
          return null;
        }
        if (root.length !== 32) return null;
        const signatures = [];
        for (const line of text.slice(split + 2).split("\n")) {
          if (line === "") continue;
          const match = /^— (\S+) (\S+)$/.exec(line);
          if (!match) return null;
          try {
            const raw = fromBase64(match[2]);
            if (raw.length > 4) signatures.push({ name: match[1], signature: raw.subarray(4) });
          } catch {
            return null;
          }
        }
        return { origin: lines[0], size: lines[1], root, signed: utf83(text.slice(0, split + 1)), signatures };
      }
      function pae(payloadType, payload) {
        return concat2(utf83(`DSSEv1 ${utf83(payloadType).length} ${payloadType} ${payload.length} `), payload);
      }
      function signedFacts(bundle) {
        if (bundle.dsseEnvelope) {
          const { payload, payloadType, signatures } = bundle.dsseEnvelope;
          const sigs = signatures.map((s) => fromBase64(s.sig));
          const bytes = fromBase64(payload);
          return { signatures: sigs, payload: bytes, digest: fromHex3(sha256Hex2(pae(payloadType, bytes))) };
        }
        const message = bundle.messageSignature;
        return { signatures: [fromBase64(message.signature)], digest: fromBase64(message.messageDigest.digest) };
      }
      function pemToDer(bytes) {
        const match = /-----BEGIN [A-Z ]+-----([^-]+)-----END [A-Z ]+-----/.exec(String.fromCharCode(...bytes));
        try {
          return match ? fromBase64(match[1]) : null;
        } catch {
          return null;
        }
      }
      function loggedSignature(facts, logged) {
        return logged.find((l) => l.signature !== null && der.equalBytes(l.signature, facts.signatures[0])) ?? null;
      }
      const SHA256_HEX = /^[0-9a-f]{64}$/;
      const ENTRY_KINDS = {
        "hashedrekord/0.0.2": (body, facts, certificate) => {
          const record = body.spec?.hashedRekordV002;
          if (!record) return "the logged body is not the entry kind it declares";
          if (record.data?.algorithm !== "SHA2_256" || !der.equalBytes(fromBase64(record.data.digest), facts.digest)) {
            return "the logged digest is not the digest of what this bundle signed";
          }
          const logged = fromBase64(record.signature?.content ?? "");
          if (!facts.signatures.some((s) => der.equalBytes(s, logged))) return "the logged signature is not this bundle's signature";
          const verifier = record.signature?.verifier?.x509Certificate?.rawBytes;
          if (certificate && (verifier === void 0 || !der.equalBytes(fromBase64(verifier), certificate))) {
            return "the logged certificate is not this bundle's certificate";
          }
          return null;
        },
        "dsse/0.0.2": (body, facts, certificate) => {
          const record = body.spec?.dsseV002;
          if (!record) return "the logged body is not the entry kind it declares";
          if (!facts.payload) return "a DSSE entry is not about a message-signature bundle";
          if (record.payloadHash?.algorithm !== "SHA2_256" || !der.equalBytes(fromBase64(record.payloadHash.digest), fromHex3(sha256Hex2(facts.payload)))) {
            return "the logged payload hash is not the hash of the envelope payload";
          }
          const logged = (record.signatures ?? []).map((s) => ({
            signature: safeBase64(s?.content ?? ""),
            certificate: s?.verifier?.x509Certificate?.rawBytes === void 0 ? null : safeBase64(s.verifier.x509Certificate.rawBytes)
          }));
          const mine = loggedSignature(facts, logged);
          if (!mine) return "the logged signature is not this bundle's signature";
          if (certificate && (mine.certificate === null || !der.equalBytes(mine.certificate, certificate))) return "the logged certificate is not this bundle's certificate";
          return null;
        },
        "dsse/0.0.1": (body, facts, certificate) => {
          const record = body.spec;
          if (!record || !Array.isArray(record.signatures)) return "the logged body is not the entry kind it declares";
          if (!facts.payload) return "a DSSE entry is not about a message-signature bundle";
          if (record.payloadHash?.algorithm !== "sha256" || !SHA256_HEX.test(record.payloadHash.value ?? "") || record.payloadHash.value !== sha256Hex2(facts.payload)) {
            return "the logged payload hash is not the hash of the envelope payload";
          }
          const logged = record.signatures.map((s) => ({
            signature: safeBase64(s?.signature ?? ""),
            certificate: typeof s?.verifier === "string" ? pemToDer(safeBase64(s.verifier)) : null
          }));
          const mine = loggedSignature(facts, logged);
          if (!mine) return "the logged signature is not this bundle's signature";
          if (certificate && (mine.certificate === null || !der.equalBytes(mine.certificate, certificate))) return "the logged certificate is not this bundle's certificate";
          return null;
        }
      };
      function bodyProblem(entry, facts, certificate) {
        let body;
        try {
          body = JSON.parse(String.fromCharCode(...fromBase64(entry.canonicalizedBody)));
        } catch {
          return "the logged body is not JSON";
        }
        const check = ENTRY_KINDS[`${entry.kindVersion.kind}/${entry.kindVersion.version}`];
        if (!check || body?.kind !== entry.kindVersion.kind || body.apiVersion !== entry.kindVersion.version) return "the logged body is not the entry kind it declares";
        try {
          return check(body, facts, certificate);
        } catch {
          return "the logged body is malformed";
        }
      }
      const COUNT = /^(0|[1-9][0-9]{0,18})$/;
      async function verifyTransparency2(bundle, trustedRoot, options = {}) {
        const root = readTrustedRoot(trustedRoot);
        const subtle = (options.crypto ?? globalThis.crypto)?.subtle ?? null;
        const wanted = { entries: options.entries ?? 1, timestamps: options.timestamps ?? 1 };
        const checks = [];
        const record = (check, passed, message, code) => checks.push({ check, passed, message, ...code ? { code } : {} });
        try {
          const material = bundle.verificationMaterial ?? {};
          let facts;
          try {
            facts = signedFacts(bundle);
          } catch {
            record("bundle.shape", false, "The bundle has neither a readable DSSE envelope nor a message signature.");
            return finish(checks, null);
          }
          let certificate = null;
          let leaf = null;
          if (material.certificate) {
            try {
              certificate = fromBase64(material.certificate.rawBytes);
              leaf = der.parseCertificate(certificate);
            } catch (error) {
              record("certificate.chain", false, `The signing certificate does not parse: ${error.message}.`);
            }
          }
          const times = [];
          const stamps = material.timestampVerificationData?.rfc3161Timestamps ?? [];
          for (const [index, stamp] of stamps.entries()) {
            const outcome = await checkTimestamp(subtle, stamp.signedTimestamp, facts.signatures[0], root.timestampAuthorities);
            let problem = outcome.problem ?? null;
            if (problem === null && leaf && (outcome.time < leaf.notBefore || outcome.time > leaf.notAfter)) {
              problem = "the signed time is outside the signing certificate's validity";
            }
            if (problem === null) times.push(outcome.time);
            record(`timestamp.${index}`, problem === null, problem === null ? `Signed at ${new Date(outcome.time).toISOString()}.` : `Timestamp ${index}: ${problem}.`);
          }
          if (times.length < wanted.timestamps) {
            record("timestamp.count", false, `${times.length} of the required ${wanted.timestamps} timestamps verified.`);
          }
          const signedAt = times.length > 0 ? Math.min(...times) : null;
          if (leaf) {
            if (signedAt === null) {
              record("certificate.chain", false, "The signing certificate cannot be placed in time without a verified timestamp.");
            } else {
              const authorities = root.certificateAuthorities.filter((a) => inRange(signedAt, a.validFor));
              let problem = "no pinned certificate authority was valid at the signed time";
              for (const authority of authorities) {
                problem = await chainProblem(subtle, leaf, authority.certs, signedAt);
                if (problem === null) break;
              }
              record("certificate.chain", problem === null, problem === null ? "The signing certificate chains to a pinned authority." : `The signing certificate: ${problem}.`);
            }
          }
          const entries = material.tlogEntries ?? [];
          let verified = 0;
          for (const [index, entry] of entries.entries()) {
            const problems = await entryProblems(subtle, entry, facts, certificate, root, signedAt);
            for (const [check, message] of problems) record(check, false, `Entry ${index}: ${message}.`);
            if (problems.length === 0) {
              verified++;
              record(`tlog.${index}`, true, `Entry ${entry.logIndex} is included in the log.`);
            }
          }
          if (verified < wanted.entries) record("tlog.count", false, `${verified} of the required ${wanted.entries} log entries verified.`);
          return finish(checks, signedAt);
        } catch (error) {
          if (!(error instanceof Unavailable)) throw error;
          record("crypto.unavailable", false, "WebCrypto is not available here; pass `options.crypto` or run where `crypto.subtle` exists.");
          return finish(checks, null);
        }
      }
      function finish(checks, signedAt) {
        const reasons = checks.filter((c) => !c.passed).map((c) => ({ check: c.check.replace(/\.\d+$/, ""), withholds: "P1", message: c.message, ...c.code ? { code: c.code } : {} }));
        return { passed: reasons.length === 0, time: signedAt === null ? null : new Date(signedAt).toISOString(), checks, reasons };
      }
      async function entryProblems(subtle, entry, facts, certificate, root, signedAt) {
        const out = [];
        if (!Object.hasOwn(ENTRY_KINDS, `${entry?.kindVersion?.kind}/${entry?.kindVersion?.version}`)) {
          return [["tlog.kind", `the entry kind ${entry?.kindVersion?.kind}/${entry?.kindVersion?.version} is none of ${Object.keys(ENTRY_KINDS).join(", ")}`]];
        }
        const keyId = (() => {
          try {
            return toHex3(fromBase64(entry.logId.keyId));
          } catch {
            return null;
          }
        })();
        const log = root.tlogs.find((l) => l.keyId === keyId);
        if (!log) return [["tlog.log", "the entry names a log that the trusted root does not pin"]];
        const proof = entry.inclusionProof;
        if (!proof) return [["tlog.inclusion", "the entry has no inclusion proof; a Rekor v2 entry is verified by its proof, never by a promise"]];
        const sharded = entry.kindVersion.version === "0.0.1";
        if (![entry.logIndex, proof.logIndex, proof.treeSize].every((v) => COUNT.test(v)) || !sharded && proof.logIndex !== entry.logIndex) {
          out.push(["tlog.inclusion", "the proof is for a different log index than the entry"]);
        }
        const problem = bodyProblem(entry, facts, certificate);
        if (problem) out.push(["tlog.body", problem]);
        let included = false;
        try {
          const path = proof.hashes.map(fromBase64);
          included = path.length <= 64 && path.every((h) => h.length === 32) && BigInt(proof.treeSize) > BigInt(proof.logIndex) && inclusionHolds(fromBase64(entry.canonicalizedBody), proof.logIndex, proof.treeSize, path, fromBase64(proof.rootHash));
        } catch {
          included = false;
        }
        if (!included) out.push(["tlog.inclusion", "the inclusion proof does not recompute to the root hash"]);
        const note = typeof proof.checkpoint?.envelope === "string" ? readCheckpoint(proof.checkpoint.envelope) : null;
        if (!note) {
          out.push(["tlog.checkpoint", "the checkpoint is missing or is not a signed note with an origin, a size and a root hash"]);
          return out;
        }
        if (note.size !== proof.treeSize || !der.equalBytes(note.root, safeBase64(proof.rootHash))) {
          out.push(["tlog.checkpoint", "the checkpoint size or root hash differs from the inclusion proof"]);
        }
        const host = log.baseUrl?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
        if (host && note.origin !== host && !note.origin.startsWith(`${host} - `)) {
          out.push(["tlog.checkpoint", `the checkpoint origin ${note.origin} is not the pinned log ${log.baseUrl}`]);
        }
        if (signedAt !== null && !inRange(signedAt, log.validFor)) {
          out.push(["tlog.checkpoint", "the pinned log key was not valid at the signed time"]);
        }
        const key = der.keyOf(log.spki);
        const sch = key.type === der.OID.ED25519 ? { kind: "ed25519", hash: null } : { kind: "ecdsa", hash: key.curve === der.OID.P384 ? "SHA-384" : "SHA-256" };
        let signed = false;
        const signedBy = (name) => name === note.origin || note.origin.startsWith(`${name} - `);
        for (const candidate of note.signatures.filter((s) => signedBy(s.name))) {
          if (await verifySignature(subtle, log.spki, sch, null, note.signed, candidate.signature)) {
            signed = true;
            break;
          }
        }
        if (!signed) out.push(["tlog.checkpoint", "no signature on the checkpoint from the log's pinned key verifies"]);
        return out;
      }
      function safeBase64(text) {
        try {
          return fromBase64(text);
        } catch {
          return new Uint8Array(0);
        }
      }
      return Object.freeze({ TrustedRootError, fromBase64, readTrustedRoot, inclusionHolds, bodyProblem, verifyTransparency: verifyTransparency2 });
    })();
    __level = (() => {
      const assurance = __vendor_assurance_levels;
      const { ASSURANCE: ASSURANCE3 } = assurance;
      function levelOf(reasons) {
        const { LEVELS, RANK } = ASSURANCE3;
        const lowestWithheld = Math.min(...reasons.filter((r) => r.withholds).map((r) => RANK[r.withholds]), LEVELS.length);
        return LEVELS[lowestWithheld - 1];
      }
      return Object.freeze({ levelOf });
    })();
    __vendor_predicates = (() => {
      const PREDICATE_SCHEMAS = Object.freeze({
        "predicates/proof-v1.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://uor.foundation/prism/proof/v1/schema.json", "title": "ProofPredicateV1", "description": "The predicate of an in-toto Statement v1 with predicateType https://uor.foundation/prism/proof/v1. The statement has exactly one subject, the Core-Wasm guest blob. The predicate names the verifier, the model, every theorem with its verdict, and the trusted computing base. Design: docs/proposals/266-proof-predicate.md. Digests are lowercase hex without an algorithm prefix.", "type": "object", "additionalProperties": false, "required": ["verifier", "policy", "model", "theorems", "verificationResult", "verifiedLevels", "tcb", "evidence", "timeVerified"], "properties": { "verifier": { "description": "The kernel that produced the verdict, the compiler whose Lean output was checked, the producer of the statement and the image that hosted the check.", "type": "object", "additionalProperties": false, "required": ["id", "lean", "lexlean", "prismpm", "sdkImage"], "properties": { "id": { "const": "https://uor.foundation/prism/verifier/lean4" }, "lean": { "description": "tools.lock [lean] release and commit.", "type": "object", "additionalProperties": false, "required": ["version", "commit"], "properties": { "version": { "$ref": "#/$defs/Version" }, "commit": { "$ref": "#/$defs/GitCommit" } } }, "lexlean": { "description": "model/dependencies.toml lexlean, and model-provenance.json lexlean_commit and lexlean_package_sha256.", "type": "object", "additionalProperties": false, "required": ["version", "commit", "crateSha256"], "properties": { "version": { "$ref": "#/$defs/Version" }, "commit": { "$ref": "#/$defs/GitCommit" }, "crateSha256": { "$ref": "#/$defs/HexDigest" } } }, "prismpm": { "description": "prismpm.lock sdk_version.", "type": "object", "additionalProperties": false, "required": ["version"], "properties": { "version": { "$ref": "#/$defs/Version" } } }, "sdkImage": { "description": "prismpm.lock sdk_image: <repository>@sha256:<hex>.", "type": "string", "pattern": "^[^@\\s]+@sha256:[0-9a-f]{64}$" } } }, "policy": { "description": "The per-declaration axiom policy table. Its digest is the LexLean snapshot that carries it.", "type": "object", "additionalProperties": false, "required": ["uri", "digest"], "properties": { "uri": { "type": "string", "minLength": 1, "format": "uri" }, "digest": { "$ref": "#/$defs/Sha256Digest" } } }, "model": { "description": "The model the theorems are about, as model-provenance.json and the model document's provenance state it.", "type": "object", "additionalProperties": false, "required": ["document", "sourceId", "semanticId", "snapshotId", "compilerSemanticsId", "leanManifestSha256", "modules"], "properties": { "document": { "$ref": "#/$defs/PrismDigestSet" }, "sourceId": { "$ref": "#/$defs/HexDigest" }, "semanticId": { "$ref": "#/$defs/HexDigest" }, "snapshotId": { "$ref": "#/$defs/HexDigest" }, "compilerSemanticsId": { "$ref": "#/$defs/HexDigest" }, "leanManifestSha256": { "$ref": "#/$defs/HexDigest" }, "modules": { "description": "The Lean modules that were elaborated and replayed: the build manifest rows of kind lean.", "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "object", "additionalProperties": false, "required": ["name", "leanSha256"], "properties": { "name": { "$ref": "#/$defs/LeanName" }, "leanSha256": { "$ref": "#/$defs/HexDigest" } } } } } }, "theorems": { "description": "Every theorem of the model, with its verdict and axiom audit. Definitions, structures and inductives are not listed. A statement that lists no theorem claims nothing, so at least one is required.", "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "object", "additionalProperties": false, "required": ["name", "module", "verdict", "axioms"], "properties": { "name": { "description": "Full Lean name, namespace plus declaration, as written in the generated module.", "$ref": "#/$defs/LeanName" }, "module": { "$ref": "#/$defs/LeanName" }, "verdict": { "$ref": "#/$defs/Verdict" }, "axioms": { "description": "The observed axioms against the declared policy (VR-05).", "type": "object", "additionalProperties": false, "required": ["policy", "observed"], "properties": { "policy": { "type": "object", "additionalProperties": false, "required": ["kind", "axioms"], "properties": { "kind": { "enum": ["none", "allow", "exact"] }, "axioms": { "$ref": "#/$defs/LeanNames" } } }, "observed": { "$ref": "#/$defs/LeanNames" } } } } } }, "verificationResult": { "description": "PASSED only when every theorem is PASSED and every leanchecker replay exited 0.", "$ref": "#/$defs/Verdict" }, "verifiedLevels": { "description": "The signer's claim, exactly one level as in SLSA. A proof statement supports at most P2, so the value is fixed (#269). A checker computes the level from evidence and never reads this claim.", "const": ["P2"] }, "tcb": { "description": "The named trusted computing base: every component whose failure would make the verdict false. No entry is verified, and trust admits only trusted.", "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "object", "additionalProperties": false, "required": ["component", "role", "version", "trust"], "properties": { "component": { "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$" }, "role": { "type": "string", "minLength": 1 }, "version": { "$ref": "#/$defs/Version" }, "digest": { "description": "Optional. A git commit or a SHA-256 digest, lowercase hex.", "type": "string", "pattern": "^([0-9a-f]{40}|[0-9a-f]{64})$" }, "trust": { "const": "trusted" } } } }, "evidence": { "description": "Digests a re-checker uses to fetch the retained evidence.", "type": "object", "additionalProperties": false, "required": ["lexleanAttestation", "verificationManifest"], "properties": { "lexleanAttestation": { "$ref": "#/$defs/Sha256Digest" }, "verificationManifest": { "$ref": "#/$defs/Sha256Digest" } } }, "timeVerified": { "description": "RFC 3339, UTC. Not an input to any identity.", "type": "string", "format": "date-time", "pattern": "^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\\.[0-9]+)?Z$" } }, "$defs": { "HexDigest": { "description": "64 lowercase hex characters.", "type": "string", "pattern": "^[0-9a-f]{64}$" }, "GitCommit": { "description": "A git commit, 40 lowercase hex characters.", "type": "string", "pattern": "^[0-9a-f]{40}$" }, "Version": { "type": "string", "minLength": 1, "maxLength": 128 }, "LeanName": { "type": "string", "minLength": 1 }, "LeanNames": { "type": "array", "uniqueItems": true, "items": { "$ref": "#/$defs/LeanName" } }, "Verdict": { "enum": ["PASSED", "FAILED"] }, "Sha256Digest": { "type": "object", "additionalProperties": false, "required": ["sha256"], "properties": { "sha256": { "$ref": "#/$defs/HexDigest" } } }, "PrismDigestSet": { "description": "sha256, the \u03BA of the bytes (ADR-017); blake3 beside it only in statements and documents about a v4 holo (ADR-015). Lowercase hex.", "type": "object", "additionalProperties": false, "required": ["sha256"], "properties": { "blake3": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } } } },
        "predicates/replay-v1.schema.json": { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://uor.foundation/prism/replay/v1/schema.json", "title": "ReplayPredicateV1", "description": "The predicate of an in-toto Statement v1 with predicateType https://uor.foundation/prism/replay/v1. The statement has exactly one subject, the Core-Wasm guest blob. The predicate names the runtime that re-executed the histories, the model of the build, every history by digest, and how many events diverged. It holds no clock, so the same replay writes the same bytes. Design: docs/proposals/284-histories-replay.md. Digests are lowercase hex without an algorithm prefix.", "type": "object", "additionalProperties": false, "required": ["runtime", "model", "histories", "divergenceCount"], "properties": { "runtime": { "description": "The runtime that re-executed the histories.", "type": "object", "additionalProperties": false, "required": ["name", "version"], "properties": { "name": { "description": "prism-code or prismpm.", "type": "string", "pattern": "^[a-z0-9][a-z0-9-]*$" }, "version": { "type": "string", "minLength": 1, "maxLength": 128 } } }, "model": { "description": "The model blob of the build that was replayed. sha256 is model_id; blake3 is the label of the blob without blake3:.", "$ref": "#/$defs/PrismDigestSet" }, "histories": { "description": "Every history that was replayed. A statement that replayed nothing claims nothing, so at least one is required.", "type": "array", "minItems": 1, "uniqueItems": true, "items": { "type": "object", "additionalProperties": false, "required": ["digest", "events", "divergences"], "properties": { "digest": { "description": "Both digests cover the canonical JSON of the history, with no trailing newline.", "$ref": "#/$defs/PrismDigestSet" }, "events": { "description": "Events re-executed. A history holds at least one.", "type": "integer", "minimum": 1 }, "divergences": { "description": "Events whose outcome differs from the recording.", "type": "integer", "minimum": 0 } } } }, "divergenceCount": { "description": "The sum of histories[].divergences. A check rejects a statement where they disagree, and anything but zero withholds P3.", "type": "integer", "minimum": 0 } }, "$defs": { "PrismDigestSet": { "description": "sha256, the \u03BA of the bytes (ADR-017); blake3 beside it only in statements and documents about a v4 holo (ADR-015). Lowercase hex.", "type": "object", "additionalProperties": false, "required": ["sha256"], "properties": { "blake3": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } } } }
      });
      return Object.freeze({ PREDICATE_SCHEMAS });
    })();
    __statements = (() => {
      const { validate } = __vendor_json_schema;
      const { PREDICATE_SCHEMAS } = __vendor_predicates;
      const assurance = __vendor_assurance_levels;
      const { ASSURANCE: ASSURANCE3 } = assurance;
      const sameDigests = (digest, actual) => isObject5(digest) && Boolean(actual) && Object.keys(digest).every((key) => key === "sha256" || key === "blake3") && digest.sha256 === actual.sha256 && (digest.blake3 === void 0 || digest.blake3 === actual.blake3);
      const STATEMENT_TYPE2 = "https://in-toto.io/Statement/v1";
      const PROOF_PREDICATE_TYPE = ASSURANCE3.PREDICATES.proof;
      const PROOF_SCHEMA = "predicates/proof-v1.schema.json";
      const TCB_COMPONENTS = Object.freeze(["lean4-kernel", "leanchecker", "lexlean", "lean4-prod", "rustc", "wasm-bindgen-cli", "sdk-image"]);
      const PROOF_CODES = Object.freeze({
        "proof.envelope": "PP5501",
        "proof.statement": "PP5502",
        "proof.subject": "PP5503",
        "proof.model": "PP5504",
        "proof.verifier": "PP5505",
        "proof.verdict": "PP5506",
        "proof.tcb": "PP5507"
      });
      const isObject5 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
      function reason(check, message) {
        return { check, code: PROOF_CODES[check], withholds: "P2", message };
      }
      function withinPolicy({ policy: policy2, observed }) {
        const allowed = new Set(policy2.axioms);
        if (policy2.kind === "none") return observed.length === 0;
        if (policy2.kind === "allow") return observed.every((a) => allowed.has(a));
        return observed.length === allowed.size && observed.every((a) => allowed.has(a));
      }
      function checkProofStatement(statement, holo, envelope) {
        const reasons = [];
        if (!envelope?.verified) reasons.push(reason("proof.envelope", envelope?.message ?? "The proof statement signature does not verify against the trust root."));
        const shape = [];
        if (!isObject5(statement)) shape.push("the statement is not an object");
        else {
          if (statement._type !== STATEMENT_TYPE2) shape.push(`_type is ${JSON.stringify(statement._type)}`);
          if (statement.predicateType !== PROOF_PREDICATE_TYPE) shape.push(`predicateType is ${JSON.stringify(statement.predicateType)}`);
          if (!Array.isArray(statement.subject) || statement.subject.length !== 1 || !isObject5(statement.subject[0]?.digest)) shape.push("the statement must have exactly one subject with a digest set");
          const errors2 = validate(PREDICATE_SCHEMAS[PROOF_SCHEMA], statement.predicate);
          if (errors2.length > 0) shape.push(...errors2.slice(0, 3).map((e) => `predicate${e.path} ${e.message}`));
        }
        if (shape.length > 0) {
          reasons.push(reason("proof.statement", `The proof statement has the wrong shape: ${shape.join("; ")}.`));
          return reasons;
        }
        const { subject, predicate } = statement;
        const digest = subject[0].digest;
        if (!sameDigests(digest, holo.guest)) {
          reasons.push(reason("proof.subject", `The proof statement is about ${subject[0].name} with sha256 ${digest.sha256}, which is not this holo's guest${holo.guest ? ` (sha256 ${holo.guest.sha256})` : ""}.`));
        }
        const model = [];
        const document2 = predicate.model.document;
        if (!sameDigests(document2, holo.model)) model.push("the model document digests are not those of the model blob");
        const provenance = holo.provenance ?? {};
        const pairs = [
          ["document.sha256", document2.sha256, "model_id"],
          ["sourceId", predicate.model.sourceId, "source_id"],
          ["semanticId", predicate.model.semanticId, "semantic_id"],
          ["snapshotId", predicate.model.snapshotId, "snapshot_id"],
          ["compilerSemanticsId", predicate.model.compilerSemanticsId, "compiler_semantics_id"],
          ["leanManifestSha256", predicate.model.leanManifestSha256, "lean_manifest_sha256"]
        ];
        for (const [field, value, member] of pairs) {
          if (value !== provenance[member]) model.push(`model.${field} is not the extension's ${member}`);
        }
        if (model.length > 0) reasons.push(reason("proof.model", `The proof is about another model: ${model.join("; ")}.`));
        const verifier = [];
        if (holo.lock?.sdkImage !== void 0 && predicate.verifier.sdkImage !== holo.lock.sdkImage) verifier.push(`verifier.sdkImage is ${predicate.verifier.sdkImage}, the lock pins ${holo.lock.sdkImage}`);
        if (holo.lock?.lean !== void 0 && predicate.verifier.lean.version !== holo.lock.lean) verifier.push(`verifier.lean.version is ${predicate.verifier.lean.version}, the lock pins ${holo.lock.lean}`);
        if (verifier.length > 0) reasons.push(reason("proof.verifier", `The proof was checked with other pins: ${verifier.join("; ")}.`));
        const verdict = [];
        if (predicate.verificationResult !== "PASSED") verdict.push(`verificationResult is ${predicate.verificationResult}`);
        for (const theorem of predicate.theorems) {
          if (theorem.verdict !== "PASSED") verdict.push(`${theorem.name} is ${theorem.verdict}`);
          else if (!withinPolicy(theorem.axioms)) verdict.push(`${theorem.name} uses axioms outside its policy`);
        }
        if (verdict.length > 0) reasons.push(reason("proof.verdict", `The proof did not pass: ${verdict.join("; ")}.`));
        const named = new Set(predicate.tcb.map((entry) => entry.component));
        const missing = TCB_COMPONENTS.filter((component) => !named.has(component));
        if (missing.length > 0) reasons.push(reason("proof.tcb", `The named TCB lacks ${missing.join(", ")}.`));
        return reasons;
      }
      const PROVENANCE_PREDICATE_TYPE2 = ASSURANCE3.PREDICATES.provenance;
      function checkProvenanceStatement(statement, holo, envelope) {
        const reasons = [];
        const withheld = (check, message) => ({ check, withholds: "P1", message });
        if (!envelope?.verified) reasons.push(withheld("provenance.envelope", envelope?.message ?? "The provenance statement signature does not verify against the trust root."));
        const subjects = isObject5(statement) && Array.isArray(statement.subject) ? statement.subject : null;
        const shape = [];
        if (!isObject5(statement)) shape.push("the statement is not an object");
        else {
          if (statement._type !== STATEMENT_TYPE2) shape.push(`_type is ${JSON.stringify(statement._type)}`);
          if (statement.predicateType !== PROVENANCE_PREDICATE_TYPE2) shape.push(`predicateType is ${JSON.stringify(statement.predicateType)}`);
          if (!subjects || subjects.length === 0) shape.push("the statement has no subject");
        }
        if (shape.length > 0) {
          reasons.push(withheld("provenance.subject", `The provenance statement has the wrong shape: ${shape.join("; ")}.`));
          return reasons;
        }
        const unmatched = subjects.filter((subject) => {
          const digest = subject?.digest;
          return !holo.blobs.some((blob) => sameDigests(digest, blob.digests));
        });
        if (unmatched.length > 0) {
          reasons.push(withheld("provenance.subject", `The provenance statement names ${unmatched.map((s) => s?.name ?? "(unnamed)").join(", ")}, which this holo does not contain with those digests.`));
        }
        return reasons;
      }
      const REPLAY_PREDICATE_TYPE2 = ASSURANCE3.PREDICATES.replay;
      const REPLAY_SCHEMA = "predicates/replay-v1.schema.json";
      const REPLAY_CODES = Object.freeze({
        "replay.divergence": "PP5701",
        "replay.envelope": "PP5702",
        "replay.statement": "PP5703",
        "replay.subject": "PP5704",
        "replay.model": "PP5705"
      });
      function replayReason(check, message) {
        return { check, code: REPLAY_CODES[check], withholds: "P3", message };
      }
      function checkReplayStatement(statement, holo, envelope) {
        const reasons = [];
        if (!envelope?.verified) reasons.push(replayReason("replay.envelope", envelope?.message ?? "The replay statement signature does not verify against the trust root."));
        const shape = [];
        if (!isObject5(statement)) shape.push("the statement is not an object");
        else {
          if (statement._type !== STATEMENT_TYPE2) shape.push(`_type is ${JSON.stringify(statement._type)}`);
          if (statement.predicateType !== REPLAY_PREDICATE_TYPE2) shape.push(`predicateType is ${JSON.stringify(statement.predicateType)}`);
          if (!Array.isArray(statement.subject) || statement.subject.length !== 1 || !isObject5(statement.subject[0]?.digest)) shape.push("the statement must have exactly one subject with a digest set");
          const errors2 = validate(PREDICATE_SCHEMAS[REPLAY_SCHEMA], statement.predicate);
          if (errors2.length > 0) shape.push(...errors2.slice(0, 3).map((e) => `predicate${e.path} ${e.message}`));
          else {
            const sum = statement.predicate.histories.reduce((total, history) => total + history.divergences, 0);
            if (sum !== statement.predicate.divergenceCount) shape.push(`divergenceCount is ${statement.predicate.divergenceCount}, its histories sum to ${sum}`);
          }
        }
        if (shape.length > 0) {
          reasons.push(replayReason("replay.statement", `The replay statement has the wrong shape: ${shape.join("; ")}.`));
          return reasons;
        }
        const { subject, predicate } = statement;
        if (!sameDigests(subject[0].digest, holo.guest)) {
          reasons.push(replayReason("replay.subject", `The replay statement is about ${subject[0].name} with sha256 ${subject[0].digest.sha256}, which is not this holo's guest${holo.guest ? ` (sha256 ${holo.guest.sha256})` : ""}.`));
        }
        if (!sameDigests(predicate.model, holo.model)) {
          reasons.push(replayReason("replay.model", `The replay statement is about the model with sha256 ${predicate.model.sha256}, which is not this holo's model${holo.model ? ` (sha256 ${holo.model.sha256})` : ""}.`));
        }
        if (predicate.divergenceCount > 0) {
          reasons.push(replayReason("replay.divergence", `The replay recorded ${predicate.divergenceCount} divergences from its histories.`));
        }
        return reasons;
      }
      return Object.freeze({ sameDigests, STATEMENT_TYPE: STATEMENT_TYPE2, PROOF_PREDICATE_TYPE, PROOF_SCHEMA, TCB_COMPONENTS, PROOF_CODES, checkProofStatement, PROVENANCE_PREDICATE_TYPE: PROVENANCE_PREDICATE_TYPE2, checkProvenanceStatement, REPLAY_PREDICATE_TYPE: REPLAY_PREDICATE_TYPE2, REPLAY_SCHEMA, REPLAY_CODES, checkReplayStatement });
    })();
    __world = (() => {
      const { WORLDS: WORLDS2 } = __vendor_spec;
      const VALUE_TYPES = Object.freeze({ 127: "i32", 126: "i64", 125: "f32", 124: "f64" });
      const EXTERNAL_KINDS = Object.freeze(["func", "table", "memory", "global", "tag"]);
      const utf83 = new TextDecoder("utf-8", { fatal: true });
      class Unreadable extends Error {
      }
      function reader(bytes) {
        let at = 0;
        const need = (n) => {
          if (at + n > bytes.length) throw new Unreadable("the module ends inside a section");
        };
        const self2 = {
          get at() {
            return at;
          },
          set at(value) {
            at = value;
          },
          byte() {
            need(1);
            return bytes[at++];
          },
          leb() {
            let result = 0;
            for (let shift = 0; shift < 35; shift += 7) {
              const byte = self2.byte();
              result += (byte & 127) * 2 ** shift;
              if (byte < 128) return result;
            }
            throw new Unreadable("a LEB128 integer is longer than 5 bytes");
          },
          name() {
            const length = self2.leb();
            need(length);
            const text = utf83.decode(bytes.subarray(at, at + length));
            at += length;
            return text;
          }
        };
        return self2;
      }
      function limits(r) {
        const flag = r.byte();
        r.leb();
        if (flag & 1) r.leb();
      }
      function readInterface(bytes) {
        try {
          if (bytes.length < 8 || bytes[0] !== 0 || bytes[1] !== 97 || bytes[2] !== 115 || bytes[3] !== 109) {
            return { ok: false, detail: "the guest is not a WebAssembly module" };
          }
          if (bytes[4] !== 1 || bytes[5] !== 0 || bytes[6] !== 0 || bytes[7] !== 0) return { ok: false, detail: "the guest is not a version 1 core module" };
          const r = reader(bytes);
          r.at = 8;
          const types = [];
          const functions = [];
          const imports = [];
          const exports = [];
          let importedFunctions = 0;
          while (r.at < bytes.length) {
            const id = r.byte();
            const size = r.leb();
            const end = r.at + size;
            if (end > bytes.length) throw new Unreadable("a section is longer than the module");
            if (id === 1) {
              for (let n = r.leb(); n > 0; n--) {
                if (r.byte() !== 96) throw new Unreadable("a type is not a function type");
                const params = Array.from({ length: r.leb() }, () => VALUE_TYPES[r.byte()] ?? "other");
                const results = Array.from({ length: r.leb() }, () => VALUE_TYPES[r.byte()] ?? "other");
                types.push({ params, results });
              }
            } else if (id === 2) {
              for (let n = r.leb(); n > 0; n--) {
                const module = r.name();
                const name = r.name();
                const kind = EXTERNAL_KINDS[r.byte()] ?? "other";
                if (kind === "func") {
                  r.leb();
                  importedFunctions++;
                } else if (kind === "table") {
                  r.byte();
                  limits(r);
                } else if (kind === "memory") limits(r);
                else if (kind === "global") {
                  r.byte();
                  r.byte();
                } else {
                  imports.push({ module, name, kind });
                  break;
                }
                imports.push({ module, name, kind });
              }
            } else if (id === 3) {
              for (let n = r.leb(); n > 0; n--) functions.push(r.leb());
            } else if (id === 7) {
              for (let n = r.leb(); n > 0; n--) {
                const name = r.name();
                const kind = EXTERNAL_KINDS[r.byte()] ?? "other";
                const index = r.leb();
                if (kind === "func") {
                  const type = types[functions[index - importedFunctions]];
                  exports.push({ name, kind, params: type ? type.params : null, results: type ? type.results : null });
                } else exports.push({ name, kind });
              }
            }
            r.at = end;
          }
          return { ok: true, imports, exports };
        } catch (error) {
          if (error instanceof Unreadable || error instanceof TypeError || error instanceof RangeError) {
            return { ok: false, detail: `the guest module cannot be read: ${error.message}` };
          }
          throw error;
        }
      }
      const sameList2 = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);
      const signature = (e) => `${e.name}(${e.params ? e.params.join(", ") : "?"}) -> ${e.results ? e.results.join(", ") : "?"}`;
      function checkWorld(contract, guest) {
        const world = Object.hasOwn(WORLDS2, contract) ? WORLDS2[contract] : void 0;
        if (!world) return { known: false, conforms: null, problems: [] };
        const found = readInterface(guest);
        if (!found.ok) return { known: true, conforms: false, problems: [found.detail] };
        const problems = [];
        const wanted = new Map(world.imports.map((i) => [`${i.module}.${i.name}`, i]));
        for (const i of found.imports) {
          if (!wanted.has(`${i.module}.${i.name}`)) problems.push(`the guest imports ${i.module}.${i.name} (${i.kind}), which the world does not list`);
        }
        for (const [key, i] of wanted) {
          if (!found.imports.some((f) => `${f.module}.${f.name}` === key)) problems.push(`the guest lacks the import ${key} (${i.kind}) the world lists`);
        }
        const have = new Map(found.exports.map((e) => [e.name, e]));
        for (const e of world.exports) {
          const actual = have.get(e.name);
          if (!actual) problems.push(`the guest lacks the export ${e.name}`);
          else if (actual.kind !== e.kind) problems.push(`the guest exports ${e.name} as a ${actual.kind}, the world declares a ${e.kind}`);
          else if (e.kind === "func" && !(sameList2(actual.params, e.params) && sameList2(actual.results, e.results))) {
            problems.push(`the guest exports ${signature(actual)}, the world declares ${signature(e)}`);
          }
        }
        const declared = new Set(world.exports.map((e) => e.name));
        for (const e of found.exports) if (!declared.has(e.name)) problems.push(`the guest exports ${e.name}, which the world does not declare`);
        if (found.exports.length !== have.size) problems.push("the guest exports one name twice");
        return { known: true, conforms: problems.length === 0, problems };
      }
      function describeWorld(contract, guest) {
        const world = Object.hasOwn(WORLDS2, contract) ? WORLDS2[contract] : void 0;
        const purity = world ? worldPurity(world) : null;
        return {
          contract,
          package: world ? world.package : null,
          name: world ? world.world : null,
          file: world ? world.file : null,
          digest: world ? { blake3: world.digest.blake3, sha256: world.digest.sha256 } : null,
          imports: world ? world.imports.map((i) => `${i.module}.${i.name}`) : null,
          exports: world ? world.exports.map((e) => e.name) : null,
          conforms: world && guest ? checkWorld(contract, guest).conforms : null,
          pure: purity ? purity.pure : null,
          effects: purity ? purity.effects : null
        };
      }
      function declaredImports(contract) {
        if (!Object.hasOwn(WORLDS2, contract)) return null;
        return WORLDS2[contract].imports.map(({ module, name, kind, capability }) => ({ module, name, kind, ...capability === void 0 ? {} : { capability } }));
      }
      function compareWorldPin(contract, pin) {
        if (pin === null) return [`the policy expects no world, the holo declares ${contract}`];
        const problems = [];
        if (pin.contract !== void 0 && pin.contract !== contract) problems.push(`the policy pins contract ${pin.contract}, the holo declares ${contract}`);
        const world = Object.hasOwn(WORLDS2, contract) ? WORLDS2[contract] : void 0;
        for (const algorithm of ["blake3", "sha256"]) {
          if (pin[algorithm] === void 0) continue;
          if (!world) problems.push(`the policy pins ${algorithm} ${pin[algorithm]}, and this reader has no world for ${contract}`);
          else if (world.digest[algorithm] !== pin[algorithm]) problems.push(`the policy pins ${algorithm} ${pin[algorithm]}, the world ${contract} has ${world.digest[algorithm]}`);
        }
        return problems;
      }
      const IMPURE_EFFECTS = Object.freeze(["clock", "random", "socket", "filesystem", "unknown"]);
      const CAPABILITY_KINDS2 = Object.freeze(["outbound-hosts", "key-value-stores", "variables"]);
      const SET_MEMBERS2 = Object.freeze([...CAPABILITY_KINDS2, "providers"].flatMap((kind) => [`allow-${kind}`, `deny-${kind}`]));
      const WASI_INTERFACES = Object.freeze([
        ["wasi:clocks/", "clock"],
        ["wasi:random/", "random"],
        ["wasi:sockets/", "socket"],
        ["wasi:http/", "socket"],
        ["wasi:filesystem/", "filesystem"]
      ]);
      const WASI_PREVIEW1 = Object.freeze([
        [/^clock_/, "clock"],
        [/^random_get$/, "random"],
        [/^(sock_|poll_oneoff$)/, "socket"],
        [/^(fd_|path_)/, "filesystem"],
        [/^(proc_exit|proc_raise|sched_yield|args_get|args_sizes_get|environ_get|environ_sizes_get)$/, "none"]
      ]);
      function classifyImport(entry) {
        for (const [prefix, effect] of WASI_INTERFACES) if (entry.module.startsWith(prefix)) return effect;
        if (entry.module === "wasi_snapshot_preview1" || entry.module === "wasi_unstable") {
          for (const [pattern, effect] of WASI_PREVIEW1) if (pattern.test(entry.name)) return effect;
        }
        return "unknown";
      }
      function worldPurity(world) {
        const effects = [...new Set(world.imports.map(classifyImport).filter((e) => IMPURE_EFFECTS.includes(e)))].sort();
        return { pure: effects.length === 0, effects };
      }
      function capabilitySetProblem(set) {
        if (set === null || typeof set !== "object" || Array.isArray(set)) return "a capability set is an object of allow- and deny- lists";
        for (const [member, entries] of Object.entries(set)) {
          if (!SET_MEMBERS2.includes(member)) return `a capability set has no member ${member}; it has ${SET_MEMBERS2.join(", ")}`;
          if (!Array.isArray(entries) || entries.some((e) => typeof e !== "string")) return `${member} must be an array of strings`;
        }
        return null;
      }
      function grantsKind(set, kind) {
        const allow2 = set?.[`allow-${kind}`] ?? [];
        const deny = set?.[`deny-${kind}`] ?? [];
        const everything = kind === "outbound-hosts" ? ["*://*", "*://*:*"] : ["*"];
        if (deny.some((d) => everything.includes(d))) return false;
        return allow2.some((a) => !deny.includes(a));
      }
      function worldWithinGrant2(world, set) {
        const problems = [];
        for (const entry of world.imports) {
          const name = `${entry.module}.${entry.name}`;
          if (!CAPABILITY_KINDS2.includes(entry.capability)) problems.push(`the world imports ${name}, which names no capability kind, so no capability set can grant it`);
          else if (!grantsKind(set, entry.capability)) problems.push(`the world imports ${name}, which needs ${entry.capability}, and ${set ? "the capability set grants none" : "no capability set was granted"}`);
        }
        return { within: problems.length === 0, problems, ...worldPurity(world) };
      }
      function effectsOutsidePolicy(effects, allowed) {
        if (allowed === null || allowed === void 0) return [];
        return effects.filter((e) => !allowed.includes(e));
      }
      function checkWorldPolicy(contract, set) {
        const world = Object.hasOwn(WORLDS2, contract) ? WORLDS2[contract] : void 0;
        if (!world) return { known: false, within: null, problems: [], pure: null, effects: null };
        return { known: true, ...worldWithinGrant2(world, set) };
      }
      return Object.freeze({ readInterface, checkWorld, describeWorld, declaredImports, compareWorldPin, IMPURE_EFFECTS, classifyImport, worldPurity, capabilitySetProblem, worldWithinGrant: worldWithinGrant2, effectsOutsidePolicy, checkWorldPolicy });
    })();
    __rego = (() => {
      class RegoError extends Error {
        constructor(kind, message) {
          super(message);
          this.name = "RegoError";
          this.kind = kind;
        }
      }
      const UNDEFINED = Symbol("undefined");
      const MAX_SOURCE = 256 * 1024;
      const MAX_DEPTH = 64;
      const STEP_BUDGET = 2e6;
      const PACKAGE = "prism.policy";
      const DECISIONS = Object.freeze(["minimum", "deny"]);
      const RESERVED = /* @__PURE__ */ new Set(["as", "default", "else", "every", "false", "if", "import", "in", "not", "null", "package", "some", "true", "with"]);
      const COMPARE = /* @__PURE__ */ new Set(["==", "!=", "<", "<=", ">", ">="]);
      const PUNCTUATION = [":=", "==", "!=", "<=", ">=", "{", "}", "[", "]", "(", ")", ",", ".", ":", ";", "|", "<", ">", "="];
      const NUMBER = /-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
      const IDENTIFIER = /[A-Za-z_][A-Za-z0-9_]*/y;
      const at = (token) => `line ${token.line}, column ${token.column}`;
      const parseError = (token, message) => new RegoError("parse", `${at(token)}: ${message}`);
      function lex(source) {
        const tokens = [];
        let i = 0;
        let line = 1;
        let lineStart = 0;
        const here = () => ({ line, column: i - lineStart + 1 });
        const push = (type, value, position, length) => {
          tokens.push({ type, value, ...position });
          i += length;
        };
        while (i < source.length) {
          const c = source[i];
          if (c === "\n") {
            if (tokens.at(-1)?.type !== "newline") tokens.push({ type: "newline", ...here() });
            i++;
            line++;
            lineStart = i;
          } else if (c === " " || c === "	" || c === "\r" || c === "\uFEFF") {
            i++;
          } else if (c === "#") {
            while (i < source.length && source[i] !== "\n") i++;
          } else if (c === '"') {
            const position = here();
            let end = i + 1;
            while (end < source.length && source[end] !== '"' && source[end] !== "\n") end += source[end] === "\\" ? 2 : 1;
            if (source[end] !== '"') throw parseError(position, "a string is not closed on its line");
            let value;
            try {
              value = JSON.parse(source.slice(i, end + 1));
            } catch {
              throw parseError(position, "a string has an escape Rego does not have");
            }
            push("string", value, position, end + 1 - i);
          } else if (c === "`") {
            const position = here();
            const end = source.indexOf("`", i + 1);
            if (end < 0) throw parseError(position, "a raw string is not closed");
            const text = source.slice(i + 1, end);
            push("string", text, position, end + 1 - i);
            const breaks = text.split("\n").length - 1;
            if (breaks > 0) {
              line += breaks;
              lineStart = i - (text.length - text.lastIndexOf("\n") - 1) - 1;
            }
          } else if (/[0-9]/.test(c) || c === "-" && /[0-9]/.test(source[i + 1] ?? "")) {
            NUMBER.lastIndex = i;
            const text = NUMBER.exec(source)[0];
            push("number", Number(text), here(), text.length);
          } else if (/[A-Za-z_]/.test(c)) {
            IDENTIFIER.lastIndex = i;
            const text = IDENTIFIER.exec(source)[0];
            push("identifier", text, here(), text.length);
          } else {
            const mark = PUNCTUATION.find((p) => source.startsWith(p, i));
            if (!mark) {
              if ("+-*/%&".includes(c)) throw parseError(here(), `the operator ${c} is outside the subset this evaluator accepts`);
              throw parseError(here(), `unexpected character ${JSON.stringify(c)}`);
            }
            push("punctuation", mark, here(), mark.length);
          }
        }
        tokens.push({ type: "end", ...here() });
        return tokens;
      }
      class Parser {
        constructor(tokens) {
          this.tokens = tokens;
          this.index = 0;
          this.depth = 0;
        }
        get token() {
          return this.tokens[this.index];
        }
        is(type, value) {
          return this.token.type === type && (value === void 0 || this.token.value === value);
        }
        punctuation(value) {
          return this.is("punctuation", value);
        }
        word(value) {
          return this.is("identifier", value);
        }
        next() {
          return this.tokens[this.index++];
        }
        skipNewlines() {
          while (this.is("newline")) this.index++;
        }
        describe() {
          const { type, value } = this.token;
          if (type === "end") return "the end of the file";
          if (type === "newline") return "the end of the line";
          return type === "string" ? JSON.stringify(value) : String(value);
        }
        expect(value) {
          if (!this.punctuation(value)) throw parseError(this.token, `expected ${value}, found ${this.describe()}`);
          return this.next();
        }
        expectWord(value) {
          if (!this.word(value)) throw parseError(this.token, `expected ${value}, found ${this.describe()}`);
          return this.next();
        }
        name(what) {
          if (!this.is("identifier")) throw parseError(this.token, `expected ${what}, found ${this.describe()}`);
          if (RESERVED.has(this.token.value)) throw parseError(this.token, `${this.token.value} is a keyword and cannot be ${what}`);
          return this.next();
        }
        endOfStatement() {
          if (this.is("end")) return;
          if (this.word("else")) throw parseError(this.token, "else is outside the subset this evaluator accepts");
          if (!this.is("newline")) throw parseError(this.token, `expected the end of the line, found ${this.describe()}`);
          this.skipNewlines();
        }
        module() {
          this.skipNewlines();
          if (!this.word("package")) throw parseError(this.token, `a policy starts with package ${PACKAGE}`);
          const start = this.next();
          const parts = [this.name("a package name").value];
          while (this.punctuation(".")) {
            this.next();
            parts.push(this.name("a package name").value);
          }
          if (parts.join(".") !== PACKAGE) throw parseError(start, `the package must be ${PACKAGE}, not ${parts.join(".")}`);
          this.endOfStatement();
          while (this.word("import")) {
            const token = this.next();
            const parts2 = [this.name("an import").value];
            while (this.punctuation(".")) {
              this.next();
              parts2.push(this.name("an import").value);
            }
            if (parts2.join(".") !== "rego.v1") throw parseError(token, `only rego.v1 may be imported, not ${parts2.join(".")}`);
            this.endOfStatement();
          }
          const rules = [];
          while (!this.is("end")) rules.push(this.rule());
          return rules;
        }
        rule() {
          if (this.word("default")) {
            this.next();
            const name2 = this.name("a rule name");
            this.expect(":=");
            const head = this.term();
            this.endOfStatement();
            return { kind: "default", name: name2.value, at: name2, head, body: [] };
          }
          const name = this.name("a rule name");
          let rule;
          if (this.punctuation("(")) throw parseError(this.token, `${name.value} is a function, and functions are outside the subset this evaluator accepts`);
          if (this.punctuation("[")) throw parseError(this.token, `${name.value} is a partial object, which is outside the subset this evaluator accepts; use a set or an object literal`);
          if (this.punctuation("=")) throw parseError(this.token, `write ${name.value} := with :=, because = is outside the subset this evaluator accepts`);
          if (this.word("contains")) {
            this.next();
            const head = this.term();
            rule = { kind: "set", name: name.value, at: name, head, body: this.optionalBody() };
          } else if (this.punctuation(":=")) {
            this.next();
            const head = this.term();
            rule = { kind: "complete", name: name.value, at: name, head, body: this.optionalBody() };
          } else if (this.word("if")) {
            rule = { kind: "complete", name: name.value, at: name, head: { t: "value", value: true }, body: this.optionalBody() };
          } else {
            throw parseError(this.token, `expected :=, contains or if after ${name.value}, found ${this.describe()}`);
          }
          this.endOfStatement();
          return rule;
        }
        optionalBody() {
          if (!this.word("if")) return [];
          this.next();
          if (!this.punctuation("{")) return [this.literal()];
          this.next();
          const body = this.body("}");
          this.expect("}");
          return body;
        }
        body(closer) {
          const literals = [];
          for (; ; ) {
            while (this.is("newline") || this.punctuation(";")) this.next();
            if (this.punctuation(closer)) break;
            literals.push(this.literal());
            if (!this.is("newline") && !this.punctuation(";") && !this.punctuation(closer)) {
              throw parseError(this.token, `expected the end of a statement, found ${this.describe()}`);
            }
          }
          if (literals.length === 0) throw parseError(this.token, "a body is empty");
          return literals;
        }
        variables() {
          const names = [this.name("a variable")];
          if (this.punctuation(",")) {
            this.next();
            names.push(this.name("a variable"));
          }
          return names;
        }
        literal() {
          const start = this.token;
          if (this.word("some")) {
            this.next();
            const names = this.variables();
            if (!this.word("in")) throw parseError(this.token, "write some x in collection; a bare some is outside the subset this evaluator accepts");
            this.next();
            return { l: "some", at: start, names, domain: this.term() };
          }
          if (this.word("every")) {
            this.next();
            const names = this.variables();
            this.expectWord("in");
            const domain = this.term();
            this.expect("{");
            const body = this.body("}");
            this.expect("}");
            return { l: "every", at: start, names, domain, body };
          }
          if (this.word("not")) {
            this.next();
            return { l: "not", at: start, expr: this.expression() };
          }
          if (this.is("identifier") && !RESERVED.has(start.value) && this.tokens[this.index + 1].type === "punctuation" && this.tokens[this.index + 1].value === ":=") {
            this.index += 2;
            return { l: "assign", at: start, name: start, term: this.term() };
          }
          return { l: "expr", at: start, expr: this.expression() };
        }
        expression() {
          const left = this.term();
          const token = this.token;
          if (token.type === "punctuation" && COMPARE.has(token.value)) {
            this.next();
            return { e: "compare", at: token, op: token.value, left, right: this.term() };
          }
          if (this.word("in")) {
            this.next();
            return { e: "in", at: token, left, right: this.term() };
          }
          if (this.punctuation("=")) throw parseError(token, "write == or :=, because = is outside the subset this evaluator accepts");
          if (this.punctuation(",")) throw parseError(token, "k, v in collection as an expression is outside the subset this evaluator accepts; use some k, v in collection");
          if (this.word("with")) throw parseError(token, "with is outside the subset this evaluator accepts");
          if (this.word("as")) throw parseError(token, "as is outside the subset this evaluator accepts");
          return { e: "term", at: left.at ?? token, term: left };
        }
        term() {
          if (++this.depth > MAX_DEPTH) throw parseError(this.token, `terms nest deeper than ${MAX_DEPTH}`);
          let term = this.primary();
          for (; ; ) {
            if (this.punctuation(".")) {
              this.next();
              if (!this.is("identifier")) throw parseError(this.token, `expected a member name, found ${this.describe()}`);
              const token = this.next();
              term = this.indexed(term, { t: "value", value: token.value });
            } else if (this.punctuation("[")) {
              const token = this.next();
              if (this.word("_")) throw parseError(this.token, "a wildcard in a reference is outside the subset this evaluator accepts; use some x in collection");
              const key = this.term();
              this.expect("]");
              term = this.indexed(term, key, token);
            } else {
              break;
            }
          }
          this.depth--;
          return term;
        }
        indexed(term, key, token) {
          return term.t === "ref" ? { ...term, path: [...term.path, key] } : { t: "ref", at: term.at ?? token, base: term, path: [key] };
        }
        primary() {
          const token = this.token;
          if (token.type === "string" || token.type === "number") {
            this.next();
            return { t: "value", at: token, value: token.value };
          }
          if (token.type === "identifier") {
            if (token.value === "true" || token.value === "false" || token.value === "null") {
              this.next();
              return { t: "value", at: token, value: token.value === "null" ? null : token.value === "true" };
            }
            if (RESERVED.has(token.value)) throw parseError(token, `${token.value} cannot start a term`);
            return this.nameOrCall();
          }
          if (this.punctuation("(")) {
            this.next();
            this.skipNewlines();
            const inner = this.term();
            this.skipNewlines();
            this.expect(")");
            return inner;
          }
          if (this.punctuation("[")) return this.arrayTerm();
          if (this.punctuation("{")) return this.braceTerm();
          throw parseError(token, `expected a term, found ${this.describe()}`);
        }
        nameOrCall() {
          const token = this.next();
          let lookahead = this.index;
          let name = token.value;
          while (this.tokens[lookahead].type === "punctuation" && this.tokens[lookahead].value === "." && this.tokens[lookahead + 1].type === "identifier") {
            name += `.${this.tokens[lookahead + 1].value}`;
            lookahead += 2;
          }
          if (this.tokens[lookahead].type === "punctuation" && this.tokens[lookahead].value === "(") {
            this.index = lookahead + 1;
            const args = this.commaSeparated(")");
            this.expect(")");
            const builtin = Object.hasOwn(BUILTINS, name) ? BUILTINS[name] : void 0;
            if (!builtin) throw parseError(token, `the function ${name} is outside the subset this evaluator accepts; it has ${Object.keys(BUILTINS).join(", ")}`);
            if (builtin.arity !== args.length) throw parseError(token, `${name} takes ${builtin.arity} arguments, not ${args.length}`);
            return { t: "call", at: token, name, args };
          }
          if (token.value === "_") throw parseError(token, "a wildcard outside some and every is outside the subset this evaluator accepts");
          if (token.value === "data") throw parseError(token, "data is outside the subset this evaluator accepts; a policy reads input and its own rules");
          return { t: "var", at: token, name: token.value };
        }
        commaSeparated(closer) {
          const items = [];
          this.skipNewlines();
          while (!this.punctuation(closer)) {
            items.push(this.term());
            this.skipNewlines();
            if (!this.punctuation(",")) break;
            this.next();
            this.skipNewlines();
          }
          return items;
        }
        arrayTerm() {
          const start = this.next();
          this.skipNewlines();
          if (this.punctuation("]")) {
            this.next();
            return { t: "array", at: start, items: [] };
          }
          const first = this.term();
          this.skipNewlines();
          if (this.punctuation("|")) return this.comprehension("array", start, { head: first }, "]");
          const items = [first];
          if (this.punctuation(",")) {
            this.next();
            items.push(...this.commaSeparated("]"));
          }
          this.skipNewlines();
          this.expect("]");
          return { t: "array", at: start, items };
        }
        braceTerm() {
          const start = this.next();
          this.skipNewlines();
          if (this.punctuation("}")) {
            this.next();
            return { t: "object", at: start, entries: [] };
          }
          const first = this.term();
          this.skipNewlines();
          if (this.punctuation(":")) {
            this.next();
            this.skipNewlines();
            const value = this.term();
            this.skipNewlines();
            if (this.punctuation("|")) return this.comprehension("object", start, { key: first, value }, "}");
            const entries = [[first, value]];
            while (this.punctuation(",")) {
              this.next();
              this.skipNewlines();
              if (this.punctuation("}")) break;
              const key = this.term();
              this.skipNewlines();
              this.expect(":");
              this.skipNewlines();
              entries.push([key, this.term()]);
              this.skipNewlines();
            }
            this.expect("}");
            return { t: "object", at: start, entries };
          }
          if (this.punctuation("|")) return this.comprehension("set", start, { head: first }, "}");
          const items = [first];
          if (this.punctuation(",")) {
            this.next();
            items.push(...this.commaSeparated("}"));
          }
          this.skipNewlines();
          this.expect("}");
          return { t: "set", at: start, items };
        }
        comprehension(shape, start, parts, closer) {
          this.next();
          const body = this.body(closer);
          this.expect(closer);
          return { t: "comprehension", at: start, shape, ...parts, body };
        }
      }
      function checkScopes(rule, ruleNames, uses) {
        const bind = (token, scope2) => {
          const { value: name } = token;
          if (name === "_") return;
          if (name === "input" || ruleNames.has(name) || scope2.has(name)) throw parseError(token, `${name} is already bound; a name cannot be rebound in this evaluator`);
          scope2.add(name);
        };
        const walkTerm = (term, scope2) => {
          switch (term.t) {
            case "value":
              return;
            case "var":
              if (term.name === "input" || scope2.has(term.name)) return;
              if (ruleNames.has(term.name)) {
                uses.add(term.name);
                return;
              }
              throw parseError(term.at, `${term.name} is unsafe: nothing binds it before this use, in the order written`);
            case "ref":
              walkTerm(term.base, scope2);
              for (const key of term.path) walkTerm(key, scope2);
              return;
            case "call":
              for (const arg of term.args) walkTerm(arg, scope2);
              return;
            case "array":
            case "set":
              for (const item of term.items) walkTerm(item, scope2);
              return;
            case "object":
              for (const [key, value] of term.entries) {
                walkTerm(key, scope2);
                walkTerm(value, scope2);
              }
              return;
            case "comprehension": {
              const inner = new Set(scope2);
              walkBody(term.body, inner);
              for (const part of [term.head, term.key, term.value]) if (part) walkTerm(part, inner);
              return;
            }
            default:
              throw new RegoError("parse", `unknown term ${term.t}`);
          }
        };
        const walkExpression = (expr, scope2) => {
          if (expr.e === "term") walkTerm(expr.term, scope2);
          else {
            walkTerm(expr.left, scope2);
            walkTerm(expr.right, scope2);
          }
        };
        const walkBody = (body, scope2) => {
          for (const literal of body) {
            if (literal.l === "some") {
              walkTerm(literal.domain, scope2);
              for (const name of literal.names) bind(name, scope2);
            } else if (literal.l === "every") {
              walkTerm(literal.domain, scope2);
              const inner = new Set(scope2);
              for (const name of literal.names) bind(name, inner);
              walkBody(literal.body, inner);
            } else if (literal.l === "not") {
              walkExpression(literal.expr, scope2);
            } else if (literal.l === "assign") {
              walkTerm(literal.term, scope2);
              bind(literal.name, scope2);
            } else {
              walkExpression(literal.expr, scope2);
            }
          }
        };
        const scope = /* @__PURE__ */ new Set();
        walkBody(rule.body, scope);
        walkTerm(rule.head, scope);
      }
      function checkRules(rules) {
        const byName = /* @__PURE__ */ new Map();
        for (const rule of rules) {
          if (rule.name === "input" || rule.name === "data" || rule.name === "_") throw parseError(rule.at, `a rule cannot be named ${rule.name}`);
          if (!byName.has(rule.name)) byName.set(rule.name, []);
          byName.get(rule.name).push(rule);
        }
        if (!byName.has("minimum")) throw parseError({ line: 1, column: 1 }, 'a policy defines minimum, the lowest assurance level it accepts, such as minimum := "P2"');
        const dependencies = /* @__PURE__ */ new Map();
        const names = new Set(byName.keys());
        for (const [name, group] of byName) {
          const kinds = new Set(group.map((r) => r.kind === "default" ? "complete" : r.kind));
          if (kinds.size > 1) throw parseError(group[0].at, `${name} is defined both with contains and with := or if`);
          if (group.filter((r) => r.kind === "default").length > 1) throw parseError(group[0].at, `${name} has more than one default`);
          if (name === "deny" && !kinds.has("set")) throw parseError(group[0].at, 'deny is a set: write deny contains {"rule": ..., "message": ...} if { ... }');
          if (name === "minimum" && !kinds.has("complete")) throw parseError(group[0].at, 'minimum is one value: write minimum := "P2"');
          const uses = /* @__PURE__ */ new Set();
          for (const rule of group) checkScopes(rule, names, uses);
          dependencies.set(name, uses);
        }
        const state = /* @__PURE__ */ new Map();
        const visit = (name, trail) => {
          if (state.get(name) === "done") return;
          if (state.get(name) === "open") throw parseError(byName.get(name)[0].at, `the rules recurse: ${[...trail, name].join(" -> ")}`);
          state.set(name, "open");
          for (const used of dependencies.get(name)) visit(used, [...trail, name]);
          state.set(name, "done");
        };
        for (const name of DECISIONS) if (byName.has(name)) visit(name, []);
        for (const [name, group] of byName) {
          if (state.get(name) !== "done") throw parseError(group[0].at, `the rule ${name} decides nothing: only minimum and deny decide, and neither uses it`);
        }
        return byName;
      }
      function parseRego(source) {
        if (typeof source !== "string") throw new RegoError("parse", "a policy is text");
        if (source.length > MAX_SOURCE) throw new RegoError("parse", `a policy is at most ${MAX_SOURCE} bytes`);
        try {
          return Object.freeze({ rules: checkRules(new Parser(lex(source)).module()) });
        } catch (error) {
          if (error instanceof RangeError) throw new RegoError("parse", "the policy nests too deeply");
          throw error;
        }
      }
      class RegoSet {
        constructor() {
          this.members = /* @__PURE__ */ new Map();
        }
        add(value) {
          this.members.set(canonical2(value), value);
        }
        has(value) {
          return this.members.has(canonical2(value));
        }
        get size() {
          return this.members.size;
        }
        /** Members in canonical order, so that nothing depends on insertion. */
        values() {
          return [...this.members.keys()].sort().map((key) => this.members.get(key));
        }
      }
      const isObject5 = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof RegoSet);
      const isCollection = (value) => Array.isArray(value) || value instanceof RegoSet || isObject5(value);
      function canonical2(value) {
        if (value instanceof RegoSet) return `set(${[...value.members.keys()].sort().join(",")})`;
        if (Array.isArray(value)) return `[${value.map(canonical2).join(",")}]`;
        if (isObject5(value)) return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical2(value[key])}`).join(",")}}`;
        return JSON.stringify(value);
      }
      const equal2 = (a, b) => canonical2(a) === canonical2(b);
      function compareStrings(a, b) {
        const x = [...a];
        const y = [...b];
        for (let i = 0; i < Math.min(x.length, y.length); i++) {
          const delta = x[i].codePointAt(0) - y[i].codePointAt(0);
          if (delta !== 0) return delta;
        }
        return x.length - y.length;
      }
      function typeName(value) {
        if (value === null) return "null";
        if (value instanceof RegoSet) return "set";
        if (Array.isArray(value)) return "array";
        return typeof value === "object" ? "object" : typeof value;
      }
      function display(value, top = true) {
        if (typeof value === "string") return top ? value : JSON.stringify(value);
        if (value instanceof RegoSet) return value.size === 0 ? "set()" : `{${value.values().map((v) => display(v, false)).join(", ")}}`;
        if (Array.isArray(value)) return `[${value.map((v) => display(v, false)).join(", ")}]`;
        if (isObject5(value)) return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}: ${display(value[k], false)}`).join(", ")}}`;
        return JSON.stringify(value);
      }
      class BuiltinError extends Error {
      }
      const wants = (name, position, type, value) => {
        if (typeName(value) !== type) throw new BuiltinError(`${name} wants a ${type} as argument ${position}, and got a ${typeName(value)}`);
        return value;
      };
      function sprintf(format, args) {
        wants("sprintf", 1, "string", format);
        wants("sprintf", 2, "array", args);
        let used = 0;
        const text = format.replace(/%(.?)/gs, (_, verb) => {
          if (verb === "%") return "%";
          if (!"svd".includes(verb) || verb === "") throw new BuiltinError(`sprintf has no verb %${verb} in this evaluator; it has %s, %v, %d and %%`);
          if (used >= args.length) throw new BuiltinError(`the sprintf format wants more than the ${args.length} values it was given`);
          const value = args[used++];
          if (verb === "s" && typeof value !== "string") throw new BuiltinError(`sprintf %s wants a string, and got a ${typeName(value)}; use %v`);
          if (verb === "d" && !Number.isInteger(value)) throw new BuiltinError(`sprintf %d wants an integer, and got a ${typeName(value)}`);
          return display(value);
        });
        if (used !== args.length) throw new BuiltinError(`the sprintf format uses ${used} of the ${args.length} values it was given`);
        return text;
      }
      function concat2(separator, items) {
        wants("concat", 1, "string", separator);
        if (!Array.isArray(items) && !(items instanceof RegoSet)) throw new BuiltinError(`concat wants an array or a set as argument 2, and got a ${typeName(items)}`);
        const list = Array.isArray(items) ? items : [...items.values()].sort((a, b) => typeof a === "string" && typeof b === "string" ? compareStrings(a, b) : 0);
        for (const item of list) wants("concat", 2, "string", item);
        return list.join(separator);
      }
      function count(value) {
        if (value instanceof RegoSet) return value.size;
        if (Array.isArray(value)) return value.length;
        if (isObject5(value)) return Object.keys(value).length;
        if (typeof value === "string") return [...value].length;
        throw new BuiltinError(`count wants a collection or a string, and got a ${typeName(value)}`);
      }
      const BUILTINS = Object.freeze({
        concat: { arity: 2, run: concat2 },
        contains: { arity: 2, run: (a, b) => wants("contains", 1, "string", a).includes(wants("contains", 2, "string", b)) },
        count: { arity: 1, run: count },
        endswith: { arity: 2, run: (a, b) => wants("endswith", 1, "string", a).endsWith(wants("endswith", 2, "string", b)) },
        "object.get": {
          arity: 3,
          run: (object, key, fallback) => {
            wants("object.get", 1, "object", object);
            wants("object.get", 2, "string", key);
            return Object.hasOwn(object, key) ? object[key] : fallback;
          }
        },
        "object.keys": {
          arity: 1,
          run: (object) => {
            const set = new RegoSet();
            for (const key of Object.keys(wants("object.keys", 1, "object", object))) set.add(key);
            return set;
          }
        },
        set: { arity: 0, run: () => new RegoSet() },
        sprintf: { arity: 2, run: sprintf },
        startswith: { arity: 2, run: (a, b) => wants("startswith", 1, "string", a).startsWith(wants("startswith", 2, "string", b)) },
        type_name: { arity: 1, run: typeName }
      });
      class Evaluator {
        constructor(program, input) {
          this.rules = program.rules;
          this.input = input;
          this.cache = /* @__PURE__ */ new Map();
          this.steps = 0;
          this.current = null;
        }
        fail(message) {
          const where = this.current ? `rule ${this.current.name} at line ${this.current.at.line}: ` : "";
          return new RegoError("evaluation", `${where}${message}`);
        }
        tick() {
          if (++this.steps > STEP_BUDGET) throw this.fail(`the evaluation took more than ${STEP_BUDGET} steps`);
        }
        rule(name) {
          if (this.cache.has(name)) return this.cache.get(name);
          const group = this.rules.get(name);
          const outer = this.current;
          this.current = group[0];
          let value;
          if (group[0].kind === "set") {
            value = new RegoSet();
            for (const rule of group) {
              this.current = rule;
              this.solve(rule.body, /* @__PURE__ */ Object.create(null), (env) => {
                const head = this.term(rule.head, env);
                if (head !== UNDEFINED) value.add(head);
              });
            }
          } else {
            value = UNDEFINED;
            for (const rule of group) {
              if (rule.kind === "default") continue;
              this.current = rule;
              this.solve(rule.body, /* @__PURE__ */ Object.create(null), (env) => {
                const head = this.term(rule.head, env);
                if (head === UNDEFINED) return;
                if (value !== UNDEFINED && !equal2(value, head)) throw this.fail(`${name} has two different values, ${display(value, false)} and ${display(head, false)}`);
                value = head;
              });
            }
            const fallback = group.find((rule) => rule.kind === "default");
            if (value === UNDEFINED && fallback) {
              this.current = fallback;
              value = this.term(fallback.head, /* @__PURE__ */ Object.create(null));
            }
          }
          this.current = outer;
          this.cache.set(name, value);
          return value;
        }
        /** Call `emit` with the bindings of every solution of a body, in the order written. */
        solve(body, env, emit) {
          const step = (index, bindings) => {
            this.tick();
            if (index === body.length) return emit(bindings);
            const literal = body[index];
            switch (literal.l) {
              case "some": {
                for (const scoped of this.elements(literal, this.term(literal.domain, bindings), bindings)) step(index + 1, scoped);
                return void 0;
              }
              case "every": {
                const domain = this.term(literal.domain, bindings);
                if (!isCollection(domain)) return void 0;
                for (const scoped of this.elements(literal, domain, bindings)) {
                  let found = false;
                  this.solve(literal.body, scoped, () => {
                    found = true;
                  });
                  if (!found) return void 0;
                }
                return step(index + 1, bindings);
              }
              case "not":
                return this.holds(literal.expr, bindings) ? void 0 : step(index + 1, bindings);
              case "assign": {
                const value = this.term(literal.term, bindings);
                if (value === UNDEFINED) return void 0;
                return step(index + 1, this.extended(bindings, literal.name.value, value));
              }
              default:
                return this.holds(literal.expr, bindings) ? step(index + 1, bindings) : void 0;
            }
          };
          step(0, env);
        }
        extended(env, name, value) {
          if (name === "_") return env;
          const next = /* @__PURE__ */ Object.create(null);
          Object.assign(next, env);
          next[name] = value;
          return next;
        }
        /** The bindings of each element of a domain. One that is undefined or is not a collection has no elements. */
        *elements(literal, domain, env) {
          if (!isCollection(domain)) return;
          const [first, second] = literal.names;
          const pairs = Array.isArray(domain) ? domain.map((value, index) => [index, value]) : domain instanceof RegoSet ? domain.values().map((value) => [value, value]) : Object.keys(domain).sort().map((key) => [key, domain[key]]);
          for (const [key, value] of pairs) {
            this.tick();
            yield second ? this.extended(this.extended(env, first.value, key), second.value, value) : this.extended(env, first.value, value);
          }
        }
        holds(expr, env) {
          this.tick();
          if (expr.e === "term") {
            const value = this.term(expr.term, env);
            return value !== UNDEFINED && value !== false;
          }
          const left = this.term(expr.left, env);
          const right = this.term(expr.right, env);
          if (left === UNDEFINED || right === UNDEFINED) return false;
          if (expr.e === "in") {
            if (Array.isArray(right)) return right.some((item) => equal2(item, left));
            if (right instanceof RegoSet) return right.has(left);
            if (isObject5(right)) return Object.values(right).some((item) => equal2(item, left));
            return false;
          }
          if (expr.op === "==") return equal2(left, right);
          if (expr.op === "!=") return !equal2(left, right);
          let order;
          if (typeof left === "number" && typeof right === "number") order = left - right;
          else if (typeof left === "string" && typeof right === "string") order = compareStrings(left, right);
          else throw this.fail(`${expr.op} compares two numbers or two strings, and got a ${typeName(left)} and a ${typeName(right)}`);
          if (expr.op === "<") return order < 0;
          if (expr.op === "<=") return order <= 0;
          if (expr.op === ">") return order > 0;
          return order >= 0;
        }
        term(term, env) {
          this.tick();
          switch (term.t) {
            case "value":
              return term.value;
            case "var":
              if (term.name in env) return env[term.name];
              if (term.name === "input") return this.input;
              return this.rule(term.name);
            case "ref":
              return this.reference(term, env);
            case "call": {
              const args = [];
              for (const arg of term.args) {
                const value = this.term(arg, env);
                if (value === UNDEFINED) return UNDEFINED;
                args.push(value);
              }
              try {
                return BUILTINS[term.name].run(...args);
              } catch (error) {
                if (error instanceof BuiltinError) throw this.fail(error.message);
                throw error;
              }
            }
            case "array": {
              const items = [];
              for (const item of term.items) {
                const value = this.term(item, env);
                if (value === UNDEFINED) return UNDEFINED;
                items.push(value);
              }
              return items;
            }
            case "set": {
              const set = new RegoSet();
              for (const item of term.items) {
                const value = this.term(item, env);
                if (value === UNDEFINED) return UNDEFINED;
                set.add(value);
              }
              return set;
            }
            case "object": {
              const object = /* @__PURE__ */ Object.create(null);
              for (const [keyTerm, valueTerm] of term.entries) {
                const key = this.term(keyTerm, env);
                const value = this.term(valueTerm, env);
                if (key === UNDEFINED || value === UNDEFINED) return UNDEFINED;
                this.put(object, key, value);
              }
              return object;
            }
            case "comprehension":
              return this.comprehension(term, env);
            default:
              throw this.fail(`unknown term ${term.t}`);
          }
        }
        put(object, key, value) {
          if (typeof key !== "string") throw this.fail(`an object key must be a string in this evaluator, and got a ${typeName(key)}`);
          if (key in object && !equal2(object[key], value)) throw this.fail(`the object key ${JSON.stringify(key)} has two different values`);
          object[key] = value;
        }
        comprehension(term, env) {
          if (term.shape === "array") {
            const items = [];
            this.solve(term.body, env, (scoped) => {
              const value = this.term(term.head, scoped);
              if (value !== UNDEFINED) items.push(value);
            });
            return items;
          }
          if (term.shape === "set") {
            const set = new RegoSet();
            this.solve(term.body, env, (scoped) => {
              const value = this.term(term.head, scoped);
              if (value !== UNDEFINED) set.add(value);
            });
            return set;
          }
          const object = /* @__PURE__ */ Object.create(null);
          this.solve(term.body, env, (scoped) => {
            const key = this.term(term.key, scoped);
            const value = this.term(term.value, scoped);
            if (key !== UNDEFINED && value !== UNDEFINED) this.put(object, key, value);
          });
          return object;
        }
        reference(term, env) {
          let value = this.term(term.base, env);
          for (const keyTerm of term.path) {
            if (value === UNDEFINED) return UNDEFINED;
            const key = this.term(keyTerm, env);
            if (key === UNDEFINED) return UNDEFINED;
            if (Array.isArray(value)) value = Number.isInteger(key) && key >= 0 && key < value.length ? value[key] : UNDEFINED;
            else if (value instanceof RegoSet) value = value.has(key) ? key : UNDEFINED;
            else if (isObject5(value)) value = typeof key === "string" && Object.hasOwn(value, key) ? value[key] : UNDEFINED;
            else return UNDEFINED;
          }
          return value;
        }
      }
      function plain(value) {
        if (value instanceof RegoSet) return value.values().map(plain);
        if (Array.isArray(value)) return value.map(plain);
        if (isObject5(value)) return Object.fromEntries(Object.keys(value).sort().map((key) => [key, plain(value[key])]));
        return value;
      }
      function evaluateRego(program, input) {
        const evaluator = new Evaluator(program, input);
        try {
          const minimum = evaluator.rule("minimum");
          const deny = program.rules.has("deny") ? plain(evaluator.rule("deny")) : [];
          return { minimum: minimum === UNDEFINED ? void 0 : plain(minimum), deny };
        } catch (error) {
          if (error instanceof RangeError) throw new RegoError("evaluation", "the evaluation nests too deeply");
          throw error;
        }
      }
      return Object.freeze({ RegoError, parseRego, evaluateRego });
    })();
    __vendor_policies = (() => {
      const POLICY_SOURCES = Object.freeze({
        "default": '# The default policy: P2 or above, and the declared world within the granted capabilities.\n# prism check judges a holo by this file when no --policy is given.\npackage prism.policy\n\nimport rego.v1\n\nminimum := "P2"\n\ndeny contains {"rule": "world.capabilities", "message": message} if {\n	input.world.within == false\n	message := concat("; ", input.world.problems)\n}\n',
        "pure-only": '# Pure only: the holo does nothing beyond pure dispatch. It imports no effect, requests no\n# capability and is granted none. Any assurance level passes, so an intact holo with no\n# statements passes. Copy this file and raise minimum when you also need a level.\npackage prism.policy\n\nimport rego.v1\n\nminimum := "P0"\n\n# A pure world promises nothing about a holo whose bytes do not hold together.\ndamage contains reason.check if {\n	some reason in input.verdict.reasons\n	reason.check in {"holo.integrity", "holo.documents", "world.contract"}\n}\n\ndeny contains {"rule": check, "message": sprintf("the holo is damaged: %s", [check])} if {\n	some check in damage\n}\n\ndeny contains {"rule": "policy.pure-only.world", "message": "the holo declares no world, so nothing shows that it is pure"} if {\n	input.world == null\n}\n\ndeny contains {"rule": "policy.pure-only.world", "message": sprintf("this reader has no world for %s, so nothing shows that it is pure", [input.world.contract])} if {\n	input.world.known == false\n}\n\ndeny contains {"rule": "policy.pure-only.effects", "message": sprintf("the world imports the impure effects %v", [input.world.effects])} if {\n	input.world.pure == false\n}\n\ndeny contains {"rule": "policy.pure-only.imports", "message": sprintf("the world imports %s.%s", [entry.module, entry.name])} if {\n	some entry in input.world.imports\n}\n\ndeny contains {"rule": "policy.pure-only.requested", "message": "the holo carries a capability set that requests something"} if {\n	input.world.capability_set.empty == false\n}\n\ndeny contains {"rule": "policy.pure-only.granted", "message": sprintf("the caller grants %s", [member])} if {\n	some member, entries in input.capabilities\n	startswith(member, "allow-")\n	count(entries) > 0\n}\n',
        "provenance-only": '# Provenance only: the holo carries a provenance statement whose signature checks, and no proof is\n# required. P1 includes the integrity of the archive, so a damaged holo cannot reach it.\npackage prism.policy\n\nimport rego.v1\n\nminimum := "P1"\n\ndeny contains {"rule": "policy.provenance-only.absent", "message": "the holo carries no provenance statement"} if {\n	input.predicates.provenance == null\n}\n\ndeny contains {"rule": "policy.provenance-only.unverified", "message": "the provenance statement signature does not check against the trust root"} if {\n	input.predicates.provenance.verified == false\n}\n'
      });
      const POLICY_INPUT_JSON_SCHEMA = { "$schema": "https://json-schema.org/draft/2020-12/schema", "$id": "https://schemas.uor.foundation/prism/policy-input/1", "title": "PolicyInput", "description": "The document a policy judges, bound to `input` when a policy file is evaluated. It holds what the check found: the evidence, the declared world, the granted capabilities and the attested predicates. It never holds a policy, and nothing in it is read from a policy section of the holo. Design: docs/proposals/285-policy-file.md.", "type": "object", "additionalProperties": false, "required": ["schema", "holo", "verdict", "world", "capabilities", "predicates"], "properties": { "schema": { "const": "prism/policy-input/1" }, "holo": { "type": "object", "additionalProperties": false, "required": ["fingerprint", "revision", "digests"], "properties": { "fingerprint": { "description": "The archive fingerprint, the same value as the holo member of a verdict.", "type": "string", "pattern": "^(sha256|blake3):[0-9a-f]{64}$" }, "revision": { "description": "The format revision the archive matches, or null when it matches none.", "type": ["string", "null"] }, "digests": { "description": "Both digests of the whole file and of each content blob that could be located.", "type": "object", "additionalProperties": false, "required": ["archive"], "properties": { "archive": { "$ref": "#/$defs/digests" }, "capabilities": { "$ref": "#/$defs/digests" }, "guest": { "$ref": "#/$defs/digests" }, "view": { "$ref": "#/$defs/digests" }, "model": { "$ref": "#/$defs/digests" } } } } }, "verdict": { "description": "The evidence: the assurance level and every check that did not pass, before any policy judged them. A policy never changes the level.", "type": "object", "additionalProperties": false, "required": ["level", "reasons"], "properties": { "level": { "$ref": "#/$defs/level" }, "reasons": { "type": "array", "maxItems": 1024, "items": { "$ref": "#/$defs/reason" } } } }, "world": { "description": "The world the holo declares, or null when it names no guest contract.", "oneOf": [{ "type": "null" }, { "$ref": "#/$defs/world" }] }, "capabilities": { "description": "The capability set the caller granted, or null when nothing was granted. A policy file never grants; only the caller does.", "oneOf": [{ "type": "null" }, { "$ref": "#/$defs/capabilitySet" }] }, "predicates": { "description": "The attested statements the holo carries, by the kind of evidence each is. Null when the holo carries none of that kind.", "type": "object", "additionalProperties": false, "required": ["provenance", "proof", "replay"], "properties": { "provenance": { "$ref": "#/$defs/predicate" }, "proof": { "$ref": "#/$defs/predicate" }, "replay": { "$ref": "#/$defs/predicate" } } } }, "$defs": { "level": { "description": "P0 unverified, P1 provenance, P2 proof checked, P3 proof, replay and world.", "enum": ["P0", "P1", "P2", "P3"] }, "digests": { "type": "object", "additionalProperties": false, "required": ["sha256"], "properties": { "sha256": { "type": "string", "pattern": "^[0-9a-f]{64}$" }, "blake3": { "type": "string", "pattern": "^[0-9a-f]{64}$" } } }, "reason": { "description": "One check that did not pass, the same shape as a reason of prism/verdict/1.", "type": "object", "additionalProperties": false, "required": ["check", "withholds", "message"], "properties": { "check": { "type": "string", "pattern": "^[a-z][a-z0-9-]*([.][a-z][a-z0-9-]*)+$" }, "code": { "type": "string", "pattern": "^PP[0-9]{4}$" }, "withholds": { "enum": ["P1", "P2", "P3", null] }, "message": { "type": "string", "minLength": 1, "maxLength": 1024 } } }, "world": { "type": "object", "additionalProperties": false, "required": ["contract", "known", "within", "pure", "effects", "imports", "problems", "capability_set"], "properties": { "contract": { "type": "string", "minLength": 1 }, "known": { "description": "False when this reader has no world for the contract. Then within, pure, effects and imports are null and nothing is stated about them.", "type": "boolean" }, "within": { "type": ["boolean", "null"] }, "pure": { "type": ["boolean", "null"] }, "effects": { "oneOf": [{ "type": "null" }, { "type": "array", "items": { "enum": ["clock", "random", "socket", "filesystem", "unknown"] } }] }, "imports": { "oneOf": [{ "type": "null" }, { "type": "array", "items": { "type": "object", "additionalProperties": false, "required": ["module", "name", "kind"], "properties": { "module": { "type": "string" }, "name": { "type": "string" }, "kind": { "type": "string" }, "capability": { "enum": ["outbound-hosts", "key-value-stores", "variables"] } } } }] }, "problems": { "type": "array", "items": { "type": "string" } }, "capability_set": { "description": "The capability set blob the holo itself carries, or null when it could not be located. Empty means the holo requests nothing.", "oneOf": [{ "type": "null" }, { "type": "object", "additionalProperties": false, "required": ["label", "empty"], "properties": { "label": { "type": "string", "pattern": "^(sha256|blake3):[0-9a-f]{64}$" }, "empty": { "type": "boolean" } } }] } } }, "capabilitySet": { "type": "object", "additionalProperties": false, "properties": { "allow-outbound-hosts": { "$ref": "#/$defs/entries" }, "deny-outbound-hosts": { "$ref": "#/$defs/entries" }, "allow-key-value-stores": { "$ref": "#/$defs/entries" }, "deny-key-value-stores": { "$ref": "#/$defs/entries" }, "allow-variables": { "$ref": "#/$defs/entries" }, "deny-variables": { "$ref": "#/$defs/entries" }, "allow-providers": { "$ref": "#/$defs/entries" }, "deny-providers": { "$ref": "#/$defs/entries" } } }, "entries": { "type": "array", "items": { "type": "string" } }, "predicate": { "description": "One attested statement, or null. verified says its signature checked against the trust root.", "oneOf": [{ "type": "null" }, { "type": "object", "additionalProperties": false, "required": ["predicateType", "verified", "predicate"], "properties": { "predicateType": { "type": "string", "minLength": 1 }, "verified": { "type": "boolean" }, "predicate": { "type": "object" } } }] } } };
      return Object.freeze({ POLICY_SOURCES, POLICY_INPUT_JSON_SCHEMA });
    })();
    __policy = (() => {
      const { parseRego, evaluateRego, RegoError } = __rego;
      const { validate } = __vendor_json_schema;
      const { POLICY_INPUT_JSON_SCHEMA, POLICY_SOURCES } = __vendor_policies;
      const assurance = __vendor_assurance_levels;
      const { ASSURANCE: ASSURANCE3 } = assurance;
      const CHECK = /^[a-z][a-z0-9-]*([.][a-z][a-z0-9-]*)+$/;
      const TAKEN = /^policy\.(level|effects|invalid|unreadable|parse|evaluation|digests(\..*)?)$/;
      const MAX_DENIALS = 512;
      const evaluationError = (message) => new RegoError("evaluation", message);
      const POLICIES2 = POLICY_SOURCES;
      const memo = /* @__PURE__ */ new Map();
      function shippedPolicy(name) {
        if (!memo.has(name)) memo.set(name, parseRego(POLICY_SOURCES[name]));
        return memo.get(name);
      }
      function denial(entry, evidence) {
        if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
          throw evaluationError(`rule deny produced ${JSON.stringify(entry)}; each member is an object with rule and message`);
        }
        const keys = Object.keys(entry).sort().join(" ");
        if (keys !== "message rule" || typeof entry.rule !== "string" || typeof entry.message !== "string" || entry.message === "") {
          throw evaluationError(`rule deny produced ${JSON.stringify(entry)}; each member has exactly a rule and a message, both strings`);
        }
        const { rule, message } = entry;
        if (!CHECK.test(rule)) throw evaluationError(`rule deny named ${JSON.stringify(rule)}; a rule is a dotted name such as policy.my-rule`);
        if (TAKEN.test(rule)) throw evaluationError(`rule deny named ${rule}, which already means something else in a verdict; choose another name`);
        if (rule.startsWith("policy.")) return { rule, message };
        if (evidence.some((reason) => reason.check === rule)) return null;
        throw evaluationError(`rule deny named ${rule}, which is neither a policy.* name nor a reason the evidence holds`);
      }
      function decide(program, input) {
        const problems = validate(POLICY_INPUT_JSON_SCHEMA, input);
        if (problems.length > 0) {
          throw evaluationError(`the input is not a prism/policy-input/1 document: ${problems.slice(0, 3).map((p) => `${p.path} ${p.message}`).join("; ")}`);
        }
        const { minimum, deny } = evaluateRego(program, input);
        if (minimum === void 0) throw evaluationError("rule minimum has no value for this input; give it a value, or a default");
        if (!ASSURANCE3.LEVELS.includes(minimum)) {
          throw evaluationError(`rule minimum is ${JSON.stringify(minimum)}; it must be one of ${ASSURANCE3.LEVELS.join(", ")}`);
        }
        if (deny.length > MAX_DENIALS) throw evaluationError(`rule deny produced ${deny.length} members; at most ${MAX_DENIALS} are reported`);
        const denials = deny.map((entry) => denial(entry, input.verdict.reasons)).filter(Boolean);
        denials.sort((a, b) => a.rule === b.rule ? a.message < b.message ? -1 : 1 : a.rule < b.rule ? -1 : 1);
        return { minimum, denied: deny.length > 0, denials };
      }
      return Object.freeze({ POLICIES: POLICIES2, shippedPolicy, decide });
    })();
    __index = (() => {
      const spec = __vendor_spec;
      const { blake3Hex: blake3Hex2 } = __vendor_blake3;
      const { validate } = __vendor_json_schema;
      const { SCHEMA_FILES } = __vendor_schemas;
      const { sha256Hex: sha256Hex2 } = __sha256;
      const { readStructure } = __reader;
      const { analyzeV5, isUorc: isUorc2, withoutRecords } = __holo5;
      const assurance = __vendor_assurance_levels;
      const transparency = __transparency;
      const { levelOf } = __level;
      const { checkReplayStatement, checkProofStatement, checkProvenanceStatement } = __statements;
      const { checkWorld, checkWorldPolicy, capabilitySetProblem, compareWorldPin, declaredImports, describeWorld, effectsOutsidePolicy, IMPURE_EFFECTS } = __world;
      const { parseRego, RegoError } = __rego;
      const policies = __policy;
      const FORMAT_REVISION3 = spec.FORMAT_REVISION;
      const ASSURANCE3 = assurance.ASSURANCE;
      const POLICIES2 = policies.POLICIES;
      const POLICY_INPUT_SCHEMA2 = spec.POLICY.INPUT;
      class VerifyError2 extends Error {
        constructor(code, message) {
          super(message);
          this.name = "VerifyError";
          this.code = code;
        }
      }
      const KIND_NAMES2 = Object.freeze({
        [spec.SECTION_KIND.APP_MANIFEST]: "app-manifest",
        [spec.SECTION_KIND.METADATA]: "metadata",
        [spec.SECTION_KIND.EXTENSION]: "extension",
        [spec.SECTION_KIND.CONTENT_BLOB]: "content-blob"
      });
      const DIGEST_TARGETS = ["archive", "capabilities", "guest", "view", "model"];
      const STRUCTURE_IDS = ["archive.magic", "archive.version", "archive.flags", "archive.table"];
      const ARCHIVE_IDS = [...STRUCTURE_IDS, "archive.footer", "blob.labels"];
      const DOCUMENT_IDS = ["format.revision", "manifest.wire", "metadata.schema", "directory.schema", "provenance.schema", "model.schema", "references", "model.sha256", "world.contract"];
      const REPORTED_AS = Object.freeze({
        "archive.footer": "holo.integrity",
        "blob.labels": "holo.integrity",
        references: "holo.integrity",
        "model.sha256": "holo.integrity",
        "format.revision": "holo.documents",
        "manifest.wire": "holo.documents",
        "metadata.schema": "holo.documents",
        "directory.schema": "holo.documents",
        "provenance.schema": "holo.documents",
        "model.schema": "holo.documents",
        "world.contract": "world.contract"
      });
      const HEX644 = /^[0-9a-f]{64}$/;
      const utf83 = new TextDecoder("utf-8", { fatal: true });
      function asBytes3(source) {
        if (ArrayBuffer.isView(source)) return new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
        const tag = Object.prototype.toString.call(source);
        if (tag === "[object ArrayBuffer]" || tag === "[object SharedArrayBuffer]") return new Uint8Array(source);
        throw new VerifyError2("input", "expected the holo as bytes: a Uint8Array, another typed array or DataView, or an ArrayBuffer");
      }
      function hex4(bytes) {
        let s = "";
        for (const b of bytes) s += b.toString(16).padStart(2, "0");
        return s;
      }
      function digestsOf2(bytes) {
        return { sha256: sha256Hex2(bytes), blake3: blake3Hex2(bytes) };
      }
      const archiveDigests = (bytes, facts) => facts.v5 && facts.holoVersion !== 6 ? { sha256: sha256Hex2(bytes) } : digestsOf2(bytes);
      function isLabel2(bytes) {
        if (bytes.length !== spec.LABEL_LENGTH) return false;
        for (let i = 0; i < spec.LABEL_PREFIX.length; i++) if (bytes[i] !== spec.LABEL_PREFIX.charCodeAt(i)) return false;
        for (let i = spec.LABEL_PREFIX.length; i < spec.LABEL_LENGTH; i++) {
          const c = bytes[i];
          if (!(c >= 48 && c <= 57 || c >= 97 && c <= 102)) return false;
        }
        return true;
      }
      function decodeJson(bytes) {
        try {
          return { value: JSON.parse(utf83.decode(bytes)) };
        } catch (error) {
          return { error: error.message };
        }
      }
      function schemaErrors(path, value) {
        const errors2 = validate(SCHEMA_FILES[path], value);
        const shown = errors2.slice(0, 3).map((e) => `${e.path} ${e.message}`);
        if (errors2.length > 3) shown.push(`and ${errors2.length - 3} more`);
        return shown.join("; ");
      }
      function decodeSection(bytes, row) {
        const body = bytes.subarray(row.offset, row.offset + row.length);
        const section = { ...row, kindName: KIND_NAMES2[row.kind] ?? "unknown" };
        switch (row.kind) {
          case spec.SECTION_KIND.CONTENT_BLOB: {
            if (body.length < spec.LABEL_LENGTH || !isLabel2(body.subarray(0, spec.LABEL_LENGTH))) {
              section.problem = "the blob does not start with a blake3 label";
              break;
            }
            section.label = utf83.decode(body.subarray(0, spec.LABEL_LENGTH));
            section.content = body.subarray(spec.LABEL_LENGTH);
            section.digests = digestsOf2(section.content);
            section.labelMatches = section.label === `${spec.LABEL_PREFIX}${section.digests.blake3}`;
            break;
          }
          case spec.SECTION_KIND.EXTENSION: {
            const nameLength = body.length >= 2 ? body[0] | body[1] << 8 : -1;
            if (nameLength < 0 || 2 + nameLength > body.length) {
              section.problem = "the extension name overruns the section";
              break;
            }
            try {
              section.name = utf83.decode(body.subarray(2, 2 + nameLength));
            } catch {
              section.problem = "the extension name is not UTF-8";
              break;
            }
            section.payload = body.subarray(2 + nameLength);
            break;
          }
          default:
            section.payload = body;
        }
        return section;
      }
      function analyze(bytes) {
        if (isUorc2(bytes)) {
          return analyzeV5(bytes, { spec, schemaErrors, checkWorld, order: [...ARCHIVE_IDS, ...DOCUMENT_IDS], structureIds: STRUCTURE_IDS, archiveIds: ARCHIVE_IDS, documentIds: DOCUMENT_IDS });
        }
        const structure = readStructure(bytes);
        const checks = structure.checks.map((c) => ({ ...c, level: "archive" }));
        const facts = { structure, sections: [], documents: {}, roles: {}, revision: null, layoutRevision: null, footer: null, fingerprint: null };
        const add = (level, id, ok, detail) => checks.push({ id, level, status: ok ? "pass" : "fail", detail });
        const skip = (level, id, detail) => checks.push({ id, level, status: "skip", detail });
        if (!structure.ok) {
          const failed = checks[checks.length - 1].id;
          for (const id of ARCHIVE_IDS) if (!checks.some((c) => c.id === id)) skip("archive", id, `not checked: ${failed} failed`);
          for (const id of DOCUMENT_IDS) skip("documents", id, `not checked: ${failed} failed`);
          return { checks, facts };
        }
        const stored = hex4(bytes.subarray(structure.bodyEnd));
        const computed = blake3Hex2(bytes.subarray(0, structure.bodyEnd));
        facts.footer = { stored, computed, matches: stored === computed };
        facts.fingerprint = `${spec.LABEL_PREFIX}${computed}`;
        add(
          "archive",
          "archive.footer",
          facts.footer.matches,
          facts.footer.matches ? `the footer equals the BLAKE3 of the body, ${computed}` : `the footer ${stored} does not equal the BLAKE3 of the body, ${computed}: the archive was altered`
        );
        facts.sections = structure.sections.map((row) => decodeSection(bytes, row));
        const blobs = facts.sections.filter((s) => s.kind === spec.SECTION_KIND.CONTENT_BLOB);
        const badBlobs = blobs.filter((s) => s.problem || !s.labelMatches);
        add(
          "archive",
          "blob.labels",
          badBlobs.length === 0,
          badBlobs.length === 0 ? `all ${blobs.length} content blobs match their BLAKE3 labels` : badBlobs.map(
            (s) => s.problem ? `section ${s.index}: ${s.problem}` : `section ${s.index} is labelled ${s.label} but its content hashes to blake3:${s.digests.blake3}`
          ).join("; ")
        );
        const byKind = (kind) => facts.sections.filter((s) => s.kind === kind);
        const extension = (name) => facts.sections.find((s) => s.kind === spec.SECTION_KIND.EXTENSION && s.name === name);
        const blobByLabel = new Map(blobs.filter((s) => s.label).map((s) => [s.label, s]));
        {
          const manifests = byKind(spec.SECTION_KIND.APP_MANIFEST);
          const m = manifests[0];
          const M = spec.APP_MANIFEST;
          let problem = null;
          if (manifests.length !== 1) problem = `expected one application manifest, found ${manifests.length}`;
          else if (m.payload.length !== M.LENGTH) problem = `the application manifest is ${m.payload.length} bytes, expected ${M.LENGTH}`;
          else if (hex4(m.payload.subarray(0, M.PREFIX_LENGTH)) !== M.PREFIX_HEX) problem = "the application manifest prefix is not the Wire constant";
          else if (hex4(m.payload.subarray(M.LENGTH - M.SUFFIX_LENGTH)) !== M.SUFFIX_HEX) problem = "the application manifest layer suffix is not the Wire constant";
          else {
            const labels = [];
            for (let i = 0; i < 3 && !problem; i++) {
              const at = M.PREFIX_LENGTH + i * spec.LABEL_LENGTH;
              const label2 = m.payload.subarray(at, at + spec.LABEL_LENGTH);
              if (isLabel2(label2)) labels.push(utf83.decode(label2));
              else problem = `application manifest label ${i} (${M.LABELS[i]}) is not a blake3 label`;
            }
            if (!problem) {
              const errors2 = schemaErrors(spec.HOLO_SCHEMAS.APP_MANIFEST, { uri: M.URI, labels, suffix: M.SUFFIX_HEX });
              if (errors2) problem = `the application manifest does not match its schema: ${errors2}`;
              else facts.documents.manifest = { uri: M.URI, labels: { capabilitySet: labels[0], guest: labels[1], view: labels[2] } };
            }
          }
          add("documents", "manifest.wire", !problem, problem ?? `the application manifest is the ${M.LENGTH}-byte Wire form with three blake3 labels`);
        }
        const documentCheck = (id, what, section, schemaPath, key, summary) => {
          if (!section) return add("documents", id, false, `${what} is missing`);
          if (section.problem) return add("documents", id, false, `${what}: ${section.problem}`);
          const decoded = decodeJson(section.payload);
          if (decoded.error) return add("documents", id, false, `${what} is not JSON: ${decoded.error}`);
          const path = typeof schemaPath === "function" ? schemaPath(decoded.value) : schemaPath;
          if (!path) {
            return add("documents", id, false, `${what} names schema ${JSON.stringify(decoded.value?.schema)}, which no known format revision packs into a holo`);
          }
          const errors2 = schemaErrors(path, decoded.value);
          if (errors2) return add("documents", id, false, `${what} does not match ${path}: ${errors2}`);
          facts.documents[key] = decoded.value;
          return add("documents", id, true, `${what} matches ${path}${summary ? `, ${summary(decoded.value)}` : ""}`);
        };
        const revisions = Object.values(spec.FORMAT_REVISIONS);
        const provenanceSchemas = new Set(revisions.map((r) => r.provenanceSchema));
        const modelSchemas = new Set(revisions.flatMap((r) => r.modelDocumentSchemas));
        const metadata = byKind(spec.SECTION_KIND.METADATA);
        documentCheck(
          "metadata.schema",
          "the source manifest",
          metadata.length > 1 ? { problem: `the archive has ${metadata.length} metadata sections, expected one` } : metadata[0],
          spec.HOLO_SCHEMAS.SOURCE_MANIFEST,
          "sourceManifest",
          (v) => `version ${v.version}`
        );
        documentCheck(
          "directory.schema",
          "the application directory extension",
          extension(spec.EXTENSION.APPLICATION_DIRECTORY),
          spec.HOLO_SCHEMAS.APPLICATION_DIRECTORY,
          "directory",
          (v) => `${v.layers.length} layers`
        );
        documentCheck(
          "provenance.schema",
          "the model provenance extension",
          extension(spec.EXTENSION.PRISMPM_MODEL),
          (v) => provenanceSchemas.has(v?.schema) ? spec.SCHEMAS[v.schema] : null,
          "provenance"
        );
        const provenance = facts.documents.provenance;
        const modelBlob = provenance ? blobByLabel.get(provenance.model_content_kappa) : void 0;
        if (!provenance) skip("documents", "model.schema", "not checked: provenance.schema failed");
        else if (!modelBlob) {
          add("documents", "model.schema", false, `the provenance names model document ${provenance.model_content_kappa}, which is not a content blob of this archive`);
        } else {
          documentCheck(
            "model.schema",
            "the model document",
            { payload: modelBlob.content },
            (v) => modelSchemas.has(v?.schema) ? spec.SCHEMAS[v.schema] : null,
            "modelDocument"
          );
        }
        const directory = facts.documents.directory;
        const manifest = facts.documents.manifest;
        if (!directory || !provenance || !manifest) {
          skip("documents", "references", "not checked: the manifest, directory or provenance did not decode");
        } else {
          const problems = [];
          const wasm2 = directory.layers.find((l) => l.kind === "wasm");
          const viewLayer = directory.layers.find((l) => l.kind === "view");
          if (!wasm2) problems.push("the directory has no wasm layer");
          if (!viewLayer) problems.push("the directory has no view layer");
          if (wasm2 && viewLayer) {
            const expected = [directory.requires_kappa, wasm2.content_kappa, viewLayer.content_kappa];
            const actual = [manifest.labels.capabilitySet, manifest.labels.guest, manifest.labels.view];
            spec.APP_MANIFEST.LABELS.forEach((role, i) => {
              if (actual[i] !== expected[i]) problems.push(`the manifest ${role} label ${actual[i]} differs from the directory's ${expected[i]}`);
            });
            if (provenance.guest_content_kappa !== wasm2.content_kappa) {
              problems.push(`the provenance guest ${provenance.guest_content_kappa} differs from the wasm layer ${wasm2.content_kappa}`);
            }
            const binding = provenance.view_binding;
            if (binding?.tag === "present" && binding.view_content_kappa !== viewLayer.content_kappa) {
              problems.push(`the provenance view ${binding.view_content_kappa} differs from the view layer ${viewLayer.content_kappa}`);
            }
            facts.roles = {
              capabilities: directory.requires_kappa,
              guest: wasm2.content_kappa,
              view: viewLayer.content_kappa,
              model: provenance.model_content_kappa
            };
          }
          const listed = /* @__PURE__ */ new Set();
          for (const entry of directory.blobs) {
            listed.add(entry.kappa);
            const blob = blobByLabel.get(entry.kappa);
            if (!blob) problems.push(`the directory lists ${entry.kappa}, which is not a content blob of this archive`);
            else if (blob.content.length !== entry.byte_length) problems.push(`${entry.kappa} is ${blob.content.length} bytes; the directory says ${entry.byte_length}`);
          }
          for (const blob of blobs) if (blob.label && !listed.has(blob.label)) problems.push(`content blob ${blob.label} is not listed in the directory`);
          for (const [role, label2] of Object.entries(facts.roles)) if (!blobByLabel.has(label2)) problems.push(`the ${role} ${label2} is not a content blob of this archive`);
          add(
            "documents",
            "references",
            problems.length === 0,
            problems.length === 0 ? "the manifest, directory and provenance name the same blobs, and the directory lists every blob" : problems.join("; ")
          );
        }
        if (!provenance || !modelBlob) skip("documents", "model.sha256", "not checked: no model document");
        else {
          const actual = modelBlob.digests.sha256;
          const problems = [];
          if (provenance.model_id !== actual) problems.push(`the provenance model_id ${provenance.model_id} differs from the model document's sha256 ${actual}`);
          const listedFile = facts.documents.sourceManifest?.files?.find((f) => f.kind === "model-document");
          if (listedFile && listedFile.sha256 !== actual) problems.push(`the source manifest lists model-document sha256 ${listedFile.sha256}, the blob hashes to ${actual}`);
          add("documents", "model.sha256", problems.length === 0, problems.length === 0 ? `the model document's sha256 ${actual} equals the recorded model_id` : problems.join("; "));
        }
        {
          const wasm2 = directory?.layers?.find((l) => l.kind === "wasm");
          const guestBlob = facts.roles.guest ? blobByLabel.get(facts.roles.guest) : void 0;
          if (!wasm2 || !guestBlob) skip("documents", "world.contract", "not checked: the directory or the guest blob is missing");
          else if (guestBlob.problem || !guestBlob.labelMatches) skip("documents", "world.contract", "not checked: the guest blob fails its label, which blob.labels reports");
          else {
            const world = checkWorld(wasm2.contract, guestBlob.content);
            if (!world.known) skip("documents", "world.contract", `not checked: this package has no world for the contract ${wasm2.contract}`);
            else {
              add(
                "documents",
                "world.contract",
                world.conforms,
                world.conforms ? `the guest has exactly the imports and exports of the ${wasm2.contract} world` : `the guest does not match the ${wasm2.contract} world: ${world.problems.join("; ")}`
              );
            }
          }
        }
        {
          const differencesFrom = (revision) => {
            const differences = [];
            const order2 = facts.sections.map((s) => s.kind);
            if (order2.join(",") !== revision.sectionOrder.join(",")) differences.push(`the section kinds are [${order2}], expected [${revision.sectionOrder}]`);
            const names2 = facts.sections.filter((s) => s.kind === spec.SECTION_KIND.EXTENSION).map((s) => s.name);
            if (names2.join(" ") !== revision.extensions.join(" ")) differences.push(`the extensions are ${JSON.stringify(names2)}, expected ${JSON.stringify(revision.extensions)}`);
            const wasm2 = directory?.layers?.find((l) => l.kind === "wasm");
            if (wasm2 && !revision.coreWasmContracts.includes(wasm2.contract)) differences.push(`the guest contract is ${wasm2.contract}, expected one of ${revision.coreWasmContracts.join(", ")}`);
            if (provenance && !revision.coreWasmContracts.includes(provenance.core_wasm_contract)) differences.push(`the provenance contract is ${provenance.core_wasm_contract}`);
            if (provenance && provenance.schema !== revision.provenanceSchema) differences.push(`the provenance schema is ${provenance.schema}, expected ${revision.provenanceSchema}`);
            const sourceManifest = facts.documents.sourceManifest;
            if (sourceManifest && sourceManifest.version !== revision.sourceManifestVersion) {
              differences.push(`the source manifest version is ${sourceManifest.version}, expected ${revision.sourceManifestVersion}`);
            }
            const modelDocument = facts.documents.modelDocument;
            if (modelDocument && !revision.modelDocumentSchemas.includes(modelDocument.schema)) differences.push(`the model document schema ${modelDocument.schema} is not packed by this revision`);
            const viewBlob = facts.roles.view ? blobByLabel.get(facts.roles.view) : void 0;
            if (viewBlob) {
              const c = viewBlob.content;
              const magic = c.length >= 10 ? String.fromCharCode(...c.subarray(0, 8)) : "";
              const version = c.length >= 10 ? c[8] << 8 | c[9] : null;
              if (magic !== spec.HOLOVIEW.MAGIC || version !== revision.holoviewVersion) differences.push(`the view is not a HOLOVIEW version ${revision.holoviewVersion} bundle`);
            }
            return differences;
          };
          let newest = [];
          const v4Revisions = Object.entries(spec.FORMAT_REVISIONS).filter(([, revision]) => revision.holoVersions.includes(4));
          for (const [date, revision] of v4Revisions) {
            const differences = differencesFrom(revision);
            if (differences.length === 0) {
              facts.revision = date;
              break;
            }
            if (date === FORMAT_REVISION3) newest = differences;
          }
          const kinds = facts.sections.map((s) => s.kind).join(",");
          const names = facts.sections.filter((s) => s.kind === spec.SECTION_KIND.EXTENSION).map((s) => s.name).join(" ");
          for (const [date, revision] of v4Revisions) {
            if (kinds === revision.sectionOrder.join(",") && names === revision.extensions.join(" ")) {
              facts.layoutRevision = date;
              break;
            }
          }
          facts.newestDifferences = newest;
          add(
            "documents",
            "format.revision",
            facts.revision !== null,
            facts.revision !== null ? `format revision ${facts.revision}` : `the archive matches no format revision this package knows (newest ${FORMAT_REVISION3}): ${newest.join("; ")}`
          );
        }
        const order = [...ARCHIVE_IDS, ...DOCUMENT_IDS];
        checks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        return { checks, facts };
      }
      function worldOf2(contract, guest) {
        return describeWorld(contract, guest);
      }
      function worldPolicy2(contract, set) {
        const problem = set === null || set === void 0 ? null : capabilitySetProblem(set);
        if (problem) throw new VerifyError2("policy.invalid", `capabilities: ${problem}`);
        return checkWorldPolicy(contract, set ?? null);
      }
      const INSPECTION_SCHEMA3 = "prismpm/holo-inspection/1";
      const MANIFEST_SUFFIX_FIELDS2 = Object.freeze({
        entry: spec.CORE_WASM.ENTRY,
        contract: spec.CORE_WASM.CONTRACT,
        view_entry: spec.HOLOVIEW.ENTRY,
        surface: "portable"
      });
      const ROLE_NAMES = Object.freeze({ capabilities: "capability-set", guest: "guest", view: "view", model: "model-document" });
      function roleOf2(section, facts) {
        switch (section.kind) {
          case spec.SECTION_KIND.APP_MANIFEST:
            return "app-manifest";
          case spec.SECTION_KIND.METADATA:
            return "source-manifest";
          case spec.SECTION_KIND.EXTENSION:
            if (section.name === spec.EXTENSION.APPLICATION_DIRECTORY) return "application-directory";
            if (section.name === spec.EXTENSION.PRISMPM_MODEL) return "model-provenance";
            return "extension";
          case spec.SECTION_KIND.CONTENT_BLOB: {
            const role = Object.entries(facts.roles).find(([, label2]) => label2 === section.label);
            return role ? ROLE_NAMES[role[0]] : "content-blob";
          }
          default:
            return "unknown";
        }
      }
      const orNull = (value) => value === void 0 ? null : value;
      function inspectionOf(bytes, facts, checks) {
        const status = (id) => checks.find((c) => c.id === id)?.status === "pass";
        const blobOf = (role) => facts.roles[role] ? facts.sections.find((s) => s.label === facts.roles[role]) : void 0;
        const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const sections = facts.sections.map((s) => {
          const entry = {
            index: s.index,
            kind: s.kind,
            kind_name: s.kindName,
            role: roleOf2(s, facts),
            offset: s.offset,
            length: s.length,
            digest: digestsOf2(bytes.subarray(s.offset, s.offset + s.length))
          };
          if (s.name !== void 0) entry.name = s.name;
          if (s.label !== void 0) {
            entry.label = s.label;
            entry.content = { length: s.content.length, digest: s.digests, label_matches: s.labelMatches };
          }
          return entry;
        });
        const { manifest, provenance, directory, modelDocument } = facts.documents;
        const application = modelDocument?.application ?? {};
        const modelBlob = blobOf("model");
        const capabilities2 = blobOf("capabilities");
        const wasm2 = directory?.layers?.find((l) => l.kind === "wasm");
        const contract = wasm2?.contract ?? provenance?.core_wasm_contract ?? null;
        const guest = blobOf("guest");
        return {
          schema: INSPECTION_SCHEMA3,
          name: application.name ?? provenance?.cargo_name ?? null,
          revision: facts.revision,
          physical_version: header.getUint16(4, true),
          flags: header.getUint16(6, true),
          size: bytes.length,
          digest: digestsOf2(bytes),
          footer: facts.footer.stored,
          sections,
          manifest: manifest ? {
            uri: manifest.uri,
            labels: { capability_set: manifest.labels.capabilitySet, guest: manifest.labels.guest, view: manifest.labels.view },
            ...MANIFEST_SUFFIX_FIELDS2
          } : null,
          model: modelDocument && modelBlob ? {
            schema: orNull(modelDocument.schema),
            name: orNull(application.name),
            cargo_name: orNull(application.cargo_name),
            cargo_version: orNull(application.cargo_version),
            description: orNull(application.cargo_description),
            profile: orNull(application.profile),
            function: orNull(application.function_name),
            vectors: Array.isArray(application.acceptance_vectors) ? application.acceptance_vectors.length : 0,
            limits: {
              request: orNull(application.request_maximum),
              response: orNull(application.response_maximum),
              guest_allocation: orNull(application.guest_allocation_maximum)
            },
            digest: modelBlob.digests
          } : null,
          provenance: provenance ? {
            schema: orNull(provenance.schema),
            application_kappa: orNull(provenance.application_kappa),
            model_id: orNull(provenance.model_id),
            compiler_semantics_id: orNull(provenance.compiler_semantics_id),
            stdlib_semantics_id: orNull(provenance.stdlib_semantics_id),
            lexlean_commit: orNull(provenance.lexlean_commit)
          } : null,
          world: contract && capabilities2 ? {
            ...describeWorld(contract, guest ? guest.content : null),
            capability_set: { label: capabilities2.label, empty: hex4(capabilities2.content) === spec.CAPABILITY_SET.EMPTY_HEX }
          } : null,
          // Statements inside the archive arrive with the attestation section
          // (issue #267). Until then no holo carries any, and the list is empty.
          attestations: [],
          verification: {
            footer: status("archive.footer"),
            labels: status("blob.labels"),
            cross_references: status("references")
          }
        };
      }
      function inspectionOfV5(bytes, facts, checks) {
        const status = (id) => checks.find((c) => c.id === id)?.status === "pass";
        const v6 = facts.holoVersion === 6;
        const kappaOf = (payload) => v6 ? digestsOf2(payload) : { sha256: sha256Hex2(payload) };
        const labelFor = (payload) => v6 ? `blake3:${blake3Hex2(payload)}` : `sha256:${sha256Hex2(payload)}`;
        const objectOf2 = (role) => facts.sections.find((s) => s.role === role);
        const sections = facts.sections.map((s) => ({
          index: s.index,
          kind: null,
          kind_name: s.role,
          role: s.role,
          offset: s.offset,
          length: s.length,
          digest: kappaOf(s.payload),
          label: labelFor(s.payload)
        }));
        const { manifest, provenance, modelDocument } = facts.documents;
        const application = modelDocument?.application ?? {};
        const labelOf3 = (role) => orNull(objectOf2(role) && labelFor(objectOf2(role).payload));
        const capabilities2 = objectOf2("capabilities");
        const guest = objectOf2("guest");
        const model = objectOf2("model");
        const wasm2 = manifest?.layers?.find((l) => l.kind === "wasm");
        const contract = wasm2?.contract ?? null;
        return {
          schema: INSPECTION_SCHEMA3,
          name: application.name ?? manifest?.name ?? null,
          revision: facts.revision,
          physical_version: facts.holoVersion,
          flags: 0,
          size: bytes.length,
          digest: kappaOf(bytes),
          footer: facts.footer.stored,
          sections,
          manifest: manifest ? { uri: manifest.schema, labels: { capability_set: labelOf3("capabilities"), guest: labelOf3("guest"), view: labelOf3("view") }, ...MANIFEST_SUFFIX_FIELDS2 } : null,
          model: modelDocument && model ? {
            schema: orNull(modelDocument.schema),
            name: orNull(application.name),
            cargo_name: orNull(application.cargo_name),
            cargo_version: orNull(application.cargo_version),
            description: orNull(application.cargo_description),
            profile: orNull(application.profile),
            function: orNull(application.function_name),
            vectors: Array.isArray(application.acceptance_vectors) ? application.acceptance_vectors.length : 0,
            limits: {
              request: orNull(application.request_maximum),
              response: orNull(application.response_maximum),
              guest_allocation: orNull(application.guest_allocation_maximum)
            },
            digest: kappaOf(model.payload)
          } : null,
          provenance: provenance ? {
            schema: orNull(provenance.schema),
            application_kappa: orNull(provenance.application_kappa),
            model_id: orNull(provenance.model_id),
            compiler_semantics_id: orNull(provenance.compiler_semantics_id),
            stdlib_semantics_id: orNull(provenance.stdlib_semantics_id),
            lexlean_commit: orNull(provenance.lexlean_commit)
          } : null,
          world: contract && capabilities2 ? {
            ...describeWorld(contract, guest ? guest.payload : null),
            capability_set: { label: labelOf3("capabilities"), empty: hex4(capabilities2.payload) === spec.CAPABILITY_SET.EMPTY_HEX }
          } : null,
          attestations: [],
          verification: { footer: status("archive.footer"), labels: status("blob.labels"), cross_references: status("references") }
        };
      }
      function inspect4(source) {
        const bytes = asBytes3(source);
        const { checks, facts } = analyze(bytes);
        const broken = checks.find((c) => c.status === "fail" && STRUCTURE_IDS.includes(c.id));
        if (broken) throw new VerifyError2(broken.id, broken.detail);
        return facts.v5 ? inspectionOfV5(bytes, facts, checks) : inspectionOf(bytes, facts, checks);
      }
      function parsePolicy2(source) {
        try {
          return parseRego(source);
        } catch (error) {
          if (error instanceof RegoError) throw new VerifyError2("policy.parse", `the policy does not parse: ${error.message}`);
          throw error;
        }
      }
      function evaluatePolicy2(policy2, input) {
        try {
          return policies.decide(policy2, input);
        } catch (error) {
          if (error instanceof RegoError) throw new VerifyError2("policy.evaluation", `the policy cannot be evaluated: ${error.message}`);
          throw error;
        }
      }
      function checkCapabilities(capabilities2) {
        if (capabilities2 === void 0 || capabilities2 === null) return null;
        const problem = capabilitySetProblem(capabilities2);
        if (problem) throw new VerifyError2("policy.invalid", `policy.capabilities: ${problem}`);
        return capabilities2;
      }
      function checkName(name) {
        if (typeof name !== "string" || name.length < 1 || name.length > 1024) throw new VerifyError2("policy.invalid", "policy.name must be a string of 1 to 1024 characters");
        return name;
      }
      function checkPolicy(policy2) {
        const { LEVELS, DEFAULT_POLICY } = ASSURANCE3;
        if (policy2 === void 0 || policy2 === null) return { name: DEFAULT_POLICY, program: policies.shippedPolicy(DEFAULT_POLICY), minimum: null, digests: {}, world: void 0, capabilities: null, effects: null, require: [] };
        if (typeof policy2 !== "object") throw new VerifyError2("policy.invalid", "the policy must be an object");
        for (const key of Object.keys(policy2)) {
          if (!["name", "rego", "minimum", "digests", "world", "capabilities", "effects", "replay", "statements", "require"].includes(key)) throw new VerifyError2("policy.invalid", `unknown policy member ${key}; expected name, rego, minimum, digests, world, capabilities, effects or require`);
        }
        if (policy2.rego !== void 0) {
          const other = Object.keys(policy2).find((key) => !["name", "rego", "capabilities", "replay", "statements"].includes(key));
          if (other) throw new VerifyError2("policy.invalid", `policy.${other} cannot be given with policy.rego; a Rego policy states it itself`);
          return { name: checkName(policy2.name ?? "policy"), program: parsePolicy2(policy2.rego), minimum: null, digests: {}, world: void 0, capabilities: checkCapabilities(policy2.capabilities), effects: null, replay: policy2.replay, statements: policy2.statements, require: checkRequire(policy2.require) };
        }
        const name = checkName(policy2.name ?? DEFAULT_POLICY);
        const minimum = policy2.minimum ?? null;
        if (minimum !== null && !LEVELS.includes(minimum)) throw new VerifyError2("policy.invalid", `policy.minimum ${JSON.stringify(minimum)} is not one of ${LEVELS.join(", ")}`);
        const digests = policy2.digests ?? {};
        if (typeof digests !== "object") throw new VerifyError2("policy.invalid", "policy.digests must be an object");
        for (const [target, set] of Object.entries(digests)) {
          if (!DIGEST_TARGETS.includes(target)) throw new VerifyError2("policy.invalid", `policy.digests.${target} is not one of ${DIGEST_TARGETS.join(", ")}`);
          const algorithms = Object.keys(set ?? {});
          if (algorithms.length === 0) throw new VerifyError2("policy.invalid", `policy.digests.${target} names no digest`);
          for (const algorithm of algorithms) {
            if (algorithm !== "sha256" && algorithm !== "blake3") throw new VerifyError2("policy.invalid", `policy.digests.${target}.${algorithm}: only sha256 and blake3 are known`);
            if (!HEX644.test(set[algorithm])) throw new VerifyError2("policy.invalid", `policy.digests.${target}.${algorithm} is not 64 lowercase hex characters`);
          }
        }
        const capabilities2 = checkCapabilities(policy2.capabilities);
        const effects = policy2.effects ?? null;
        if (effects !== null) {
          if (!Array.isArray(effects) || effects.some((e) => !IMPURE_EFFECTS.includes(e))) throw new VerifyError2("policy.invalid", `policy.effects must be an array of ${IMPURE_EFFECTS.join(", ")}`);
          if (new Set(effects).size !== effects.length) throw new VerifyError2("policy.invalid", "policy.effects repeats an effect");
        }
        return { name, program: policies.shippedPolicy(DEFAULT_POLICY), minimum, digests, world: checkWorldPin(policy2.world), capabilities: capabilities2, effects, replay: policy2.replay, statements: policy2.statements, require: checkRequire(policy2.require) };
      }
      function checkWorldPin(pin) {
        if (pin === void 0 || pin === null) return pin;
        if (typeof pin !== "object" || Array.isArray(pin)) throw new VerifyError2("policy.invalid", "policy.world must be an object, as in the inputs.world of the lock, or null");
        for (const key of Object.keys(pin)) {
          if (!["contract", "blake3", "sha256"].includes(key)) throw new VerifyError2("policy.invalid", `policy.world.${key} is not one of contract, blake3, sha256`);
        }
        if (Object.keys(pin).length === 0) throw new VerifyError2("policy.invalid", "policy.world names nothing");
        if (pin.contract !== void 0 && (typeof pin.contract !== "string" || pin.contract.length < 1)) throw new VerifyError2("policy.invalid", "policy.world.contract must be a string");
        for (const algorithm of ["blake3", "sha256"]) {
          if (pin[algorithm] !== void 0 && !HEX644.test(pin[algorithm])) throw new VerifyError2("policy.invalid", `policy.world.${algorithm} is not 64 lowercase hex characters`);
        }
        return pin;
      }
      function sentence(detail) {
        let text = detail.charAt(0).toUpperCase() + detail.slice(1);
        if (!text.endsWith(".")) text += ".";
        return text.length <= 1024 ? text : `${text.slice(0, 1020)}...`;
      }
      const STATEMENTS = Object.freeze([
        { check: "provenance.statement", withholds: "P1", message: "The holo carries no provenance statement." },
        { check: "proof.statement", withholds: "P2", message: "The holo carries no proof statement." },
        { check: "replay.statement", withholds: "P3", message: "The holo carries no replay statement." }
      ]);
      const DETACHED = Object.freeze({ verified: false, message: "The replay statement came from beside the holo and is unsigned; only a signed statement in the holo's attestation section can support P3 (issues #267 and #270)." });
      function checkedStatements(statements) {
        if (statements === void 0) return {};
        if (statements === null || typeof statements !== "object" || Array.isArray(statements)) throw new VerifyError2("policy.invalid", "policy.statements must be an object");
        for (const [kind, entry] of Object.entries(statements)) {
          if (!["provenance", "proof"].includes(kind)) throw new VerifyError2("policy.invalid", `policy.statements.${kind} is not provenance or proof`);
          if (entry === void 0) continue;
          if (entry === null || typeof entry !== "object" || typeof entry.envelope?.verified !== "boolean" || !("statement" in entry)) {
            throw new VerifyError2("policy.invalid", `policy.statements.${kind} must be { statement, envelope: { verified } }`);
          }
        }
        return { provenance: statements.provenance, proof: statements.proof };
      }
      function evidenceOf2(bytes, capabilities2, replay2, statements) {
        const { checks, facts } = analyze(bytes);
        const unreadable = checks.find((c) => c.status === "fail" && STRUCTURE_IDS.includes(c.id));
        if (unreadable) throw new VerifyError2(unreadable.id, `no verdict: ${unreadable.detail}`);
        if (facts.layoutRevision === null && facts.footer.matches) {
          throw new VerifyError2("format.revision", `no verdict: ${sentence(`the archive matches no format revision this package knows (newest ${FORMAT_REVISION3}): ${facts.newestDifferences.join("; ")}`)}`);
        }
        const reasons = [];
        for (const check of checks) {
          if (check.status === "fail" && REPORTED_AS[check.id]) reasons.push({ check: REPORTED_AS[check.id], withholds: "P1", message: sentence(check.detail) });
        }
        const attested = checkedStatements(statements);
        const digests = (role) => facts.sections.find((s) => s.label === facts.roles[role])?.digests ?? null;
        for (const statement of STATEMENTS) {
          if (statement.check === "replay.statement" && replay2 !== void 0) continue;
          if (statement.check === "provenance.statement" && attested.provenance) {
            reasons.push(...checkProvenanceStatement(attested.provenance.statement, { blobs: facts.sections.filter((s) => s.label && s.digests) }, attested.provenance.envelope));
          } else if (statement.check === "proof.statement" && attested.proof) {
            reasons.push(...checkProofStatement(attested.proof.statement, { guest: digests("guest"), model: digests("model"), provenance: facts.documents.provenance }, attested.proof.envelope));
          } else reasons.push({ ...statement });
        }
        if (replay2 !== void 0) {
          reasons.push(...checkReplayStatement(replay2, { guest: digests("guest"), model: digests("model") }, DETACHED));
        }
        const contract = facts.documents.directory?.layers?.find((l) => l.kind === "wasm")?.contract ?? facts.documents.provenance?.core_wasm_contract ?? null;
        const world = contract === null ? null : checkWorldPolicy(contract, capabilities2);
        if (world?.known && !world.within) {
          reasons.push({ check: "world.capabilities", code: "PP5602", withholds: "P3", message: sentence(`the world exceeds the granted capabilities: ${world.problems.join("; ")}`) });
        }
        return { facts, reasons, contract, world, replay: replay2, attested, level: levelOf(reasons) };
      }
      function predicateOf(entry, reasons, prefix) {
        if (!entry || reasons.some((r) => r.check.startsWith(prefix) && r.check !== `${prefix}envelope`)) return null;
        const statement = entry.statement;
        return { predicateType: statement.predicateType, verified: entry.envelope.verified === true && !reasons.some((r) => r.check === `${prefix}envelope`), predicate: statement.predicate };
      }
      function inputOf(bytes, evidence, capabilities2) {
        const { facts, reasons, contract, world, replay: replay2, attested, level } = evidence;
        const blob = (role) => facts.roles[role] ? facts.sections.find((s) => s.label === facts.roles[role]) : void 0;
        const digests = { archive: archiveDigests(bytes, facts) };
        for (const role of ["capabilities", "guest", "view", "model"]) {
          const section = blob(role);
          if (section?.digests) digests[role] = section.digests;
        }
        const capabilitySet = blob("capabilities");
        const named = typeof contract === "string" && contract.length > 0;
        return {
          schema: spec.POLICY.INPUT,
          holo: { fingerprint: facts.fingerprint, revision: facts.revision, digests },
          verdict: { level, reasons },
          world: named ? {
            contract,
            known: world.known,
            within: world.within,
            pure: world.pure,
            effects: world.effects,
            imports: declaredImports(contract),
            problems: world.problems,
            capability_set: capabilitySet?.content ? { label: capabilitySet.label, empty: hex4(capabilitySet.content) === spec.CAPABILITY_SET.EMPTY_HEX } : null
          } : null,
          capabilities: capabilities2,
          // Statements join with the format revision that admits the attestation section (#267). Until then a holo carries none, and only a replay statement can come from beside it.
          predicates: {
            provenance: predicateOf(attested.provenance, reasons, "provenance."),
            proof: predicateOf(attested.proof, reasons, "proof."),
            replay: replay2 === void 0 || reasons.some((r) => r.check === "replay.statement") ? null : { predicateType: replay2.predicateType, verified: DETACHED.verified, predicate: replay2.predicate }
          }
        };
      }
      async function policyInput2(source, options) {
        const bytes = asBytes3(source);
        const capabilities2 = checkCapabilities(options?.capabilities);
        return inputOf(bytes, evidenceOf2(bytes, capabilities2, options?.replay, options?.statements), capabilities2);
      }
      function checkRequire(require2) {
        if (require2 === void 0 || require2 === null) return [];
        if (!Array.isArray(require2) || require2.some((claim) => !ASSURANCE3.CLAIMS.includes(claim)) || new Set(require2).size !== require2.length) {
          throw new VerifyError2("policy.invalid", `policy.require must list each of ${ASSURANCE3.CLAIMS.join(", ")} at most once`);
        }
        return [...require2];
      }
      const LABEL6 = /^blake3:[0-9a-f]{64}$/;
      const ID2 = /^[0-9a-f]{64}$/;
      const orNullOf = (pattern, value) => typeof value === "string" && pattern.test(value) ? value : null;
      async function reprovedOf(reprove2, bytes) {
        const refused2 = (reason2) => ({ passed: false, theorems: [], semantic_id: null, kernel: null, library: null, reason: reason2 });
        let result;
        try {
          result = await reprove2(bytes);
        } catch (error) {
          return refused2(sentence(`the re-proof did not finish: ${error?.message ?? error}`));
        }
        if (!result || typeof result !== "object" || typeof result.passed !== "boolean" || !Array.isArray(result.theorems)) {
          return refused2("The re-proof returned no result of the stated shape.");
        }
        const theorems = result.theorems.map((t) => ({
          name: String(t?.name ?? ""),
          status: ["proved", "refused", "unsupported"].includes(t?.status) ? t.status : "refused",
          axioms: Array.isArray(t?.axioms) ? [...new Set(t.axioms.map(String))].sort() : []
        }));
        const passed = result.passed === true && theorems.length > 0 && theorems.every((t) => t.status === "proved");
        const reason = passed ? null : typeof result.reason === "string" && result.reason !== "" ? result.reason : "The kernel did not accept a proof of every theorem.";
        return { passed, theorems, semantic_id: orNullOf(ID2, result.semantic_id), kernel: orNullOf(LABEL6, result.kernel), library: orNullOf(LABEL6, result.library), reason };
      }
      async function sourcesOf(relex, bytes, present) {
        const claim = { present, matchesSnapshot: null, semantic_id: null, lexlean: null, reason: present ? null : "The holo carries no sources object." };
        if (typeof relex !== "function" || !present) return claim;
        let result;
        try {
          result = await relex(bytes);
        } catch (error) {
          return { ...claim, matchesSnapshot: false, reason: sentence(`LexLean did not finish on the sources: ${error?.message ?? error}`) };
        }
        if (!result || typeof result !== "object" || typeof result.matchesSnapshot !== "boolean") {
          return { ...claim, matchesSnapshot: false, reason: "LexLean on the sources returned no result of the stated shape." };
        }
        const matches2 = result.matchesSnapshot === true;
        return {
          present,
          matchesSnapshot: matches2,
          semantic_id: orNullOf(ID2, result.semantic_id),
          lexlean: orNullOf(LABEL6, result.lexlean),
          reason: matches2 ? null : typeof result.reason === "string" && result.reason !== "" ? result.reason : "The sources do not give the holo's snapshot."
        };
      }
      async function verify3(source, policy2, options = {}) {
        const given = asBytes3(source);
        const wanted = checkPolicy(policy2);
        const records = wanted.statements === void 0 ? withoutRecords(given) : null;
        const bytes = records ? records.bytes : given;
        const evidence = evidenceOf2(bytes, wanted.capabilities, wanted.replay, wanted.statements);
        const { facts, level, contract, world: worldPolicy3 } = evidence;
        const reasons = [...evidence.reasons];
        const decision = evaluatePolicy2(wanted.program, inputOf(bytes, evidence, wanted.capabilities));
        const minimum = wanted.minimum ?? decision.minimum;
        const { RANK } = ASSURANCE3;
        let passed = !decision.denied;
        const damaged = reasons.filter((r) => r.check === "holo.integrity");
        if (damaged.length > 0) {
          passed = false;
          reasons.push({ check: "policy.integrity", withholds: null, message: "The holo is damaged, and an integrity failure fails every policy, whatever its minimum." });
        }
        if (RANK[level] < RANK[minimum]) {
          passed = false;
          reasons.push({ check: "policy.level", code: "PP5601", withholds: null, message: `The level is ${level}; the policy requires ${minimum} or above.` });
        }
        for (const [target, expected] of Object.entries(wanted.digests)) {
          let actual = null;
          if (target === "archive") actual = archiveDigests(bytes, facts);
          else if (facts.roles[target]) actual = facts.sections.find((s) => s.label === facts.roles[target])?.digests ?? null;
          const mismatches = actual ? Object.entries(expected).filter(([algorithm, value]) => actual[algorithm] !== value).map(([algorithm, value]) => `its ${algorithm} is ${actual[algorithm]}, the policy pins ${value}`) : ["it could not be located in this archive"];
          if (mismatches.length > 0) {
            passed = false;
            reasons.push({ check: `policy.digests.${target}`, withholds: null, message: sentence(`the ${target} does not match the policy: ${mismatches.join("; ")}`) });
          }
        }
        if (wanted.effects !== null && worldPolicy3?.known) {
          const outside = effectsOutsidePolicy(worldPolicy3.effects, wanted.effects);
          if (outside.length > 0) {
            passed = false;
            const allowed = wanted.effects.length === 0 ? "the policy allows a pure world only" : `the policy allows ${wanted.effects.join(", ")}`;
            reasons.push({ check: "policy.effects", withholds: null, message: sentence(`the world imports ${outside.join(", ")}, and ${allowed}`) });
          }
        }
        if (wanted.world !== void 0) {
          const mismatches = contract === null ? ["the holo declares no guest contract to compare with the pinned world"] : compareWorldPin(contract, wanted.world);
          if (mismatches.length > 0) {
            passed = false;
            reasons.push({ check: "world.hash", withholds: null, message: sentence(`the world does not match the policy: ${mismatches.join("; ")}`) });
          }
        }
        for (const { rule, message } of decision.denials) reasons.push({ check: rule, withholds: null, message: sentence(message) });
        const reproved = typeof options?.reprove === "function" ? await reprovedOf(options.reprove, given) : void 0;
        const sources = facts.sourcesPresent || typeof options?.relex === "function" ? await sourcesOf(options?.relex, given, facts.sourcesPresent === true) : void 0;
        for (const claim of wanted.require) {
          const held = claim === "reproved" ? reproved?.passed === true : sources?.matchesSnapshot === true;
          if (held) continue;
          passed = false;
          const why = claim === "reproved" ? reproved ? reproved.reason : "the verifier did not run Lean's kernel on the holo (no reprove)" : sources?.present ? sources.matchesSnapshot === null ? "the verifier did not run LexLean on the sources (no relex)" : sources.reason : "the holo carries no sources object";
          reasons.push({ check: `policy.${claim}`, withholds: null, message: sentence(`the policy requires ${ASSURANCE3.CLAIM_NAMES[claim]}, and ${why}`) });
        }
        return {
          schema: ASSURANCE3.VERDICT,
          holo: records ? records.holo : facts.fingerprint,
          level,
          policy: wanted.require.length > 0 ? { name: wanted.name, minimum, require: wanted.require } : { name: wanted.name, minimum },
          passed,
          ...reproved ? { reproved } : {},
          ...sources ? { sources } : {},
          reasons
        };
      }
      async function verifyTransparency2(bundle, trustedRoot, options) {
        if (bundle === null || typeof bundle !== "object" || Array.isArray(bundle)) throw new VerifyError2("input", "the bundle must be an object");
        try {
          return await transparency.verifyTransparency(bundle, trustedRoot, options);
        } catch (error) {
          if (error instanceof transparency.TrustedRootError) throw new VerifyError2("trustedroot.invalid", error.message);
          throw error;
        }
      }
      return Object.freeze({ FORMAT_REVISION: FORMAT_REVISION3, ASSURANCE: ASSURANCE3, POLICIES: POLICIES2, POLICY_INPUT_SCHEMA: POLICY_INPUT_SCHEMA2, VerifyError: VerifyError2, worldOf: worldOf2, worldPolicy: worldPolicy2, INSPECTION_SCHEMA: INSPECTION_SCHEMA3, inspect: inspect4, parsePolicy: parsePolicy2, evaluatePolicy: evaluatePolicy2, policyInput: policyInput2, verify: verify3, verifyTransparency: verifyTransparency2 });
    })();
    ({ FORMAT_REVISION, ASSURANCE, POLICIES, POLICY_INPUT_SCHEMA, VerifyError, worldOf, worldPolicy, INSPECTION_SCHEMA, inspect, parsePolicy, evaluatePolicy, policyInput, verify, verifyTransparency } = __index);
  }
});

// vendor/prism-code/src/inspect.mjs
function hex(bytes) {
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}
async function digestSet2(bytes) {
  return { sha256: await sha256Hex(bytes), blake3: blake3Hex(bytes) };
}
function sameList(a, b) {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
function holoviewVersion(content) {
  if (content.length < 10) return null;
  if (hex(content.subarray(0, 8)) !== hex(new TextEncoder().encode("HOLOVIEW"))) return null;
  return content[8] << 8 | content[9];
}
function sourceManifestVersion(parsed) {
  if (!parsed.metadata) return null;
  try {
    return JSON.parse(parsed.metadata.text).version ?? null;
  } catch {
    return null;
  }
}
function recognizeRevision(parsed, resolved) {
  const wasmLayer = (resolved.directory.layers ?? []).find((l) => l.kind === "wasm");
  const observed = {
    sectionOrder: parsed.sections.map((s) => s.kind),
    extensions: parsed.extensions.map((e) => e.name),
    coreWasmContract: wasmLayer?.contract ?? null,
    holoviewVersion: holoviewVersion(resolved.view.content),
    sourceManifestVersion: sourceManifestVersion(parsed),
    provenanceSchema: resolved.provenance.schema ?? null,
    modelDocumentSchema: resolved.modelDocument.schema ?? null
  };
  for (const [revision, id] of Object.entries(FORMAT_REVISIONS)) {
    if (id.holoVersions.includes(4) && parsed.version === id.physicalVersion && parsed.flags === id.flags && sameList(observed.sectionOrder, id.sectionOrder) && parsed.manifest.uri === id.appManifestUri && sameList(observed.extensions, id.extensions) && id.coreWasmContracts.includes(observed.coreWasmContract) && observed.holoviewVersion === id.holoviewVersion && observed.sourceManifestVersion === id.sourceManifestVersion && observed.provenanceSchema === id.provenanceSchema && id.modelDocumentSchemas.includes(observed.modelDocumentSchema)) {
      return revision;
    }
  }
  return null;
}
function roleOf(section, parsed, resolved) {
  switch (section.kind) {
    case KIND.APP_MANIFEST:
      return "app-manifest";
    case KIND.METADATA:
      return "source-manifest";
    case KIND.EXTENSION: {
      const name = parsed.extensions.find((e) => e.section === section.index)?.name;
      if (name === DIRECTORY_EXTENSION) return "application-directory";
      if (name === MODEL_EXTENSION) return "model-provenance";
      return "extension";
    }
    case KIND.CONTENT_BLOB: {
      const label2 = parsed.blobs.find((b) => b.section === section.index)?.label;
      if (label2 === resolved.capabilities.label) return "capability-set";
      if (label2 === resolved.guest.label) return "guest";
      if (label2 === resolved.view.label) return "view";
      if (label2 === resolved.model.label) return "model-document";
      return "content-blob";
    }
    default:
      return "unknown";
  }
}
async function inspect2(source) {
  if (typeof Blob !== "undefined" && source instanceof Blob) source = new Uint8Array(await source.arrayBuffer());
  const bytes = asBytes(source);
  const parsed = parseArchive(bytes);
  if (parsed.format >= 5) return inspect(bytes);
  const resolved = resolveArchive(parsed);
  const { modelDocument, provenance, directory } = resolved;
  const application = modelDocument.application ?? {};
  const sections = [];
  for (const section of parsed.sections) {
    const entry = {
      index: section.index,
      kind: section.kind,
      kind_name: KIND_NAMES[section.kind] ?? "unknown",
      role: roleOf(section, parsed, resolved),
      offset: section.offset,
      length: section.length,
      digest: await digestSet2(section.body)
    };
    if (section.kind === KIND.EXTENSION) {
      entry.name = parsed.extensions.find((e) => e.section === section.index).name;
    }
    if (section.kind === KIND.CONTENT_BLOB) {
      const blob = parsed.blobs.find((b) => b.section === section.index);
      const digest = await digestSet2(blob.content);
      entry.label = blob.label;
      entry.content = { length: blob.content.length, digest, label_matches: `blake3:${digest.blake3}` === blob.label };
    }
    sections.push(entry);
  }
  const [capabilitySet, guest, view] = parsed.manifest.labels;
  const wasmLayer = (directory.layers ?? []).find((l) => l.kind === "wasm");
  const contract = wasmLayer?.contract ?? provenance.core_wasm_contract ?? null;
  return {
    schema: INSPECTION_SCHEMA2,
    name: application.name ?? provenance.cargo_name ?? null,
    revision: recognizeRevision(parsed, resolved),
    physical_version: parsed.version,
    flags: parsed.flags,
    size: bytes.length,
    digest: await digestSet2(bytes),
    footer: parsed.footer,
    sections,
    manifest: {
      uri: parsed.manifest.uri,
      labels: { capability_set: capabilitySet, guest, view },
      ...MANIFEST_SUFFIX_FIELDS
    },
    model: {
      schema: modelDocument.schema ?? null,
      name: application.name ?? null,
      cargo_name: application.cargo_name ?? null,
      cargo_version: application.cargo_version ?? null,
      description: application.cargo_description ?? null,
      profile: application.profile ?? null,
      function: application.function_name ?? null,
      vectors: Array.isArray(application.acceptance_vectors) ? application.acceptance_vectors.length : 0,
      limits: {
        request: application.request_maximum ?? null,
        response: application.response_maximum ?? null,
        guest_allocation: application.guest_allocation_maximum ?? null
      },
      digest: await digestSet2(resolved.model.content)
    },
    provenance: {
      schema: provenance.schema ?? null,
      application_kappa: provenance.application_kappa ?? null,
      model_id: provenance.model_id ?? null,
      compiler_semantics_id: provenance.compiler_semantics_id ?? null,
      stdlib_semantics_id: provenance.stdlib_semantics_id ?? null,
      lexlean_commit: provenance.lexlean_commit ?? null
    },
    // The world comes from @prism-code/verify's one function, vendored, so the two inspections cannot disagree (issue #278).
    world: contract ? {
      ...worldOf(contract, resolved.guest.content),
      capability_set: {
        label: resolved.capabilities.label,
        empty: hex(resolved.capabilities.content) === EMPTY_CAPABILITIES_HEX
      }
    } : null,
    // Statements inside the archive arrive with the attestation section
    // (#267). Until then no holo carries any, and the list is empty.
    attestations: [],
    verification: {
      footer: parsed.verification.footer,
      labels: parsed.verification.labels,
      cross_references: resolved.identities.consistent
    }
  };
}
var INSPECTION_SCHEMA2, FORMAT_REVISIONS, MANIFEST_SUFFIX_FIELDS, EMPTY_CAPABILITIES_HEX, KIND_NAMES, decoder5, NAME, SELECTOR, STEP;
var init_inspect = __esm({
  "vendor/prism-code/src/inspect.mjs"() {
    init_archive();
    init_hash();
    init_hash();
    init_errors();
    init_verify();
    INSPECTION_SCHEMA2 = "prismpm/holo-inspection/1";
    FORMAT_REVISIONS = Object.freeze({
      "2026-10-23": Object.freeze({
        holoVersions: Object.freeze([4, 5, 6]),
        physicalVersion: 4,
        flags: 0,
        sectionOrder: Object.freeze([15, 8, 14, 14, 16, 16, 16, 16]),
        appManifestUri: APP_MANIFEST_URI,
        extensions: Object.freeze([DIRECTORY_EXTENSION, MODEL_EXTENSION]),
        coreWasmContracts: Object.freeze(["hologram:guest/core-wasm@1"]),
        holoviewVersion: 1,
        sourceManifestVersion: 4,
        provenanceSchema: "prismpm/model-provenance/1",
        modelDocumentSchemas: Object.freeze([
          "prismpm/model-document/1",
          "prismpm/model-document/2",
          "prismpm/model-document/5",
          "prismpm/model-document/6"
        ])
      }),
      "2026-11-18": Object.freeze({
        holoVersions: Object.freeze([5, 6]),
        physicalVersion: 4,
        flags: 0,
        sectionOrder: Object.freeze([15, 8, 14, 14, 16, 16, 16, 16]),
        appManifestUri: APP_MANIFEST_URI,
        extensions: Object.freeze([DIRECTORY_EXTENSION, MODEL_EXTENSION]),
        coreWasmContracts: Object.freeze(["hologram:guest/core-wasm@1", "hologram:guest/core-wasm@2", "hologram:guest/core-wasm@3"]),
        holoviewVersion: 1,
        sourceManifestVersion: 4,
        provenanceSchema: "prismpm/model-provenance/1",
        modelDocumentSchemas: Object.freeze([
          "prismpm/model-document/1",
          "prismpm/model-document/2",
          "prismpm/model-document/5",
          "prismpm/model-document/6",
          "prismpm/model-document/9"
        ])
      })
    });
    MANIFEST_SUFFIX_FIELDS = Object.freeze({
      entry: "holo_run",
      contract: "hologram:guest/core-wasm@1",
      view_entry: "index.html",
      surface: "portable"
    });
    EMPTY_CAPABILITIES_HEX = "68747470733a2f2f686f6c6f6772616d2e666f756e646174696f6e2f7265616c697a6174696f6e2f6361706162696c6974792d7365740000000000290000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
    KIND_NAMES = Object.freeze({
      [KIND.APP_MANIFEST]: "app-manifest",
      [KIND.METADATA]: "metadata",
      [KIND.EXTENSION]: "extension",
      [KIND.CONTENT_BLOB]: "content-blob"
    });
    decoder5 = new TextDecoder("utf-8", { fatal: true });
    NAME = "[A-Za-z_][A-Za-z0-9_-]*";
    SELECTOR = new RegExp(`^\\.?(?:${NAME}|\\[\\d+\\])(?:\\.${NAME}|\\.\\d+|\\[\\d+\\])*$`);
    STEP = new RegExp(`(${NAME})|\\[(\\d+)\\]|\\.(\\d+)`, "g");
  }
});

// vendor/prism-code/src/verify.mjs
function defined(options) {
  if (options === void 0 || options === null) return {};
  if (typeof options !== "object") throw new VerificationError("verify options must be an object", { check: "policy.invalid" });
  for (const key of Object.keys(options)) {
    if (!OPTION_KEYS.includes(key)) {
      throw new VerificationError(`unknown verify option ${key}; expected ${OPTION_KEYS.join(", ")}`, { check: "policy.invalid" });
    }
  }
  return Object.fromEntries(Object.entries(options).filter(([, value]) => value !== void 0));
}
function attestationBlocker(bytes) {
  if (recordsOnly(bytes)) return null;
  let section;
  try {
    section = attestationSection(parseArchive(bytes));
  } catch {
    return null;
  }
  if (!section) return null;
  return new VerificationError(
    `the holo carries an attestation section (${ATTESTATION_EXTENSION}), which joins a format revision only when the wire model change of #267 merges; no reader can judge its statements until then`,
    { check: "format.revision" }
  );
}
function recordsOnly(bytes) {
  try {
    const parsed = parseArchive(bytes);
    if (!(parsed.format >= 5) || !parsed.verification.seal || !attestationSection(parsed)) return null;
    const statements = readAttestations(parsed);
    if (statements.length === 0 || statements.some((statement) => statement.signed)) return null;
    return { bytes: stripAttestations(parsed), holo: parsed.kappa };
  } catch {
    return null;
  }
}
function environment(env) {
  if (env) return env;
  return typeof process !== "undefined" && process.env ? process.env : {};
}
function resolveOptions(client, call) {
  const merged = { ...defined(client), ...defined(call) };
  const fromEnvironment = environment(merged.env)[MINIMUM_LEVEL_ENV];
  if (merged.rego === void 0 && merged.minimum === void 0 && fromEnvironment !== void 0 && fromEnvironment !== "") {
    if (!ASSURANCE.LEVELS.includes(fromEnvironment)) {
      throw new VerificationError(`${MINIMUM_LEVEL_ENV} is ${JSON.stringify(fromEnvironment)}; expected one of ${ASSURANCE.LEVELS.join(", ")}`, {
        check: "policy.invalid"
      });
    }
    merged.minimum = fromEnvironment;
  }
  const { throw: throwOnFail = false, env, ...policy2 } = merged;
  return { policy: policy2, throwOnFail };
}
async function bytesOf2(source) {
  if (source && typeof source === "object" && source.kind === "closure") {
    throw new VerificationError("verify reads a .holo archive; a closure has no footer or section table", { check: "verify.kind" });
  }
  if (source && typeof source === "object" && source.kind === "holo" && source.archive?.bytes) return source.archive.bytes;
  if (typeof Blob !== "undefined" && source instanceof Blob) return new Uint8Array(await source.arrayBuffer());
  return source;
}
function experimental_verify(source, options = void 0, clientOptions = void 0) {
  return judged(source, options, clientOptions);
}
async function judged(source, options, clientOptions, statements = void 0) {
  const { policy: resolved, throwOnFail } = resolveOptions(clientOptions, options);
  const { reprove: reprove2, relex, ...policy2 } = resolved;
  let verdict;
  try {
    verdict = await verify(await bytesOf2(source), statements === void 0 ? policy2 : { ...policy2, statements }, { reprove: reprove2, relex });
  } catch (error) {
    if (error instanceof VerifyError) throw new (classForCheck(error.code))(error.message, { check: error.code, cause: error });
    throw error;
  }
  if (throwOnFail) {
    const error = errorFromVerdict(verdict, ASSURANCE.RANK);
    if (error) throw error;
  }
  return verdict;
}
var MINIMUM_LEVEL_ENV, OPTION_KEYS;
var init_verify2 = __esm({
  "vendor/prism-code/src/verify.mjs"() {
    init_verify();
    init_errors();
    init_archive();
    init_attestations();
    MINIMUM_LEVEL_ENV = "PRISM_MINIMUM_LEVEL";
    OPTION_KEYS = ["name", "rego", "minimum", "digests", "world", "capabilities", "effects", "replay", "require", "throw", "env", "reprove", "relex"];
  }
});

// vendor/prism-code/src/version.mjs
var VERSION3;
var init_version = __esm({
  "vendor/prism-code/src/version.mjs"() {
    VERSION3 = "0.11.0";
  }
});

// vendor/prism-code/src/replay.mjs
function invalid2(message, schema = HISTORY_SCHEMA) {
  return new ReplayError(`the history is not ${schema}: ${message}`, { check: "replay.history" });
}
function toHex2(bytes) {
  let s = "";
  for (const b of bytes) s += b.toString(16).padStart(2, "0");
  return s;
}
function onlyMembers(value, allowed, where, schema = HISTORY_SCHEMA) {
  const unknown = Object.keys(value).find((key) => !allowed.includes(key));
  if (unknown !== void 0) throw invalid2(`${where} has the unknown member ${unknown}`, schema);
}
function digestSet3(value, where, schema = HISTORY_SCHEMA) {
  if (!isObject3(value)) throw invalid2(`${where} is not a digest set`, schema);
  onlyMembers(value, ["blake3", "sha256"], where, schema);
  for (const key of ["blake3", "sha256"]) {
    if (key === "blake3" && !Object.hasOwn(value, key)) continue;
    if (typeof value[key] !== "string" || !HEX642.test(value[key])) throw invalid2(`${where}.${key} is not 64 lowercase hex characters`, schema);
  }
  return Object.hasOwn(value, "blake3") ? { blake3: value.blake3, sha256: value.sha256 } : { sha256: value.sha256 };
}
function hexField(value, where, schema = HISTORY_SCHEMA) {
  if (typeof value !== "string" || !HEX2.test(value)) throw invalid2(`${where} is not lowercase hex`, schema);
  return value;
}
function headerOf(value, schema) {
  if (!Object.hasOwn(value, "application")) throw invalid2("application is missing", schema);
  if (value.application !== null && (typeof value.application !== "string" || value.application === "")) throw invalid2("application must be a name or null", schema);
  const header = { schema, application: value.application };
  if (Object.hasOwn(value, "recordedFrom")) {
    if (!isObject3(value.recordedFrom)) throw invalid2("recordedFrom is not an object", schema);
    onlyMembers(value.recordedFrom, ["guest", "model"], "recordedFrom", schema);
    header.recordedFrom = { guest: digestSet3(value.recordedFrom.guest, "recordedFrom.guest", schema), model: digestSet3(value.recordedFrom.model, "recordedFrom.model", schema) };
  }
  return header;
}
function sessionOf(value, index) {
  const S = SESSION_HISTORY_SCHEMA;
  const where = `sessions[${index}]`;
  if (!isObject3(value)) throw invalid2(`${where} is not an object`, S);
  onlyMembers(value, ["steps", "failure"], where, S);
  if (!Array.isArray(value.steps)) throw invalid2(`${where}.steps must be a list`, S);
  const steps = value.steps.map((step, i) => {
    const at = `${where}.steps[${i}]`;
    if (!isObject3(step)) throw invalid2(`${at} is not an object`, S);
    onlyMembers(step, ["request", "responses"], at, S);
    if (!Array.isArray(step.responses) || step.responses.length > MAX_RESPONSES) throw invalid2(`${at}.responses must be a list of at most ${MAX_RESPONSES}`, S);
    return { request: hexField(step.request, `${at}.request`, S), responses: step.responses.map((r, k) => hexField(r, `${at}.responses[${k}]`, S)) };
  });
  const session = { steps };
  if (Object.hasOwn(value, "failure")) {
    const at = `${where}.failure`;
    const failure = value.failure;
    if (!isObject3(failure)) throw invalid2(`${at} is not an object`, S);
    onlyMembers(failure, ["request", "error"], at, S);
    if (typeof failure.error !== "string" || !ERROR_CODE.test(failure.error)) throw invalid2(`${at}.error is not a stable error code`, S);
    session.failure = { request: hexField(failure.request, `${at}.request`, S), error: failure.error };
  }
  if (steps.length === 0 && session.failure === void 0) throw invalid2(`${where} records neither a step nor a failure`, S);
  return session;
}
function parseSessionHistory(value) {
  const S = SESSION_HISTORY_SCHEMA;
  onlyMembers(value, ["schema", "application", "recordedFrom", "sessions"], "the history", S);
  const history = headerOf(value, S);
  if (!Array.isArray(value.sessions) || value.sessions.length === 0) throw invalid2("sessions must hold at least one session", S);
  history.sessions = value.sessions.map(sessionOf);
  return history;
}
function historyEvents(history) {
  if (history.schema !== SESSION_HISTORY_SCHEMA) return history.events;
  return history.sessions.flatMap((session) => [...session.steps, ...session.failure ? [session.failure] : []]);
}
function eventOf(value, index) {
  const where = `events[${index}]`;
  if (!isObject3(value)) throw invalid2(`${where} is not an object`);
  const request = hexField(value.request, `${where}.request`);
  const hasResponse = Object.hasOwn(value, "response");
  const hasError = Object.hasOwn(value, "error");
  if (hasResponse === hasError) throw invalid2(`${where} must hold exactly one of response and error`);
  if (hasResponse) {
    onlyMembers(value, ["request", "response"], where);
    return { request, response: hexField(value.response, `${where}.response`) };
  }
  onlyMembers(value, ["request", "error"], where);
  if (typeof value.error !== "string" || !ERROR_CODE.test(value.error)) throw invalid2(`${where}.error is not a stable error code`);
  return { request, error: value.error };
}
function parseHistory(source) {
  let value = source;
  if (source instanceof Uint8Array || source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
    try {
      value = decoder6.decode(asBytes(source));
    } catch {
      throw invalid2("it is not UTF-8");
    }
  }
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch (error) {
      throw invalid2(`it is not JSON: ${error.message}`);
    }
  }
  if (!isObject3(value)) throw invalid2("it is not a JSON object");
  if (value.schema === SESSION_HISTORY_SCHEMA) return parseSessionHistory(value);
  onlyMembers(value, ["schema", "application", "recordedFrom", "events"], "the history");
  if (value.schema !== HISTORY_SCHEMA) throw invalid2(`schema is ${JSON.stringify(value.schema)}`);
  const history = headerOf(value, HISTORY_SCHEMA);
  if (!Array.isArray(value.events) || value.events.length === 0) throw invalid2("events must hold at least one event");
  history.events = value.events.map(eventOf);
  return history;
}
function historyBytes(history) {
  return encoder5.encode(canonicalJson(parseHistory(history)));
}
async function digestsOf(bytes) {
  return { sha256: await sha256Hex(bytes) };
}
function historyDigest(history) {
  return digestsOf(historyBytes(history));
}
function historyJson(history) {
  return `${canonicalJson(parseHistory(history))}
`;
}
async function buildOf(app) {
  if (app.kind !== "holo") return null;
  const { guest, model } = resolveArchive(app.archive);
  return { guest: await digestsOf(guest.content), model: await digestsOf(model.content) };
}
function errorCodeOf(error) {
  return typeof error?.code === "string" && ERROR_CODE.test(error.code) ? error.code : TRAP;
}
async function sessionHistoryFrom(app, sessions) {
  const recorded = sessions.filter((s) => s.steps.length > 0 || s.failure !== void 0);
  if (recorded.length === 0) throw new ReplayError("a history needs at least one session with a step, and none was recorded", { check: "replay.history" });
  const build = await buildOf(app);
  return parseHistory({ schema: SESSION_HISTORY_SCHEMA, application: app.name ?? null, ...build ? { recordedFrom: build } : {}, sessions: recorded });
}
function recordingSession(session, into) {
  return Object.freeze({
    dispatch: async (request) => {
      const bytes = asBytes(request);
      const hex4 = toHex2(bytes);
      const open = !session.closed;
      const slot = into.steps.push(null) - 1;
      try {
        const responses = await session.dispatch(bytes);
        into.steps[slot] = { request: hex4, responses: responses.map(toHex2) };
        return responses;
      } catch (error) {
        into.steps.splice(slot, 1);
        if (open && session.closed && into.failure === void 0) into.failure = { request: hex4, error: errorCodeOf(error) };
        throw error;
      }
    },
    async *stream(request) {
      for (const response of await this.dispatch(request)) yield response;
    },
    close: () => session.close(),
    get closed() {
      return session.closed;
    },
    get steps() {
      return session.steps;
    }
  });
}
async function historyFrom(app, events) {
  if (events.length === 0) throw new ReplayError("a history needs at least one event, and none was recorded", { check: "replay.history" });
  const build = await buildOf(app);
  return parseHistory({ schema: HISTORY_SCHEMA, application: app.name ?? null, ...build ? { recordedFrom: build } : {}, events });
}
function acceptanceHistory(app) {
  if (app.world?.session) {
    return sessionHistoryFrom(
      app,
      app.sessions.map((steps) => ({ steps: steps.map((s) => ({ request: toHex2(s.request), responses: s.responses.map(toHex2) })) }))
    );
  }
  return historyFrom(
    app,
    app.vectors.map((vector) => ({ request: toHex2(vector.request), response: toHex2(vector.response) }))
  );
}
function experimental_recorder(app) {
  if (app.world?.session) {
    const sessions = [];
    const done = () => sessions.map((s) => ({ steps: s.steps.filter((step) => step !== null), ...s.failure ? { failure: s.failure } : {} }));
    return Object.freeze({
      dispatch: (request) => app.dispatch(request),
      open: async () => {
        const into = { steps: [] };
        sessions.push(into);
        return recordingSession(await app.open(), into);
      },
      history: () => sessionHistoryFrom(app, done()),
      events: () => done().reduce((sum, s) => sum + s.steps.length + (s.failure ? 1 : 0), 0)
    });
  }
  const slots = [];
  const finished = () => slots.filter((event) => event !== null);
  return Object.freeze({
    dispatch: async (request) => {
      const bytes = asBytes(request);
      const hex4 = toHex2(bytes);
      const slot = slots.push(null) - 1;
      try {
        const response = await app.dispatch(bytes);
        slots[slot] = { request: hex4, response: toHex2(response) };
        return response;
      } catch (error) {
        slots[slot] = { request: hex4, error: errorCodeOf(error) };
        throw error;
      }
    },
    history: () => historyFrom(app, finished()),
    events: () => finished().length
  });
}
async function replayEvent(app, event, index) {
  const expected = event.error === void 0 ? { response: event.response } : { error: event.error };
  let actual;
  try {
    actual = { response: toHex2(await app.dispatch(fromHex2(event.request))) };
  } catch (error) {
    actual = { error: errorCodeOf(error) };
  }
  if (actual.response === expected.response && actual.error === expected.error) return null;
  return { index, request: event.request, expected, actual };
}
async function replaySession(app, recorded, number, first) {
  const running = await app.open();
  const divergences = [];
  const records = [...recorded.steps, ...recorded.failure ? [recorded.failure] : []];
  try {
    for (const [offset, record] of records.entries()) {
      const expected = record.error === void 0 ? { responses: record.responses } : { error: record.error };
      let actual;
      try {
        actual = { responses: (await running.dispatch(fromHex2(record.request))).map(toHex2) };
      } catch (error) {
        actual = { error: errorCodeOf(error) };
      }
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        divergences.push({ index: first + offset, session: number, step: offset, request: record.request, expected, actual });
      }
    }
  } finally {
    running.close();
  }
  return divergences;
}
function fromHex2(hex4) {
  const bytes = new Uint8Array(hex4.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = Number.parseInt(hex4.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}
function statementOf(build, histories, runtime2) {
  return {
    _type: STATEMENT_TYPE,
    subject: [{ name: "guest", digest: build.guest }],
    predicateType: REPLAY_PREDICATE_TYPE,
    predicate: {
      runtime: runtime2,
      model: build.model,
      histories: histories.map(({ digest, events, divergences }) => ({ digest, events, divergences: divergences.length })),
      divergenceCount: histories.reduce((sum, h) => sum + h.divergences.length, 0)
    }
  };
}
function displayBytes(hex4) {
  try {
    return JSON.stringify(decoder6.decode(fromHex2(hex4)));
  } catch {
    return `0x${hex4}`;
  }
}
function displayOutcome(outcome) {
  if (outcome.error !== void 0) return `error ${outcome.error}`;
  if (outcome.responses !== void 0) return `[${outcome.responses.map(displayBytes).join(", ")}]`;
  return displayBytes(outcome.response);
}
async function experimental_replay(app, histories, options = {}) {
  const unknown = Object.keys(options ?? {}).find((key) => !["throw", "runtime"].includes(key));
  if (unknown !== void 0) throw new ReplayError(`unknown replay option ${unknown}; expected throw, runtime`, { check: "replay.options" });
  const { throw: throwOnDivergence = true, runtime: runtime2 = { name: "prism-code", version: VERSION3 } } = options ?? {};
  const list = Array.isArray(histories) ? histories : [histories];
  if (list.length === 0) throw new ReplayError("replay takes at least one history", { check: "replay.history" });
  if (!app.identities?.verified) throw new ReplayError("the archive fails its own integrity checks; a replay of it would prove nothing", { check: "replay.holo" });
  const parsed = list.map(parseHistory);
  const digests = await Promise.all(parsed.map(historyDigest));
  if (new Set(digests.map((d) => d.sha256)).size !== digests.length) throw new ReplayError("the same history was given twice; the statement names each one once", { check: "replay.history" });
  const session = Boolean(app.world?.session);
  for (const history of parsed) {
    if (history.schema === SESSION_HISTORY_SCHEMA !== session) {
      throw new ReplayError(
        `a ${history.schema} history cannot be replayed against the world ${app.world?.contract ?? "of this application"}; ${session ? SESSION_HISTORY_SCHEMA : HISTORY_SCHEMA} records it`,
        { check: "replay.history" }
      );
    }
  }
  const replayed = [];
  for (const [position, history] of parsed.entries()) {
    const divergences = [];
    if (session) {
      let index = 0;
      for (const [number, recorded] of history.sessions.entries()) {
        for (const divergence of await replaySession(app, recorded, number, index)) divergences.push(divergence);
        index += recorded.steps.length + (recorded.failure ? 1 : 0);
      }
    } else {
      for (const [index, event] of history.events.entries()) {
        const divergence = await replayEvent(app, event, index);
        if (divergence) divergences.push(divergence);
      }
    }
    replayed.push({ digest: digests[position], application: history.application, events: historyEvents(history).length, divergences });
  }
  const build = await buildOf(app);
  const divergenceCount = replayed.reduce((sum, h) => sum + h.divergences.length, 0);
  const result = {
    application: app.name ?? null,
    runtime: runtime2,
    events: replayed.reduce((sum, h) => sum + h.events, 0),
    divergenceCount,
    histories: replayed,
    // A closure has no guest blob to name, so it has no statement.
    statement: build ? statementOf(build, replayed, runtime2) : null
  };
  if (divergenceCount > 0 && throwOnDivergence) {
    const first = replayed.flatMap((h) => h.divergences)[0];
    throw new DeterminismViolationError(
      `the replay diverged from its history on ${divergenceCount} of ${result.events} events; first at event ${first.index}: recorded ${displayOutcome(first.expected)}, replayed ${displayOutcome(first.actual)}`,
      { check: "replay.divergence", diagnostic: DIVERGENCE_CODE, details: result }
    );
  }
  return result;
}
var HISTORY_SCHEMA, SESSION_HISTORY_SCHEMA, REPLAY_PREDICATE_TYPE, DIVERGENCE_CODE, HEX2, HEX642, ERROR_CODE, TRAP, encoder5, decoder6, isObject3, MAX_RESPONSES;
var init_replay = __esm({
  "vendor/prism-code/src/replay.mjs"() {
    init_archive();
    init_attestations();
    init_errors();
    init_hash();
    init_version();
    HISTORY_SCHEMA = "prism/history/1";
    SESSION_HISTORY_SCHEMA = "prism/history/2";
    REPLAY_PREDICATE_TYPE = "https://uor.foundation/prism/replay/v1";
    DIVERGENCE_CODE = "PP5701";
    HEX2 = /^(?:[0-9a-f]{2})*$/;
    HEX642 = /^[0-9a-f]{64}$/;
    ERROR_CODE = /^[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)+$/;
    TRAP = "core.trap";
    encoder5 = new TextEncoder();
    decoder6 = new TextDecoder("utf-8", { fatal: true });
    isObject3 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    MAX_RESPONSES = 65535;
  }
});

// vendor/prism-code/src/middleware.mjs
function checkMiddleware(middleware) {
  if (typeof middleware !== "function") fail("middleware.shape", "a middleware is a function (next, context) => handler");
}
function checkTags(tags) {
  if (!Array.isArray(tags) || tags.some((t) => typeof t !== "string")) fail("middleware.shape", "tags must be an array of strings");
  return [...tags];
}
function wrap(entry, next, context) {
  return async (args) => {
    let passed = {};
    const inner = async (innerArgs) => {
      try {
        return await next(innerArgs);
      } catch (error) {
        passed = { error };
        throw error;
      }
    };
    try {
      const handler = entry.middleware(inner, context);
      if (typeof handler !== "function") fail("middleware.shape", `middleware ${entry.name ?? "(anonymous)"} did not return a handler`);
      return await handler(args);
    } catch (error) {
      if (error instanceof PrismError || "error" in passed && passed.error === error) throw error;
      const label2 = entry.name ?? "(anonymous)";
      throw new MiddlewareError(`middleware ${label2} at step ${entry.step} failed: ${error?.message ?? String(error)}`, {
        details: { name: entry.name ?? null, step: entry.step, tags: [...entry.tags] },
        cause: error
      });
    }
  };
}
function createMiddlewareStack() {
  return new MiddlewareStack();
}
var MIDDLEWARE_STEPS, PRIORITIES, RELATIONS, MiddlewareStack;
var init_middleware = __esm({
  "vendor/prism-code/src/middleware.mjs"() {
    init_errors();
    MIDDLEWARE_STEPS = Object.freeze(["verify", "instantiate", "dispatch", "record"]);
    PRIORITIES = ["high", "normal", "low"];
    RELATIONS = ["before", "after"];
    MiddlewareStack = class _MiddlewareStack {
      #absolute = [];
      #relative = [];
      #named(name) {
        return this.#absolute.find((e) => e.name === name) ?? this.#relative.find((e) => e.name === name);
      }
      #claim(name, override) {
        if (name === void 0) return;
        if (typeof name !== "string" || name === "") fail("middleware.shape", "a middleware name is a non-empty string");
        if (!this.#named(name)) return;
        if (!override) fail("middleware.name", `a middleware named ${name} is already on the stack; pass override: true to replace it`);
        this.remove(name);
      }
      /** Add a middleware at a step: `{ step, name?, tags?, priority?: 'high' | 'normal' | 'low', override? }`. */
      add(middleware, options = {}) {
        checkMiddleware(middleware);
        const { step, name, tags = [], priority = "normal", override = false } = options;
        if (!MIDDLEWARE_STEPS.includes(step)) fail("middleware.step", `step must be one of ${MIDDLEWARE_STEPS.join(", ")}, not ${JSON.stringify(step)}`);
        if (!PRIORITIES.includes(priority)) fail("middleware.shape", `priority must be one of ${PRIORITIES.join(", ")}`);
        const entry = { middleware, step, name, tags: checkTags(tags), priority };
        this.#claim(name, override);
        this.#absolute.push(entry);
        return this;
      }
      /**
       * Add a middleware next to a named one, at that one's step:
       * `{ relation: 'before' | 'after', toMiddleware, name?, tags?, override? }`.
       * The target may be added later; it must be on the stack when a step runs.
       */
      addRelativeTo(middleware, options = {}) {
        checkMiddleware(middleware);
        const { relation, toMiddleware, name, tags = [], override = false } = options;
        if (!RELATIONS.includes(relation)) fail("middleware.shape", `relation must be before or after, not ${JSON.stringify(relation)}`);
        if (typeof toMiddleware !== "string") fail("middleware.shape", "toMiddleware names the middleware to sit next to");
        const entry = { middleware, name, tags: checkTags(tags), relation, toMiddleware };
        this.#claim(name, override);
        this.#relative.push(entry);
        return this;
      }
      /** Remove a middleware by name or by the function itself. Returns whether anything was removed. */
      remove(nameOrMiddleware) {
        const match = typeof nameOrMiddleware === "string" ? (e) => e.name === nameOrMiddleware : (e) => e.middleware === nameOrMiddleware;
        const before = this.#absolute.length + this.#relative.length;
        this.#absolute = this.#absolute.filter((e) => !match(e));
        this.#relative = this.#relative.filter((e) => !match(e));
        return this.#absolute.length + this.#relative.length !== before;
      }
      /** Remove every middleware carrying `tag`. Returns whether anything was removed. */
      removeByTag(tag) {
        const before = this.#absolute.length + this.#relative.length;
        this.#absolute = this.#absolute.filter((e) => !e.tags.includes(tag));
        this.#relative = this.#relative.filter((e) => !e.tags.includes(tag));
        return this.#absolute.length + this.#relative.length !== before;
      }
      /** Apply a `Pluggable`, an object with `applyToStack(stack)`. */
      use(pluggable) {
        if (!pluggable || typeof pluggable.applyToStack !== "function") fail("middleware.shape", "a pluggable has an applyToStack(stack) method");
        pluggable.applyToStack(this);
        return this;
      }
      /** A copy with the same entries; changing one stack leaves the other alone. */
      clone() {
        const copy = new _MiddlewareStack();
        for (const e of this.#absolute) copy.add(e.middleware, { step: e.step, name: e.name, tags: e.tags, priority: e.priority });
        for (const e of this.#relative) copy.addRelativeTo(e.middleware, { relation: e.relation, toMiddleware: e.toMiddleware, name: e.name, tags: e.tags });
        return copy;
      }
      /** Every entry in the order it runs: by step, then outermost first. */
      identify() {
        return this.#ordered().map((e) => ({ step: e.step, name: e.name ?? null, tags: [...e.tags] }));
      }
      #ordered() {
        const pending = /* @__PURE__ */ new Map();
        for (const e of this.#relative) {
          if (!pending.has(e.toMiddleware)) pending.set(e.toMiddleware, []);
          pending.get(e.toMiddleware).push(e);
        }
        const placed = /* @__PURE__ */ new Set();
        const expand = (entry, step) => {
          const resolved = { ...entry, step };
          placed.add(entry);
          const around = entry.name === void 0 ? [] : pending.get(entry.name) ?? [];
          const before = around.filter((e) => e.relation === "before").flatMap((e) => expand(e, step));
          const after = around.filter((e) => e.relation === "after").flatMap((e) => expand(e, step));
          return [...before, resolved, ...after];
        };
        const order = [];
        for (const step of MIDDLEWARE_STEPS) {
          const here = this.#absolute.filter((e) => e.step === step);
          for (const priority of PRIORITIES) {
            for (const e of here.filter((x) => x.priority === priority)) order.push(...expand(e, step));
          }
        }
        const stray = this.#relative.find((e) => !placed.has(e));
        if (stray) {
          fail("middleware.relative", `middleware ${stray.name ?? "(anonymous)"} is ${stray.relation} ${stray.toMiddleware}, which is not on the stack`);
        }
        return order;
      }
      /** The handler for one step: every middleware at that step around `terminal`. */
      resolve(step, terminal, context = {}) {
        if (!MIDDLEWARE_STEPS.includes(step)) fail("middleware.step", `step must be one of ${MIDDLEWARE_STEPS.join(", ")}, not ${JSON.stringify(step)}`);
        const here = this.#ordered().filter((e) => e.step === step);
        const stepContext = { ...context, step };
        let handler = terminal;
        for (let i = here.length - 1; i >= 0; i--) handler = wrap(here[i], handler, stepContext);
        return handler;
      }
    };
  }
});

// vendor/prism-code/src/volumes.mjs
function holdsHostFolder(value, seen = /* @__PURE__ */ new Set()) {
  if (typeof value === "string") return isHostPath(value);
  if (value === null || typeof value !== "object" || seen.has(value)) return false;
  seen.add(value);
  return Object.entries(value).some(([key, entry]) => FOLDER_KEY.test(key.toLowerCase().replace(/[-_]/g, "")) || holdsHostFolder(entry, seen));
}
function refused(verb, volume, check, message, details = {}) {
  return new CapabilityDeniedError(message, { check, details: { module: "volumes", verb, volume, ...details } });
}
function readWorld(world) {
  if (world === null) return null;
  if (!isObject4(world) || !Array.isArray(world.imports)) fail("capabilities.invalid", "world must be a row of WORLDS, with an imports array, or null");
  return world;
}
function readPolicy(policy2) {
  if (policy2 === null) return null;
  const known = isObject4(policy2) && Object.keys(policy2).every((member) => member === "name" || member === "effects");
  if (!known || !(policy2.effects === null || Array.isArray(policy2.effects))) fail("capabilities.invalid", "policy must be { name, effects }, where effects is what `verify` read from the active policy: the impure effects it allows, or null for any");
  return policy2;
}
function readDeclarations(declarations) {
  if (!Array.isArray(declarations)) fail("capabilities.invalid", "declarations must be an array, as manifestProviders returns");
  return new Map(
    declarations.map((declaration) => {
      if (!isObject4(declaration) || typeof declaration.name !== "string" || typeof declaration.type !== "string") fail("capabilities.invalid", "a declaration has a name and a provider type, as manifestProviders returns");
      return [declaration.name, declaration];
    })
  );
}
function scopeOf({ capabilities: capabilities2 = null, set = DEFAULT_SET, world = null, policy: policy2 = null, declarations = [] }) {
  const grant = grantOf(capabilities2 === null ? null : parseCapabilities(capabilities2), set);
  const imageWorld = readWorld(world);
  const activePolicy = readPolicy(policy2);
  const declared = readDeclarations(declarations);
  const by = grant.set === null ? "no capability file grants anything" : `capability set ${grant.set} does not allow it`;
  function checkName(verb, name) {
    if (typeof name !== "string") throw refused(verb, null, STORE_CHECK, "a volume is named by a string", { outside: "grant", set: grant.set });
    if (name.includes(":") || isHostPath(name)) throw hostFolder(verb, name, `${JSON.stringify(name)} is`);
    if (!STORE.test(name)) throw refused(verb, name, STORE_CHECK, `${JSON.stringify(name)} is not a store label; it must match ${STORE.source}`, { outside: "grant", kind: KIND2, resource: name, set: grant.set });
    if (!grant.allows(KIND2, name)) throw refused(verb, name, STORE_CHECK, `volume ${name} is denied: ${by}`, { outside: "grant", kind: KIND2, resource: name, set: grant.set });
  }
  function checkOptions(verb, volume, options) {
    if (options === void 0 || options === null) return;
    if (holdsHostFolder(options)) throw hostFolder(verb, volume, `${verb} was given`);
    if (isObject4(options) && Object.keys(options).length === 0) return;
    throw refused(verb, volume, STORE_CHECK, `${verb} takes no options: the capability file and the provider's declaration say all there is about a volume`, { outside: "declaration", set: grant.set });
  }
  function checkDeclared(verb, name) {
    const declaration = declared.get(name);
    if (declaration === void 0) throw refused(verb, name, PROVIDER_CHECK, `volume ${name} is granted, and no provider declares it`, { outside: "declaration", set: grant.set });
    const options = declaration.options ?? {};
    if (holdsHostFolder(options)) throw hostFolder(verb, name, `the declaration of ${name} names`);
    if (options.store !== void 0 && options.store !== name) throw refused(verb, name, STORE_CHECK, `the declaration of ${name} names another store, and the grant is on ${name}`, { outside: "declaration", kind: KIND2, resource: name, set: grant.set });
    if (!grant.allows("providers", declaration.type)) throw refused(verb, name, PROVIDER_CHECK, `volume ${name} needs provider ${declaration.type}, and ${by}`, { outside: "grant", kind: "providers", resource: declaration.type, set: grant.set });
    return declaration;
  }
  function checkWorld(verb, name, required) {
    if (imageWorld === null && !required) return;
    if (imageWorld !== null && imageWorld.imports.some((entry) => entry.capability === KIND2)) return;
    const what = imageWorld === null ? "no world was declared" : `the world ${imageWorld.contract ?? "(unnamed)"} imports no ${KIND2}`;
    throw refused(verb, name, STORE_CHECK, `volume ${name} is outside the image's declared world: ${what}, and a world with store imports needs host effects (${HOST_EFFECTS.join(", ")})`, { outside: "world", contract: imageWorld?.contract ?? null, set: grant.set, dependsOn: HOST_EFFECTS });
  }
  function checkPolicy(verb, name) {
    if (activePolicy === null || activePolicy.effects === null || activePolicy.effects.includes(STORE_EFFECT)) return;
    throw refused(verb, name, STORE_CHECK, `volume ${name} is outside the active policy${activePolicy.name === void 0 ? "" : ` ${activePolicy.name}`}: a store is an effect a replay cannot reproduce, and the policy allows ${activePolicy.effects.join(", ") || "none"}`, { outside: "policy", policy: activePolicy.name ?? null, set: grant.set });
  }
  function record(name) {
    const declaration = declared.get(name);
    return Object.freeze({ name, set: grant.set, provider: declaration?.type ?? null, options: declaration === void 0 ? null : declaration.options ?? {}, guest: GUEST });
  }
  function names() {
    const entries = (grant.members?.[`allow-${KIND2}`] ?? []).filter((entry) => entry !== "*");
    return [.../* @__PURE__ */ new Set([...entries, ...declared.keys()])].filter((name) => grant.allows(KIND2, name)).sort();
  }
  return { checkName, checkOptions, checkDeclared, checkWorld, checkPolicy, record, names };
}
function createVolumes({ runner = null, ...options } = {}) {
  if (runner !== null && (typeof runner?.up !== "function" || typeof runner?.down !== "function")) fail("capabilities.invalid", "runner must have up and down, or be null");
  const scope = scopeOf(options);
  const provision = (verb, name, what) => {
    if (runner === null) throw new ProviderNotFoundError(`${verb} needs a provider runner to ${what} volume ${name}, and this client has none`, { check: "provider.runner", details: { module: "volumes", verb, volume: name } });
    return runner;
  };
  return Object.freeze({
    /**
     * Provision a store the capability file allows and a provider declares. Safe to run
     * again, because a provider's `up` is idempotent (#294). `env` and `withheld` are the
     * runner's: `env` may hold secrets, and reaches a guest only through `containers`.
     */
    async create(name, options2) {
      scope.checkName("create", name);
      scope.checkOptions("create", name, options2);
      const declaration = scope.checkDeclared("create", name);
      scope.checkWorld("create", name, false);
      scope.checkPolicy("create", name);
      const { env = {}, withheld = [] } = await provision("create", name, "provision").up(declaration) ?? {};
      return Object.freeze({ ...scope.record(name), env, withheld });
    },
    /** Every store the capability set allows by name, and every declared one it allows through a wildcard, sorted. */
    async list(options2) {
      scope.checkOptions("list", null, options2);
      return Object.freeze(scope.names().map(scope.record));
    },
    /** What the capability file and the declarations say about one volume. It runs nothing, so it cannot say whether the store is provisioned. */
    async inspect(name, options2) {
      scope.checkName("inspect", name);
      scope.checkOptions("inspect", name, options2);
      return scope.record(name);
    },
    /**
     * Release the store, through the provider's `down`, which may delete its data and
     * succeeds when there is nothing to release. The capability file does not change.
     */
    async remove(name, options2) {
      scope.checkName("remove", name);
      scope.checkOptions("remove", name, options2);
      const declaration = scope.checkDeclared("remove", name);
      await provision("remove", name, "release").down(declaration);
    }
  });
}
async function attachVolume(scope, name) {
  const { checkName, checkDeclared, checkWorld, checkPolicy } = scopeOf(scope);
  checkName("attach", name);
  checkDeclared("attach", name);
  checkWorld("attach", name, true);
  checkPolicy("attach", name);
  throw refused("attach", name, "capabilities.host-effects", `a guest cannot reach volume ${name} yet: that needs host effects (${HOST_EFFECTS.join(", ")}), which this version does not have`, { dependsOn: HOST_EFFECTS });
}
function refusalRecord(error) {
  if (!(error instanceof PrismError) || error.details?.module !== "volumes") return null;
  return Object.freeze({ name: error.name, code: error.code, check: error.check, message: error.message, details: error.details });
}
var HOST_EFFECTS, KIND2, STORE_CHECK, PROVIDER_CHECK, FOLDER_CHECK, STORE, STORE_EFFECT, GUEST, FOLDER_KEY, ROOTED, isObject4, isHostPath, hostFolder;
var init_volumes = __esm({
  "vendor/prism-code/src/volumes.mjs"() {
    init_capabilities();
    init_errors();
    HOST_EFFECTS = Object.freeze(["#216", "#217"]);
    KIND2 = "key-value-stores";
    STORE_CHECK = `capabilities.${KIND2}`;
    PROVIDER_CHECK = "capabilities.providers";
    FOLDER_CHECK = "capabilities.host-folder";
    STORE = /^[a-z0-9][a-z0-9_-]*$/;
    STORE_EFFECT = "unknown";
    GUEST = Object.freeze({ access: false, dependsOn: HOST_EFFECTS });
    FOLDER_KEY = /^(?:binds?|device|dir|directory|folder|hostpath|mounts?|mountpoint|path|source|src)$/;
    ROOTED = /^(?:[/\\~]|\.{1,2}(?:[/\\]|$)|[a-z]:[/\\]|file:)/i;
    isObject4 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    isHostPath = (text) => ROOTED.test(text) || /[/\\]/.test(text) && !/^[^/\\]*=/.test(text) && !/^[a-z][a-z0-9+.-]*:\/\//.test(text);
    hostFolder = (verb, volume, what) => refused(verb, volume, FOLDER_CHECK, `${what} a host folder, and a volume is a declared store: a host folder would escape what was verified`);
  }
});

// vendor/prism-code/src/containers.mjs
function volumeNames(volumes) {
  if (volumes === void 0) return [];
  if (!Array.isArray(volumes) || !volumes.every((name) => typeof name === "string")) fail("container.option", "volumes must be an array of volume names");
  return [...new Set(volumes)];
}
async function attachAll(scope, names) {
  let first = null;
  const rows = [];
  for (const name of names) {
    try {
      await attachVolume(scope, name);
      rows.push({ name, attached: true, refusal: null });
    } catch (error) {
      const refusal = refusalRecord(error);
      if (refusal === null) throw error;
      first ??= error;
      rows.push({ name, attached: false, refusal: structuredClone(refusal) });
    }
  }
  return { error: first, rows };
}
function inputBytes(input) {
  if (typeof input === "string") return new TextEncoder().encode(input);
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  return fail("container.input", "a container takes one input: a string or bytes");
}
function encodeOutput(bytes) {
  try {
    return { encoding: "utf-8", data: utf8.decode(bytes) };
  } catch {
    return { encoding: "hex", data: hex2(bytes) };
  }
}
function decodeOutput(output) {
  if (output === null) return null;
  if (output.encoding === "utf-8") return new TextEncoder().encode(output.data);
  return Uint8Array.from(output.data.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}
function errorSummary(error) {
  const summary = { name: error?.name ?? "Error", code: error?.code ?? null, message: String(error?.message ?? error) };
  if (error?.check !== void 0) summary.check = error.check;
  if (error?.diagnostic !== void 0) summary.diagnostic = error.diagnostic;
  return summary;
}
function unverifiedWarning(verdict, error) {
  if (verdict === null) return `no verdict (${error.check ?? error.code}: ${error.message}); running it unverified`;
  const failed = verdict.reasons.filter((r) => r.check !== "policy.level").map((r) => r.check).join(", ") || "policy.level";
  return `the holo failed check (${verdict.level}, policy ${verdict.policy.name} requires ${verdict.policy.minimum}): ${failed}; running it unverified`;
}
async function judge(app, policy2) {
  try {
    const members = typeof policy2 === "function" ? await policy2() : policy2;
    const blocked = app.archive?.bytes ? attestationBlocker(app.archive.bytes) : null;
    if (blocked) throw blocked;
    const verdict = await app.experimental_verify(members ?? void 0);
    return { verdict, error: errorFromVerdict(verdict, ASSURANCE.RANK) };
  } catch (error) {
    if (error instanceof PrismError) return { verdict: null, error };
    return { verdict: null, error: new VerificationError(error?.message ?? String(error), { check: "verify.input", cause: error }) };
  }
}
function memoryContainerStore() {
  const records = /* @__PURE__ */ new Map();
  return Object.freeze({
    put: async (record) => void records.set(record.id, structuredClone(record)),
    get: async (id) => structuredClone(records.get(id)),
    find: async (prefix) => [...records.keys()].filter((id) => id.startsWith(prefix)),
    remove: async (id) => void records.delete(id)
  });
}
function createContainers({ load: load3, store = memoryContainerStore(), warn = (message) => console.warn(`prism-code: ${message}`), onEvent = null, volumes: volumeScope = {} }) {
  if (onEvent !== null && typeof onEvent !== "function") fail("container.option", "onEvent must be a function, or null");
  const live = /* @__PURE__ */ new Map();
  const forget = (id) => live.delete(id);
  const emit = (action, record) => {
    if (onEvent === null) return;
    try {
      onEvent({ action, id: record.id, image: record.image.digest, exitCode: record.state.exitCode });
    } catch {
    }
  };
  async function create(image, input, options = {}) {
    const { policy: policy2, allowUnverified = false, rm = false, volumes, ...loadOptions } = options;
    if (typeof allowUnverified !== "boolean") fail("container.option", "allowUnverified must be true or false");
    const bytes = inputBytes(input).slice();
    const names = volumeNames(volumes);
    const app = typeof image?.dispatch === "function" ? image : await load3(image, { ...loadOptions, allowUnverified });
    const fingerprint = app.identities?.archiveFingerprint;
    const record = {
      schema: CONTAINER_SCHEMA,
      id: hex2(crypto.getRandomValues(new Uint8Array(32))),
      image: { name: app.name ?? null, kind: app.kind ?? null, digest: fingerprint ? `blake3:${fingerprint}` : null },
      created: (/* @__PURE__ */ new Date()).toISOString(),
      rm,
      allowUnverified,
      // Each volume asked for, and the typed refusal that keeps it from the guest (#445).
      volumes: (await attachAll(volumeScope, names)).rows,
      state: { status: "created", exitCode: null, error: null, startedAt: null, finishedAt: null },
      verdict: null,
      // Set when a start ran past a refusing check under allowUnverified: when, why, and the warning given.
      unverified: null,
      output: null
    };
    await store.put(record);
    const container = new Container({ record, app, input: bytes, policy: policy2, allowUnverified, store, warn, forget, emit, volumeScope });
    live.set(record.id, container);
    emit("create", record);
    return container;
  }
  async function run(image, input, options) {
    const container = await create(image, input, options);
    return container.start();
  }
  async function get(id) {
    const ids = typeof id === "string" && HEX_ID.test(id) ? await store.find(id) : [];
    if (ids.length === 0) fail("container.missing", `no such container: ${id}`);
    if (ids.length > 1) fail("container.ambiguous", `${id} names ${ids.length} containers; give more of the id`);
    const record = await store.get(ids[0]);
    if (record === void 0) {
      forget(ids[0]);
      fail("container.missing", `no such container: ${id}`);
    }
    const known = live.get(ids[0]);
    if (known) return known[REFRESH](record);
    const container = new Container({ record, store, warn, forget, emit, volumeScope });
    live.set(ids[0], container);
    return container;
  }
  async function list(options = {}) {
    const { all = false, ...rest } = options;
    if (Object.keys(rest).length > 0) fail("container.option", `containers.list has no option ${Object.keys(rest).join(", ")}; it takes all`);
    if (typeof all !== "boolean") fail("container.option", "containers.list option all must be true or false");
    const found = await Promise.all((await store.find("")).map((id) => get(id)));
    const records = await Promise.all(found.map(async (container) => [container, await container.inspect()]));
    return records.filter(([, record]) => all || record.state.status === "running").sort(([, a], [, b]) => a.created < b.created ? -1 : a.created > b.created ? 1 : a.id < b.id ? -1 : 1).map(([container]) => container);
  }
  async function prune(options = {}) {
    const { until, ...rest } = options;
    if (Object.keys(rest).length > 0) fail("container.option", `containers.prune has no option ${Object.keys(rest).join(", ")}; it takes until`);
    if (until !== void 0 && !Number.isFinite(until)) fail("container.option", "containers.prune option until must be milliseconds since the epoch");
    const containersDeleted = [];
    let spaceReclaimed = 0;
    for (const container of await list({ all: true })) {
      const record = await container.inspect();
      if (record.state.status !== "exited") continue;
      if (until !== void 0 && Date.parse(record.state.finishedAt) >= until) continue;
      try {
        await container.remove();
      } catch (error) {
        if (error?.code === "container.running") continue;
        throw error;
      }
      containersDeleted.push(record.id);
      spaceReclaimed += utf8Encoder.encode(JSON.stringify(record)).length;
    }
    return { containersDeleted, spaceReclaimed };
  }
  async function dispatch(image, input, options = {}) {
    const container = await run(image, input, { rm: true, ...options });
    if (container.error !== null) throw container.error;
    return container.output ?? new Uint8Array(0);
  }
  return Object.freeze({
    run,
    create,
    dispatch,
    get,
    list,
    prune,
    start: async (id) => (await get(id)).start(),
    logs: async (id, options) => (await get(id)).logs(options),
    inspect: async (id) => (await get(id)).inspect(),
    remove: async (id) => (await get(id)).remove()
  });
}
var CONTAINER_SCHEMA, REFRESH, utf8, HEX_ID, hex2, Container, utf8Encoder;
var init_containers = __esm({
  "vendor/prism-code/src/containers.mjs"() {
    init_errors();
    init_verify2();
    init_verify();
    init_volumes();
    CONTAINER_SCHEMA = "prism/container/1";
    REFRESH = Symbol("refresh");
    utf8 = new TextDecoder("utf-8", { fatal: true });
    HEX_ID = /^[0-9a-f]{1,64}$/;
    hex2 = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    Container = class {
      #record;
      #app;
      #input;
      #policy;
      #allowUnverified;
      #store;
      #warn;
      #forget;
      #emit;
      #volumeScope;
      #output;
      #error = null;
      #inFlight = null;
      #removed = false;
      constructor({ record, app = null, input = null, policy: policy2, allowUnverified = false, store, warn, forget, emit, volumeScope = {} }) {
        this.#record = record;
        this.#app = app;
        this.#input = input;
        this.#policy = policy2;
        this.#allowUnverified = allowUnverified;
        this.#store = store;
        this.#warn = warn;
        this.#forget = forget;
        this.#emit = emit;
        this.#volumeScope = volumeScope;
        this.#output = decodeOutput(record.output);
      }
      get id() {
        return this.#record.id;
      }
      /** `created`, `running` or `exited`. */
      get status() {
        return this.#record.state.status;
      }
      /** The exit code once exited, otherwise null. */
      get exitCode() {
        return this.#record.state.exitCode;
      }
      /** The bytes the guest returned, or null when it returned none. */
      get output() {
        return this.#output;
      }
      /** The typed error that ended this run, or null. A container read back from a store has the summary in `inspect()` instead. */
      get error() {
        return this.#error;
      }
      /** The output the guest returned, as the container tool's `logs` serves it: from the record, so a container read back from its store has it too. Empty before any run. */
      async logs(options) {
        if (options !== void 0 && (options === null || typeof options !== "object" || Object.keys(options).length > 0)) fail("container.option", "logs takes no options: a run returns one output, kept on the record");
        if (this.#removed) fail("container.missing", `no such container: ${this.id}`);
        return decodeOutput(this.#record.output) ?? new Uint8Array(0);
      }
      /**
       * Take the record another client wrote to the shared store, so a long-lived client
       * sees what others did. A run in this process is the writer of its own record and
       * keeps it.
       */
      [REFRESH](record) {
        if (this.#inFlight === null && !this.#removed) {
          this.#record = record;
          this.#output = decodeOutput(record.output);
          if (record.state.status !== "exited" || record.state.error === null) this.#error = null;
        }
        return this;
      }
      /** The output as text, or null when the guest returned none. */
      text() {
        return this.#output === null ? null : new TextDecoder().decode(this.#output);
      }
      /**
       * Run the holo, and resolve to this container once it has exited. A second
       * call while it runs joins that run; a call after it exited runs it again
       * from the same input, as the container tool's `start` does. A failure of the run is the
       * exit code, never a rejection.
       */
      start() {
        this.#inFlight ??= this.#run().finally(() => {
          this.#inFlight = null;
        });
        return this.#inFlight;
      }
      async #run() {
        if (this.#removed) fail("container.missing", `no such container: ${this.id}`);
        if (this.#app === null) fail("container.state", `container ${this.id} was read back from its store, which does not keep its input; run the holo again instead`);
        if ((this.#record.volumes ?? []).length > 0) {
          const attached = await attachAll(this.#volumeScope, this.#record.volumes.map((row) => row.name));
          this.#record.volumes = attached.rows;
          if (attached.error !== null) return this.#exit({ error: attached.error, startedAt: null });
        }
        const { verdict, error } = await judge(this.#app, this.#policy);
        this.#record.verdict = verdict;
        this.#record.unverified = null;
        if (error !== null) {
          if (!this.#allowUnverified) return this.#exit({ error, startedAt: null });
          const warning = unverifiedWarning(verdict, error);
          this.#record.unverified = { at: (/* @__PURE__ */ new Date()).toISOString(), warning, code: error.code ?? null, check: error.check ?? null };
          this.#warn(warning);
        }
        const startedAt = (/* @__PURE__ */ new Date()).toISOString();
        this.#record.state = { status: "running", exitCode: null, error: null, startedAt, finishedAt: null };
        this.#record.output = null;
        this.#output = null;
        this.#error = null;
        await this.#store.put(this.#record);
        this.#emit("start", this.#record);
        let output;
        try {
          output = await this.#app.dispatch(this.#input);
        } catch (thrown) {
          return this.#exit({ error: thrown, startedAt });
        }
        return this.#exit({ error: null, startedAt, output });
      }
      async #exit({ error, startedAt, output = null }) {
        this.#error = error;
        this.#output = output;
        this.#record.state = {
          status: "exited",
          exitCode: exitCodeFor(error),
          error: error === null ? null : errorSummary(error),
          startedAt,
          finishedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        this.#record.output = output === null ? null : encodeOutput(output);
        this.#emit("die", this.#record);
        if (this.#record.rm) await this.#drop();
        else await this.#store.put(this.#record);
        return this;
      }
      async #drop() {
        await this.#store.remove(this.id);
        this.#removed = true;
        this.#forget(this.id);
        this.#emit("destroy", this.#record);
      }
      /**
       * The record: state, exit code, image digest, verdict and output. Rejects
       * with `container.missing` once the container is removed; what you hold
       * keeps `status`, `exitCode`, `error` and `output`.
       */
      async inspect() {
        if (this.#removed) fail("container.missing", `no such container: ${this.id}`);
        return structuredClone(this.#record);
      }
      /** Remove the container and its record. A running container is refused, as a container tool refuses it without `--force`. */
      async remove() {
        if (this.#removed) fail("container.missing", `no such container: ${this.id}`);
        if (this.#inFlight !== null) fail("container.running", `container ${this.id} is running and cannot be removed`);
        await this.#drop();
      }
    };
    utf8Encoder = new TextEncoder();
  }
});

// vendor/prism-code/src/networks.mjs
function parseEntry(entry) {
  const [scheme, rest] = entry.split("://");
  const colon = rest.indexOf(":");
  return colon < 0 ? { scheme, host: rest, port: null } : { scheme, host: rest.slice(0, colon), port: rest.slice(colon + 1) };
}
function hostWithin(inner, outer) {
  if (outer === "*") return true;
  if (outer.startsWith("*.")) return inner !== "*" && inner.endsWith(outer.slice(1));
  return inner === outer;
}
function portWithin(inner, outer) {
  if (outer.port === "*") return true;
  if (inner.port === "*") return false;
  if (inner.scheme === "*") return inner.port === outer.port;
  return portOf(inner) === (outer.port ?? DEFAULT_PORTS2[inner.scheme] ?? "");
}
function entryWithin(innerEntry, outerEntry) {
  const inner = parseEntry(innerEntry);
  const outer = parseEntry(outerEntry);
  return (outer.scheme === "*" || outer.scheme === inner.scheme) && hostWithin(inner.host, outer.host) && portWithin(inner, outer);
}
function entriesOverlap(oneEntry, otherEntry) {
  const one2 = parseEntry(oneEntry);
  const other = parseEntry(otherEntry);
  if (one2.scheme !== "*" && other.scheme !== "*" && one2.scheme !== other.scheme) return false;
  if (!hostWithin(one2.host, other.host) && !hostWithin(other.host, one2.host)) return false;
  if (one2.port === "*" || other.port === "*" || one2.scheme === "*" || other.scheme === "*") return true;
  return portOf(one2) === portOf(other);
}
function refuse(verb, network, resource, outside, why, details = {}) {
  throw new CapabilityDeniedError(`network ${network} cannot ${verb === "create" ? "be created" : "be connected"}: ${why}`, {
    check: `capabilities.${KIND3}`,
    details: { kind: KIND3, resource, set: network, network, verb, outside, ...details }
  });
}
function createNetworks({ store, policy: policy2 = {} } = {}) {
  if (typeof store?.read !== "function") fail("networks.store", "prism.networks needs a store with read(), which holds the capability file");
  if (policy2 === null || typeof policy2 !== "object") fail("networks.option", "policy must be an object");
  const { effects = null, capabilities: capabilities2 = null } = policy2;
  if (effects !== null && !(Array.isArray(effects) && effects.every((effect) => typeof effect === "string"))) fail("networks.option", "policy.effects must be an array of effect names");
  const ceiling = parseCapabilities({ schema: CAPABILITIES_SCHEMA, sets: { [DEFAULT_SET]: capabilities2 ?? {} } }).sets[DEFAULT_SET];
  const read = async () => {
    const source = await store.read();
    return source === null || source === void 0 ? null : parseCapabilities(source);
  };
  const write = async (file) => {
    if (typeof store.write !== "function") fail("networks.store", "the store has no write(), so the capability file cannot change");
    await store.write(`${JSON.stringify(file, null, 2)}
`);
  };
  const found = async (name) => {
    const file = await read();
    const set = file !== null && Object.hasOwn(file.sets, name) ? file.sets[name] : null;
    if (set === null || !isNetwork(set)) fail("networks.not-found", `no network named ${JSON.stringify(name)}`);
    return { file, set };
  };
  const assertWithinPolicy = (verb, name, set) => {
    const allow2 = set[ALLOW] ?? [];
    if (allow2.length === 0) return;
    if (effects !== null && !effects.includes("socket")) {
      refuse(verb, name, allow2[0], "policy", "the active policy does not allow the socket effect, so it allows no outbound host", { rule: "policy.effects" });
    }
    for (const entry of allow2) {
      if (!(ceiling[ALLOW] ?? []).some((outer) => entryWithin(entry, outer))) {
        refuse(verb, name, entry, "policy", `${entry} is outside the outbound hosts the active policy allows`, { rule: "policy.capabilities" });
      }
      for (const denied of ceiling[DENY] ?? []) {
        if (entriesOverlap(entry, denied) && !(set[DENY] ?? []).some((own) => entryWithin(denied, own))) {
          refuse(verb, name, entry, "policy", `${entry} reaches ${denied}, which the active policy denies`, { rule: "policy.capabilities" });
        }
      }
    }
  };
  const assertWithinWorld = (name, set, container) => {
    const allow2 = set[ALLOW] ?? [];
    if (allow2.length === 0) return;
    const world = container?.world ?? null;
    const declared = Array.isArray(world?.imports) && world.imports.some((entry) => entry?.capability === KIND3);
    if (!declared) {
      const contract = world?.contract ?? null;
      refuse("connect", name, allow2[0], "world", `the world ${contract ?? "of this image"} imports no ${KIND3}, so it cannot be granted any`, { contract });
    }
  };
  const unavailable2 = (verb, network) => fail("networks.unavailable", `prism.networks.${verb} needs host effects (${DEPENDS_ON.join(", ")}), which this version does not have. Nothing changed, and no traffic can flow on network ${network}.`, {
    verb,
    network,
    dependsOn: DEPENDS_ON
  });
  return Object.freeze({
    /** Add a grant to the capability file. It grants only `hosts`, and refuses any outside the policy. The container tool's `create` makes a virtual network. */
    async create(name, options) {
      if (typeof name !== "string") fail("capabilities.invalid", "a network name is a string");
      const { hosts = [], deny, ...rest } = options ?? {};
      const unknown = Object.keys(rest);
      if (unknown.length > 0) fail("networks.option", `prism.networks.create takes hosts and deny, not ${unknown.join(", ")}`);
      const sets = (await read())?.sets ?? { [DEFAULT_SET]: {} };
      const existing = Object.hasOwn(sets, name) ? sets[name] : {};
      if (isNetwork(existing)) fail("networks.exists", `a network named ${name} already exists`);
      const grant = { ...existing, [ALLOW]: hosts, ...deny === void 0 ? {} : { [DENY]: deny } };
      const next = parseCapabilities({ schema: CAPABILITIES_SCHEMA, sets: { ...sets, [name]: grant } });
      assertWithinPolicy("create", name, next.sets[name]);
      await write(next);
      return describe(name, next.sets[name]);
    },
    /** Every grant in the capability file, by name. The container tool's `list` also shows its predefined networks; here there are none. */
    async list() {
      const file = await read();
      if (file === null) return Object.freeze([]);
      const names = Object.keys(file.sets).filter((name) => isNetwork(file.sets[name])).sort();
      return Object.freeze(names.map((name) => describe(name, file.sets[name])));
    },
    /** One grant. The container tool's `inspect` reports subnets and containers; here a grant has hosts and neither of those. */
    async inspect(name) {
      const { set } = await found(name);
      return describe(name, set);
    },
    /** Remove a grant's outbound hosts, and the set once nothing else is in it. Removing only narrows, so it needs no policy check. */
    async remove(name) {
      const { file, set } = await found(name);
      if (name === DEFAULT_SET) fail("networks.protected", `a capability file must have a ${DEFAULT_SET} set, so it cannot be removed`);
      const { [ALLOW]: _allow, [DENY]: _deny, ...others } = set;
      const { [name]: _set, ...sets } = file.sets;
      await write(parseCapabilities({ schema: CAPABILITIES_SCHEMA, sets: Object.keys(others).length === 0 ? sets : { ...file.sets, [name]: others } }));
    },
    /** Refuse what is outside the policy or the image's world, then raise `networks.unavailable`. The container tool's `connect` joins a running container to a network. */
    async connect(name, container) {
      const { set } = await found(name);
      assertWithinPolicy("connect", name, set);
      assertWithinWorld(name, set, container);
      unavailable2("connect", name);
    },
    /** Raise `networks.unavailable`: no connection can exist to undo. The container tool's `disconnect` removes a container from a network. */
    async disconnect(name, _container) {
      await found(name);
      unavailable2("disconnect", name);
    }
  });
}
var KIND3, ALLOW, DENY, DEPENDS_ON, DEFAULT_PORTS2, isNetwork, portOf, describe;
var init_networks = __esm({
  "vendor/prism-code/src/networks.mjs"() {
    init_capabilities();
    init_errors();
    KIND3 = "outbound-hosts";
    ALLOW = `allow-${KIND3}`;
    DENY = `deny-${KIND3}`;
    DEPENDS_ON = Object.freeze(["#216", "#217"]);
    DEFAULT_PORTS2 = Object.freeze({ http: "80", https: "443", ws: "80", wss: "443" });
    isNetwork = (set) => Object.hasOwn(set, ALLOW) || Object.hasOwn(set, DENY);
    portOf = (entry) => entry.port ?? DEFAULT_PORTS2[entry.scheme] ?? "";
    describe = (name, set) => Object.freeze({
      name,
      allow: Object.freeze([...set[ALLOW] ?? []]),
      deny: Object.freeze([...set[DENY] ?? []]),
      // A grant is not traffic. Stated on every view, so a listing never reads as a working network.
      traffic: false,
      dependsOn: DEPENDS_ON
    });
  }
});

// vendor/prism-code/src/vendor/spec/assurance-levels.mjs
var freeze, ASSURANCE2;
var init_assurance_levels = __esm({
  "vendor/prism-code/src/vendor/spec/assurance-levels.mjs"() {
    freeze = Object.freeze;
    ASSURANCE2 = freeze({
      LEVELS: freeze(["P0", "P1", "P2", "P3"]),
      RANK: freeze({ P0: 0, P1: 1, P2: 2, P3: 3 }),
      /** The short name printed beside each level. */
      NAMES: freeze({
        P0: "unverified",
        P1: "provenance",
        P2: "proof checked",
        P3: "proof, replay and world"
      }),
      /**
       * The evidence each level adds to the level below it. Every item must be
       * present and valid. `integrity` is the archive footer and every section
       * fingerprint; `world` is the declared world within the granted capabilities.
       */
      ADDS: freeze({
        P0: freeze([]),
        P1: freeze(["integrity", "provenance"]),
        P2: freeze(["proof"]),
        P3: freeze(["replay", "world"])
      }),
      /** The predicate type whose statement carries each kind of attested evidence. */
      PREDICATES: freeze({
        provenance: "https://slsa.dev/provenance/v1",
        proof: "https://uor.foundation/prism/proof/v1",
        replay: "https://uor.foundation/prism/replay/v1"
      }),
      /**
       * Claims reported beside the level, never rungs on it: each is on its own axis, and a policy requires it by name
       * (`require`), independent of `minimum`. Each is granted only by the check run again on the verifier's machine,
       * never from a record the holo carries. `reproved`: Lean's kernel accepted, just now, a proof of every theorem the
       * holo's snapshot states, within its declared axioms. `sources`: LexLean, run on the holo's sources, gave the
       * holo's snapshot.
       */
      CLAIMS: freeze(["reproved", "sources"]),
      CLAIM_NAMES: freeze({ reproved: "re-proved by the kernel", sources: "sources give the snapshot" }),
      /** The predicate type of the statement a claim's check reads: the kernel-proof statement a `reprove` re-checks. */
      CLAIM_PREDICATES: freeze({ reproved: "https://uor.foundation/prism/kernel-proof/v1" }),
      /** The default policy: this level or above, and the declared world within the granted capabilities. */
      DEFAULT_MINIMUM: "P2",
      DEFAULT_POLICY: "default",
      /** Exit codes of `prism check`. NO_VERDICT means no verdict was reached and none is printed. */
      EXIT: freeze({ PASSED: 0, FAILED: 1, NO_VERDICT: 2 }),
      /** The `schema` member of a verdict, and its JSON Schema. */
      VERDICT: "prism/verdict/1",
      VERDICT_SCHEMA: "schemas/verdict/verdict-v1.schema.json"
    });
  }
});

// vendor/prism-code/src/vendor/spec/constants.mjs
var constants_exports = {};
__export(constants_exports, {
  APP_MANIFEST: () => APP_MANIFEST,
  ASSURANCE: () => ASSURANCE2,
  ATTESTATION: () => ATTESTATION,
  ATTESTATION_BUNDLE: () => ATTESTATION_BUNDLE,
  BODY_OFFSET: () => BODY_OFFSET,
  CAPABILITY_SET: () => CAPABILITY_SET,
  CORE_WASM: () => CORE_WASM,
  CORE_WASM_CHECKPOINT: () => CORE_WASM_CHECKPOINT,
  CORE_WASM_SESSION: () => CORE_WASM_SESSION,
  EXTENSION: () => EXTENSION,
  FLAGS: () => FLAGS,
  FOOTER_LENGTH: () => FOOTER_LENGTH2,
  FORMAT_REVISION: () => FORMAT_REVISION2,
  FORMAT_REVISIONS: () => FORMAT_REVISIONS2,
  HEADER_LENGTH: () => HEADER_LENGTH2,
  HOLOVIEW: () => HOLOVIEW,
  HOLO_V5: () => HOLO_V5,
  HOLO_V6: () => HOLO_V6,
  LABEL_LENGTH: () => LABEL_LENGTH2,
  LABEL_PREFIX: () => LABEL_PREFIX,
  MAGIC: () => MAGIC4,
  OCI: () => OCI,
  PHYSICAL_VERSION: () => PHYSICAL_VERSION,
  POLICY: () => POLICY,
  PROVENANCE: () => PROVENANCE,
  SECTION_COUNT: () => SECTION_COUNT,
  SECTION_KIND: () => SECTION_KIND,
  SECTION_ORDER: () => SECTION_ORDER,
  TABLE_ENTRY_LENGTH: () => TABLE_ENTRY_LENGTH2,
  WORLDS: () => WORLDS
});
var freeze2, FORMAT_REVISION2, MAGIC4, PHYSICAL_VERSION, FLAGS, HEADER_LENGTH2, TABLE_ENTRY_LENGTH2, SECTION_COUNT, BODY_OFFSET, FOOTER_LENGTH2, SECTION_KIND, SECTION_ORDER, LABEL_PREFIX, LABEL_LENGTH2, APP_MANIFEST, CAPABILITY_SET, EXTENSION, CORE_WASM, CORE_WASM_SESSION, CORE_WASM_CHECKPOINT, WORLDS, HOLOVIEW, ATTESTATION, ATTESTATION_BUNDLE, OCI, FORMAT_REVISIONS2, HOLO_V5, HOLO_V6, PROVENANCE, POLICY;
var init_constants = __esm({
  "vendor/prism-code/src/vendor/spec/constants.mjs"() {
    init_assurance_levels();
    freeze2 = Object.freeze;
    FORMAT_REVISION2 = "2026-10-23";
    MAGIC4 = "HOLO";
    PHYSICAL_VERSION = 4;
    FLAGS = 0;
    HEADER_LENGTH2 = 10;
    TABLE_ENTRY_LENGTH2 = 24;
    SECTION_COUNT = 8;
    BODY_OFFSET = 202;
    FOOTER_LENGTH2 = 32;
    SECTION_KIND = freeze2({ APP_MANIFEST: 15, METADATA: 8, EXTENSION: 14, CONTENT_BLOB: 16 });
    SECTION_ORDER = freeze2([15, 8, 14, 14, 16, 16, 16, 16]);
    LABEL_PREFIX = "blake3:";
    LABEL_LENGTH2 = 71;
    APP_MANIFEST = freeze2({
      URI: "https://hologram.foundation/realization/app-manifest",
      LENGTH: 356,
      PREFIX_LENGTH: 57,
      SUFFIX_LENGTH: 86,
      /** `wireManifestPrefix`: the URI, NUL, u32 3. */
      PREFIX_HEX: "68747470733a2f2f686f6c6f6772616d2e666f756e646174696f6e2f7265616c697a6174696f6e2f6170702d6d616e69666573740003000000",
      /** `wireManifestSuffix`. */
      SUFFIX_HEX: "5200000000000000020000000008000000686f6c6f5f72756e1a000000686f6c6f6772616d3a67756573742f636f72652d7761736d4031030a000000696e6465782e68746d6c08000000706f727461626c6500000000",
      /** The order of the three labels. */
      LABELS: freeze2(["capability-set", "guest", "view"])
    });
    CAPABILITY_SET = freeze2({
      URI: "https://hologram.foundation/realization/capability-set",
      EMPTY_HEX: "68747470733a2f2f686f6c6f6772616d2e666f756e646174696f6e2f7265616c697a6174696f6e2f6361706162696c6974792d7365740000000000290000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"
    });
    EXTENSION = freeze2({
      APPLICATION_DIRECTORY: "https://hologram.foundation/extension/application-directory/v1",
      PRISMPM_MODEL: "https://uor.foundation/extension/prismpm-model/v1"
    });
    CORE_WASM = freeze2({
      CONTRACT: "hologram:guest/core-wasm@1",
      EXPORTS: freeze2(["holo_alloc", "holo_run", "memory"]),
      ALLOCATOR: "holo_alloc",
      ENTRY: "holo_run",
      WORLD: "worlds/core-wasm.wit"
    });
    CORE_WASM_SESSION = freeze2({
      CONTRACT: "hologram:guest/core-wasm@2",
      EXPORTS: freeze2(["holo_alloc", "holo_step", "memory"]),
      ALLOCATOR: "holo_alloc",
      ENTRY: "holo_step",
      WORLD: "worlds/core-wasm-2.wit"
    });
    CORE_WASM_CHECKPOINT = freeze2({
      CONTRACT: "hologram:guest/core-wasm@3",
      EXPORTS: freeze2(["holo_alloc", "holo_restore", "holo_state", "holo_step", "memory"]),
      ALLOCATOR: "holo_alloc",
      ENTRY: "holo_step",
      STATE: "holo_state",
      RESTORE: "holo_restore",
      WORLD: "worlds/core-wasm-3.wit"
    });
    WORLDS = freeze2({
      [CORE_WASM.CONTRACT]: freeze2({
        version: 1,
        package: "hologram:guest@1.0.0",
        world: "core-wasm",
        file: CORE_WASM.WORLD,
        digest: freeze2({
          blake3: "0774a8ecbfa945a427712ee7d7ad406195b2d07492ceae15cca0067276c9ced8",
          sha256: "a566c87a359cadf98f652747f1b3574aa307ff5f652a190c6d99c350db9cf369"
        }),
        imports: freeze2([]),
        exports: freeze2([
          freeze2({ name: "holo_alloc", kind: "func", params: freeze2(["i32"]), results: freeze2(["i32"]) }),
          freeze2({ name: "holo_run", kind: "func", params: freeze2(["i32", "i32"]), results: freeze2(["i64"]) }),
          freeze2({ name: "memory", kind: "memory" })
        ])
      }),
      [CORE_WASM_SESSION.CONTRACT]: freeze2({
        version: 1,
        package: "hologram:guest@2.0.0",
        world: "core-wasm",
        file: CORE_WASM_SESSION.WORLD,
        digest: freeze2({
          blake3: "2e286db1e21243c244f807d7bbf21f158bac0f5c413d4e46007de7dbe9204a4d",
          sha256: "e5ee38e4f472f7616a291c83c17f272078cdf114e0106e39d71590aa1ac960f4"
        }),
        imports: freeze2([]),
        exports: freeze2([
          freeze2({ name: "holo_alloc", kind: "func", params: freeze2(["i32"]), results: freeze2(["i32"]) }),
          freeze2({ name: "holo_step", kind: "func", params: freeze2(["i32", "i32"]), results: freeze2(["i64"]) }),
          freeze2({ name: "memory", kind: "memory" })
        ])
      }),
      [CORE_WASM_CHECKPOINT.CONTRACT]: freeze2({
        version: 1,
        package: "hologram:guest@3.0.0",
        world: "core-wasm",
        file: CORE_WASM_CHECKPOINT.WORLD,
        digest: freeze2({
          blake3: "9f7f378fbcc5e1877352f1b0dcd5ed9d325eb9dab6b909ac07e0c8fde49357fa",
          sha256: "ff78688d4d0523ff98c8b4b9e9422abe5435242aaf97beae1dd10c06398a1c8c"
        }),
        imports: freeze2([]),
        exports: freeze2([
          freeze2({ name: "holo_alloc", kind: "func", params: freeze2(["i32"]), results: freeze2(["i32"]) }),
          freeze2({ name: "holo_restore", kind: "func", params: freeze2(["i32"]), results: freeze2(["i32"]) }),
          freeze2({ name: "holo_state", kind: "func", params: freeze2([]), results: freeze2(["i64"]) }),
          freeze2({ name: "holo_step", kind: "func", params: freeze2(["i32", "i32"]), results: freeze2(["i64"]) }),
          freeze2({ name: "memory", kind: "memory" })
        ])
      })
    });
    HOLOVIEW = freeze2({
      MAGIC: "HOLOVIEW",
      VERSION: 1,
      ENTRY: "index.html",
      MAX_FILES: 4096,
      MAX_PATH_BYTES: 1024,
      MAX_FILE_BYTES: 67108864,
      MAX_TOTAL_BYTES: 268435456
    });
    ATTESTATION = freeze2({
      STATEMENT_TYPE: "https://in-toto.io/Statement/v1",
      DSSE_PAYLOAD_TYPE: "application/vnd.in-toto+json",
      /** The subject name of the OCI manifest in a registry-facing statement. */
      OCI_MANIFEST_SUBJECT: "oci-manifest",
      STATEMENT_SCHEMA: "schemas/attestation/statement.schema.json",
      ENVELOPE_SCHEMA: "schemas/attestation/dsse-envelope.schema.json"
    });
    ATTESTATION_BUNDLE = freeze2({
      EXTENSION: "https://uor.foundation/extension/attestation-bundle/v1",
      SECTION_KIND: 14,
      MEDIA_TYPE: "application/vnd.dev.sigstore.bundle.v0.3+json",
      /** Each bundle line ends with this byte, LF. */
      LINE_TERMINATOR: 10,
      SCHEMA: "schemas/attestation/sigstore-bundle.schema.json",
      /** The second predicate Prism stores beside `PROOF_PREDICATE_TYPE` (#268). */
      PROVENANCE_PREDICATE_TYPE: "https://slsa.dev/provenance/v1",
      /** Annotations on each bundle when pushed as an OCI referrer. */
      OCI_ANNOTATIONS: freeze2({
        CONTENT: "dev.sigstore.bundle.content",
        PREDICATE_TYPE: "dev.sigstore.bundle.predicateType"
      }),
      OCI_CONTENT: "dsse-envelope"
    });
    OCI = freeze2({
      /** The artifact type of the manifest and the media type of its one layer, the whole `.holo` file. */
      HOLO_MEDIA_TYPE: "application/vnd.uor.prism.holo.v1",
      /** Every manifest's `org.opencontainers.image.created`. Fixed, so no clock enters the digest. */
      CREATED: "1970-01-01T00:00:00Z",
      ANNOTATIONS: freeze2({
        /** On the manifest: `blake3:<footer>`, the archive fingerprint. */
        FINGERPRINT: "foundation.uor.prism.holo.fingerprint",
        /** On the manifest: `application_kappa`, the identity that survives signing. */
        APPLICATION: "foundation.uor.prism.holo.application",
        /** On the layer: BLAKE3 of the same bytes as the layer's `sha256`. Not the footer. */
        BLAKE3: "foundation.uor.prism.digest.blake3"
      }),
      /** The tag a fingerprint is reachable through: this prefix and the 64 hex characters. */
      FINGERPRINT_TAG_PREFIX: "blake3-"
    });
    FORMAT_REVISIONS2 = freeze2({
      "2026-10-23": freeze2({
        /** The holo versions that carry this revision: v4 (Holo/1), v5 (UORC, ADR-017) and v6 (UORC sealed by BLAKE3, ADR-018). */
        holoVersions: freeze2([4, 5, 6]),
        physicalVersion: PHYSICAL_VERSION,
        flags: FLAGS,
        sectionOrder: SECTION_ORDER,
        appManifestUri: APP_MANIFEST.URI,
        extensions: freeze2([EXTENSION.APPLICATION_DIRECTORY, EXTENSION.PRISMPM_MODEL]),
        /** The guest contracts a holo of this revision may name, in its directory and its provenance. */
        coreWasmContracts: freeze2([CORE_WASM.CONTRACT]),
        holoviewVersion: HOLOVIEW.VERSION,
        sourceManifestVersion: 4,
        provenanceSchema: "prismpm/model-provenance/1",
        /** The application profiles SPEC section 3 packs into a holo. /3 is a library and /4 a browser declaration. */
        modelDocumentSchemas: freeze2([
          "prismpm/model-document/1",
          "prismpm/model-document/2",
          "prismpm/model-document/5",
          "prismpm/model-document/6"
        ])
      }),
      /**
       * 2026-10-23 and the session worlds (#629, HO-47): a holo may also name the
       * session or the checkpoint contract, whose wasm layer is entered at
       * `holo_step`, and pack the binary application document (#630). Every v5
       * archive of 2026-10-23 is an archive of this revision too; a reader names
       * the first revision an archive matches, so those keep their date.
       */
      "2026-11-18": freeze2({
        /** Holo v5 and v6 only: a v4 application manifest is a fixed 356-byte suffix naming @1 and holo_run. */
        holoVersions: freeze2([5, 6]),
        physicalVersion: PHYSICAL_VERSION,
        flags: FLAGS,
        sectionOrder: SECTION_ORDER,
        appManifestUri: APP_MANIFEST.URI,
        extensions: freeze2([EXTENSION.APPLICATION_DIRECTORY, EXTENSION.PRISMPM_MODEL]),
        coreWasmContracts: freeze2([CORE_WASM.CONTRACT, CORE_WASM_SESSION.CONTRACT, CORE_WASM_CHECKPOINT.CONTRACT]),
        holoviewVersion: HOLOVIEW.VERSION,
        sourceManifestVersion: 4,
        provenanceSchema: "prismpm/model-provenance/1",
        modelDocumentSchemas: freeze2([
          "prismpm/model-document/1",
          "prismpm/model-document/2",
          "prismpm/model-document/5",
          "prismpm/model-document/6",
          "prismpm/model-document/9"
        ])
      })
    });
    HOLO_V5 = freeze2({
      /** "UORC", format 2, profile 1, scope 0 (self-contained), representation 0 (raw). */
      MAGIC_HEX: "554f52430201",
      MANIFEST_SCHEMA: "prism/holo/5",
      PROVENANCE_SCHEMA: "prismpm/model-provenance/2",
      /** The objects in archive order; `attestations` follows only when the holo is signed. */
      ROLES: freeze2(["manifest", "source-manifest", "provenance", "capabilities", "guest", "view", "model"]),
      ROLE_ATTESTATIONS: "attestations",
      KAPPA_PREFIX: "sha256:"
    });
    HOLO_V6 = freeze2({
      /** "UORC", format 2, profile 2, scope 0 (self-contained), representation 0 (raw). */
      MAGIC_HEX: "554f52430202",
      MANIFEST_SCHEMA: "prism/holo/6",
      PROVENANCE_SCHEMA: "prismpm/model-provenance/3",
      /**
       * The provenance of a holo built with nothing compiled, whose guest is the evaluator guest with the model's
       * program: it names what built it, since such a build has none of the SDK image's crates, commits or manifests.
       * A holo with this provenance has the source manifest of `HOLO_SCHEMAS.EVALUATOR_SOURCE_MANIFEST`. A reader
       * accepts either provenance in a holo v6, and checks each document against its own schema.
       */
      EVALUATOR_PROVENANCE_SCHEMA: "prismpm/evaluator-provenance/1",
      ROLES: HOLO_V5.ROLES,
      /**
       * The optional objects after `model`, in this order, each present only when the manifest's `objects` rows list
       * it: the model's LexLean semantic snapshot, and its sources. The attestations object, when any statement is
       * present, comes after them, always last. A reader takes the layout from the manifest's rows, not the count.
       */
      OPTIONAL_ROLES: freeze2(["snapshot", "sources"]),
      ROLE_ATTESTATIONS: "attestations",
      KAPPA_PREFIX: "blake3:",
      /** The source manifest's row that names the snapshot; its sha256 must equal the snapshot object's. */
      SNAPSHOT_SOURCE_KIND: "lexlean-semantic-snapshot",
      /**
       * The sources object: a nested holo v6 container (same magic, BLAKE3 seal) whose object 0 is the canonical JSON
       * index `{ schema, files: [{ path, kappa, length }] }`, paths unique and sorted by their bytes, and whose objects
       * 1..n are the files' bytes in index order. Only the files that decide the model, as `PATHS` states them; a
       * project file outside them is left out by a writer and refused by a reader. An empty index is not a sources object.
       */
      SOURCES: freeze2({
        SCHEMA: "prism/model-sources/1",
        /** Exact paths and path patterns, forward-slashed: `**` is any number of path segments, `*` any part of one. */
        PATHS: freeze2(["prism.toml", "lexlean.toml", "lexlean.lock", "lakefile.toml", "lean-toolchain", "lake-manifest.json", "src/**/*.lex.tex", "language/**"])
      })
    });
    PROVENANCE = freeze2({
      /** The predicate type of the statement. Standard SLSA v1, not a Prism URI. */
      PREDICATE_TYPE: "https://slsa.dev/provenance/v1",
      /** The build type of a holo built by `prismpm build`. The URL names the document that defines the members below. */
      BUILD_TYPE: "https://uor.foundation/prism/holo-build/v1",
      /** JSON Schema of the predicate member of the statement. */
      SCHEMA: "schemas/attestation/provenance-v1.schema.json",
      /** `min` is the default and is always written; `max` is opt-in because it records build arguments. */
      MODES: freeze2({ MIN: "min", MAX: "max" }),
      DEFAULT_MODE: "min",
      /** The command line flags of `prismpm build`. `--no-provenance` is documented as unsafe. */
      FLAGS: freeze2({ MODE: "--provenance", DISABLE: "--no-provenance" }),
      /** The subjects of the statement: the four content blobs, in this order, with the build-manifest path that names each. */
      SUBJECTS: freeze2({
        GUEST: "core-wasm/<cargo_name with - as _>_core_wasm.wasm",
        VIEW: "view/hologram/view.holoview",
        MODEL: "model.prism.json",
        CAPABILITIES: "application/capability-request.bin"
      }),
      /** The `uri` of each resolved dependency row that is not an OCI reference, and the `mediaType` of the lock row. */
      DEPENDENCIES: freeze2({
        LOCK: "urn:prismpm:sdk-lock",
        STANDARDS_LOCK: "urn:prismpm:standards-lock",
        TOOLCHAIN: "urn:prismpm:toolchain:",
        GENERATOR: "urn:prismpm:generator:",
        LOCK_MEDIA_TYPES: freeze2({
          "prismpm/sdk-lock/2": "application/vnd.prismpm.sdk-lock.v2+json",
          "prismpm/sdk-lock/3": "application/vnd.prismpm.sdk-lock.v3+json"
        })
      }),
      /**
       * An unsigned statement is stored as a bundle whose envelope carries one
       * signature with an empty `sig` and whose verification material is an empty
       * `publicKey`. No verifier accepts it; `prism attest` replaces it.
       */
      UNSIGNED: freeze2({ SIGNATURE: "" })
    });
    POLICY = freeze2({
      INPUT: "prism/policy-input/1",
      INPUT_SCHEMA: "schemas/policy/policy-input-v1.schema.json",
      LANGUAGE: "rego",
      PACKAGE: "prism.policy",
      SHIPPED: freeze2({
        default: "policies/default.rego",
        "pure-only": "policies/pure-only.rego",
        "provenance-only": "policies/provenance-only.rego"
      })
    });
  }
});

// vendor/prism-code/src/lock.mjs
function sdkImageFromLock(lockText) {
  let image;
  try {
    image = JSON.parse(lockText).sdk_image;
  } catch {
    const match = /"sdk_image"\s*:\s*"([^"]*)"/.exec(lockText);
    image = match ? match[1] : void 0;
  }
  if (typeof image !== "string" || !SDK_IMAGE_PATTERN.test(image)) {
    fail("lock.image", "prismpm.lock does not select an immutable SDK image", { image });
  }
  return image;
}
var SDK_IMAGE_PATTERN;
var init_lock = __esm({
  "vendor/prism-code/src/lock.mjs"() {
    init_errors();
    SDK_IMAGE_PATTERN = /^[a-z0-9.-]+(:[0-9]{1,5})?\/[a-z0-9./_-]+@sha256:[0-9a-f]{64}$/;
  }
});

// vendor/prism-code/src/system.mjs
function allow(verb, options, names) {
  const prototype = options === null || typeof options !== "object" ? void 0 : Object.getPrototypeOf(options);
  if (prototype !== Object.prototype && prototype !== null) fail("system.option", `system.${verb} options must be a plain object`);
  const unknown = Object.keys(options).filter((name) => !names.includes(name));
  if (unknown.length > 0) fail("system.option", `system.${verb} has no option ${unknown.join(", ")}; it takes ${names.length === 0 ? "none" : names.join(", ")}`);
}
function instant(verb, name, value) {
  if (value === void 0) return void 0;
  const ms = value instanceof Date ? value.getTime() : typeof value === "string" ? Date.parse(value) : typeof value === "number" ? value : NaN;
  if (!Number.isFinite(ms)) fail("system.option", `system.${verb} option ${name} must be a Date, an ISO 8601 time or milliseconds`);
  return ms;
}
function createEventBus({ history = EVENT_HISTORY, now = () => Date.now() } = {}) {
  if (!Number.isSafeInteger(history) || history < 0) fail("system.option", "history must be a whole number of events");
  const kept = [];
  const streams = /* @__PURE__ */ new Set();
  let sequence = 0;
  function emit({ action, id, image = null, exitCode = null }) {
    if (!EVENT_ACTIONS.includes(action)) fail("system.event", `no container action ${JSON.stringify(action)}; one of ${EVENT_ACTIONS.join(", ")}`);
    const time = now();
    const event = Object.freeze({ schema: SYSTEM_EVENT_SCHEMA, sequence: ++sequence, type: "container", action, id, image, exitCode, time: new Date(time).toISOString(), timeMs: time });
    kept.push(event);
    if (kept.length > history) kept.shift();
    for (const stream of streams) stream.push(event);
    return event;
  }
  function subscribe({ since, until, signal } = {}) {
    const queue = since === void 0 ? [] : kept.filter((event) => event.timeMs >= since && (until === void 0 || event.timeMs <= until));
    let wake = null;
    let closed = false;
    const finish = () => {
      closed = true;
      streams.delete(stream);
      if (wake !== null) wake();
    };
    const stream = {
      push(event) {
        if (until !== void 0 && event.timeMs > until) return finish();
        queue.push(event);
        if (wake !== null) wake();
      }
    };
    if (until !== void 0 && until <= now()) closed = true;
    else streams.add(stream);
    signal?.addEventListener?.("abort", finish, { once: true });
    if (signal?.aborted) finish();
    return Object.freeze({
      close: finish,
      async *[Symbol.asyncIterator]() {
        try {
          while (true) {
            if (queue.length > 0) {
              yield queue.shift();
              continue;
            }
            if (closed) return;
            await new Promise((resolve) => {
              wake = resolve;
            });
            wake = null;
          }
        } finally {
          finish();
        }
      }
    });
  }
  return Object.freeze({ emit, subscribe });
}
function runtime() {
  const node = globalThis.process?.versions?.node;
  if (typeof node === "string") return { name: "node", version: node, platform: `${globalThis.process.platform}/${globalThis.process.arch}` };
  return { name: "browser", version: globalThis.navigator?.userAgent ?? null, platform: null };
}
function pinned(text) {
  if (text === null || text === void 0) return null;
  let lock;
  try {
    lock = JSON.parse(text);
  } catch {
    lock = null;
  }
  const builder = sdkImageFromLock(text);
  return {
    schema: typeof lock?.schema === "string" ? lock.schema : null,
    sdkVersion: typeof lock?.sdk_version === "string" ? lock.sdk_version : null,
    builder,
    toolchain: lock?.inputs?.toolchain && typeof lock.inputs.toolchain === "object" ? { ...lock.inputs.toolchain } : null
  };
}
function createSystem({ containers, events = null, readLock = null, images = null } = {}) {
  if (typeof containers?.list !== "function" || typeof containers?.prune !== "function") fail("system.option", "prism.system needs the containers namespace of the same client");
  if (events !== null && typeof events?.subscribe !== "function") fail("system.option", "events must be the bus from createEventBus, or null");
  if (readLock !== null && typeof readLock !== "function") fail("system.option", "readLock must be a function, or null");
  if (images !== null && (typeof images?.usage !== "function" || typeof images?.prune !== "function")) fail("system.option", "images must be the images namespace of the same client, or null");
  const imageUsage = async () => {
    if (images === null) return null;
    try {
      return await images.usage();
    } catch (error) {
      if (error?.code === "images.unavailable") return null;
      throw error;
    }
  };
  const lockAt = async (path) => {
    if (path === void 0) return null;
    if (typeof path !== "string" || path === "") fail("system.option", "path must be a non-empty project folder");
    if (readLock === null) fail("system.lock", "this client cannot read files, so it cannot read a prismpm.lock; use prism.system from createPrism() in Node");
    return pinned(await readLock(path));
  };
  async function records() {
    const all = await containers.list({ all: true });
    return Promise.all(all.map((container) => container.inspect()));
  }
  async function version(options = {}) {
    allow("version", options, ["path"]);
    const lock = await lockAt(options.path);
    return {
      schema: SYSTEM_VERSION_SCHEMA,
      version: VERSION3,
      formatRevision: FORMAT_REVISION2,
      runtime: runtime(),
      toolchain: lock?.toolchain ?? null,
      builder: lock?.builder ?? null
    };
  }
  async function info(options = {}) {
    allow("info", options, ["path"]);
    const lock = await lockAt(options.path);
    const states = { created: 0, running: 0, exited: 0 };
    for (const record of await records()) states[record.state.status] = (states[record.state.status] ?? 0) + 1;
    return {
      schema: SYSTEM_INFO_SCHEMA,
      version: VERSION3,
      formatRevision: FORMAT_REVISION2,
      runtime: runtime(),
      containers: { total: states.created + states.running + states.exited, ...states },
      images: (await imageUsage())?.rows.length ?? null,
      lock,
      events: events !== null
    };
  }
  async function df(options = {}) {
    allow("df", options, []);
    const rows = (await records()).map((record) => ({ id: record.id, image: record.image.digest, status: record.state.status, size: sizeOf(record) }));
    const reclaimable = rows.filter((row) => row.status === "exited");
    const usage = await imageUsage();
    const sum = (list) => list.reduce((total, row) => total + row.size, 0);
    return {
      schema: SYSTEM_DF_SCHEMA,
      containers: {
        total: rows.length,
        active: rows.length - reclaimable.length,
        size: rows.reduce((sum2, row) => sum2 + row.size, 0),
        reclaimable: reclaimable.reduce((sum2, row) => sum2 + row.size, 0),
        rows
      },
      images: usage === null ? null : {
        total: usage.rows.length,
        active: usage.rows.filter((row) => row.containers > 0).length,
        size: sum(usage.rows),
        reclaimable: sum(usage.rows.filter((row) => row.containers === 0)),
        location: usage.location,
        rows: usage.rows
      }
    };
  }
  async function prune(options = {}) {
    allow("prune", options, ["until", "all"]);
    const until = instant("prune", "until", options.until);
    if (options.all !== void 0 && typeof options.all !== "boolean") fail("system.option", "system.prune option all must be true or false");
    const { containersDeleted, spaceReclaimed } = await containers.prune(until === void 0 ? {} : { until });
    const collected = await imageUsage() === null ? { imagesDeleted: [], spaceReclaimed: 0 } : await images.prune({ all: options.all ?? false });
    return { schema: SYSTEM_PRUNE_SCHEMA, containersDeleted, imagesDeleted: collected.imagesDeleted, spaceReclaimed: spaceReclaimed + collected.spaceReclaimed };
  }
  function stream(options = {}) {
    allow("events", options, ["since", "until", "signal", "filters"]);
    if (events === null) fail("system.events", "this client has no event bus; use prism.system from createPrism(), whose containers report to it");
    const since = instant("events", "since", options.since);
    const until = instant("events", "until", options.until);
    const filters = options.filters ?? {};
    allow("events filters", filters, ["action", "id"]);
    const wanted = (name) => filters[name] === void 0 ? null : new Set([filters[name]].flat());
    const actions = wanted("action");
    const ids = wanted("id");
    if (actions !== null) {
      for (const action of actions) if (!EVENT_ACTIONS.includes(action)) fail("system.option", `no container action ${JSON.stringify(action)}; one of ${EVENT_ACTIONS.join(", ")}`);
    }
    const source = events.subscribe({ since, until, signal: options.signal });
    return Object.freeze({
      close: source.close,
      async *[Symbol.asyncIterator]() {
        for await (const event of source) {
          if (actions !== null && !actions.has(event.action)) continue;
          if (ids !== null && ![...ids].some((id) => event.id.startsWith(id))) continue;
          yield event;
        }
      }
    });
  }
  return Object.freeze({ info, version, events: stream, df, prune });
}
var SYSTEM_INFO_SCHEMA, SYSTEM_VERSION_SCHEMA, SYSTEM_DF_SCHEMA, SYSTEM_PRUNE_SCHEMA, SYSTEM_EVENT_SCHEMA, EVENT_ACTIONS, EVENT_HISTORY, utf82, sizeOf;
var init_system = __esm({
  "vendor/prism-code/src/system.mjs"() {
    init_errors();
    init_version();
    init_constants();
    init_lock();
    SYSTEM_INFO_SCHEMA = "prism/system-info/1";
    SYSTEM_VERSION_SCHEMA = "prism/system-version/1";
    SYSTEM_DF_SCHEMA = "prism/system-df/1";
    SYSTEM_PRUNE_SCHEMA = "prism/system-prune/1";
    SYSTEM_EVENT_SCHEMA = "prism/system-event/1";
    EVENT_ACTIONS = Object.freeze(["create", "start", "die", "destroy"]);
    EVENT_HISTORY = 1024;
    utf82 = new TextEncoder();
    sizeOf = (record) => utf82.encode(JSON.stringify(record)).length;
  }
});

// vendor/prism-code/src/verify-namespace.mjs
function nodeOnly(member, load3) {
  if (!isNode()) {
    return Promise.reject(new VerificationError(`verify.${member} needs Node; in a browser, verify.verdict judges a holo's bytes`, { check: "verify.kind" }));
  }
  return load3();
}
function withoutEvidence(options) {
  if (options?.statements !== void 0) {
    throw new VerificationError("statements are not an option: a level comes from the signed statements in the holo; use verify.check with a signer", { check: "policy.invalid" });
  }
  return options;
}
function typed(error) {
  if (error instanceof VerifyError) return new (classForCheck(error.code))(error.message, { check: error.code, cause: error });
  return error;
}
function policyCall(call) {
  return (...args) => {
    try {
      return call(...args);
    } catch (error) {
      throw typed(error);
    }
  };
}
var isNode, checkModule, attestModule, closureModule, policy, attestations, replay, verify2;
var init_verify_namespace = __esm({
  "vendor/prism-code/src/verify-namespace.mjs"() {
    init_attestations();
    init_errors();
    init_replay();
    init_verify();
    init_verify2();
    isNode = () => typeof process !== "undefined" && process.versions?.node != null;
    checkModule = (member) => nodeOnly(member, () => import("./check.mjs"));
    attestModule = (member) => nodeOnly(member, () => import("./attest.mjs"));
    closureModule = (member) => nodeOnly(member, () => import("./verify-closure.mjs"));
    policy = Object.freeze({
      /** The shipped policies by name, the names `check` also takes. */
      names: Object.freeze(Object.keys(POLICIES)),
      /** The levels in order, lowest first. */
      levels: ASSURANCE.LEVELS,
      /** The environment variable that sets the minimum level when nothing else does. */
      minimumLevelEnv: MINIMUM_LEVEL_ENV,
      /** A shipped policy by name, a Rego file or a JSON file of options. Node only. */
      read: async (path) => (await checkModule("policy.read")).readPolicy(path),
      /** The options a verdict is judged under: environment, then client, then call. An environment variable cannot lower a Rego policy. */
      resolve: resolveOptions,
      /** Parse Rego source. Throws `PolicyParseError`. */
      parse: policyCall(parsePolicy),
      /** Evaluate a parsed policy against a `prism/policy-input/1` document. Throws `PolicyEvaluationError`. The level is the evidence's, never the policy's. */
      evaluate: policyCall(evaluatePolicy),
      /** The `prism/policy-input/1` document a policy judges for a holo. */
      input: async (source, options = void 0) => {
        try {
          return await policyInput(source, withoutEvidence(options));
        } catch (error) {
          throw typed(error);
        }
      }
    });
    attestations = Object.freeze({
      /** Every bundle in the attestation section, in order. Reading verifies nothing. */
      read: readAttestations,
      /** The archive without its attestation section, which is what reproducibility checks compare. */
      strip: stripAttestations,
      /** Check a holo's attestations against a signer policy; see `experimental_verifyAttestations`. Node only. */
      verify: async (source, options = void 0) => (await attestModule("attestations.verify")).experimental_verifyAttestations(source, options),
      /** Check one Sigstore bundle against a signer policy, with no reference to a holo; see `experimental_verifyBundle`. Node only. */
      verifyBundle: async (bundle, options = void 0) => (await attestModule("attestations.verifyBundle")).experimental_verifyBundle(bundle, options)
    });
    replay = Object.freeze({
      historySchema: HISTORY_SCHEMA,
      predicateType: REPLAY_PREDICATE_TYPE,
      /** Re-execute histories against an application; see `experimental_replay`. */
      run: experimental_replay,
      /** Record dispatches as they run; see `experimental_recorder`. */
      record: experimental_recorder,
      /** An application's acceptance vectors as its first history. */
      acceptance: acceptanceHistory,
      /** Read a history. Throws `ReplayError` (`replay.history`). */
      parse: parseHistory,
      /** Both digests of a history. */
      digest: historyDigest,
      /** A history as a file: canonical JSON and one LF. */
      json: historyJson
    });
    verify2 = Object.freeze({
      /**
       * Judge a holo file, its attestation section included. See `check`. Node only.
       *
       * @param {string} path the holo
       * @param {{ policy?: string, capabilities?: object | null, replay?: string, env?: object, signer?: object }} [options]
       */
      check: async (path, options = void 0) => (await checkModule("check")).check(path, options),
      /**
       * Judge a holo's bytes, anywhere. See `experimental_verify`. A holo with an
       * attestation section gets no verdict here, because the signature check needs
       * Node: use `check`, which judges its statements.
       *
       * @param {Uint8Array | ArrayBuffer | Blob | object} source
       * @param {object} [options]
       */
      verdict: async (source, options = void 0) => experimental_verify(source, withoutEvidence(options)),
      /** A verdict as text for a person. A message is never part of the contract. Node only. */
      format: async (verdict, path = void 0) => (await checkModule("format")).formatVerdict(verdict, path),
      /** What a verdict at P2 or above trusts the signer for, because no check can know it. Node only. */
      limits: async () => (await checkModule("limits")).LIMITS,
      /**
       * Judge what a pull fetched, before anything is written: the holo's bytes and
       * the claims about them, its attestation subjects, the verdict under `policy`,
       * and with a signer at least one passing bundle of the holo or the registry.
       * `images.pull` gets its answer only from here. See `verifyPullClosure`. Node only.
       *
       * @param {{ holo: Uint8Array, manifestDigest: string, claims?: object, asked?: object, referrers?: Array<{ digest: string, line: Uint8Array }> }} closure
       * @param {object} [options]
       */
      pullClosure: async (closure, options = void 0) => (await closureModule("pullClosure")).verifyPullClosure(closure, withoutEvidence(options) ?? {}),
      policy,
      attestations,
      replay
    });
  }
});

// vendor/prism-code/src/errors-namespace.mjs
var _fail, surface, hasOwnCode, codes, errors;
var init_errors_namespace = __esm({
  "vendor/prism-code/src/errors-namespace.mjs"() {
    init_errors();
    init_constants();
    ({ fail: _fail, ...surface } = errors_exports);
    hasOwnCode = (value) => typeof value === "function" && (value === PrismError || value.prototype instanceof PrismError) && value !== PrismCodeError;
    codes = Object.freeze(
      Object.fromEntries(
        Object.values(surface).filter(hasOwnCode).map((Class) => [Class.name, Class.code])
      )
    );
    errors = Object.freeze({ ...surface, codes, spec: constants_exports });
  }
});

// vendor/prism-code/src/canonical/index.js
function digestHex(algorithm, input) {
  const crypto2 = globalThis.process?.getBuiltinModule?.("node:crypto");
  if (crypto2) return crypto2.createHash(algorithm).update(input, "utf8").digest("hex");
  if (algorithm.toLowerCase() !== "sha256") fail("canonical.algorithm", `${algorithm} needs node:crypto, which this host does not have; sha256 is available`);
  return sha256HexSync2(encoder6.encode(input));
}
function canonicalize(source, options = {}) {
  const { eol = "\n", stripTrailingWhitespace = true, finalNewline = true, stripBom = true } = options;
  let out = source;
  if (stripBom && out.startsWith(BOM)) out = out.slice(BOM.length);
  out = out.replace(/\r\n?/g, "\n");
  if (stripTrailingWhitespace) out = out.replace(/[ \t]+$/gm, "");
  const body = out.replace(/\n+$/, "");
  out = body === "" ? "" : finalNewline ? `${body}
` : body;
  if (eol === "\r\n" && out !== "") out = out.replace(/\n/g, "\r\n");
  return out;
}
function codeHash(source, options = {}) {
  const { algorithm = "sha256", canonical: canonical2 = true, prefix = true, ...canonicalizeOptions } = options;
  const input = canonical2 ? canonicalize(source, canonicalizeOptions) : source;
  const hex4 = digestHex(algorithm, input);
  return prefix ? `${algorithm}:${hex4}` : hex4;
}
function describe2(source, options = {}) {
  const hadBom = source.startsWith(BOM);
  const body = hadBom ? source.slice(BOM.length) : source;
  const lf = (body.match(/\n/g) ?? []).length;
  const crlf = (body.match(/\r\n/g) ?? []).length;
  const cr = (body.match(/\r(?!\n)/g) ?? []).length;
  let eol;
  if (body === "") eol = "none";
  else if (crlf > 0 && lf === crlf && cr === 0) eol = "crlf";
  else if (crlf === 0 && cr === 0) eol = "lf";
  else eol = "mixed";
  return {
    bytes: encoder6.encode(source).length,
    lines: body === "" ? 0 : body.replace(/\n$/, "").split("\n").length,
    eol,
    hadBom,
    finalNewline: /\n$/.test(body),
    hash: codeHash(source, options)
  };
}
function differs(a, b, options = {}) {
  return canonicalize(a, options) !== canonicalize(b, options);
}
var BOM, encoder6;
var init_canonical = __esm({
  "vendor/prism-code/src/canonical/index.js"() {
    init_errors();
    init_hash();
    BOM = "\uFEFF";
    encoder6 = new TextEncoder();
  }
});

// vendor/prism-code/src/tracing.mjs
var init_tracing = __esm({
  "vendor/prism-code/src/tracing.mjs"() {
    init_middleware();
    init_errors();
  }
});

// vendor/prism-code/src/toml.mjs
var init_toml = __esm({
  "vendor/prism-code/src/toml.mjs"() {
    init_errors();
  }
});

// vendor/prism-code/src/manifest.mjs
var MANIFEST_TARGETS, SET_MEMBERS, CAPABILITY_MEMBERS, CREDENTIAL_PATTERNS;
var init_manifest = __esm({
  "vendor/prism-code/src/manifest.mjs"() {
    init_errors();
    init_toml();
    init_capabilities();
    MANIFEST_TARGETS = Object.freeze(["browser", "node"]);
    SET_MEMBERS = CAPABILITY_KINDS.flatMap((kind) => [`allow-${kind}`, `deny-${kind}`]);
    CAPABILITY_MEMBERS = Object.freeze(["file", "set", ...SET_MEMBERS]);
    CREDENTIAL_PATTERNS = Object.freeze([
      ["a private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ["a GitHub token", /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/],
      ["an AWS access key id", /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
      ["a Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
      ["an API secret key", /\bsk-[A-Za-z0-9_-]{20,}\b/],
      ["a Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/]
    ]);
  }
});

// vendor/prism-code/src/provenance.mjs
var PROVENANCE_MODES, LOCK_MEDIA_TYPES, encoder7, decoder7;
var init_provenance = __esm({
  "vendor/prism-code/src/provenance.mjs"() {
    init_errors();
    init_archive();
    init_attestations();
    init_hash();
    init_hash();
    PROVENANCE_MODES = Object.freeze({ MIN: "min", MAX: "max" });
    LOCK_MEDIA_TYPES = Object.freeze({
      "prismpm/sdk-lock/2": "application/vnd.prismpm.sdk-lock.v2+json",
      "prismpm/sdk-lock/3": "application/vnd.prismpm.sdk-lock.v3+json"
    });
    encoder7 = new TextEncoder();
    decoder7 = new TextDecoder("utf-8", { fatal: true });
  }
});

// vendor/prism-code/src/browser.mjs
var browser_exports = {};
__export(browser_exports, {
  load: () => load,
  mount: () => mount
});
async function fetchBytes(url) {
  const response = await fetch(url);
  if (!response.ok) fail("load.fetch", `${url} answered ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}
async function load(source, options = {}) {
  const base = new URL(source, typeof document !== "undefined" ? document.baseURI : void 0);
  const grant = { capabilities: options.capabilities ?? null, capabilitySet: options.capabilitySet, allowUnverified: options.allowUnverified === true };
  if (base.pathname.endsWith(".holo")) return loadArchive(await fetchBytes(base), grant);
  const directory = base.href.endsWith("/") ? base : new URL(`${base.href}/`);
  const names = new Set(CLOSURE_FILES);
  let stem = options.stem ?? null;
  if (!stem) {
    const appJs = new TextDecoder().decode(await fetchBytes(new URL("app.js", directory)));
    const match = appJs.match(/import\(['"]\.\/([^'"]+)\.js['"]\)|from\s*['"]\.\/([^'"]+)\.js['"]/);
    stem = match ? match[1] ?? match[2] : null;
  }
  if (!stem) fail("closure.files", "cannot determine the closure stem; pass { stem }");
  names.add(`${stem}.js`);
  names.add(`${stem}_bg.wasm`);
  for (const extra of options.files ?? []) names.add(extra);
  const files = /* @__PURE__ */ new Map();
  await Promise.all(
    [...names].map(async (name) => {
      try {
        files.set(name, await fetchBytes(new URL(name, directory)));
      } catch (error) {
        if (CLOSURE_FILES.includes(name) || name.startsWith(stem)) throw error;
      }
    })
  );
  return loadClosure(files, (name) => import(
    /* webpackIgnore: true */
    new URL(name, directory).href
  ), { model: options.model ?? null, ...grant });
}
function mount(container, closureUrl, { title = "Prism application" } = {}) {
  if (typeof document === "undefined") fail("mount.environment", "mount() needs a DOM");
  const frame = document.createElement("iframe");
  frame.src = new URL(closureUrl, document.baseURI).href;
  frame.title = title;
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  frame.style.border = "0";
  frame.style.width = "100%";
  frame.style.height = "100%";
  container.appendChild(frame);
  return frame;
}
var CLOSURE_FILES;
var init_browser = __esm({
  "vendor/prism-code/src/browser.mjs"() {
    init_src();
    init_errors();
    CLOSURE_FILES = ["index.html", "app.js", "app.css", "provenance.json"];
  }
});

// vendor/prism-code/src/index.mjs
function isNode2() {
  return typeof process !== "undefined" && process.versions != null && process.versions.node != null;
}
function limitsOf(application) {
  return {
    request: application.request_maximum,
    response: application.response_maximum,
    guestAllocation: application.guest_allocation_maximum
  };
}
function vectorsOf(application) {
  const list = Array.isArray(application.acceptance_vectors) ? application.acceptance_vectors : [];
  return list.map((v) => ({ request: Uint8Array.from(v.request), response: Uint8Array.from(v.response) }));
}
function sessionLimitsOf(application) {
  const session = application.session ?? {};
  return {
    request: application.request_maximum,
    guestAllocation: application.request_maximum,
    // The binary application document (#630) keeps the response bound beside the request bound.
    response: session.response_maximum ?? application.response_maximum,
    responseCount: session.response_count_maximum,
    state: session.state_maximum
  };
}
function sessionsOf(application) {
  const list = Array.isArray(application.acceptance_sessions) ? application.acceptance_sessions : [];
  return list.map(
    (steps) => steps.map((s) => ({ request: Uint8Array.from(s.request), responses: s.responses.map((r) => Uint8Array.from(r)) }))
  );
}
function profileOf(modelDocument) {
  return modelDocument.application?.profile ?? modelDocument.schema ?? null;
}
function evidenceOf(provenance) {
  return {
    leanManifestSha256: provenance.lean_manifest_sha256 ?? null,
    lcnfManifestSha256: provenance.lcnf_manifest_sha256 ?? null,
    lexleanCommit: provenance.lexlean_commit ?? null,
    lean4ProdCommit: provenance.lean4_prod_commit ?? null,
    hologramLiveCommit: provenance.hologram_live_commit ?? null,
    uorHologramCommit: provenance.uor_hologram_commit ?? null,
    generatedCoreSha256: provenance.generated_core_sha256 ?? null,
    compilerSemanticsId: provenance.compiler_semantics_id ?? null,
    stdlibSemanticsId: provenance.stdlib_semantics_id ?? null
  };
}
function stepper(stack, application) {
  return (step, terminal, args) => stack.resolve(step, terminal, { application: application() })(args);
}
function grantFor({ capabilities: capabilities2 = null, capabilitySet = DEFAULT_SET } = {}) {
  if (capabilities2 === null || capabilities2 === void 0) {
    if (capabilitySet !== DEFAULT_SET) fail("capabilities.invalid", `capability set ${capabilitySet} was named, but no capability file was given`);
    return grantOf(null);
  }
  return grantOf(parseCapabilities(capabilities2), capabilitySet);
}
function worldWithinGrant(directory, grant) {
  const contract = directory?.layers?.find((l) => l.kind === "wasm")?.contract ?? null;
  if (contract === null) return Object.freeze({ contract: null, within: null, pure: null, effects: null, session: false });
  const result = worldPolicy(contract, grant.members);
  if (result.known && !result.within) {
    throw new CapabilityDeniedError(`the world ${contract} exceeds the granted capabilities: ${result.problems.join("; ")}`, {
      check: "world.capabilities",
      details: { contract, problems: result.problems, set: grant.set }
    });
  }
  return Object.freeze({
    contract,
    within: result.within,
    pure: result.pure,
    effects: result.effects === null ? null : Object.freeze([...result.effects]),
    /** True for a session world (#629, HO-47): `open()` takes steps, `dispatch` is refused. */
    session: isSessionContract(contract)
  });
}
async function loadArchive(source, options = {}) {
  const parsed = parseArchive(asBytes(source));
  if (!parsed.verification.footer) refuseUnverified("integrity failure: the holo was altered: the footer is not the BLAKE3 of the body", options);
  const resolved = resolveArchive(parsed);
  attestationSection(parsed);
  const { modelDocument, provenance, directory } = resolved;
  const application = modelDocument.application ?? fail("archive.model", "model document has no application");
  const capabilities2 = grantFor(options);
  const world = worldWithinGrant(resolved.directory, capabilities2);
  const module = await compileGuest(resolved.guest.content, capabilities2, world.contract ?? void 0);
  const limits = world.session ? sessionLimitsOf(application) : limitsOf(application);
  const vectors = world.session ? [] : vectorsOf(application);
  const sessions = world.session ? sessionsOf(application) : [];
  const view = decodeHoloview(resolved.view.content);
  let metadata = null;
  if (parsed.metadata) {
    try {
      metadata = JSON.parse(parsed.metadata.text);
    } catch {
      metadata = parsed.metadata.text;
    }
  }
  refuseUnverified(unverifiedArchive(parsed, resolved.identities), options);
  const middleware = createMiddlewareStack();
  let app = null;
  const step = stepper(middleware, () => app);
  const dispatch = async (input) => {
    if (world.session) fail("session.required", `the world ${world.contract} keeps state across steps; open a session with app.open() and dispatch on it`);
    const request = asBytes(input);
    checkRequest(request, limits);
    const instance = await step("instantiate", (args) => instantiateGuest(args.module, args.imports), { module, imports: {} });
    const response = await step("dispatch", (args) => runInstance(args.instance, args.request), { request, instance });
    return step("record", (args) => args.response, { request, response });
  };
  const checkpointing = isCheckpointContract(world.contract);
  const session = (state) => openSession({
    instantiate: async () => {
      const instance = await step("instantiate", (args) => instantiateGuest(args.module, args.imports), { module, imports: {} });
      return state === null ? instance : restoreState(instance, state);
    },
    check: (request) => checkRequest(request, limits),
    step: async (instance, input) => {
      const request = asBytes(input);
      const responses = await step("dispatch", (args) => runStep(args.instance, args.request, limits), { request, instance });
      return step("record", (args) => args.response, { request, response: responses });
    },
    checkpoint: checkpointing ? readState : null
  });
  const open = () => {
    if (!world.session) fail("session.unsupported", `the world ${world.contract} is stateless; it has no sessions, so dispatch on the application`);
    return session(null);
  };
  const openAt = async (address, source2) => {
    if (!checkpointing) fail("checkpoint.unsupported", `the world ${world.contract} does not export its state; only hologram:guest/core-wasm@3 restores a checkpoint`);
    return session(await checkpointBytes(address, source2, limits));
  };
  let inspection = null;
  app = Object.freeze({
    kind: "holo",
    name: application.name ?? provenance.cargo_name ?? null,
    model: modelDocument,
    profile: profileOf(modelDocument),
    limits,
    vectors,
    provenance: { model: provenance, browser: null },
    directory,
    metadata,
    identities: resolved.identities,
    evidence: evidenceOf(provenance),
    view,
    archive: parsed,
    /** The capability set in force (#279): `allows(kind, resource)`, `assert(kind, resource)`, `set`. */
    capabilities: capabilities2,
    /** The declared world against the grant, checked before the guest compiled (#283): contract, within, pure, effects. */
    world,
    /** The acceptance of a session world, as ordered sessions of steps (#629); empty for a stateless world. */
    sessions,
    dispatch,
    open,
    openAt,
    attestations: () => readAttestations(parsed),
    acceptance: () => world.session ? runSessionAcceptance(sessions, open) : runAcceptance(vectors, dispatch),
    /** What the holo says about itself, read from the section table; the guest is not run. */
    inspect: () => inspection ??= inspect2(parsed.bytes),
    /**
     * The verdict `prism check` returns for this holo; see `experimental_verify`.
     * The capability set the holo was loaded with is the default `capabilities`
     * option, so `world.capabilities` judges the grant it runs under (#283).
     */
    experimental_verify: (options2) => step("verify", (args) => experimental_verify(parsed.bytes, { capabilities: capabilities2.members, ...args.options ?? {} }), { options: options2 }),
    /** The middleware stack around verify, instantiate, dispatch and record (#295). */
    experimental_middleware: middleware,
    /** The acceptance vectors as a history, this application's first (#284). */
    history: () => acceptanceHistory(app),
    /** Record dispatches as they run (#284). */
    experimental_recorder: () => experimental_recorder(app),
    /** Re-execute histories against this build; see `experimental_replay`. */
    experimental_replay: (histories, options2) => experimental_replay(app, histories, options2)
  });
  return app;
}
function unverifiedArchive(parsed, identities) {
  if (identities.verified) return null;
  const problems = [];
  if (!parsed.verification.footer) problems.push("the footer is not the BLAKE3 of the body");
  if (!parsed.verification.labels) problems.push("a content blob does not hash to its label");
  if (!identities.consistent) problems.push("the manifest, directory and provenance do not name the same blobs");
  return `integrity failure: the holo was altered: ${problems.join("; ")}`;
}
function refuseUnverified(problem, { allowUnverified = false } = {}) {
  if (problem === null || allowUnverified === true) return;
  throw new DigestMismatchError(`${problem}; to open it anyway, pass allowUnverified: true (--allow-unverified on the command line)`, { check: "holo.integrity" });
}
async function loadClosure(files, importGlue, { model = null, capabilities: capabilities2 = null, capabilitySet = DEFAULT_SET, allowUnverified = false } = {}) {
  const grant = grantFor({ capabilities: capabilities2, capabilitySet });
  const { stem, glueName, wasmName, provenance, verification } = await verifyClosure(files);
  if (!verification.verified) {
    refuseUnverified(`the closure's files do not match its provenance: ${verification.mismatches.map((m) => m.field).join(", ")}`, { allowUnverified });
  }
  const glue = initializeGlue(await importGlue(glueName), files.get(wasmName));
  const modelDocument = model ? model instanceof Uint8Array ? JSON.parse(decoder8.decode(model)) : model : null;
  const application = modelDocument?.application ?? null;
  const limits = application ? limitsOf(application) : null;
  const vectors = application ? vectorsOf(application) : [];
  const profile = modelDocument ? profileOf(modelDocument) : typeof glue.invoke_bytes === "function" ? "text" : "numeric";
  const dispatch = closureDispatch(glue, { profile, model: modelDocument, limits });
  const view = { entry: "index.html", files };
  const middleware = createMiddlewareStack();
  let app = null;
  const step = stepper(middleware, () => app);
  const dispatchThrough = async (request) => {
    const response = await step("dispatch", (args) => dispatch(args.request), { request });
    return step("record", (args) => args.response, { request, response });
  };
  app = Object.freeze({
    kind: "closure",
    name: stem,
    model: modelDocument,
    profile,
    limits,
    vectors,
    provenance: { model: null, browser: provenance },
    directory: null,
    metadata: null,
    identities: { ...verification, stem, glueName, wasmName },
    evidence: {
      modelId: provenance.model_id ?? null,
      viewModelId: provenance.view_model_id ?? null,
      generatedCoreSha256: provenance.generated_core_sha256 ?? null
    },
    view,
    capabilities: grant,
    /** A closure names no guest contract, so there is no world to check (#283). */
    world: Object.freeze({ contract: null, within: null, pure: null, effects: null }),
    dispatch: async (request) => dispatchThrough(asBytes(request)),
    attestations: () => [],
    acceptance: () => runAcceptance(vectors, (r) => dispatchThrough(r)),
    inspect: async () => fail("inspect.kind", "inspect reads a .holo archive; a closure has no section table"),
    experimental_verify: (options) => step("verify", (args) => experimental_verify({ kind: "closure" }, args.options), { options }),
    experimental_middleware: middleware,
    history: () => acceptanceHistory(app),
    experimental_recorder: () => experimental_recorder(app),
    experimental_replay: (histories, options) => experimental_replay(app, histories, options)
  });
  return app;
}
async function load2(source, options = {}) {
  if (source instanceof Uint8Array || source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
    return loadArchive(source, options);
  }
  if (typeof Blob !== "undefined" && source instanceof Blob) {
    return loadArchive(new Uint8Array(await source.arrayBuffer()), options);
  }
  if (typeof source === "string" || source instanceof URL) {
    if (isNode2()) {
      const node = await import("./node.mjs");
      return node.fromFile(source, options);
    }
    const browser = await Promise.resolve().then(() => (init_browser(), browser_exports));
    return browser.load(source, options);
  }
  fail("load.source", "load() takes bytes, a Blob, a path or a URL");
}
function memoryCapabilityStore(initial = null) {
  let text = initial === null || initial === void 0 ? null : typeof initial === "string" ? initial : initial instanceof Uint8Array ? new TextDecoder().decode(initial) : JSON.stringify(initial);
  return Object.freeze({
    read: () => text,
    write: (next) => {
      text = next;
    }
  });
}
function lazyImages(dependencies) {
  let made = null;
  const namespace = () => {
    made ??= import("./images-namespace.mjs").then((module) => {
      if (typeof module?.createImages !== "function") fail("images.unavailable", "prism.images reads files and registries, which this build of prism-code leaves out; use it in Node");
      return module.createImages(dependencies);
    });
    return made;
  };
  return Object.freeze(Object.fromEntries(IMAGE_VERBS.map((verb) => [verb, async (...args) => (await namespace())[verb](...args)])));
}
function createPrism(options = {}) {
  const prototype = options === null || typeof options !== "object" ? void 0 : Object.getPrototypeOf(options);
  if (prototype !== Object.prototype && prototype !== null) fail("client.option", "createPrism options must be a plain object");
  const unknown = Object.keys(options).filter((name) => !CLIENT_OPTIONS.includes(name));
  if (unknown.length > 0) fail("client.option", `createPrism has no option ${unknown.join(", ")}; it takes ${CLIENT_OPTIONS.join(", ")}`);
  const { store, warn, capabilities: capabilities2 = null, capabilityStore, capabilitySet, policy: policy2 = null, world = null, declarations, runner = null, docker = null, spawn, readLock = null, auth = NO_AUTH, imageStore } = options;
  const events = options.events ?? createEventBus();
  const volumeScope = { capabilities: capabilities2, ...capabilitySet === void 0 ? {} : { set: capabilitySet }, world, policy: policy2, ...declarations === void 0 ? {} : { declarations } };
  const networks = createNetworks({ store: capabilityStore ?? memoryCapabilityStore(capabilities2), policy: { effects: policy2?.effects ?? null, capabilities: policy2?.capabilities ?? null } });
  const volumes = createVolumes({ ...volumeScope, runner });
  if (docker !== null && typeof docker !== "function") fail("client.option", "docker must be a function that builds the Docker invocation, or null");
  const references = async () => Promise.all((await containers.list({ all: true })).map(async (container) => {
    const record = await container.inspect();
    return { digest: record.image.digest, running: record.state.status === "running" };
  }));
  const images = lazyImages({ docker, references, ...spawn === void 0 ? {} : { spawn }, ...imageStore === void 0 ? {} : { store: imageStore } });
  const loadImage = async (source, loadOptions) => {
    if (typeof source === "string" && !(isNode2() && await (await import("./node.mjs")).pathExists(source))) {
      const image = await images.get(source).catch((error) => {
        if (error instanceof ReferenceInvalidError || /^image(s)?\.(missing|name|unavailable)$/.test(error?.code ?? "")) return null;
        throw error;
      });
      if (image !== null) return load2(image.bytes, loadOptions);
    }
    return load2(source, loadOptions);
  };
  const containers = createContainers({ load: loadImage, ...store === void 0 ? {} : { store }, ...warn === void 0 ? {} : { warn }, onEvent: events.emit, volumes: volumeScope });
  const system = createSystem({ containers, events, readLock, images });
  return Object.freeze({ images, containers, networks, volumes, system, auth, errors, verify: verify2 });
}
function deprecated(name, fn) {
  return function deprecatedCanonical(...args) {
    if (!warned) {
      warned = true;
      const message = `prism-code: top-level ${name}() is deprecated; import it from 'prism-code/canonical'`;
      if (isNode2() && typeof process.emitWarning === "function") process.emitWarning(message, "DeprecationWarning");
      else if (typeof console !== "undefined") console.warn(message);
    }
    return fn(...args);
  };
}
var decoder8, MODULES, CLIENT_OPTIONS, IMAGE_VERBS, unavailable, NO_AUTH, prism, warned, canonicalize2, codeHash2, describe3, differs2;
var init_src = __esm({
  "vendor/prism-code/src/index.mjs"() {
    init_archive();
    init_attestations();
    init_view();
    init_core();
    init_session();
    init_capabilities();
    init_closure();
    init_errors();
    init_inspect();
    init_verify2();
    init_replay();
    init_middleware();
    init_verify();
    init_containers();
    init_networks();
    init_volumes();
    init_system();
    init_verify_namespace();
    init_errors_namespace();
    init_canonical();
    init_errors();
    init_verify2();
    init_replay();
    init_containers();
    init_archive();
    init_view();
    init_core();
    init_session();
    init_middleware();
    init_tracing();
    init_capabilities();
    init_manifest();
    init_toml();
    init_closure();
    init_hash();
    init_inspect();
    init_attestations();
    init_provenance();
    decoder8 = new TextDecoder("utf-8", { fatal: true });
    MODULES = Object.freeze(["client", "images", "containers", "networks", "volumes", "system", "auth", "errors", "verify"]);
    CLIENT_OPTIONS = ["store", "warn", "capabilities", "capabilityStore", "capabilitySet", "policy", "world", "declarations", "runner", "docker", "spawn", "readLock", "auth", "events", "imageStore"];
    IMAGE_VERBS = Object.freeze(["build", "pull", "push", "list", "get", "tag", "remove", "prune", "inspect", "verify", "usage"]);
    unavailable = (verb) => () => fail("auth.unavailable", `prism.auth.${verb} needs Node's credential stores and keys; use Prism.fromEnv() from prism-code/node, or pass createPrism({ auth })`);
    NO_AUTH = Object.freeze({
      login: unavailable("login"),
      logout: unavailable("logout"),
      inspect: unavailable("inspect"),
      stores: Object.freeze({ list: unavailable("stores.list"), get: unavailable("stores.get") }),
      identities: Object.freeze({ fromKey: unavailable("identities.fromKey"), keyless: unavailable("identities.keyless") })
    });
    prism = createPrism();
    warned = false;
    canonicalize2 = deprecated("canonicalize", canonicalize);
    codeHash2 = deprecated("codeHash", codeHash);
    describe3 = deprecated("describe", describe2);
    differs2 = deprecated("differs", differs);
  }
});

// kernel.mjs
init_src();
init_hash();
var enc = new TextEncoder();
var dec = new TextDecoder();
var sha2562 = async (bytes) => "sha256:" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
var refuse2 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var WORDS = Object.freeze({ launchVerdict: "verdict", admission: "admission", isolation: "isolation", capabilityGate: "gate", lifecycle: "lifecycle" });
var kappa3 = (bytes) => `blake3:${blake3Hex(bytes)}`;
async function openKernels({ holoBytes, pin, sha256: second = null }) {
  const loaded = await loadKernels({ holoBytes, pin, sha256: second });
  return loaded.withVectors(await loaded.replay());
}
async function loadKernels({ holoBytes, pin, sha256: second = null }) {
  if (!/^blake3:[0-9a-f]{64}$/.test(pin ?? "")) refuse2("kernel.pin", `the kernel's pin is ${JSON.stringify(pin)}, not a BLAKE3 label`);
  const address = kappa3(holoBytes);
  if (address !== pin) refuse2("kernel.pin", `the kernel is ${address}, not the pinned ${pin}`);
  const also = await sha2562(holoBytes);
  if (second !== null && also !== second) refuse2("kernel.pin", `the kernel is ${also}, not the ${second} its pin also names`);
  const holo = await loadArchive(holoBytes, { capabilities: null, capabilitySet: void 0, allowUnverified: false });
  if (holo.identities?.verified !== true) refuse2("kernel.unverified", "the kernel holo does not verify");
  const ask = async (word, line) => dec.decode(await holo.dispatch(enc.encode(`${word} ${line}`)));
  const kernels = {};
  for (const [name, word] of Object.entries(WORDS)) {
    kernels[name] = Object.freeze({ name: word, source: "holo", decide: (line) => ask(word, String(line)) });
  }
  return Object.freeze({
    address,
    sha256: also,
    async replay() {
      const replay2 = await holo.acceptance();
      if (replay2.total === 0 || replay2.failed.length !== 0) refuse2("kernel.vectors", `${replay2.failed.length} of the kernel's ${replay2.total} vectors fail`);
      return replay2.total;
    },
    withVectors: (vectors) => Object.freeze({ address, sha256: also, fingerprint: holo.identities.archiveFingerprint ?? null, vectors, ...kernels })
  });
}

// open.mjs
init_src();
init_hash();
function kindOf(bytes) {
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 64));
  if (head.startsWith("HOLO")) return "prism-v4";
  if (head.startsWith("UORC")) return bytes[4] === 2 && bytes[5] === 2 ? "prism-v6" : "prism-v5";
  if (/^\s*\{\s*"format"\s*:\s*"holo-/.test(head)) return "hologram";
  return "unknown";
}
async function inspect3(bytes, { receipt = null } = {}) {
  let app = null;
  try {
    app = await loadArchive(bytes, { capabilities: null, capabilitySet: void 0, allowUnverified: true });
  } catch (error) {
    return { facts: { seal: "broken", members: "differ", provenance: "inconsistent", vectors: "skipped", signature: "unjudged" }, app: null, replay: null, attestations: 0, error: error?.code ?? error?.message ?? String(error) };
  }
  const checked = app.archive.verification;
  const sealed = (checked.seal ?? checked.footer) === true;
  const facts = {
    seal: sealed ? "intact" : "broken",
    members: checked.labels === true ? "match" : "differ",
    provenance: app.identities.consistent === true ? "consistent" : "inconsistent",
    vectors: "skipped",
    signature: "unjudged"
  };
  let attestations2 = 0;
  try {
    const statements = app.attestations ? app.attestations() : [];
    attestations2 = statements.length;
    const signed = statements.filter((statement) => (statement.envelope?.signatures ?? []).some((entry) => typeof entry?.sig === "string" && entry.sig !== ""));
    if (signed.length === 0) facts.signature = "absent";
  } catch {
  }
  let replay2 = null;
  receipt = await Promise.resolve(receipt).catch(() => null);
  const answered = receipt !== null && receipt !== void 0 && receipt.facts?.vectors === "passed" && ["seal", "members", "provenance", "signature"].every((name) => receipt.facts[name] === facts[name]);
  if (answered && facts.seal === "intact" && facts.members === "match" && facts.provenance === "consistent") {
    facts.vectors = "passed";
    replay2 = { total: receipt.replay.total, passed: receipt.replay.passed };
  } else if (facts.seal === "intact" && facts.members === "match" && facts.provenance === "consistent") {
    try {
      const result = await app.acceptance();
      replay2 = { total: result.total, passed: result.passed };
      facts.vectors = result.total > 0 && result.failed.length === 0 ? "passed" : result.total > 0 ? "failed" : "skipped";
    } catch {
      facts.vectors = "failed";
    }
  }
  return { facts, app, replay: replay2, attestations: attestations2, error: null, receipt: answered && facts.seal === "intact" && facts.members === "match" && facts.provenance === "consistent" ? "used" : null };
}
async function openApp(bytes, kernels, { inspector = inspect3, receipt = null } = {}) {
  const { facts, app, replay: replay2, attestations: attestations2 = 0, error, receipt: used = null } = await inspector(bytes, { receipt });
  const kind = kindOf(bytes);
  const verdict = await kernels.launchVerdict.decide(`${facts.seal} ${facts.members} ${facts.provenance} ${facts.vectors} ${facts.signature}`);
  const stateful = app?.world?.session === true;
  const run = verdict === "verified" && app !== null;
  return Object.freeze({
    facts,
    verdict,
    replay: replay2,
    kind,
    stateful,
    // What the vectors fact rests on: "vectors" replayed just now, "receipt" a verdict receipt for these bytes (receipt.mjs), null when they were not run.
    replayedFrom: used === "used" ? "receipt" : replay2 === null ? null : "vectors",
    // Why nothing runs, when the verdict alone does not say: a Hologram archive, or an unjudged signature.
    error: kind === "hologram" ? "format.hologram" : error ?? (verdict !== "verified" && facts.signature === "unjudged" && facts.vectors === "passed" ? "signature.unjudged" : null),
    // Signed statements the holo carries about who built it. They are counted; none can be judged yet.
    attestations: attestations2,
    // What the bytes are, whether or not they run: the archive's own fingerprint and format.
    fingerprint: app?.identities?.archiveFingerprint ?? null,
    // The label of the app's guest, as the archive's own record names it: what a container is made of.
    guest: app?.identities?.guestKappa ?? null,
    format: app?.archive?.format ?? app?.archive?.version ?? null,
    world: app?.world?.contract ?? null,
    build: buildOf2(app?.provenance?.model ?? null),
    name: run ? app.name : null,
    vectors: run ? app.vectors : [],
    // A stateful app's acceptance: ordered sessions of steps, each a request and its responses.
    sessions: run && stateful ? app.sessions : [],
    // The app's own View, a small site carried in the holo; handed out only with the app. A View asks
    // one request and reads one answer, which is not how a session is used, so a stateful app has none here.
    view: run && !stateful ? app.view ?? null : null,
    dispatch: run && !stateful ? (request) => app.dispatch(request) : null,
    open: run && stateful ? () => app.open() : null
  });
}
function buildOf2(provenance) {
  if (provenance === null || typeof provenance !== "object") return null;
  const text = (value) => typeof value === "string" && value.length <= 200 ? value : null;
  const builder = text(provenance.builder?.name);
  const route = builder !== null && builder.startsWith("prism-code/evaluator-guest/") ? "evaluator" : text(provenance.cargo_crate_sha256) !== null ? "sdk" : "unknown";
  return Object.freeze({
    route,
    builder: builder ?? (route === "sdk" ? "prismpm" : null),
    schema: text(provenance.schema),
    model: text(provenance.model_id) ?? text(provenance.builder?.model),
    lexlean: text(provenance.lexlean_commit),
    // The record names Lean's own manifest only when Lean elaborated the model during the build.
    lean: text(provenance.lean_manifest_sha256) !== null
  });
}
async function nameOf(bytes, axis) {
  return axis === "blake3" ? `blake3:${blake3Hex(bytes)}` : sha2562(bytes);
}
async function fetchByName(name, sources, kernels, { stage = "import", fetchBytes: fetchBytes2 } = {}) {
  const axis = name.startsWith("blake3:") ? "blake3" : name.startsWith("sha256:") ? "sha256" : null;
  if (axis === null) throw Object.assign(new Error(`${name} is not a blake3: or sha256: name`), { code: "admission.name" });
  const trail = [];
  for (let i = 0; i < sources.length; i++) {
    let bytes;
    try {
      bytes = await fetchBytes2(sources[i]);
    } catch (error) {
      trail.push({ source: sources[i], answer: "unreachable" });
      continue;
    }
    const label2 = await nameOf(bytes, axis) === name ? "matches" : "differs";
    const answer = await kernels.admission.decide(`${label2} ${axis} ${stage} ${i + 1 < sources.length ? "more" : "none"}`);
    trail.push({ source: sources[i], answer });
    if (answer === "accept") return { bytes, key: name, checked: null, trail };
    if (answer === "rekey") return { bytes, key: await nameOf(bytes, "blake3"), checked: name, trail };
    if (answer === "retry") continue;
    throw Object.assign(new Error(`${name}: the bytes received were rejected`), { code: "admission.rejected", trail });
  }
  throw Object.assign(new Error(`${name}: no source gave it`), { code: "admission.unavailable", trail });
}

// host.mjs
init_hash();
var enc2 = new TextEncoder();
var ARCHITECTURES = Object.freeze(["riscv64", "aarch64", "x86_64"]);
var refuse3 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
function canonical(value) {
  if (value === null || typeof value === "boolean" || typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value)) refuse3("identity.number", "a definition holds whole numbers only");
    return String(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (typeof value === "object") return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical(value[k])}`).join(",")}}`;
  refuse3("identity.value", `a definition cannot hold a ${typeof value}`);
}
function preimageOf(definition, arch) {
  const index = ARCHITECTURES.indexOf(arch);
  if (index < 0) refuse3("identity.arch", `${arch} is not one of ${ARCHITECTURES.join(", ")}`);
  if (definition === null || typeof definition !== "object" || Array.isArray(definition)) refuse3("identity.definition", "a definition is an object");
  const bytes = new Uint8Array(33);
  bytes[0] = index;
  bytes.set(blake32(enc2.encode(canonical(definition))), 1);
  return bytes;
}
function identityOf(definition, arch) {
  return `blake3:${blake3Hex(preimageOf(definition, arch))}`;
}
function lifeOf(kernels, from = { phase: "provisioned", saved: 0 }) {
  let phase = from.phase;
  let saved = from.saved;
  const step = async (action, chosen = saved) => {
    const answer = await kernels.lifecycle.decide(`${phase} ${saved} ${chosen} ${action}`);
    if (answer === "started" || answer === "resumed") phase = "running";
    else if (answer === "paused") {
      phase = "suspended";
      saved += 1;
    } else if (answer === "ended") phase = "terminated";
    return answer;
  };
  return Object.freeze({ step, get state() {
    return { phase, saved };
  } });
}
var RESOURCES = ["show", "read", "write", "network", "secrets", "exec"];
var ownStorageOf = (space) => `own/${space.id.slice(space.id.indexOf(":") + 1)}/`;
var yes = (flag) => flag ? "yes" : "no";
var STATE_TYPE = "application/vnd.holospace.state.v1+json";
var KEPT_TYPE = "application/vnd.holospace.kept.v1";
var dec2 = new TextDecoder();
function createHost(kernels, { grants = { granted: () => false, denied: () => false }, store = null } = {}) {
  const spaces = /* @__PURE__ */ new Map();
  const privateState = /* @__PURE__ */ new Map();
  const content = /* @__PURE__ */ new Map();
  const snapshots = /* @__PURE__ */ new Map();
  const log = [];
  const say = (kernel, request, answer) => {
    log.push({ kernel, request, answer });
    return answer;
  };
  const keyOf = (owner, key) => `${owner.id}/${key}`;
  const repositoryOf2 = (space) => `holospace/${space.id.slice(space.id.indexOf(":") + 1)}`;
  const kept = /* @__PURE__ */ new Map();
  const keyHere = (space, key) => key.slice(space.id.length + 1);
  async function durableState(space) {
    if (!store) return null;
    const label2 = await store.getTag(repositoryOf2(space), "state");
    if (label2 === null) return null;
    const object = await store.getObject(label2);
    if (object === null || object.artifactType !== STATE_TYPE || object.config?.identity !== space.id) return null;
    return object;
  }
  async function persist(space, phase, entries) {
    if (!store) return;
    const state = enc2.encode(JSON.stringify(entries.map(([key, value]) => [keyHere(space, key), value])));
    const config = { schema: "holospace/state/1", identity: space.id, arch: space.arch, phase, saved: space.life.state.saved, kept: kept.get(space.id) ?? {} };
    const put = await store.putObject(state, { artifactType: STATE_TYPE, config });
    await store.setTag(repositoryOf2(space), "state", put.manifest);
  }
  async function provision(definition, arch, { capabilities: capabilities2 = [], scopes: scopes2 = {}, trusted = false } = {}) {
    const id = identityOf(definition, arch);
    if (spaces.has(id)) return spaces.get(id);
    const draft = { id, arch, capabilities: Object.freeze([...capabilities2]), scopes: Object.freeze({ ...scopes2 }), trusted };
    let from;
    let recovered = "fresh";
    try {
      const durable = await durableState(draft);
      if (durable && (durable.config.phase === "suspended" || durable.config.phase === "terminated") && Number.isSafeInteger(durable.config.saved)) {
        from = { phase: durable.config.phase, saved: durable.config.saved };
        kept.set(id, { ...durable.config.kept ?? {} });
        recovered = "durable";
      }
    } catch (error) {
      recovered = error?.code ?? "unreadable";
    }
    if (spaces.has(id)) return spaces.get(id);
    const space = Object.freeze({ ...draft, index: spaces.size, recovered, life: lifeOf(kernels, from) });
    spaces.set(id, space);
    return space;
  }
  const known = (space) => spaces.get(space?.id) === space ? space : refuse3("host.unknown", "not a holospace of this host");
  async function gate(space, resource, target = "", route = "tab") {
    known(space);
    if (!RESOURCES.includes(resource)) refuse3("host.resource", `${resource} is not a resource`);
    const own = String(target).startsWith(ownStorageOf(space));
    const scope = space.scopes[resource];
    const inscope = own || (scope === void 0 ? false : scope.some((prefix) => String(target).startsWith(prefix)));
    const request = [resource, yes(space.capabilities.includes(resource)), yes(grants.denied(space.id, resource, target)), yes(space.trusted), yes(inscope), yes(grants.granted(space.id, resource, target)), route, yes(own)].join(" ");
    return say("capabilityGate", request, await kernels.capabilityGate.decide(request));
  }
  async function lifecycle(space, action, snapshot = space.life.state.saved) {
    known(space);
    let restore = null;
    const before = space.life.state;
    if (action === "resume" && before.phase === "suspended" && snapshot === before.saved) {
      restore = snapshots.get(`${space.id}#${before.saved}`) ?? null;
      if (restore === null) {
        const durable = await durableState(space);
        if (durable === null || durable.config.saved !== before.saved) refuse3("host.snapshot", `snapshot ${before.saved} of this holospace is not in the store`);
        restore = new Map(JSON.parse(dec2.decode(durable.bytes)).map(([key, value]) => [keyOf(space, key), value]));
      }
    }
    const answer = say("lifecycle", action, await space.life.step(action, snapshot));
    const mine = [...privateState].filter(([key]) => key.startsWith(`${space.id}/`));
    if (answer === "paused") {
      snapshots.set(`${space.id}#${space.life.state.saved}`, new Map(mine));
      kept.set(space.id, {});
      await persist(space, "suspended", mine);
    }
    if (answer === "resumed") {
      for (const [key] of mine) privateState.delete(key);
      for (const [key, value] of restore) privateState.set(key, value);
    }
    if (answer === "ended") {
      for (const [key] of mine) privateState.delete(key);
      kept.set(space.id, {});
      await persist(space, "terminated", []);
    }
    return answer;
  }
  async function keep(space, key, bytes, { align = "start" } = {}) {
    known(space);
    if (!store) refuse3("host.store", "this host has no store");
    if (space.life.state.phase !== "suspended") refuse3("host.not-suspended", `the holospace is ${space.life.state.phase}`);
    const put = await store.putObject(bytes, { artifactType: KEPT_TYPE, align, config: { schema: "holospace/kept/1", identity: space.id, key, saved: space.life.state.saved } });
    kept.set(space.id, { ...kept.get(space.id) ?? {}, [key]: put.manifest });
    await persist(space, "suspended", [...snapshots.get(`${space.id}#${space.life.state.saved}`) ?? []]);
    return put;
  }
  async function keptOf(space, key, { lazy = false } = {}) {
    known(space);
    const label2 = (kept.get(space.id) ?? {})[key];
    if (!store || !label2 || space.life.state.phase !== "suspended") return null;
    const object = await store.getObject(label2, { lazy });
    if (object === null || object.artifactType !== KEPT_TYPE || object.config?.identity !== space.id || object.config?.saved !== space.life.state.saved) return null;
    return object.bytes;
  }
  const running = (space) => space.life.state.phase === "running" || refuse3("host.not-running", `the holospace is ${space.life.state.phase}`);
  async function access(space, owner, kind, op, key) {
    known(space);
    known(owner);
    running(space);
    const request = `${space.index} ${owner.index} ${kind} ${op}`;
    if (say("isolation", request, await kernels.isolation.decide(request)) !== "allow") refuse3("host.isolated", `isolation refused ${op} of ${kind} state`);
    const gated = await gate(space, op, key);
    if (gated !== "allow") refuse3(`host.gate.${gated}`, `the capability gate answered ${gated} for ${op} ${key}`);
  }
  const JOURNAL = "journal";
  async function record(space, entry) {
    known(space);
    running(space);
    const request = `${space.index} ${space.index} private write`;
    if (say("isolation", request, await kernels.isolation.decide(request)) !== "allow") refuse3("host.isolated", "isolation refused the journal");
    const next = [...privateState.get(keyOf(space, JOURNAL)) ?? [], entry];
    privateState.set(keyOf(space, JOURNAL), next);
    return next.length;
  }
  const journalOf2 = (space) => known(space).life.state.phase === "running" ? [...privateState.get(keyOf(space, JOURNAL)) ?? []] : [];
  return Object.freeze({
    provision,
    gate,
    lifecycle,
    log,
    record,
    journalOf: journalOf2,
    keep,
    keptOf,
    durable: Boolean(store?.durable),
    /** Read one item of a holospace's private state. `owner` defaults to the reader. */
    async read(space, key, owner = space) {
      await access(space, owner, "private", "read", key);
      return privateState.get(keyOf(owner, key));
    },
    async write(space, key, value, owner = space) {
      await access(space, owner, "private", "write", key);
      privateState.set(keyOf(owner, key), value);
    },
    /** Shared content by name. It is never written here: only admit() adds it. */
    async readContent(space, name) {
      await access(space, space, "content", "read", name);
      return content.get(name);
    },
    async writeContent(space, name, bytes) {
      await access(space, space, "content", "write", name);
      content.set(name, bytes);
    },
    /** What fetchByName returned goes in under its key. */
    admit({ key, bytes }) {
      content.set(key, bytes);
      return key;
    },
    /**
     * A connection for a holospace. Returns { answer, serverless }: it may be
     * opened only on "allow" (from the tab itself) or "relayed" (through an
     * extension or a node, which is never called serverless).
     */
    async connect(space, target, route = "tab") {
      known(space);
      running(space);
      const answer = await gate(space, "network", target, route);
      return { answer, open: answer === "allow" || answer === "relayed", serverless: answer === "allow" };
    }
  });
}

// store.mjs
init_hash();
var refuse4 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var enc3 = new TextEncoder();
var dec3 = new TextDecoder();
var LABEL2 = /^blake3:[0-9a-f]{64}$/;
var CHUNK = 262144;
var MANIFEST_TYPE = "application/vnd.oci.image.manifest.v1+json";
var CHUNK_TYPE = "application/vnd.holospace.chunk.v1";
var CONFIG_TYPE = "application/vnd.holospace.config.v1+json";
var labelOf2 = (bytes) => `blake3:${blake3Hex(bytes)}`;
function blobPath(label2) {
  if (!LABEL2.test(label2)) refuse4("store.label", `${label2} is not a BLAKE3 \u03BA-label`);
  const hex4 = label2.slice(7);
  return `blobs/blake3/${hex4.slice(0, 2)}/${hex4.slice(2, 4)}/${hex4}`;
}
var tagPath = (repository, tag) => {
  if (!/^[a-z0-9]+(?:[._/-][a-z0-9]+)*$/.test(repository) || !/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(tag)) refuse4("store.tag", `${repository}:${tag} is not a repository and tag`);
  return `tags/${repository}/${tag}`;
};
function isEmpty(bytes) {
  if (bytes.byteOffset % 8 === 0 && bytes.length % 8 === 0) {
    const words = new BigUint64Array(bytes.buffer, bytes.byteOffset, bytes.length / 8);
    for (let i = 0; i < words.length; i++) if (words[i] !== 0n) return false;
    return true;
  }
  for (let i = 0; i < bytes.length; i++) if (bytes[i] !== 0) return false;
  return true;
}
function memoryBacking(map2 = /* @__PURE__ */ new Map()) {
  return {
    kind: "memory",
    durable: false,
    get: async (path) => map2.has(path) ? map2.get(path).slice() : null,
    has: async (path) => map2.has(path),
    put: async (path, bytes) => {
      map2.set(path, bytes.slice());
    },
    delete: async (path) => {
      map2.delete(path);
    },
    keys: async (prefix = "") => [...map2.keys()].filter((path) => path.startsWith(prefix)).sort()
  };
}
async function opfsBacking(rootName = "holospace-store") {
  const root = await (await navigator.storage.getDirectory()).getDirectoryHandle(rootName, { create: true });
  const inWorker = typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope;
  const sync = inWorker && typeof globalThis.FileSystemFileHandle?.prototype?.createSyncAccessHandle === "function";
  if (!sync && typeof globalThis.FileSystemFileHandle?.prototype?.createWritable !== "function") refuse4("store.backing", "this context cannot write to the file system");
  const fileAt = async (path, create) => {
    const parts = path.split("/");
    let dir = root;
    for (const part of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(part, { create });
    return [dir, parts.at(-1)];
  };
  const missing = (error) => error?.name === "NotFoundError" || error?.name === "TypeMismatchError";
  const busy = (error) => error?.name === "NoModificationAllowedError" || error?.name === "InvalidStateError";
  const opened2 = async (file) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await file.createSyncAccessHandle();
      } catch (error) {
        if (!busy(error)) throw error;
        if (attempt >= 40) refuse4("store.busy", "the store is being written by another tab and did not come free");
        await new Promise((wait) => setTimeout(wait, 25));
      }
    }
  };
  return {
    kind: "opfs",
    durable: true,
    async get(path) {
      let file;
      try {
        const [dir, name] = await fileAt(path, false);
        file = await dir.getFileHandle(name);
      } catch (error) {
        if (missing(error)) return null;
        throw error;
      }
      if (!sync) return new Uint8Array(await (await file.getFile()).arrayBuffer());
      const handle = await opened2(file);
      try {
        const bytes = new Uint8Array(handle.getSize());
        handle.read(bytes, { at: 0 });
        return bytes;
      } finally {
        handle.close();
      }
    },
    async has(path) {
      try {
        const [dir, name] = await fileAt(path, false);
        await dir.getFileHandle(name);
        return true;
      } catch (error) {
        if (missing(error)) return false;
        throw error;
      }
    },
    async put(path, bytes) {
      const [dir, name] = await fileAt(path, true);
      const file = await dir.getFileHandle(name, { create: true });
      if (!sync) {
        const stream = await file.createWritable();
        try {
          await stream.write(bytes);
          await stream.close();
        } catch (error) {
          await stream.abort().catch(() => {
          });
          throw error;
        }
        return;
      }
      const handle = await opened2(file);
      try {
        handle.truncate(0);
        handle.write(bytes, { at: 0 });
        handle.flush();
      } finally {
        handle.close();
      }
    },
    async delete(path) {
      try {
        const [dir, name] = await fileAt(path, false);
        await dir.removeEntry(name);
      } catch (error) {
        if (!missing(error)) throw error;
      }
    },
    /** Every path held under a prefix, in order. A folder that is not there holds nothing. */
    async keys(prefix = "") {
      const out = [];
      const walk2 = async (dir, at) => {
        for await (const [name, handle] of dir.entries()) {
          const path = at === "" ? name : `${at}/${name}`;
          if (handle.kind === "directory") {
            if (prefix.startsWith(`${path}/`) || path.startsWith(prefix) || `${path}/`.startsWith(prefix)) await walk2(handle, path);
          } else if (path.startsWith(prefix)) out.push(path);
        }
      };
      await walk2(root, "");
      return out.sort();
    }
  };
}
async function cacheBacking(name = "holospace-store") {
  const cache = await caches.open(name);
  const url = (path) => new URL(`/_holospace-store/${path}`, self.location.origin).href;
  return {
    kind: "cache",
    durable: true,
    get: async (path) => {
      const hit = await cache.match(url(path));
      return hit ? new Uint8Array(await hit.arrayBuffer()) : null;
    },
    has: async (path) => Boolean(await cache.match(url(path))),
    put: async (path, bytes) => {
      await cache.put(url(path), new Response(bytes, { headers: { "content-type": "application/octet-stream" } }));
    },
    delete: async (path) => {
      await cache.delete(url(path));
    },
    keys: async (prefix = "") => (await cache.keys()).map((request) => new URL(request.url).pathname.slice("/_holospace-store/".length)).filter((path) => path.startsWith(prefix)).sort()
  };
}
async function workerBacking(worker) {
  const waiting = /* @__PURE__ */ new Map();
  let next = 0;
  worker.onmessage = ({ data }) => {
    const done = waiting.get(data.id);
    waiting.delete(data.id);
    if (!done) return;
    if (data.ok) done.resolve(data.value);
    else done.reject(Object.assign(new Error(data.error), { code: data.code, name: data.name ?? "Error" }));
  };
  const ask = (op, path, bytes) => new Promise((resolve, reject) => {
    const id = ++next;
    waiting.set(id, { resolve, reject });
    worker.onerror = (event) => reject(Object.assign(new Error(event?.message ?? "the store's worker failed"), { code: "store.backing" }));
    worker.postMessage({ id, op, path, bytes });
  });
  const { kind, durable } = await Promise.race([ask("open"), new Promise((resolve, reject) => setTimeout(() => reject(Object.assign(new Error("the store's worker did not answer"), { code: "store.backing" })), 1e4))]);
  return {
    kind,
    durable,
    get: (path) => ask("get", path),
    has: (path) => ask("has", path),
    put: async (path, bytes) => {
      await ask("put", path, bytes);
    },
    delete: async (path) => {
      await ask("delete", path);
    },
    keys: (prefix = "") => ask("keys", prefix)
  };
}
async function bestBacking() {
  const onPage = typeof WorkerGlobalScope === "undefined" && typeof Worker === "function" && typeof document !== "undefined";
  if (onPage) {
    try {
      const source = new URL("./store-worker.bundle.mjs", import.meta.url).href;
      const start = URL.createObjectURL(new Blob([`import ${JSON.stringify(source)};`], { type: "text/javascript" }));
      const worker = new Worker(start, { type: "module" });
      try {
        const backing = await workerBacking(worker);
        if (backing.durable) return backing;
        worker.terminate();
      } catch (error) {
        worker.terminate();
        throw error;
      } finally {
        URL.revokeObjectURL(start);
      }
    } catch {
    }
  }
  try {
    if (globalThis.navigator?.storage?.getDirectory) return await holds(await opfsBacking());
  } catch {
  }
  try {
    if (globalThis.caches) return await holds(await cacheBacking());
  } catch {
  }
  return memoryBacking();
}
async function holds(backing) {
  const path = `probe/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const sent = Uint8Array.of(104, 111, 108, 100, 115);
  await backing.put(path, sent);
  const back = await backing.get(path);
  await backing.delete(path);
  if (back === null || back.length !== sent.length || back.some((byte, i) => byte !== sent[i])) refuse4("store.backing", `the ${backing.kind} backing does not hold what it is given`);
  return backing;
}
function openStore(backing, kernels, { discards = () => true } = {}) {
  const emptyLabels = /* @__PURE__ */ new Map();
  const present = /* @__PURE__ */ new Set();
  const emptyLabel = (size) => {
    if (!emptyLabels.has(size)) emptyLabels.set(size, labelOf2(new Uint8Array(size)));
    return emptyLabels.get(size);
  };
  async function putBlob(bytes) {
    const label2 = labelOf2(bytes);
    if (present.has(label2)) return { label: label2, stored: false };
    const path = blobPath(label2);
    const had = await backing.has(path);
    if (!had) await backing.put(path, bytes);
    present.add(label2);
    return { label: label2, stored: !had };
  }
  async function getBlob(label2) {
    const path = blobPath(label2);
    const bytes = await backing.get(path);
    if (bytes === null) return null;
    const answer = await kernels.admission.decide(`${labelOf2(bytes) === label2 ? "matches" : "differs"} blake3 runtime none`);
    if (answer === "accept") return bytes;
    if (discards()) await backing.delete(path);
    present.delete(label2);
    refuse4("store.corrupt", `what the store held under ${label2} was not that content; it was ${discards() ? "discarded" : "refused"}`);
  }
  async function putObject(bytes, { artifactType, config = {}, chunk = CHUNK, align = "start" } = {}) {
    if (!artifactType) refuse4("store.type", "an object needs an artifact type");
    const layers = [];
    let stored = 0;
    let storedBytes = 0;
    const first = align === "end" && bytes.length % chunk !== 0 ? bytes.length % chunk : chunk;
    for (let at = 0, size = first; at < bytes.length; at += size, size = chunk) {
      const part = bytes.subarray(at, Math.min(at + size, bytes.length));
      let label3;
      if (isEmpty(part)) {
        label3 = emptyLabel(part.length);
        if (!present.has(label3)) {
          if (!await backing.has(blobPath(label3))) {
            await backing.put(blobPath(label3), part);
            stored++;
            storedBytes += part.length;
          }
          present.add(label3);
        }
      } else {
        const put = await putBlob(part);
        label3 = put.label;
        if (put.stored) {
          stored++;
          storedBytes += part.length;
        }
      }
      layers.push({ mediaType: CHUNK_TYPE, digest: label3, size: part.length });
    }
    const configBytes = enc3.encode(JSON.stringify(config));
    const configPut = await putBlob(configBytes);
    const manifest = enc3.encode(JSON.stringify({
      schemaVersion: 2,
      mediaType: MANIFEST_TYPE,
      artifactType,
      config: { mediaType: CONFIG_TYPE, digest: configPut.label, size: configBytes.length },
      layers
    }));
    const { label: label2 } = await putBlob(manifest);
    return { manifest: label2, bytes: bytes.length, chunks: layers.length, stored, storedBytes };
  }
  async function getObject(label2, { lazy = false } = {}) {
    const manifestBytes = await getBlob(label2);
    if (manifestBytes === null) return null;
    let manifest;
    try {
      manifest = JSON.parse(dec3.decode(manifestBytes));
    } catch {
      refuse4("store.manifest", `${label2} is not a manifest`);
    }
    if (manifest?.schemaVersion !== 2 || manifest.mediaType !== MANIFEST_TYPE || !Array.isArray(manifest.layers) || !LABEL2.test(manifest.config?.digest ?? "")) refuse4("store.manifest", `${label2} is not a manifest this store wrote`);
    const configBytes = await getBlob(manifest.config.digest);
    if (configBytes === null) refuse4("store.missing", `the config of ${label2} is not in the store`);
    const total = manifest.layers.reduce((sum, layer) => sum + layer.size, 0);
    const seen = /* @__PURE__ */ new Map();
    const placed = [];
    let at = 0;
    for (const layer of manifest.layers) {
      if (!Number.isSafeInteger(layer.size) || layer.size < 0 || at + layer.size > total) refuse4("store.manifest", `${label2} lists a chunk of a bad size`);
      if (layer.digest !== emptyLabel(layer.size)) {
        if (!seen.has(layer.digest)) {
          const part = await getBlob(layer.digest);
          if (part === null) refuse4("store.missing", `a chunk of ${label2} is not in the store`);
          if (part.length !== layer.size) refuse4("store.manifest", `a chunk of ${label2} is not the size its manifest states`);
          seen.set(layer.digest, part);
        }
        placed.push([at, seen.get(layer.digest)]);
      }
      at += layer.size;
    }
    const assemble = () => {
      const bytes = new Uint8Array(total);
      for (const [offset, part] of placed) bytes.set(part, offset);
      return bytes;
    };
    return { manifest: label2, artifactType: manifest.artifactType, config: JSON.parse(dec3.decode(configBytes)), size: total, bytes: lazy ? assemble : assemble() };
  }
  return Object.freeze({
    kind: backing.kind,
    durable: backing.durable,
    putBlob,
    getBlob,
    putObject,
    getObject,
    hasBlob: (label2) => backing.has(blobPath(label2)),
    /** The label of every blob held, in order. A backing that cannot list what it holds refuses (store.list). */
    async labels() {
      if (typeof backing.keys !== "function") refuse4("store.list", "this backing cannot list what it holds");
      return (await backing.keys("blobs/blake3/")).map((path) => `blake3:${path.slice(path.lastIndexOf("/") + 1)}`).filter((label2) => LABEL2.test(label2));
    },
    /** The tags of a repository, in order. */
    async tagsOf(repository) {
      if (typeof backing.keys !== "function") refuse4("store.list", "this backing cannot list what it holds");
      const prefix = `${tagPath(repository, "x").slice(0, -1)}`;
      return (await backing.keys(prefix)).map((path) => path.slice(prefix.length)).filter((tag) => !tag.includes("/"));
    },
    /** Point a tag at a manifest. `expect` makes it conditional, as a registry's compare-and-set does: null means "only if absent". */
    async setTag(repository, tag, label2, { expect } = {}) {
      if (!LABEL2.test(label2)) refuse4("store.label", `${label2} is not a BLAKE3 \u03BA-label`);
      const path = tagPath(repository, tag);
      if (expect !== void 0) {
        const current = await backing.get(path);
        const now = current === null ? null : dec3.decode(current);
        if (now !== expect) refuse4("store.conflict", `${repository}:${tag} is ${now}, not ${expect}`);
      }
      await backing.put(path, enc3.encode(label2));
    },
    /** The label a tag points at, or null. A tag that does not hold a label is treated as absent. */
    async getTag(repository, tag) {
      const bytes = await backing.get(tagPath(repository, tag));
      const label2 = bytes === null ? null : dec3.decode(bytes);
      return label2 !== null && LABEL2.test(label2) ? label2 : null;
    },
    deleteTag: (repository, tag) => backing.delete(tagPath(repository, tag))
  });
}

// session.mjs
var refuse5 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
async function sessionAt(open, journal, { asBytes: asBytes3, asText: asText2 }) {
  const session = await open();
  for (const [index, entry] of journal.entries()) {
    if (entry.error !== void 0) {
      session.close();
      break;
    }
    let answers;
    try {
      answers = (await session.dispatch(asBytes3(entry.request))).map(asText2);
    } catch (error) {
      session.close();
      refuse5("session.diverged", `step ${index + 1} answered when journaled and fails now: ${error?.code ?? error?.message}`);
    }
    if (!same(answers, entry.answers ?? [])) {
      session.close();
      refuse5("session.diverged", `step ${index + 1} does not answer what the journal says it answered`);
    }
  }
  return session;
}
var STEPS_MAXIMUM = 1e4;
function roomIn(journal) {
  if (journal.length >= STEPS_MAXIMUM) refuse5("session.full", `the session has taken ${STEPS_MAXIMUM} steps, the most it keeps; terminate the holospace to begin a new one`);
}
async function stepOf(session, request, { asBytes: asBytes3, asText: asText2 }) {
  if (session.closed) refuse5("session.closed", "the session has ended; terminate the holospace to begin a new one");
  try {
    return { request, answers: (await session.dispatch(asBytes3(request))).map(asText2) };
  } catch (error) {
    return { request, error: error?.code ?? "session.failed" };
  }
}
var enc4 = new TextEncoder();
var strict = new TextDecoder("utf-8", { fatal: true });
var hexOf2 = (bytes) => "hex:" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
var asText = (bytes) => {
  try {
    const text = strict.decode(bytes);
    return /[ --]/.test(text) ? hexOf2(bytes) : text;
  } catch {
    return hexOf2(bytes);
  }
};
var asBytes2 = (text) => /^hex:(?:[0-9a-f]{2})*$/.test(text) ? Uint8Array.from(text.slice(4).match(/../g) ?? [], (h) => parseInt(h, 16)) : enc4.encode(text);

// workspace.mjs
var refuse6 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var PATH_MAXIMUM = 1024;
var isBytes2 = (value) => Object.prototype.toString.call(value) === "[object Uint8Array]";
function checkPath(path) {
  if (typeof path !== "string") refuse6("fs.path", "a path is text");
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  if (trimmed === "") return "";
  if (trimmed.length > PATH_MAXIMUM) refuse6("fs.path", `a path is at most ${PATH_MAXIMUM} characters`);
  for (const segment of trimmed.split("/")) {
    if (segment === "" || segment === "." || segment === "..") refuse6("fs.path", `${JSON.stringify(path)} is not a path inside the workspace`);
    if (/[\u0000-\u001f\u007f\\]/.test(segment)) refuse6("fs.path", `${JSON.stringify(path)} has a character a file name here may not have`);
  }
  return trimmed;
}
var parentOf = (path) => path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
function workspaceProvider(call) {
  const ask = (op, payload) => call("fs", { op, ...payload });
  const statOrNull = async (path) => ask("stat", { path });
  const stat = async (path) => await statOrNull(checkPath(path)) ?? refuse6("fs.absent", `${path} does not exist`);
  return Object.freeze({
    stat,
    async readDirectory(path) {
      const entries = await ask("list", { path: checkPath(path) });
      if (entries === null) refuse6("fs.absent", `${path} is not a folder`);
      return entries;
    },
    async readFile(path) {
      const got = await ask("read", { path: checkPath(path) });
      if (got === null) refuse6("fs.absent", `${path} is not a file`);
      return new Uint8Array(got.bytes);
    },
    async writeFile(path, bytes, { create = true, overwrite = true } = {}) {
      const at = checkPath(path);
      if (at === "") refuse6("fs.path", "the workspace itself is not a file");
      if (!isBytes2(bytes)) refuse6("fs.content", "a file's content is bytes");
      const existing = await statOrNull(at);
      if (existing?.dir) refuse6("fs.is-folder", `${path} is a folder`);
      if (existing === null && !create) refuse6("fs.absent", `${path} does not exist`);
      if (existing !== null && !overwrite) refuse6("fs.exists", `${path} already exists`);
      if (parentOf(at) !== "") await ask("mkdir", { path: parentOf(at) });
      await ask("write", { path: at, data: bytes });
    },
    /**
     * Many files in one change: { path: bytes }, or [[path, bytes]]. Parents are made and files that
     * exist are replaced. Where the folder can (a stored workspace), it is one saved version, all or
     * nothing; a machine's folder takes them one after another.
     */
    async writeFiles(files) {
      const entries = (files instanceof Map || Array.isArray(files) ? [...files] : Object.entries(files ?? {})).map(([path, bytes]) => {
        const at = checkPath(path);
        if (at === "") refuse6("fs.path", "the workspace itself is not a file");
        if (!isBytes2(bytes)) refuse6("fs.content", "a file's content is bytes");
        return [at, bytes];
      });
      if (entries.length === 0) return;
      try {
        await ask("writeAll", { files: entries });
      } catch (error) {
        if (error?.code !== "fs.request") throw error;
        for (const [at, bytes] of entries) {
          if (parentOf(at) !== "") await ask("mkdir", { path: parentOf(at) });
          await ask("write", { path: at, data: bytes });
        }
      }
    },
    async createDirectory(path) {
      const at = checkPath(path);
      if (at !== "") await ask("mkdir", { path: at });
    },
    async delete(path) {
      const at = checkPath(path);
      if (at === "") refuse6("fs.path", "the workspace itself is not deleted");
      if (!await ask("delete", { path: at })) refuse6("fs.absent", `${path} does not exist`);
    },
    async rename(from, to, { overwrite = false } = {}) {
      const source = checkPath(from);
      const target = checkPath(to);
      if (source === "" || target === "") refuse6("fs.path", "the workspace itself is not renamed");
      if (!overwrite && await statOrNull(target) !== null) refuse6("fs.exists", `${to} already exists`);
      if (!await ask("rename", { path: source, to: target })) refuse6("fs.absent", `${from} does not exist`);
    }
  });
}
var FILE_RESOURCE = Object.freeze({ stat: "read", readDirectory: "read", readFile: "read", writeFile: "write", createDirectory: "write", delete: "write", rename: "write" });
function gatedProvider(provider, ask) {
  const pass = async (resource, path) => {
    const at = checkPath(path);
    const answer = await ask(resource, at);
    if (answer !== "allow") throw Object.assign(new Error(`${resource} of ${JSON.stringify(at)} is not allowed: the gate answered ${answer}`), { code: "fs.denied", answer, resource });
  };
  const gated = {
    // Every path is asked about before any file is written.
    async writeFiles(files) {
      const entries = files instanceof Map || Array.isArray(files) ? [...files] : Object.entries(files ?? {});
      for (const [path] of entries) await pass("write", path);
      return provider.writeFiles(entries);
    }
  };
  for (const [method, resource] of Object.entries(FILE_RESOURCE)) {
    gated[method] = async (path, ...rest) => {
      await pass(resource, path);
      if (method === "rename") await pass(resource, rest[0]);
      return provider[method](path, ...rest);
    };
  }
  return Object.freeze(gated);
}
function quotaProvider(provider, { quota, limit = 1e5 } = {}) {
  const most = BigInt(quota);
  const sizes = async () => new Map((await walk(provider, { limit })).filter((entry) => !entry.dir).map((entry) => [entry.path, entry.size]));
  const used = async () => {
    let sum = 0n;
    for (const size of (await sizes()).values()) sum += BigInt(size);
    return sum;
  };
  const room = async (entries) => {
    const held = await sizes();
    for (const [path, bytes] of entries) held.set(checkPath(path), bytes.length);
    let would = 0n;
    for (const size of held.values()) would += BigInt(size);
    if (would > most) throw Object.assign(new Error(`this would bring the folder to ${would} bytes; it may hold ${most}`), { code: "fs.quota", quota: most, would });
  };
  return Object.freeze({
    ...provider,
    async writeFile(path, bytes, options) {
      if (isBytes2(bytes)) await room([[path, bytes]]);
      return provider.writeFile(path, bytes, options);
    },
    async writeFiles(files) {
      const entries = files instanceof Map || Array.isArray(files) ? [...files] : Object.entries(files ?? {});
      if (entries.every(([, bytes]) => isBytes2(bytes))) await room(entries);
      return provider.writeFiles(entries);
    },
    used,
    quota: most
  });
}
async function snapshotOf(provider, { digest = null, digestMaximum = 262144, limit = 500 } = {}) {
  const state = /* @__PURE__ */ new Map();
  for (const entry of await walk(provider, { limit })) {
    if (entry.dir) state.set(entry.path, "dir");
    else if (entry.label) state.set(entry.path, `${entry.size}:${entry.label}`);
    else if (digest && entry.size <= digestMaximum) state.set(entry.path, `${entry.size}:${await digest(await provider.readFile(entry.path))}`);
    else state.set(entry.path, `${entry.size}:`);
  }
  return state;
}
function changesBetween(before, after) {
  const changes = [];
  for (const [path, now] of after) {
    if (!before.has(path)) changes.push({ type: "added", path });
    else if (before.get(path) !== now) changes.push({ type: "updated", path });
  }
  for (const path of before.keys()) if (!after.has(path)) changes.push({ type: "deleted", path });
  return changes.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}
async function walk(provider, { path = "", limit = 500 } = {}) {
  const out = [];
  const visit = async (folder) => {
    for (const entry of await provider.readDirectory(folder)) {
      if (out.length >= limit) return;
      const at = folder === "" ? entry.name : `${folder}/${entry.name}`;
      out.push(entry.label ? { path: at, dir: entry.dir, size: entry.size, label: entry.label } : { path: at, dir: entry.dir, size: entry.size });
      if (entry.dir) await visit(at);
    }
  };
  await visit(checkPath(path));
  return out;
}

// hologram.mjs
var enc5 = new TextEncoder();
var dec4 = new TextDecoder();
var refuse7 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var LABEL3 = /^blake3:[0-9a-f]{64}$/;
var KAPPA2 = 71;
var IRI = Object.freeze({
  capabilitySet: "https://hologram.foundation/realization/capability-set",
  containerManifest: "https://hologram.foundation/realization/container-manifest",
  snapshot: "https://hologram.foundation/realization/snapshot",
  appManifest: "https://hologram.foundation/realization/app-manifest",
  // Not one of Hologram's, and not in its namespace: the journal of a Prism guest, a Prism format (README, "The journal object").
  journal: "https://uor.foundation/prism/journal/v1"
});
var u32 = (value) => {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, value, true);
  return out;
};
var u642 = (value) => {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setBigUint64(0, BigInt(value), true);
  return out;
};
var join = (parts) => {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
};
var str = (text) => {
  const bytes = enc5.encode(text);
  return join([u32(bytes.length), bytes]);
};
var label = (value) => LABEL3.test(value ?? "") ? enc5.encode(value) : refuse7("hologram.label", `${JSON.stringify(value)} is not a blake3 \u03BA-label`);
function encode(iri, refs, payload) {
  return join([enc5.encode(iri), Uint8Array.of(0), u32(refs.length), ...refs.map(label), u32(payload.length), payload]);
}
function decode(iri, bytes) {
  const head = enc5.encode(iri);
  if (bytes.length < head.length + 9 || bytes[head.length] !== 0 || !head.every((byte, i) => bytes[i] === byte)) refuse7("hologram.iri", `these bytes are not a ${iri.slice(iri.lastIndexOf("/") + 1)}`);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = head.length + 1;
  const count = view.getUint32(at, true);
  at += 4;
  if (at + count * KAPPA2 + 4 > bytes.length) refuse7("hologram.truncated", "the realization is cut short");
  const refs = [];
  for (let i = 0; i < count; i++) {
    const ref = dec4.decode(bytes.subarray(at, at + KAPPA2));
    if (!LABEL3.test(ref)) refuse7("hologram.label", "a reference is not a \u03BA-label");
    refs.push(ref);
    at += KAPPA2;
  }
  const length = view.getUint32(at, true);
  at += 4;
  if (at + length !== bytes.length) refuse7("hologram.truncated", "the realization's payload is not the length it states");
  return { refs, payload: bytes.slice(at, at + length) };
}
var NEP1 = enc5.encode("NEP1");
var ordered = (scopes2) => [...new Set(scopes2)].sort((a, b) => {
  const [x, y] = [enc5.encode(a), enc5.encode(b)];
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
});
var scopes = (list) => join([u32(list.length), ...list.map(str)]);
function capabilities({ storageRoots = [], storageQuotaBytes = 0, fetchEndpoints = [], announceEndpoints = [], publishChannels = [], subscribeChannels = [], memoryMaxBytes = 0, cpuTimePerEventMs = 0, priorityWeight = 0 } = {}) {
  return Object.freeze({ storageRoots: Object.freeze([...storageRoots]), storageQuotaBytes: BigInt(storageQuotaBytes), fetchEndpoints: Object.freeze([...fetchEndpoints]), announceEndpoints: Object.freeze([...announceEndpoints]), publishChannels: Object.freeze([...publishChannels]), subscribeChannels: Object.freeze([...subscribeChannels]), memoryMaxBytes: BigInt(memoryMaxBytes), cpuTimePerEventMs: BigInt(cpuTimePerEventMs), priorityWeight: Number(priorityWeight) });
}
function capabilitySetBytes(given) {
  const c = capabilities(given);
  const [fetch2, announce] = [ordered(c.fetchEndpoints), ordered(c.announceEndpoints)];
  const payload = [u32(c.storageRoots.length), u32(c.publishChannels.length), u32(c.subscribeChannels.length), u642(c.storageQuotaBytes), u642(c.memoryMaxBytes), u642(c.cpuTimePerEventMs), u32(c.priorityWeight), Uint8Array.of(0)];
  if (fetch2.length > 0 || announce.length > 0) payload.push(NEP1, scopes(fetch2), scopes(announce));
  return encode(IRI.capabilitySet, [...c.storageRoots, ...c.publishChannels, ...c.subscribeChannels], join(payload));
}
function capabilitySetOf(bytes) {
  const { refs, payload } = decode(IRI.capabilitySet, bytes);
  if (payload.length < 41) refuse7("hologram.truncated", "the capability set's payload is cut short");
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  const [roots, publish, subscribe] = [view.getUint32(0, true), view.getUint32(4, true), view.getUint32(8, true)];
  if (roots + publish + subscribe !== refs.length) refuse7("hologram.malformed", "the capability set's counts are not its references");
  if (payload[40] !== 0) refuse7("hologram.malformed", "the capability set carries the legacy ambient-network flag");
  const lists = [[], []];
  if (payload.length > 41) {
    if (!NEP1.every((byte, i) => payload[41 + i] === byte)) refuse7("hologram.malformed", "the capability set's extension is not known");
    let at = 45;
    for (const list of lists) {
      const count = view.getUint32(at, true);
      at += 4;
      for (let i = 0; i < count; i++) {
        const length = view.getUint32(at, true);
        at += 4;
        list.push(dec4.decode(payload.subarray(at, at + length)));
        at += length;
      }
    }
    if (at !== payload.length) refuse7("hologram.malformed", "the capability set's extension is not the length it states");
  }
  return capabilities({ storageRoots: refs.slice(0, roots), publishChannels: refs.slice(roots, roots + publish), subscribeChannels: refs.slice(roots + publish), storageQuotaBytes: view.getBigUint64(12, true), memoryMaxBytes: view.getBigUint64(20, true), cpuTimePerEventMs: view.getBigUint64(28, true), priorityWeight: view.getUint32(36, true), fetchEndpoints: lists[0], announceEndpoints: lists[1] });
}
function admits(parentGiven, childGiven) {
  const [parent, child] = [capabilities(parentGiven), capabilities(childGiven)];
  const subset = (a, b) => a.every((item) => b.includes(item));
  const budget = (p, c) => p === 0n || c !== 0n && c <= p;
  const split = (scope) => {
    const rest = scope.slice("https://".length);
    const slash = rest.indexOf("/");
    return [rest.slice(0, slash), rest.slice(slash)];
  };
  const within = (p, c) => {
    const [pa, pp] = split(p);
    const [ca, cp] = split(c);
    return pa === ca && (pp === "/" || cp === pp || cp.startsWith(pp) && (pp.endsWith("/") || cp[pp.length] === "/"));
  };
  const endpoints = (c, p) => c.every((candidate) => p.some((scope) => within(scope, candidate)));
  return subset(child.storageRoots, parent.storageRoots) && subset(child.publishChannels, parent.publishChannels) && subset(child.subscribeChannels, parent.subscribeChannels) && budget(parent.storageQuotaBytes, child.storageQuotaBytes) && budget(parent.memoryMaxBytes, child.memoryMaxBytes) && budget(parent.cpuTimePerEventMs, child.cpuTimePerEventMs) && child.priorityWeight <= Math.max(parent.priorityWeight, 1) && endpoints(child.fetchEndpoints, parent.fetchEndpoints) && endpoints(child.announceEndpoints, parent.announceEndpoints);
}
var containerManifestBytes = ({ code, initialState, parameters }) => encode(IRI.containerManifest, [code, initialState, parameters], new Uint8Array());
function containerManifestOf(bytes) {
  const { refs, payload } = decode(IRI.containerManifest, bytes);
  if (refs.length !== 3 || payload.length !== 0) refuse7("hologram.malformed", "a container manifest is three references and no payload");
  return { code: refs[0], initialState: refs[1], parameters: refs[2] };
}
var snapshotBytes = ({ containerId, previous = null, storageUsed = 0, state }) => encode(IRI.snapshot, previous === null ? [containerId] : [containerId, previous], join([u642(storageUsed), state]));
function snapshotOf2(bytes) {
  const { refs, payload } = decode(IRI.snapshot, bytes);
  if (refs.length < 1 || refs.length > 2 || payload.length < 8) refuse7("hologram.malformed", "a snapshot is a container, an optional previous snapshot, and a ledger");
  return { containerId: refs[0], previous: refs[1] ?? null, storageUsed: new DataView(payload.buffer, payload.byteOffset, 8).getBigUint64(0, true), state: payload.slice(8) };
}
var LAYER_KIND = Object.freeze({ wasm: 0, view: 3 });
var HOLOSPACE_LIMITS = Object.freeze({ memoryMaxBytes: 64n * 1024n * 1024n, cpuTimePerEventMs: 2000n, storageQuotaBytes: 64n * 1024n * 1024n });
function bounded(given, limits = HOLOSPACE_LIMITS) {
  const c = capabilities(given);
  const least = (own, limit) => own === 0n || own > limit ? limit : own;
  return capabilities({ ...c, memoryMaxBytes: least(c.memoryMaxBytes, limits.memoryMaxBytes), cpuTimePerEventMs: least(c.cpuTimePerEventMs, limits.cpuTimePerEventMs), storageQuotaBytes: least(c.storageQuotaBytes, limits.storageQuotaBytes) });
}
function containerRuntime({ store, engine: engine2, names = null }) {
  const put = (bytes) => store.put("blake3", bytes);
  const need = async (kappa4, what) => await store.get(kappa4) ?? refuse7("runtime.absent", `${what} ${kappa4} is not in the store`);
  const instances = /* @__PURE__ */ new Map();
  const revoked = /* @__PURE__ */ new Set();
  const delegatedFrom = /* @__PURE__ */ new Map();
  let next = 1;
  const isRevoked = (caps) => {
    for (let at = caps, hops = 0; at !== void 0 && hops < 1024; at = delegatedFrom.get(at), hops++) if (revoked.has(at)) return true;
    return false;
  };
  const live = (handle) => instances.get(handle) ?? refuse7("runtime.handle", `no container has the handle ${handle}`);
  const allowed = (caps) => {
    if (isRevoked(caps)) refuse7("runtime.revoked", `the capability set ${caps} is revoked, itself or through the one it was delegated from`);
  };
  const capsOf = async (kappa4) => capabilitySetOf(await need(kappa4, "the capability set"));
  async function start(id, caps, snapshot = null, storage = null, name = null) {
    allowed(caps);
    const grant = await capsOf(caps);
    const manifest = containerManifestOf(await need(id, "the container"));
    const onSaved = name === null || names === null ? null : ({ state }) => names.set(name, dec4.decode(state));
    const instance = await engine2.instantiate(await need(manifest.code, "the container's code"), { capabilities: grant, store, onSaved, containerId: id });
    let used = 0n;
    if (snapshot === null) await engine2.init(instance, await need(manifest.initialState, "the container's initial state"));
    else {
      await engine2.restore(instance, snapshot.state);
      used = snapshot.storageUsed;
    }
    const handle = next++;
    instances.set(handle, { id, caps, instance, phase: "running", previous: snapshot?.kappa ?? null, used, storage, name });
    return handle;
  }
  return Object.freeze({
    /**
     * Store the code, the initial state and the parameters, then the manifest. Its κ is the container's id.
     * `code` may be the κ of code the store already holds, which is then neither read nor written again: the
     * id is a function of the labels alone. Code the store does not hold is refused (runtime.absent).
     */
    async provision({ code, initialState = new Uint8Array(), parameters = new Uint8Array() }) {
      const codeKappa = typeof code === "string" ? await store.contains(code) ? code : refuse7("runtime.absent", `the code ${code} is not in the store`) : await put(code);
      return put(containerManifestBytes({ code: codeKappa, initialState: await put(initialState), parameters: await put(parameters) }));
    },
    /** Store a capability set. Its κ is the authority a container is spawned under. */
    grant: (caps) => put(capabilitySetBytes(caps)),
    /**
     * Spawn a container. `storage` is the container's own storage, if it has one: anything with used(),
     * as holospace.mjs's storage(space) has. A snapshot then carries what it holds at the suspend.
     * `name` is the caller's name for it (a holospace's id, say): with `names` given to the runtime, what the
     * engine saves as the container runs is remembered under it.
     */
    spawn: (id, caps, { storage = null, name = null } = {}) => start(id, caps, null, storage, name),
    /**
     * A container whose tab was gone before it was suspended: started again from what its engine had saved
     * under `name`. What it has is every step that was saved, each whole; a step that was answered and not
     * yet saved is not there. Nothing saved under the name is refused (runtime.absent), and so is a journal
     * that is another container's (engine.container): a name never carries one app's steps into another.
     */
    async recover(name, id, caps, { storage = null } = {}) {
      const saved = names === null ? null : await names.get(name);
      if (typeof saved !== "string" || saved === "") refuse7("runtime.absent", `nothing is saved under the name ${name}`);
      return start(id, caps, { state: enc5.encode(saved), storageUsed: 0n, kappa: null }, storage, name);
    },
    /** How far a container's steps are saved: { steps, saved }. A step counts as saved only once the store has answered. */
    saved(handle) {
      const held = live(handle);
      return engine2.savedOf?.(held.instance) ?? null;
    },
    /** Wait until everything answered so far is saved. A page calls this when it is hidden; suspend does it itself. */
    flush: async (handle) => {
      for (const held of handle === void 0 ? instances.values() : [live(handle)]) await engine2.flush?.(held.instance);
    },
    /** A child under a running parent. Its capability set must be one the parent's admits. */
    async spawnChild(parent, id, caps, { storage = null } = {}) {
      const holder = live(parent);
      allowed(holder.caps);
      if (!admits(await capsOf(holder.caps), await capsOf(caps))) refuse7("runtime.containment", "a child cannot hold more than its parent");
      delegatedFrom.set(caps, holder.caps);
      return start(id, caps, null, storage);
    },
    /** Deliver one event. The runtime writes nothing for it: what an engine keeps of an event, and when it saves it, is the engine's. */
    async event(handle, bytes) {
      const held = live(handle);
      if (held.phase !== "running") refuse7("runtime.phase", `the container is ${held.phase}`);
      allowed(held.caps);
      return engine2.event(held.instance, bytes);
    },
    /** Suspend: the state goes into the store as a snapshot, and the snapshot's κ is the answer. */
    async suspend(handle) {
      const held = live(handle);
      if (held.phase !== "running") refuse7("runtime.phase", `the container is ${held.phase}`);
      if (held.storage) held.used = BigInt(await held.storage.used());
      const kappa4 = await put(snapshotBytes({ containerId: held.id, previous: held.previous, storageUsed: held.used, state: await engine2.state(held.instance) }));
      held.phase = "suspended";
      held.previous = kappa4;
      await engine2.dispose?.(held.instance);
      return kappa4;
    },
    /** Resume from a snapshot's κ, into a new handle. Nothing but content is needed: any store that holds it will do. */
    async resume(snapshotKappa, caps, { storage = null, name = null } = {}) {
      const snapshot = snapshotOf2(await need(snapshotKappa, "the snapshot"));
      return start(snapshot.containerId, caps, { ...snapshot, kappa: snapshotKappa }, storage, name);
    },
    /** Remove the instance. A handle that is not held is refused at once; what is answered is the engine's release of it. */
    terminate(handle) {
      const held = live(handle);
      instances.delete(handle);
      return Promise.resolve(engine2.dispose?.(held.instance)).then(() => {
      });
    },
    info(handle) {
      const held = instances.get(handle);
      return held ? { id: held.id, capabilities: held.caps, phase: held.phase, storageUsed: held.used } : null;
    },
    list: () => [...instances.keys()],
    /** Revoke a capability set. Everything spawned under it, or under one delegated from it, is refused from now on. */
    revoke(caps) {
      revoked.add(caps);
    },
    /** What the engine holds for a container now: for a test, and for a caller that shows it. */
    stateOf: (handle) => engine2.state(live(handle).instance)
  });
}
var PAGE = 65536;
var leb = (value) => {
  const out = [];
  let rest = value >>> 0;
  do {
    let byte = rest & 127;
    rest >>>= 7;
    if (rest !== 0) byte |= 128;
    out.push(byte);
  } while (rest !== 0);
  return out;
};
var readLeb = (bytes, at) => {
  let value = 0, shift = 0, byte;
  do {
    byte = bytes[at++];
    value |= (byte & 127) << shift;
    shift += 7;
  } while (byte & 128);
  return [value >>> 0, at];
};
function capMemory(wasm2, maximumBytes) {
  const pages = Number(BigInt(maximumBytes) / BigInt(PAGE));
  if (wasm2.length < 8 || wasm2[0] !== 0 || wasm2[1] !== 97 || wasm2[2] !== 115 || wasm2[3] !== 109) refuse7("engine.module", "the guest is not a WebAssembly module");
  const parts = [wasm2.subarray(0, 8)];
  let found = false;
  for (let at = 8; at < wasm2.length; ) {
    const id = wasm2[at];
    const [size, body] = readLeb(wasm2, at + 1);
    const end = body + size;
    if (id !== 5) {
      parts.push(wasm2.subarray(at, end));
      at = end;
      continue;
    }
    const [count, first] = readLeb(wasm2, body);
    if (count !== 1) refuse7("engine.memory", "a guest has exactly one memory");
    const flags = wasm2[first];
    if (flags & ~1) refuse7("engine.memory", "a guest's memory is plain: not shared, not 64-bit");
    const [minimum, afterMinimum] = readLeb(wasm2, first + 1);
    const [stated, afterLimits] = flags & 1 ? readLeb(wasm2, afterMinimum) : [null, afterMinimum];
    if (minimum > pages) refuse7("engine.memory", `the guest starts with ${minimum * PAGE} bytes of memory; this holospace grants ${pages * PAGE}`);
    const limited = [...leb(1), 1, ...leb(minimum), ...leb(stated === null ? pages : Math.min(stated, pages)), ...wasm2.subarray(afterLimits, end)];
    parts.push(Uint8Array.from([5, ...leb(limited.length), ...limited]));
    found = true;
    at = end;
  }
  if (!found) refuse7("engine.memory", "the guest defines no memory");
  return join(parts);
}
var JOURNAL_VERSION = 1;
function journalBytes({ containerId, previous = null, steps }) {
  if (steps.length === 0) refuse7("hologram.journal", "a journal object holds at least one step");
  return encode(IRI.journal, previous === null ? [containerId] : [containerId, previous], join([u32(JOURNAL_VERSION), u32(steps.length), ...steps.flatMap(({ request, answer }) => [u32(request.length), request, u32(answer.length), answer])]));
}
function journalOf(bytes) {
  const { refs, payload } = decode(IRI.journal, bytes);
  if (refs.length < 1 || refs.length > 2) refuse7("hologram.journal", "a journal object refers to its container, and then to the one before it or to nothing more");
  const view = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
  if (payload.length < 8) refuse7("hologram.truncated", "the journal object is cut short");
  if (view.getUint32(0, true) !== JOURNAL_VERSION) refuse7("hologram.journal", `this is journal version ${view.getUint32(0, true)}; version ${JOURNAL_VERSION} is read here`);
  const count = view.getUint32(4, true);
  if (count === 0) refuse7("hologram.journal", "a journal object holds at least one step");
  let at = 8;
  const take = () => {
    if (at + 4 > payload.length) refuse7("hologram.truncated", "the journal object is cut short");
    const length = view.getUint32(at, true);
    at += 4;
    if (at + length > payload.length) refuse7("hologram.truncated", "the journal object is cut short");
    const part = payload.slice(at, at + length);
    at += length;
    return part;
  };
  const steps = [];
  for (let i = 0; i < count; i++) steps.push({ request: take(), answer: take() });
  if (at !== payload.length) refuse7("hologram.truncated", "the journal object holds more than its steps");
  return { containerId: refs[0], previous: refs[1] ?? null, steps };
}
var CHAIN_MAXIMUM = 1e5;
async function journalFrom(store, state, { containerId = null } = {}) {
  if (state.length === 0) return [];
  let at = dec4.decode(state);
  if (state.length !== KAPPA2 || !LABEL3.test(at)) refuse7("engine.state", "a Prism guest's state is the \u03BA of its newest journal object, or nothing");
  const segments = [];
  for (let hops = 0; at !== null; hops++) {
    if (hops >= CHAIN_MAXIMUM) refuse7("engine.state", "the journal's chain does not end");
    const { containerId: owner, previous, steps } = journalOf(await store.get(at) ?? refuse7("runtime.absent", `the journal object ${at} is not in the store`));
    if (containerId !== null && owner !== containerId) refuse7("engine.container", `the journal object ${at} is the journal of the container ${owner}, not of ${containerId}`);
    segments.push(steps);
    at = previous;
  }
  return segments.reverse().flat().map(({ request, answer }) => ({ request, answer, labels: [labelOf2(request), labelOf2(answer)] }));
}
var GUEST2 = `
let compiled = null;
on(async (message) => {
  if (message.code) {
    try { compiled = await WebAssembly.compile(message.code); post({ ready: true }); }
    catch (error) { post({ ready: false, message: String(error && error.message || error) }); }
    return;
  }
  try {
    const exports = new WebAssembly.Instance(compiled, {}).exports;
    const request = message.request;
    const at = exports.holo_alloc(request.length) >>> 0;
    new Uint8Array(exports.memory.buffer).set(request, at);
    const packed = BigInt.asUintN(64, exports.holo_run(at, request.length));
    const from = Number(packed >> 32n), length = Number(packed & 0xffffffffn);
    if (from + length > exports.memory.buffer.byteLength) { post({ id: message.id, code: "engine.answer", message: "the guest's answer lies outside its memory" }); return; }
    const answer = new Uint8Array(exports.memory.buffer, from, length).slice();
    post({ id: message.id, answer }, [answer.buffer]);
  } catch (error) { post({ id: message.id, code: "engine.trap", message: "the guest stopped: " + (error && error.message || error) }); }
});
`;
var NODE_PORT = `const port = require("node:worker_threads").parentPort; const on = (take) => port.on("message", take); const post = (message, transfer) => port.postMessage(message, transfer);`;
var PAGE_PORT = `const on = (take) => { self.onmessage = (event) => take(event.data); }; const post = (message, transfer) => self.postMessage(message, transfer || []);`;
var SETUP_MS = 1e4;
async function guestWorker(source = GUEST2, { module = false } = {}) {
  if (typeof Worker === "function" && typeof Blob === "function" && typeof URL?.createObjectURL === "function") {
    const address = URL.createObjectURL(new Blob([PAGE_PORT, source], { type: "text/javascript" }));
    const worker2 = module ? new Worker(address, { type: "module" }) : new Worker(address);
    const port2 = { post: (message, transfer = []) => worker2.postMessage(message, transfer), end: () => {
      worker2.terminate();
      URL.revokeObjectURL(address);
    }, hold() {
    }, release() {
    }, onmessage: null, onerror: null };
    worker2.onmessage = (event) => port2.onmessage?.(event.data);
    worker2.onerror = (event) => {
      event.preventDefault?.();
      port2.onerror?.(new Error(event.message ?? "the guest's worker failed"));
    };
    return port2;
  }
  const threads = "node:worker_threads";
  const { Worker: NodeWorker } = await import(
    /* @vite-ignore */
    threads
  );
  const worker = new NodeWorker(NODE_PORT + source, { eval: true });
  const port = { post: (message, transfer = []) => worker.postMessage(message, transfer), end: () => {
    worker.terminate();
  }, hold: () => worker.ref(), release: () => worker.unref(), onmessage: null, onerror: null };
  worker.on("message", (message) => port.onmessage?.(message));
  worker.on("error", (error) => port.onerror?.(error));
  worker.unref();
  return port;
}
function prismEngine({ now = () => performance.now(), journal = "step" } = {}) {
  if (journal !== "step" && journal !== "suspend") refuse7("engine.journal", `the journal is saved after each "step" or at "suspend", not ${JSON.stringify(journal)}`);
  const save = (instance) => instance.writing = instance.writing.then(async () => {
    if (instance.pending.length === 0) return;
    const steps = instance.pending;
    instance.pending = [];
    try {
      const head = await instance.store.put("blake3", journalBytes({ containerId: instance.containerId, previous: instance.head, steps }));
      instance.head = head;
      instance.saved += steps.length;
      instance.failed = null;
      await instance.onSaved?.({ state: enc5.encode(head), saved: instance.saved });
    } catch (error) {
      if (instance.saved + instance.pending.length < instance.journal.length) instance.pending = [...steps, ...instance.pending];
      instance.failed = error;
    }
  });
  const ready2 = (instance) => instance.worker ??= (async () => {
    const port = await guestWorker();
    port.hold();
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Object.assign(new Error(`the guest was not ready to run in ${SETUP_MS} ms`), { code: "engine.time" })), SETUP_MS);
        port.onmessage = (message) => {
          clearTimeout(timer);
          message.ready ? resolve() : reject(Object.assign(new Error(`the guest did not compile: ${message.message}`), { code: "engine.module" }));
        };
        port.onerror = (error) => {
          clearTimeout(timer);
          reject(Object.assign(new Error(`the guest's worker failed: ${error?.message ?? error}`), { code: "engine.trap" }));
        };
        port.post({ code: instance.code });
      });
    } catch (error) {
      port.end();
      instance.worker = null;
      throw error;
    }
    port.release();
    return port;
  })();
  const drop = async (instance) => {
    const worker = instance.worker;
    instance.worker = null;
    if (worker) try {
      (await worker).end();
    } catch {
    }
  };
  const run = async (instance, request) => {
    const port = await ready2(instance);
    const id = ++instance.asked;
    const started = now();
    port.hold();
    try {
      return await new Promise((resolve, reject) => {
        const timer = instance.cpuLimitMs > 0 ? setTimeout(() => reject(Object.assign(new Error(`the guest did not answer in the ${instance.cpuLimitMs} ms this holospace grants one request; it was stopped`), { code: "engine.time", limitMs: instance.cpuLimitMs })), instance.cpuLimitMs) : null;
        const settle = (work) => {
          if (timer !== null) clearTimeout(timer);
          work();
        };
        port.onmessage = (message) => {
          if (message.id !== id) return;
          settle(() => message.answer ? resolve(message.answer) : reject(Object.assign(new Error(message.message), { code: message.code })));
        };
        port.onerror = (error) => settle(() => reject(Object.assign(new Error(`the guest stopped: ${error?.message ?? error}`), { code: "engine.trap", lost: true })));
        const copy = request.slice();
        port.post({ id, request: copy }, [copy.buffer]);
      });
    } catch (error) {
      if (error?.code === "engine.time" || error?.lost) await drop(instance);
      throw error;
    } finally {
      if (instance.worker !== null) port.release();
      instance.last = { ms: now() - started };
    }
  };
  return Object.freeze({
    async instantiate(code, { capabilities: grant, store, onSaved = null, containerId }) {
      const limit = grant.memoryMaxBytes === 0n ? null : grant.memoryMaxBytes;
      const capped = limit === null ? code.slice() : capMemory(code, limit);
      const module = await WebAssembly.compile(capped);
      const exported = WebAssembly.Module.exports(module).map((entry) => entry.name);
      if (WebAssembly.Module.imports(module).length > 0 || !["memory", "holo_alloc", "holo_run"].every((name) => exported.includes(name))) refuse7("engine.contract", "the guest is not a Prism guest: it exports memory, holo_alloc and holo_run and imports nothing");
      const instance = { code: capped, store, containerId, journal: [], pending: [], head: null, saved: 0, failed: null, writing: Promise.resolve(), onSaved, cpuLimitMs: Number(grant.cpuTimePerEventMs), last: null, worker: null, asked: 0, queue: Promise.resolve() };
      await ready2(instance);
      return instance;
    },
    async init(instance, state) {
      if (state.length !== 0) refuse7("engine.state", "a Prism guest starts with no state");
    },
    /** One request in, its answer out. The step goes into the journal, by the labels of both, and is saved after the answer or at suspend (`journal`). Requests to one container run one at a time, in the order they came. */
    event(instance, request) {
      const turn = instance.queue.then(async () => {
        const answer = await run(instance, request);
        const step = [labelOf2(request), labelOf2(answer)];
        instance.pending.push({ request: request.slice(), answer: answer.slice() });
        instance.journal.push(step);
        if (journal === "step") save(instance);
        return answer;
      });
      instance.queue = turn.catch(() => {
      });
      return turn;
    },
    /** End the instance's worker. Its journal stays; a later request would start a new worker. */
    dispose: (instance) => drop(instance),
    /** The κ of the newest journal object, after writing the steps since the last one as one object. Nothing, for a container that has answered nothing. */
    async state(instance) {
      await save(instance);
      if (instance.pending.length > 0) throw instance.failed ?? Object.assign(new Error("the journal could not be saved"), { code: "engine.state" });
      return instance.head === null ? new Uint8Array() : enc5.encode(instance.head);
    },
    async restore(instance, bytes) {
      instance.journal = (await journalFrom(instance.store, bytes, { containerId: instance.containerId })).map((step) => step.labels);
      instance.pending = [];
      instance.saved = instance.journal.length;
      instance.head = bytes.length === 0 ? null : dec4.decode(bytes);
    },
    /** How far the journal is saved: { steps, saved, failed }. `failed` is the last write's error while steps still wait on it. */
    savedOf: (instance) => ({ steps: instance.journal.length, saved: instance.saved, failed: instance.saved < instance.journal.length ? instance.failed : null }),
    /** Wait for everything answered so far to be saved; refused with the store's own error if it cannot be. */
    async flush(instance) {
      await save(instance);
      if (instance.pending.length > 0) throw instance.failed ?? Object.assign(new Error("the journal could not be saved"), { code: "engine.state" });
    },
    /** The journal as it stands: [[request κ, answer κ]]. */
    journalOf: (instance) => instance.journal.map((step) => [...step])
  });
}
var SESSION_GUEST = `
let session = null;
on(async (message) => {
  if (message.holo) {
    try {
      const { capMemory, loadArchive } = await import(message.entry);
      if (message.memory) {
        const compile = WebAssembly.compile.bind(WebAssembly);
        WebAssembly.compile = (bytes) => compile(capMemory(new Uint8Array(bytes.buffer ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : bytes), BigInt(message.memory)));
      }
      const app = await loadArchive(message.holo, { capabilities: null, capabilitySet: undefined, allowUnverified: true });
      session = await app.open();
      post({ ready: true });
    } catch (error) { post({ ready: false, code: error && error.code, message: String(error && error.message || error) }); }
    return;
  }
  try {
    const answers = (await session.dispatch(message.request)).map((answer) => answer.slice());
    post({ id: message.id, answers }, answers.map((answer) => answer.buffer));
  } catch (error) { post({ id: message.id, ended: (error && error.code) || "session.failed", message: String(error && error.message || error) }); }
});
`;
var SESSION_STEPS_MAXIMUM = 1e4;
var answersBytes = (answers) => join([Uint8Array.of(0), u32(answers.length), ...answers.flatMap((answer) => [u32(answer.length), answer])]);
var endedBytes = (code) => join([Uint8Array.of(1), enc5.encode(String(code))]);
function answersOf(bytes) {
  if (bytes[0] === 1) return { ended: dec4.decode(bytes.subarray(1)) };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const answers = [];
  let at = 5;
  for (let i = 0, count = view.getUint32(1, true); i < count; i++) {
    const length = view.getUint32(at, true);
    answers.push(bytes.slice(at + 4, at + 4 + length));
    at += 4 + length;
  }
  return { answers };
}
var sameBytes = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);
var SESSION_ENTRY = () => new URL(typeof Worker === "function" ? "./session-worker.bundle.mjs" : "./session-worker.mjs", import.meta.url).href;
function sessionEngine({ entry = SESSION_ENTRY(), now = () => performance.now() } = {}) {
  const save = (instance) => instance.writing = instance.writing.then(async () => {
    if (instance.pending.length === 0) return;
    const steps = instance.pending;
    instance.pending = [];
    try {
      const head = await instance.store.put("blake3", journalBytes({ containerId: instance.containerId, previous: instance.head, steps }));
      instance.head = head;
      instance.saved += steps.length;
      instance.failed = null;
      await instance.onSaved?.({ state: enc5.encode(head), saved: instance.saved });
    } catch (error) {
      instance.pending = [...steps, ...instance.pending];
      instance.failed = error;
    }
  });
  const ask = (port, message, ms, code = "engine.time") => new Promise((resolve, reject) => {
    const timer = ms > 0 ? setTimeout(() => reject(Object.assign(new Error(`the guest did not answer in the ${ms} ms this holospace grants one request; it was stopped`), { code, limitMs: ms })), ms) : null;
    const settle = (work) => {
      if (timer !== null) clearTimeout(timer);
      work();
    };
    port.onmessage = (reply) => {
      if (message.id !== void 0 && reply.id !== message.id) return;
      settle(() => resolve(reply));
    };
    port.onerror = (error) => settle(() => reject(Object.assign(new Error(`the guest stopped: ${error?.message ?? error}`), { code: "engine.trap", lost: true })));
    port.post(message);
  });
  const ready2 = (instance) => instance.worker ??= (async () => {
    const port = await guestWorker(SESSION_GUEST, { module: true });
    port.hold();
    try {
      const opened2 = await ask(port, { holo: instance.code, entry, memory: instance.memory }, SETUP_MS);
      if (!opened2.ready) refuse7(opened2.code === "engine.memory" ? "engine.memory" : "engine.module", `the session did not open: ${opened2.message}`);
      for (const [index, step] of instance.history.entries()) {
        const expected = answersOf(step.answer);
        if (expected.ended !== void 0) break;
        const reply = await ask(port, { id: ++instance.asked, request: step.request.slice() }, instance.cpuLimitMs);
        if (reply.ended !== void 0 || reply.answers.length !== expected.answers.length || reply.answers.some((answer, i) => !sameBytes(answer, expected.answers[i]))) refuse7("session.diverged", `step ${index + 1} does not answer now what the journal says it answered`);
      }
    } catch (error) {
      port.end();
      instance.worker = null;
      throw error;
    }
    port.release();
    return port;
  })();
  const drop = async (instance) => {
    const worker = instance.worker;
    instance.worker = null;
    if (worker) try {
      (await worker).end();
    } catch {
    }
  };
  const record = (instance, request, answer) => {
    const step = { request: request.slice(), answer };
    instance.history.push(step);
    instance.journal.push([labelOf2(step.request), labelOf2(answer)]);
    instance.pending.push(step);
    save(instance);
  };
  return Object.freeze({
    async instantiate(code, { capabilities: grant, store, onSaved = null, containerId }) {
      const instance = { code: code.slice(), store, containerId, memory: grant.memoryMaxBytes === 0n ? null : String(grant.memoryMaxBytes), cpuLimitMs: Number(grant.cpuTimePerEventMs), history: [], journal: [], pending: [], head: null, saved: 0, failed: null, writing: Promise.resolve(), onSaved, ended: null, last: null, worker: null, asked: 0, queue: Promise.resolve() };
      await ready2(instance);
      return instance;
    },
    async init(instance, state) {
      if (state.length !== 0) refuse7("engine.state", "a session starts with no state");
    },
    /** One request in; its answers out, as an array. A step that fails ends the session, and is journaled as its end. */
    event(instance, request) {
      const turn = instance.queue.then(async () => {
        if (instance.ended !== null) refuse7("session.closed", `the session has ended (${instance.ended}); terminate the holospace to begin a new one`);
        if (instance.history.length >= SESSION_STEPS_MAXIMUM) refuse7("session.full", `the session has taken ${SESSION_STEPS_MAXIMUM} steps, the most it keeps`);
        const port = await ready2(instance);
        const started = now();
        port.hold();
        let reply;
        try {
          reply = await ask(port, { id: ++instance.asked, request: request.slice() }, instance.cpuLimitMs);
        } catch (error) {
          if (error?.code === "engine.time" || error?.lost) await drop(instance);
          throw error;
        } finally {
          if (instance.worker !== null) port.release();
          instance.last = { ms: now() - started };
        }
        if (reply.ended !== void 0) {
          instance.ended = reply.ended;
          record(instance, request, endedBytes(reply.ended));
          await drop(instance);
          refuse7(reply.ended, `the step failed, which ended the session: ${reply.message}`);
        }
        record(instance, request, answersBytes(reply.answers));
        return reply.answers;
      });
      instance.queue = turn.catch(() => {
      });
      return turn;
    },
    dispose: (instance) => drop(instance),
    savedOf: (instance) => ({ steps: instance.journal.length, saved: instance.saved, failed: instance.saved < instance.journal.length ? instance.failed : null }),
    async flush(instance) {
      await save(instance);
      if (instance.pending.length > 0) throw instance.failed ?? Object.assign(new Error("the journal could not be saved"), { code: "engine.state" });
    },
    async state(instance) {
      await save(instance);
      if (instance.pending.length > 0) throw instance.failed ?? Object.assign(new Error("the journal could not be saved"), { code: "engine.state" });
      return instance.head === null ? new Uint8Array() : enc5.encode(instance.head);
    },
    async restore(instance, bytes) {
      const steps = await journalFrom(instance.store, bytes, { containerId: instance.containerId });
      instance.history = steps.map(({ request, answer }) => ({ request, answer }));
      instance.journal = steps.map((step) => step.labels);
      instance.pending = [];
      instance.saved = steps.length;
      instance.head = bytes.length === 0 ? null : dec4.decode(bytes);
      const last = steps.at(-1);
      instance.ended = last && answersOf(last.answer).ended !== void 0 ? answersOf(last.answer).ended : null;
      await drop(instance);
      if (instance.ended === null) await ready2(instance);
    },
    journalOf: (instance) => instance.journal.map((step) => [...step])
  });
}

// holospace.mjs
init_uorc();

// vendor/prism-code/src/journey/proof-record.mjs
init_archive();
init_attestations();
init_errors();
init_hash();
init_hash();
init_assurance_levels();

// vendor/prism-code/src/journey/lexlean-core.mjs
init_errors();

// vendor/prism-code/src/journey/wasi-memory.mjs
var E = Object.freeze({ SUCCESS: 0, BADF: 8, INVAL: 28, ISDIR: 31, NOENT: 44, NOSYS: 52, NOTDIR: 54, ROFS: 69, NOTCAPABLE: 76 });
var FILETYPE = Object.freeze({ CHARACTER_DEVICE: 2, DIRECTORY: 3, REGULAR_FILE: 4 });
var enc6 = new TextEncoder();
var dec5 = new TextDecoder();

// vendor/prism-code/src/journey/lexlean-core.mjs
var dec6 = new TextDecoder();
var enc7 = new TextEncoder();

// vendor/prism-code/src/journey/prove-core.mjs
init_hash();

// vendor/prism-code/src/vendor/kernel-path/emit.mjs
var L = {
  zero: { k: "zero", key: "z" },
  succ: (l) => ({ k: "succ", l, key: `s(${l.key})` }),
  max: (a, b) => ({ k: "max", a, b, key: `m(${a.key},${b.key})` }),
  imax: (a, b) => ({ k: "imax", a, b, key: `i(${a.key},${b.key})` }),
  param: (name) => ({ k: "param", name, key: `p(${name})` })
};
var fresh = 0;
var lmvar = () => {
  const id = ++fresh;
  return { k: "lmvar", id, key: `?l${id}` };
};
var table = /* @__PURE__ */ new Map();
var uids = 0;
function mk(node) {
  const hit = table.get(node.key);
  if (hit) return hit;
  node.uid = ++uids;
  table.set(node.key, node);
  return node;
}
var E2 = {
  bvar: (i) => mk({ k: "bvar", i, key: `b${i}` }),
  sort: (l) => mk({ k: "sort", l, key: `S(${l.key})` }),
  const: (name, us) => mk({ k: "const", name, us, key: `C(${name};${us.map((u) => u.key).join(",")})` }),
  app: (fn, arg) => mk({ k: "app", fn, arg, key: `A${fn.uid},${arg.uid}` }),
  lam: (name, type, body, bi = "default") => mk({ k: "lam", name, type, body, bi, key: `L${name};${bi};${type.uid};${body.uid}` }),
  pi: (name, type, body, bi = "default") => mk({ k: "pi", name, type, body, bi, key: `P${name};${bi};${type.uid};${body.uid}` }),
  nat: (n) => mk({ k: "nat", n: String(n), key: `N${n}` }),
  str: (s) => mk({ k: "str", s, key: "Z" + JSON.stringify(s) }),
  fvar: (name, type) => {
    const id = ++fresh;
    return mk({ k: "fvar", name, type, id, key: `F${id}` });
  },
  mvar: (type) => {
    const id = ++fresh;
    return mk({ k: "mvar", type, id, key: `?${id}` });
  },
  let: (name, type, value, body) => mk({ k: "let", name, type, value, body, key: `T${name};${type.uid};${value.uid};${body.uid}` }),
  proj: (typeName, idx, struct) => mk({ k: "proj", typeName, idx, struct, key: `J${typeName};${idx};${struct.uid}` }),
  opaque: (ie) => mk({ k: "opaque", key: `O${ie}` })
};
var Prop = () => E2.sort(L.zero);
var apps = (f, ...args) => args.reduce((acc, a) => E2.app(acc, a), f);
var envFlag = (name) => globalThis.process?.env?.[name];
function loadLibrary(text) {
  const lib = { names: [""], nameIx: /* @__PURE__ */ new Map([["", 0]]), levels: [L.zero], levelIx: /* @__PURE__ */ new Map([[L.zero.key, 0]]), exprs: [], exprIx: /* @__PURE__ */ new Map(), decls: /* @__PURE__ */ new Map(), ctors: /* @__PURE__ */ new Map(), groups: /* @__PURE__ */ new Map(), ctorsOf: (n) => lib.ctors.get(n), maxIn: 0, maxIl: 0, maxIe: -1 };
  const walk2 = (o) => {
    if (Array.isArray(o)) return o.forEach(walk2);
    if (o && typeof o === "object") {
      if ("name" in o && "type" in o && "levelParams" in o) lib.decls.set(lib.names[o.name], { levelParams: o.levelParams.map((n) => lib.names[n]), type: lib.exprs[o.type], value: "value" in o ? lib.exprs[o.value] : null });
      if ("name" in o && Array.isArray(o.ctors) && o.ctors.every((c) => typeof c === "number")) lib.ctors.set(lib.names[o.name], o.ctors.map((c) => lib.names[c]));
      if ("name" in o && Array.isArray(o.all) && Array.isArray(o.ctors) && "numParams" in o) lib.groups.set(lib.names[o.name], { all: o.all.map((n) => lib.names[n]), params: o.numParams });
      Object.values(o).forEach(walk2);
    }
  };
  for (const line of text.split("\n")) {
    if (!line) continue;
    const o = JSON.parse(line);
    if ("in" in o) {
      const pre = lib.names[(o.str || o.num).pre];
      const part = o.str ? o.str.str : String(o.num.i);
      const full = pre ? `${pre}.${part}` : part;
      lib.names[o.in] = full;
      lib.nameIx.set(full, o.in);
      lib.maxIn = Math.max(lib.maxIn, o.in);
    } else if ("il" in o) {
      const g = (i) => lib.levels[i];
      const l = "succ" in o ? L.succ(g(o.succ)) : "max" in o ? L.max(g(o.max[0]), g(o.max[1])) : "imax" in o ? L.imax(g(o.imax[0]), g(o.imax[1])) : L.param(lib.names[o.param]);
      lib.levels[o.il] = l;
      lib.levelIx.set(l.key, o.il);
      lib.maxIl = Math.max(lib.maxIl, o.il);
    } else if ("ie" in o) {
      const g = (i) => lib.exprs[i];
      let e;
      if ("bvar" in o) e = E2.bvar(o.bvar);
      else if ("sort" in o) e = E2.sort(lib.levels[o.sort]);
      else if ("const" in o) e = E2.const(lib.names[o.const.name], o.const.us.map((u) => lib.levels[u]));
      else if ("app" in o) e = E2.app(g(o.app.fn), g(o.app.arg));
      else if ("lam" in o) e = E2.lam(lib.names[o.lam.name], g(o.lam.type), g(o.lam.body), o.lam.binderInfo);
      else if ("forallE" in o) e = E2.pi(lib.names[o.forallE.name], g(o.forallE.type), g(o.forallE.body), o.forallE.binderInfo);
      else if ("natVal" in o) e = E2.nat(o.natVal);
      else if ("strVal" in o) e = E2.str(o.strVal);
      else if ("proj" in o) e = E2.proj(lib.names[o.proj.typeName], o.proj.idx, g(o.proj.struct));
      else if ("letE" in o) e = E2.let(lib.names[o.letE.name], g(o.letE.type), g(o.letE.value), g(o.letE.body));
      else e = E2.opaque(o.ie);
      lib.exprs[o.ie] = e;
      if (!lib.exprIx.has(e.key)) lib.exprIx.set(e.key, o.ie);
      lib.maxIe = Math.max(lib.maxIe, o.ie);
    } else walk2(o);
  }
  return lib;
}
var lassign = /* @__PURE__ */ new Map();
var eassign = /* @__PURE__ */ new Map();
function instL(l) {
  switch (l.k) {
    case "lmvar":
      return lassign.has(l.id) ? instL(lassign.get(l.id)) : l;
    case "succ":
      return L.succ(instL(l.l));
    case "max":
      return L.max(instL(l.a), instL(l.b));
    case "imax":
      return L.imax(instL(l.a), instL(l.b));
    default:
      return l;
  }
}
function map(e, f, depth = 0, memo = /* @__PURE__ */ new Map()) {
  const r = f(e, depth);
  if (r) return r;
  if (e.k !== "app" && e.k !== "lam" && e.k !== "pi" && e.k !== "let" && e.k !== "proj") return e;
  const mkey = e.uid * 4096 + depth, hit = memo.get(mkey);
  if (hit) return hit;
  const out = mapNode(e, f, depth, memo);
  memo.set(mkey, out);
  return out;
}
function mapNode(e, f, depth, memo) {
  switch (e.k) {
    case "app":
      return E2.app(map(e.fn, f, depth, memo), map(e.arg, f, depth, memo));
    case "lam":
      return E2.lam(e.name, map(e.type, f, depth, memo), map(e.body, f, depth + 1, memo), e.bi);
    case "pi":
      return E2.pi(e.name, map(e.type, f, depth, memo), map(e.body, f, depth + 1, memo), e.bi);
    case "proj":
      return E2.proj(e.typeName, e.idx, map(e.struct, f, depth, memo));
    case "let":
      return E2.let(e.name, map(e.type, f, depth, memo), map(e.value, f, depth, memo), map(e.body, f, depth + 1, memo));
    default:
      return e;
  }
}
var inst = (e) => map(e, (n) => n.k === "mvar" && eassign.has(n.id) ? inst(eassign.get(n.id)) : n.k === "const" ? E2.const(n.name, n.us.map(instL)) : n.k === "sort" ? E2.sort(instL(n.l)) : null);
var instantiate = (body, v) => map(body, (n, d) => n.k === "bvar" ? n.i === d ? v : n : null);
var abstract = (e, target) => map(e, (n, d) => n === target ? E2.bvar(d) : null);
var substLevels = (e, m) => {
  const sl = (l) => l.k === "param" ? m.get(l.name) || l : l.k === "succ" ? L.succ(sl(l.l)) : l.k === "max" ? L.max(sl(l.a), sl(l.b)) : l.k === "imax" ? L.imax(sl(l.a), sl(l.b)) : l;
  return map(e, (n) => n.k === "const" ? E2.const(n.name, n.us.map(sl)) : n.k === "sort" ? E2.sort(sl(n.l)) : null);
};
function beta(e) {
  const args = [];
  let h = e;
  while (h.k === "app") {
    args.unshift(h.arg);
    h = h.fn;
  }
  if (h.k !== "lam" || !args.length) return e;
  while (h.k === "lam" && args.length) h = instantiate(h.body, args.shift());
  return beta(apps(h, ...args));
}
var fail2 = (m) => {
  throw new Error(m);
};
var Layered = class {
  constructor(base) {
    this.base = base;
    this.own = /* @__PURE__ */ new Map();
  }
  get(k) {
    return this.own.has(k) ? this.own.get(k) : this.base.get(k);
  }
  has(k) {
    return this.own.has(k) || this.base.has(k);
  }
  set(k, v) {
    this.own.set(k, v);
    return this;
  }
};
function show(e, depth = 0) {
  if (depth > 12) return "\u2026";
  switch (e.k) {
    case "const":
      return e.name.split(".").slice(-2).join(".");
    case "app": {
      const xs = [];
      let h = e;
      while (h.k === "app") {
        xs.unshift(h.arg);
        h = h.fn;
      }
      return "(" + [show(h, depth + 1), ...xs.map((x) => show(x, depth + 1))].join(" ") + ")";
    }
    case "fvar":
      return e.name;
    case "nat":
      return e.n;
    case "bvar":
      return "#" + e.i;
    default:
      return e.k;
  }
}
function emitter(base) {
  const lib = { ...base, decls: new Layered(base.decls) };
  const decl = (name) => lib.decls.get(name) || fail2(`unknown constant ${name}`);
  function familyIota(h, a, again) {
    const m = /^(.*)\.rec(?:_(\d+))?$/.exec(h.name);
    if (!m) return null;
    const g = lib.groups.get(m[1]);
    if (!g || g.all.length === 1 && !m[2] && !nestedIn(g, m[1])) return null;
    const np = g.params, params = a.slice(0, np);
    const ms = g.all.map((n) => ({ ty: apps(E2.const(n, []), ...params), ctors: (lib.ctorsOf(n) || []).map((cn) => ({ cn, ps: params, us: [] })) }));
    const declared = ms.length, names = new Set(g.all);
    const mentions = (t2) => {
      let f = false;
      map(t2, (x) => {
        if (x.k === "const" && names.has(x.name)) f = true;
        return null;
      });
      return f;
    };
    const ctorTy = (c2) => {
      const d = lib.decls.get(c2.cn);
      let t2 = substLevels(d.type, new Map(d.levelParams.map((p, i2) => [p, c2.us[i2] ?? L.zero])));
      for (const p of c2.ps) t2 = instantiate(t2.body, p);
      return t2;
    };
    for (let i2 = 0; i2 < ms.length; i2++) for (const c2 of ms[i2].ctors) {
      for (let t2 = ctorTy(c2); t2.k === "pi"; t2 = instantiate(t2.body, E2.fvar("f", t2.type))) {
        if (ms.some((x) => x.ty === t2.type) || !mentions(t2.type)) continue;
        const [H, hp] = spine(t2.type);
        if (H.k !== "const" || !lib.ctorsOf(H.name)) return null;
        ms.push({ ty: t2.type, ctors: lib.ctorsOf(H.name).map((cn) => ({ cn, ps: hp, us: H.us })) });
      }
    }
    const k = m[2] ? declared + Number(m[2]) - 1 : g.all.indexOf(m[1]);
    if (k < 0 || k >= ms.length) return null;
    const nm = ms.length, nminors = ms.reduce((s, x) => s + x.ctors.length, 0), majorAt = np + nm + nminors;
    if (a.length <= majorAt) return null;
    const major = again(a[majorAt]), [ch, ca] = spine(major);
    const i = ch.k === "const" ? ms[k].ctors.findIndex((c2) => c2.cn === ch.name) : -1;
    if (i < 0) return null;
    const offset = ms.slice(0, k).reduce((s, x) => s + x.ctors.length, 0), c = ms[k].ctors[i];
    const motives = a.slice(np, np + nm), minors = a.slice(np + nm, majorAt), fields = ca.slice(c.ps.length);
    const recName = (j) => j < declared ? `${g.all[j]}.rec` : `${g.all[0]}.rec_${j - declared + 1}`;
    const recs = [];
    let t = ctorTy(c);
    for (const f of fields) {
      if (t.k !== "pi") return null;
      const j = ms.findIndex((x) => x.ty === t.type);
      if (j >= 0) recs.push(apps(E2.const(recName(j), h.us), ...params, ...motives, ...minors, f));
      t = instantiate(t.body, f);
    }
    return apps(minors[offset + i], ...fields, ...recs, ...a.slice(majorAt + 1));
  }
  function nestedIn(g, T2) {
    const names = new Set(g.all);
    for (const cn of lib.ctorsOf(T2) || []) {
      for (let t = lib.decls.get(cn).type; t.k === "pi"; t = t.body) {
        const [H] = spine(t.type);
        if (H.k === "const" && !names.has(H.name)) {
          let f = false;
          map(t.type, (x) => {
            if (x.k === "const" && names.has(x.name)) f = true;
            return null;
          });
          if (f) return true;
        }
      }
    }
    return false;
  }
  const constant = (name) => {
    const d = decl(name);
    const us = d.levelParams.map(() => lmvar());
    return [E2.const(name, us), substLevels(d.type, new Map(d.levelParams.map((p, i) => [p, us[i]])))];
  };
  function infer(e) {
    switch (e.k) {
      case "const": {
        const d = decl(e.name);
        return substLevels(d.type, new Map(d.levelParams.map((p, i) => [p, e.us[i]])));
      }
      case "app": {
        const ft = beta(inst(infer(e.fn)));
        return ft.k === "pi" ? instantiate(ft.body, e.arg) : fail2("unsupported: function type is not a syntactic pi");
      }
      case "fvar":
      case "mvar":
        return e.type;
      case "sort":
        return E2.sort(L.succ(e.l));
      case "nat":
        return E2.const("Nat", []);
      case "str":
        return E2.const("String", []);
      case "lam": {
        const x = E2.fvar(e.name, e.type);
        return E2.pi(e.name, e.type, abstract(infer(instantiate(e.body, x)), x), e.bi);
      }
      default:
        return fail2(`unsupported: infer ${e.k}`);
    }
  }
  function unifyL(a, b) {
    a = instL(a);
    b = instL(b);
    if (a.key === b.key) return;
    if (a.k === "lmvar") return void lassign.set(a.id, b);
    if (b.k === "lmvar") return void lassign.set(b.id, a);
    if (a.k === "succ" && b.k === "succ") return unifyL(a.l, b.l);
    fail2(`level mismatch ${a.key} / ${b.key}`);
  }
  function unify(a, b) {
    a = beta(inst(a));
    b = beta(inst(b));
    if (a === b) return;
    if (a.k === "mvar") {
      eassign.set(a.id, b);
      return unify(a.type, infer(b));
    }
    if (b.k === "mvar") {
      eassign.set(b.id, a);
      return unify(b.type, infer(a));
    }
    if (a.k !== b.k) fail2(`mismatch ${a.k} / ${b.k}`);
    switch (a.k) {
      case "sort":
        return unifyL(a.l, b.l);
      case "const":
        if (a.name !== b.name) fail2(`mismatch ${a.name} / ${b.name}`);
        return a.us.forEach((u, i) => unifyL(u, b.us[i]));
      case "app":
        unify(a.fn, b.fn);
        return unify(a.arg, b.arg);
      case "lam":
      case "pi":
        unify(a.type, b.type);
        return unify(a.body, b.body);
      default:
        fail2(`mismatch at ${a.k}`);
    }
  }
  function full(name, args) {
    let [f, t] = constant(name);
    for (const given of args) {
      t = beta(inst(t));
      if (t.k !== "pi") fail2(`${name}: too many arguments`);
      const a = given || E2.mvar(t.type);
      if (given) unify(t.type, infer(a));
      f = E2.app(f, a);
      t = instantiate(t.body, a);
    }
    return f;
  }
  const numeral = (n) => apps(E2.const("OfNat.ofNat", [L.zero]), E2.const("Nat", []), E2.nat(n), E2.app(E2.const("instOfNatNat", []), E2.nat(n)));
  function elab(s, locals) {
    if (typeof s === "string") s = [s];
    const [head, ...args] = s;
    let f, t;
    if (Array.isArray(head)) {
      f = elab(head, locals);
      t = infer(f);
    } else if (/^\d+$/.test(head)) {
      f = numeral(head);
      t = infer(f);
    } else if (locals.has(head)) {
      f = locals.get(head);
      t = f.type;
    } else [f, t] = constant(head);
    const rest = [...args];
    for (; ; ) {
      t = beta(inst(t));
      if (t.k !== "pi") {
        if (rest.length) fail2(`${head}: too many arguments`);
        break;
      }
      if (t.bi === "instImplicit") fail2("unsupported: instance argument");
      let a;
      if (t.bi !== "default") a = E2.mvar(t.type);
      else if (rest.length) {
        a = elab(rest.shift(), locals);
        unify(t.type, infer(a));
      } else break;
      f = E2.app(f, a);
      t = instantiate(t.body, a);
    }
    return f;
  }
  const asEq = (g) => {
    const b = g.arg, a = g.fn && g.fn.arg, T2 = g.fn && g.fn.fn && g.fn.fn.arg, c = g.fn && g.fn.fn && g.fn.fn.fn;
    return c && c.k === "const" && c.name === "Eq" ? { T: T2, a, b } : null;
  };
  const c02 = (n) => E2.const(n, []), Int = () => c02("Int"), u1 = L.succ(L.zero), RX = "LexReflect.";
  const binop = (H, inst2, base2) => (a, b) => apps(E2.const(H, [L.zero, L.zero, L.zero]), Int(), Int(), Int(), apps(E2.const(inst2, [L.zero]), Int(), c02(base2)), a, b);
  const T = {
    add: binop("HAdd.hAdd", "instHAdd", "Int.instAdd"),
    sub: binop("HSub.hSub", "instHSub", "Int.instSub"),
    mul: binop("HMul.hMul", "instHMul", "Int.instMul"),
    lit: (n) => apps(E2.const("OfNat.ofNat", [L.zero]), Int(), E2.nat(n), E2.app(c02("instOfNat"), E2.nat(n))),
    le: (a, b) => apps(E2.const("LE.le", [L.zero]), Int(), c02("Int.instLEInt"), a, b),
    lt: (a, b) => apps(E2.const("LT.lt", [L.zero]), Int(), c02("Int.instLTInt"), a, b)
  };
  const list = (ty, xs) => xs.reduceRight((tail, x) => apps(E2.const("List.cons", [L.zero]), ty, x, tail), E2.app(E2.const("List.nil", [L.zero]), ty));
  const X = (c) => c02(RX + "Expr." + c), ExprT = () => c02(RX + "Expr"), NatT = () => c02("Nat");
  const spine = (t) => {
    const args = [];
    while (t.k === "app") {
      args.unshift(t.arg);
      t = t.fn;
    }
    return [t, args];
  };
  const hasFVar = (t) => {
    let found = false;
    map(t, (n) => {
      if (n.k === "fvar") found = true;
      return null;
    });
    return found;
  };
  function parseInfix(src) {
    const toks = src.match(/->|<=|[()<+\-*:]|[A-Za-z_][\w'.]*|\d+/g) || [];
    let i = 0;
    if (toks.join("") !== src.replace(/\s+/g, "")) fail2("unsupported: statement syntax");
    const eat = (t) => toks[i] === t ? (i++, true) : false;
    const need = (t) => eat(t) || fail2("unsupported: statement syntax");
    const atom = () => {
      if (eat("(")) {
        if (/^\d+$/.test(toks[i]) && toks[i + 1] === ":") {
          const n = toks[i];
          i += 2;
          need("Int");
          need(")");
          return { op: "lit", n: BigInt(n) };
        }
        const e2 = imp();
        need(")");
        return e2;
      }
      const name = toks[i++];
      if (!name || !/^[A-Za-z_]/.test(name)) fail2("unsupported: statement syntax");
      if (toks[i] === "(") {
        i++;
        const arg = imp();
        need(")");
        return { op: "call", name, arg };
      }
      return { op: "var", name };
    };
    const prod = () => {
      let a = atom();
      while (eat("*")) a = { op: "mul", a, b: atom() };
      return a;
    };
    const sum = () => {
      let a = prod();
      for (; ; ) {
        if (eat("+")) a = { op: "add", a, b: prod() };
        else if (eat("-")) a = { op: "sub", a, b: prod() };
        else return a;
      }
    };
    const cmp = () => {
      const a = sum();
      return eat("<=") ? { op: "le", a, b: sum() } : eat("<") ? { op: "lt", a, b: sum() } : a;
    };
    const imp = () => {
      const a = cmp();
      return eat("->") ? { op: "imp", a, b: imp() } : a;
    };
    const e = imp();
    if (i !== toks.length) fail2("unsupported: statement syntax");
    return e;
  }
  function statementFromText(th) {
    for (const [, ty] of th.binders) if (ty.length !== 1 || ty[0] !== "Int") fail2("unsupported: statement syntax");
    const ns = th.name.slice(0, th.name.lastIndexOf(".") + 1);
    const locals = new Map(th.binders.map(([x]) => [x, E2.fvar(x, Int())]));
    const local = (x) => locals.get(x) || fail2(`unknown variable ${x}`);
    const fn = (f) => lib.decls.has(ns + f) ? c02(ns + f) : lib.decls.has(f) ? c02(f) : fail2(`unsupported: ${f}`);
    const stmt = (e) => e.op === "imp" ? E2.pi("a._@._internal._hyg.0", stmt(e.a), stmt(e.b)) : e.op === "var" ? local(e.name) : e.op === "lit" ? T.lit(e.n) : e.op === "call" ? E2.app(fn(e.name), stmt(e.arg)) : T[e.op](stmt(e.a), stmt(e.b));
    return closeOver(th, locals, stmt(parseInfix(th.raw)), c02("Int")).type;
  }
  const R = {
    v: (i) => ({ op: "var", i }),
    k: (n) => ({ op: "lit", n }),
    add: (a, b) => ({ op: "add", a, b }),
    sub: (a, b) => ({ op: "sub", a, b }),
    neg: (a) => ({ op: "neg", a }),
    mul: (k, b) => ({ op: "mul", k, b }),
    mulr: (a, k) => ({ op: "mulr", a, k }),
    ite: (a, b, t, e) => ({ op: "ite", a, b, t, e })
  };
  const inner = (e) => e.op === "mul" ? "b" : e.op === "neg" || e.op === "mulr" ? "a" : null;
  const firstIte = (e) => e.op === "ite" ? [e.a, e.b] : e.op === "add" || e.op === "sub" ? firstIte(e.a) || firstIte(e.b) : inner(e) ? firstIte(e[inner(e)]) : null;
  const resolve = (bit, e) => e.op === "ite" ? bit ? e.t : e.e : e.op === "add" || e.op === "sub" ? firstIte(e.a) ? { ...e, a: resolve(bit, e.a) } : { ...e, b: resolve(bit, e.b) } : inner(e) ? { ...e, [inner(e)]: resolve(bit, e[inner(e)]) } : e;
  const pairFirst = (g) => firstIte(g[0]) || firstIte(g[1]);
  const pairResolve = (bit, g) => firstIte(g[0]) ? [resolve(bit, g[0]), g[1]] : [g[0], resolve(bit, g[1])];
  const intLit = (n) => n >= 0n ? E2.app(c02("Int.ofNat"), E2.nat(n)) : E2.app(c02("Int.negSucc"), E2.nat(-n - 1n));
  const quote = (e) => e.op === "var" ? E2.app(X("var"), E2.nat(e.i)) : e.op === "lit" ? E2.app(X("const"), intLit(e.n)) : e.op === "mul" ? apps(X("mulc"), intLit(e.k), quote(e.b)) : e.op === "mulr" ? apps(X("mulr"), quote(e.a), intLit(e.k)) : e.op === "neg" ? E2.app(X("neg"), quote(e.a)) : e.op === "ite" ? apps(X("ite"), quote(e.a), quote(e.b), quote(e.t), quote(e.e)) : apps(X(e.op), quote(e.a), quote(e.b));
  const quotePair = (p) => apps(E2.const("Prod.mk", [L.zero, L.zero]), ExprT(), ExprT(), quote(p[0]), quote(p[1]));
  const abs = (x) => x < 0n ? -x : x, gcd = (a, b) => b ? gcd(b, a % b) : a, floorDiv = (a, g) => (a - (a % g + g) % g) / g;
  function compile(th, S) {
    const ns = th.name.slice(0, th.name.lastIndexOf(".") + 1);
    const fvs = [];
    let body = S;
    const dataType = (t) => t.k === "const" && ["Int", "Nat", "UInt8", "Int8"].includes(t.name) ? t.name : null;
    const project = th.name.split(".")[0] + ".", z0 = L.zero, NatC = () => c02("Nat");
    const foldl = (acc, elem, f, z2, xs) => apps(E2.const("List.foldl", [z0, z0]), acc, elem, f, z2, xs);
    const asFold = (t) => {
      const [h, a] = spine(t);
      return h.k === "const" && h.name === "List.foldl" && a.length === 5 ? { acc: a[0], elem: a[1], f: a[2], z: a[3], xs: a[4] } : null;
    };
    const pairOf = (t) => {
      const [h, a] = spine(t);
      return h.k === "const" && h.name === "Prod" && a.length === 2 ? a : null;
    };
    const part = (which, ty, p) => norm(apps(E2.const(which, [z0, z0]), ty[0], ty[1], p)), eqAt = (ty, a, b) => apps(E2.const("Eq", [u1]), ty, a, b);
    const listOf = (t) => {
      const [h, a] = spine(t);
      return h.k === "const" && h.name === "List" && a.length === 1 ? a[0] : null;
    };
    const natLit = (n) => apps(E2.const("OfNat.ofNat", [z0]), NatC(), E2.nat(n), E2.app(c02("instOfNatNat"), E2.nat(n)));
    const natAdd = (a, b) => apps(E2.const("HAdd.hAdd", [z0, z0, z0]), NatC(), NatC(), NatC(), apps(E2.const("instHAdd", [z0]), NatC(), c02("instAddNat")), a, b);
    function norm(t) {
      t = beta(t);
      if (t.k === "let") return norm(instantiate(t.body, t.value));
      if (t.k === "proj" && t.typeName === "Prod") {
        const p = norm(t.struct), [ph, pa] = spine(p);
        if (ph.k === "const" && ph.name === "Prod.mk" && pa.length === 4) return norm(pa[2 + t.idx]);
        const ty = p.k === "fvar" ? pairOf(p.type) : null;
        return ty ? apps(E2.const(t.idx === 0 ? "Prod.fst" : "Prod.snd", [z0, z0]), ty[0], ty[1], p) : E2.proj(t.typeName, t.idx, p);
      }
      if (t.k === "proj") {
        const p = norm(t.struct), [ph, pa] = spine(p), decl2 = lib.decls.get(t.typeName);
        if (decl2 && ph.k === "const" && ph.name === t.typeName + ".mk") {
          let params = 0;
          for (let x = decl2.type; x.k === "pi"; x = x.body) params++;
          if (pa.length > params + t.idx) return norm(pa[params + t.idx]);
        }
        return E2.proj(t.typeName, t.idx, p);
      }
      if (t.k !== "app" && t.k !== "const") return t;
      const [h, a] = spine(t);
      if (h.k === "const") {
        if ((h.name === "Prod.fst" || h.name === "Prod.snd") && a.length === 3) {
          const p = norm(a[2]), [ph, pa] = spine(p);
          if (ph.k === "const" && ph.name === "Prod.mk" && pa.length === 4) return norm(pa[h.name === "Prod.fst" ? 2 : 3]);
          return apps(h, a[0], a[1], p);
        }
        if (h.name.endsWith(".casesOn") && h.name.startsWith(project)) {
          const T2 = h.name.slice(0, -8), ctors = lib.ctorsOf(T2), decl2 = lib.decls.get(T2);
          if (ctors && decl2) {
            let np = 0;
            for (let x = decl2.type; x.k === "pi"; x = x.body) np++;
            if (a.length >= np + 2 + ctors.length) {
              const major = norm(a[np + 1]), [ch, ca] = spine(major), i = ch.k === "const" ? ctors.indexOf(ch.name) : -1;
              const rest = a.slice(np + 2 + ctors.length);
              if (i >= 0) return norm(apps(a[np + 2 + i], ...ca.slice(np), ...rest));
              if (ctors.length === 1 && rest.length === 0) {
                let m = a[np + 2], k = 0;
                while (m.k === "lam") {
                  m = m.body;
                  k++;
                }
                if (m.k === "bvar" && m.i < k) return E2.proj(T2, k - 1 - m.i, major);
              }
              return apps(h, ...a.slice(0, np + 1).map(norm), major, ...a.slice(np + 2).map(norm));
            }
          }
        }
        const d = lib.decls.get(h.name);
        if (d && d.value && h.name.startsWith(project) && d.levelParams.length === 0) return norm(apps(d.value, ...a));
        if (/\.rec(_\d+)?$/.test(h.name) && h.name.startsWith(project)) {
          const r = familyIota(h, a, norm);
          if (r) return norm(r);
        }
        if (h.name.endsWith(".rec") && h.name.startsWith(project)) {
          const T2 = h.name.slice(0, -4), ctors = lib.ctorsOf(T2);
          if (ctors && a.length >= ctors.length + 2) {
            const major = norm(a[ctors.length + 1]), [ch, ca] = spine(major), i = ch.k === "const" ? ctors.indexOf(ch.name) : -1;
            if (i >= 0) {
              const recs = [];
              let cty = lib.decls.get(ch.name).type;
              for (const f of ca) {
                const [fh] = spine(cty.type);
                if (fh.k === "const" && fh.name === T2) recs.push(apps(h, a[0], ...a.slice(1, ctors.length + 1), f));
                cty = instantiate(cty.body, f);
              }
              return norm(apps(a[1 + i], ...ca, ...recs, ...a.slice(ctors.length + 2)));
            }
          }
        }
        if ((h.name === "LexLeanCollections.listFold" || h.name === "LexLeanCollections.setFold") && a.length === 5) return norm(foldl(a[1], a[0], a[2], a[3], a[4]));
        if (h.name === "LexLeanCollections.mapFold" && a.length === 6) {
          const pair = apps(E2.const("Prod", [z0, z0]), a[0], a[1]), proj = (p) => apps(E2.const(p, [z0, z0]), a[0], a[1], E2.bvar(0));
          return norm(foldl(a[2], pair, E2.lam("s", a[2], E2.lam("e", pair, apps(a[3], E2.bvar(1), proj("Prod.fst"), proj("Prod.snd")))), a[4], a[5]));
        }
        if (h.name === "LexLeanRuntime.append" && a.length === 4 && listOf(a[0])) return norm(apps(E2.const("List.append", [z0]), listOf(a[0]), a[2], a[3]));
        if (h.name === "LexLeanRuntime.length" && a.length === 3 && listOf(a[0])) return norm(apps(E2.const("List.length", [z0]), listOf(a[0]), a[2]));
        if (h.name === "List.foldl" && a.length === 5) {
          const xs = norm(a[4]), [lh, la] = spine(xs);
          if (lh.k === "const" && lh.name === "List.cons" && la.length === 3) return norm(foldl(a[0], a[1], a[2], apps(a[2], a[3], la[1]), la[2]));
          if (lh.k === "const" && lh.name === "List.nil") return norm(a[3]);
          return foldl(a[0], a[1], a[2], norm(a[3]), xs);
        }
      }
      return apps(h, ...a.map(norm));
    }
    while (body.k === "pi") {
      const fv = E2.fvar(body.name, norm(body.type));
      fvs.push(fv);
      body = instantiate(body.body, fv);
    }
    body = norm(body);
    const pos = new Map(fvs.map((fv, i) => [fv, i]));
    const under = (e, count) => map(e, (n, d) => n.k === "fvar" && pos.has(n) && pos.get(n) < count ? E2.bvar(d + count - 1 - pos.get(n)) : null);
    const forall = (vars, prop) => vars.reduceRight((b, v) => E2.pi(v.name, v.type, abstract(b, v)), prop);
    const lift1 = (t) => map(t, (n, d) => n.k === "bvar" && n.i >= d ? E2.bvar(n.i + 1) : null);
    const lambda = (vars, term) => vars.reduceRight((b, v) => E2.lam(v.name, v.type, abstract(b, v)), term);
    const depth = th.depth || 0;
    const sub = (prop) => {
      if (depth > 3) fail2("obligations nested too deep");
      let closed = under(prop, fvs.length);
      for (let i = fvs.length - 1; i >= 0; i--) closed = E2.pi(fvs[i].name, under(fvs[i].type, i), closed);
      return apps(compile({ name: th.name, depth: depth + 1, sub: true }, closed).value, ...fvs);
    };
    const atoms = [], atomIx = /* @__PURE__ */ new Map(), facts = [], sites = /* @__PURE__ */ new Map(), ranged = /* @__PURE__ */ new Set();
    const atom = (t) => {
      if (!atomIx.has(t)) {
        atomIx.set(t, atoms.length);
        atoms.push(t);
      }
      return R.v(atomIx.get(t));
    };
    const fact = (a, b, proof2) => facts.push({ pair: [a, b], proof: proof2 });
    const lemma = (name, ...args) => apps(c02(RX + name), ...args);
    const BoolT = () => c02("Bool");
    const eqB = (x, v) => apps(E2.const("Eq", [u1]), BoolT(), x, c02(v ? "Bool.true" : "Bool.false"));
    const ltN = (x, y) => apps(E2.const("LT.lt", [L.zero]), NatC(), c02("instLTNat"), x, y), leN = (x, y) => apps(E2.const("LE.le", [L.zero]), NatC(), c02("instLENat"), x, y);
    const eqN = (x, y) => apps(E2.const("Eq", [u1]), NatC(), x, y);
    const splits = [];
    const split = (or, P, N, alsoP = () => [], alsoN = () => []) => splits.push({ kind: "or", or, P, N, alsoP, alsoN });
    const intrinsic = [], intrinsicSplits = [];
    const factI = (a, b, proof2) => {
      const f = { pair: [a, b], proof: proof2 };
      facts.push(f);
      intrinsic.push(f);
    };
    const splitI = (...args) => {
      split(...args);
      intrinsicSplits.push(splits[splits.length - 1]);
    };
    const yes2 = () => apps(E2.const("Eq.refl", [u1]), c02("Bool"), c02("Bool.true")), no = () => apps(E2.const("Eq.refl", [u1]), c02("Bool"), c02("Bool.false"));
    const litOf = (t, ty) => {
      const [h, a] = spine(t);
      return h.k === "const" && h.name === "OfNat.ofNat" && a.length === 3 && a[0] === c02(ty) && a[1].k === "nat" ? BigInt(a[1].n) : null;
    };
    const negLitOf = (t, ty) => {
      const [h, a] = spine(t);
      return h.k === "const" && h.name === "Neg.neg" && a.length === 3 && a[0] === c02(ty) && litOf(a[2], ty) !== null ? -litOf(a[2], ty) : null;
    };
    const isType = (t, name) => t === c02(name);
    const ranges = { UInt8: ["u8_lo", 0n, "u8_hi", 255n], Int8: ["i8_lo", -128n, "i8_hi", 127n] };
    function intR(t) {
      t = beta(t);
      if (t.k === "let") return intR(instantiate(t.body, t.value));
      if (atomIx.has(t)) return R.v(atomIx.get(t));
      const [h, a] = spine(t);
      if (h.k === "const") {
        if (litOf(t, "Int") !== null) return R.k(litOf(t, "Int"));
        if (negLitOf(t, "Int") !== null) return R.k(negLitOf(t, "Int"));
        if (h.name === "Int.ofNat" && a.length === 1) {
          const [g, b] = spine(a[0]);
          return g.k === "const" && g.name === "UInt8.toNat" && b.length === 1 ? byteR(t, b[0], "UInt8") : natR(t, a[0]);
        }
        if (h.name === "Int8.toInt" && a.length === 1) return byteR(t, a[0], "Int8");
        const two = (n) => a.length === n + 2 && isType(a[0], "Int");
        if (h.name === "HAdd.hAdd" && a.length === 6 && isType(a[0], "Int")) return R.add(intR(a[4]), intR(a[5]));
        if (h.name === "HSub.hSub" && a.length === 6 && isType(a[0], "Int") || h.name === "LexLeanRuntime.subtract" && two(2)) return R.sub(intR(a[a.length - 2]), intR(a[a.length - 1]));
        if (h.name === "Neg.neg" && a.length === 3 && isType(a[0], "Int") || h.name === "LexLeanRuntime.negate" && two(1)) return R.neg(intR(a[a.length - 1]));
        if (h.name === "HMul.hMul" && a.length === 6 && isType(a[0], "Int") || h.name === "LexLeanRuntime.multiply" && two(2)) {
          const l = intR(a[a.length - 2]), r = intR(a[a.length - 1]);
          if (l.op === "lit") return R.mul(l.n, r);
          if (r.op === "lit") return R.mulr(l, r.n);
          return atom(t);
        }
        if ((h.name === "LexLeanRuntime.quotient" || h.name === "LexLeanRuntime.remainder") && two(3)) {
          const k = intR(a[3]);
          if (k.op !== "lit") return atom(t);
          if (k.n === 0n) return intR(a[4]);
          const s = site(a[2], a[3], k.n);
          return h.name === "LexLeanRuntime.quotient" ? s.q : s.r;
        }
        if (h.name === "ite" && a.length === 5 && isType(a[0], "Int")) {
          const [eq, ea] = spine(a[1]), [lt, la] = ea.length === 3 ? spine(ea[1]) : [{}, []];
          if (eq.name === "Eq" && ea[2] === c02("Bool.true") && lt.name === "LexLeanCollections.lessThan" && la.length === 4 && isType(la[0], "Int"))
            return R.ite(intR(la[2]), intR(la[3]), intR(a[3]), intR(a[4]));
        }
        const d = lib.decls.get(h.name);
        if (d && d.value && h.name.startsWith(ns) && d.levelParams.length === 0) return intR(apps(d.value, ...a));
        const fo = asFold(t);
        if (fo && isType(fo.acc, "Int") && !atomIx.has(t)) {
          const v = atom(t);
          foldFacts(t, fo, "Int");
          return v;
        }
      }
      return atom(t);
    }
    function site(e, kTerm, k) {
      const id = e.uid + ":" + kTerm.uid;
      if (sites.has(id)) return sites.get(id);
      const qT = apps(c02("Int.tdiv"), e, kTerm), rT = apps(c02("Int.tmod"), e, kTerm);
      const s = { e, kTerm, k, q: atom(qT), r: atom(rT), E: null };
      sites.set(id, s);
      s.E = intR(e);
      const kq = R.add(R.mul(k, s.q), s.r), m = abs(k) - 1n;
      fact(s.E, kq, lemma("div_le", e, kTerm));
      fact(kq, s.E, lemma("div_ge", e, kTerm));
      fact(R.k(-m), s.r, lemma("rem_lo", e, kTerm, no()));
      fact(s.r, R.k(m), lemma("rem_hi", e, kTerm, no()));
      return s;
    }
    function foldFacts(term, fo, ty) {
      const [lh, la] = spine(fo.xs), eq = (a, b) => apps(E2.const("Eq", [u1]), fo.acc, a, b);
      if (lh.k === "const" && lh.name === "List.append" && la.length === 3) {
        const two = norm(foldl(fo.acc, fo.elem, fo.f, foldl(fo.acc, fo.elem, fo.f, fo.z, la[1]), la[2]));
        hypothesis(eq(term, two), lemma("fold_append", fo.elem, fo.acc, fo.f, fo.z, la[1], la[2]));
      }
      const zero = ty === "Nat" ? natLit(0n) : T.lit(0n), isZero = fo.z.k === "nat" ? BigInt(fo.z.n) === 0n : litOf(fo.z, ty) === 0n;
      if (!isZero && depth < 2) {
        const plus = (a2, b2) => ty === "Nat" ? natAdd(a2, b2) : T.add(a2, b2);
        const a = E2.fvar("a", fo.acc), b = E2.fvar("b", fo.acc), x = E2.fvar("x", fo.elem), rel = (p, q) => eq(p, plus(fo.z, q));
        let proof2 = null;
        try {
          const step = sub(forall([a, b, x], E2.pi("h", rel(a, b), rel(apps(fo.f, a, x), apps(fo.f, b, x)))));
          const init = sub(rel(fo.z, zero));
          proof2 = lemma("fold_rel2", fo.elem, fo.acc, fo.acc, fo.f, fo.f, lambda([a, b], rel(a, b)), step, fo.xs, fo.z, zero, init);
        } catch {
        }
        if (proof2) hypothesis(eq(term, plus(fo.z, foldl(fo.acc, fo.elem, fo.f, zero, fo.xs))), proof2);
      }
    }
    function natR(view, n) {
      const lit = n.k === "nat" ? BigInt(n.n) : litOf(n, "Nat");
      if (lit !== null) return R.k(lit);
      const [h, a] = spine(n);
      const ofNat = (x) => E2.app(c02("Int.ofNat"), x);
      if (h.k === "const" && h.name === "HAdd.hAdd" && a.length === 6 && isType(a[0], "Nat")) return R.add(intR(ofNat(a[4])), intR(ofNat(a[5])));
      if (h.k === "const" && (h.name === "HMul.hMul" && a.length === 6 || h.name === "LexLeanRuntime.multiply" && a.length === 4) && isType(a[0], "Nat")) {
        const l = intR(ofNat(a[a.length - 2])), r = intR(ofNat(a[a.length - 1]));
        if (l.op === "lit") return R.mul(l.n, r);
        if (r.op === "lit") return R.mulr(l, r.n);
      }
      const fo = asFold(n);
      if (fo && isType(fo.acc, "Nat") && !atomIx.has(view)) {
        const v = atom(view);
        factI(R.k(0n), v, lemma("nat_nonneg", n));
        foldFacts(n, fo, "Nat");
        return v;
      }
      const isDiv = h.k === "const" && (h.name === "LexLeanRuntime.quotient" && a.length === 5 || h.name === "HDiv.hDiv" && a.length === 6), isMod = h.k === "const" && (h.name === "LexLeanRuntime.remainder" && a.length === 5 || h.name === "HMod.hMod" && a.length === 6);
      if ((isDiv || isMod) && isType(a[0], "Nat")) {
        const runtime2 = a.length === 5, l = runtime2 ? a[2] : a[4], kT = runtime2 ? a[3] : a[5], k = intR(ofNat(kT));
        if (k.op === "lit" && k.n === 0n && runtime2) return intR(ofNat(a[4]));
        if (k.op === "lit" && k.n > 0n) {
          const id = "N" + l.uid + ":" + kT.uid;
          if (!sites.has(id)) {
            const dT = apps(c02("Nat.div"), l, kT), mT = apps(c02("Nat.mod"), l, kT), q = atom(ofNat(dT)), m = atom(ofNat(mT));
            sites.set(id, { nat: true, q, m });
            const L2 = intR(ofNat(l)), kq = R.add(R.mul(k.n, q), m);
            factI(R.k(0n), q, lemma("nat_nonneg", dT));
            factI(R.k(0n), m, lemma("nat_nonneg", mT));
            fact(L2, kq, lemma("nat_divmod_le", l, kT));
            fact(kq, L2, lemma("nat_divmod_ge", l, kT));
            fact(m, R.k(k.n - 1n), lemma("nat_mod_hi", l, kT, yes2()));
          }
          return isDiv ? sites.get(id).q : sites.get(id).m;
        }
      }
      if (h.k === "const" && h.name === "ite" && a.length === 5 && isType(a[0], "Nat") && !atomIx.has(view)) {
        const [eq, ea] = spine(a[1]);
        if (eq.k === "const" && eq.name === "Eq" && ea.length === 3 && isType(ea[0], "Bool") && ea[2] === c02("Bool.true")) {
          const v = atom(view), c = ea[1];
          factI(R.k(0n), v, lemma("nat_nonneg", n));
          splitI(
            lemma("bool_cases", c),
            eqB(c, true),
            eqB(c, false),
            (hc) => [[eqN(n, a[3]), lemma("ite_t", NatC(), c, a[3], a[4], hc)]],
            (hc) => [[eqN(n, a[4]), lemma("ite_f", NatC(), c, a[3], a[4], hc)]]
          );
          return v;
        }
      }
      const isSub = h.k === "const" && (h.name === "LexLeanRuntime.subtract" && a.length === 4 || h.name === "HSub.hSub" && a.length === 6) && isType(a[0], "Nat");
      if (isSub && !atomIx.has(view)) {
        const x = a[a.length - 2], y = a[a.length - 1], c = apps(c02("Nat.ble"), y, x), v = atom(view);
        factI(R.k(0n), v, lemma("nat_nonneg", n));
        const ofNat2 = (t) => E2.app(c02("Int.ofNat"), t), eqI = (p, q) => apps(E2.const("Eq", [u1]), Int(), p, q);
        splitI(
          lemma("bool_cases", c),
          eqB(c, true),
          eqB(c, false),
          (hc) => [[eqI(ofNat2(n), T.sub(ofNat2(x), ofNat2(y))), lemma("nat_sub_t", x, y, hc)]],
          (hc) => [[eqN(n, natLit(0n)), lemma("nat_sub_f", x, y, hc)]]
        );
        return v;
      }
      if (!atomIx.has(view)) {
        const v = atom(view);
        factI(R.k(0n), v, lemma("nat_nonneg", n));
        return v;
      }
      return atom(view);
    }
    function byteR(view, x, ty) {
      const [lo, min, hi, max] = ranges[ty];
      let lit = litOf(x, ty);
      if (lit === null) lit = negLitOf(x, ty);
      if (lit !== null) return lit >= min && lit <= max ? R.k(lit) : fail2("unsupported: a literal out of range");
      if (!atomIx.has(view)) {
        const v = atom(view);
        factI(R.k(min), v, lemma(lo, x));
        factI(v, R.k(max), lemma(hi, x));
        return v;
      }
      return atom(view);
    }
    const views = { Int: (t) => t, Nat: (t) => E2.app(c02("Int.ofNat"), t), UInt8: (t) => E2.app(c02("Int.ofNat"), E2.app(c02("UInt8.toNat"), t)), Int8: (t) => E2.app(c02("Int8.toInt"), t) };
    const prefix = { Nat: "nat", UInt8: "u8", Int8: "i8" };
    function comparison(P) {
      const [h, a] = spine(P);
      if (h.k !== "const") return null;
      if ((h.name === "LE.le" || h.name === "LT.lt") && a.length === 4 && dataType(a[0])) {
        const ty = a[0].name, lt = h.name === "LT.lt", A = intR(views[ty](a[2])), B = intR(views[ty](a[3]));
        const pair = lt ? [R.add(A, R.k(1n)), B] : [A, B];
        return ty === "Int" ? { pair, args: [] } : { pair, args: [a[2], a[3]], mp: `${prefix[ty]}_${lt ? "lt" : "le"}_mp`, mpr: `${prefix[ty]}_${lt ? "lt" : "le"}_mpr` };
      }
      if (h.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && (a[2] === c02("Bool.true") || a[2] === c02("Bool.false"))) {
        const [g, b] = spine(a[1]), truth2 = a[2] === c02("Bool.true");
        if (g.k === "const" && g.name === "LexLeanCollections.lessThan" && b.length === 4 && (isType(b[0], "Int") || isType(b[0], "Int8"))) {
          const ty = b[0].name, A = intR(views[ty](b[2])), B = intR(views[ty](b[3])), p = ty === "Int" ? "int" : "i8";
          return { pair: truth2 ? [R.add(A, R.k(1n)), B] : [B, A], args: [b[2], b[3]], mp: `${p}_ltb_${truth2}_mp`, mpr: `${p}_ltb_${truth2}_mpr` };
        }
      }
      return null;
    }
    function unfoldHead(P) {
      const [g, a] = spine(P);
      if (g.k !== "const" || !g.name.startsWith(project)) return null;
      const d = lib.decls.get(g.name);
      return d && d.value && d.levelParams.length === 0 ? beta(apps(d.value, ...a)) : null;
    }
    function hypothesis(P, h) {
      P = norm(P);
      const unfolded = unfoldHead(P);
      if (unfolded) return hypothesis(unfolded, h);
      {
        const [g2, a2] = spine(P);
        if (g2.k === "const" && g2.name === "And" && a2.length === 2) {
          hypothesis(a2[0], apps(c02("And.left"), a2[0], a2[1], h));
          return hypothesis(a2[1], apps(c02("And.right"), a2[0], a2[1], h));
        }
        if (g2.k === "const" && g2.name === "Or" && a2.length === 2) return split(h, a2[0], a2[1]);
        if (g2.k === "const" && (g2.name === "Not" || g2.name === "Iff" || g2.name === "True")) return;
        if (P.k === "pi") {
          let A = P.type;
          for (let u = unfoldHead(A); u; u = unfoldHead(A)) A = u;
          const [ga, aa] = spine(A);
          let dep = false;
          map(P.body, (n, d) => {
            if (n.k === "bvar" && n.i === d) dep = true;
            return null;
          });
          if (!dep && ga.k === "const" && ga.name === "And" && aa.length === 2) {
            const C = P.body, curried = E2.pi("a", aa[0], E2.pi("b", lift1(aa[1]), lift1(lift1(C))));
            const x = E2.fvar("a", aa[0]), y = E2.fvar("b", aa[1]);
            return hypothesis(curried, lambda([x, y], E2.app(h, apps(c02("And.intro"), aa[0], aa[1], x, y))));
          }
          const g22 = guard(P, h);
          if (g22) split(...g22);
          return;
        }
      }
      {
        const [g2, a2] = spine(P), opt = a2.length === 3 ? spine(a2[0]) : [null, []];
        if (g2.k === "const" && g2.name === "Eq" && opt[0]?.k === "const" && opt[0].name === "Option" && opt[1].length === 1) {
          const T2 = opt[1][0], [sx, xa] = spine(a2[1]), [sy, ya] = spine(a2[2]);
          if (sx.k === "const" && sx.name === "Option.some" && sy.k === "const" && sy.name === "Option.some" && xa.length === 2 && ya.length === 2) {
            const f = E2.lam("o", a2[0], apps(E2.const("Option.getD", opt[0].us), T2, E2.bvar(0), xa[1]));
            return hypothesis(eqAt(T2, xa[1], ya[1]), apps(E2.const("congrArg", [u1, u1]), a2[0], T2, a2[1], a2[2], f, h));
          }
        }
      }
      const c = comparison(P);
      if (c) return fact(c.pair[0], c.pair[1], c.mp ? lemma(c.mp, ...c.args, h) : h);
      const [g, a] = spine(P);
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && (isType(a[0], "Int") || isType(a[0], "Nat"))) {
        const ty = a[0].name, A = intR(views[ty](a[1])), B = intR(views[ty](a[2]));
        eqs.set(P, h);
        fact(A, B, lemma(ty === "Int" ? "le_of_eq'" : "nat_eq_le", a[1], a[2], h));
        return fact(B, A, lemma(ty === "Int" ? "ge_of_eq'" : "nat_eq_ge", a[1], a[2], h));
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && a[2] === c02("Bool.true")) {
        const [e, b] = spine(a[1]);
        if (e.k === "const" && e.name === "LexLeanRuntime.equal" && b.length === 4 && isType(b[0], "UInt8")) {
          const A = intR(views.UInt8(b[2])), B = intR(views.UInt8(b[3]));
          fact(A, B, lemma("u8_eqb_le", b[2], b[3], h));
          return fact(B, A, lemma("u8_eqb_ge", b[2], b[3], h));
        }
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && pairOf(a[0])) {
        const ty = pairOf(a[0]);
        hypothesis(eqAt(ty[0], part("Prod.fst", ty, a[1]), part("Prod.fst", ty, a[2])), lemma("pair_fst", ty[0], ty[1], a[1], a[2], h));
        return hypothesis(eqAt(ty[1], part("Prod.snd", ty, a[1]), part("Prod.snd", ty, a[2])), lemma("pair_snd", ty[0], ty[1], a[1], a[2], h));
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && (a[2] === c02("Bool.true") || a[2] === c02("Bool.false"))) {
        const truth2 = a[2] === c02("Bool.true"), [e, b] = spine(a[1]);
        if (e.k !== "const") return;
        if (e.name === "Bool.and" && b.length === 2) {
          if (truth2) {
            hypothesis(eqB(b[0], true), lemma("band_l", b[0], b[1], h));
            return hypothesis(eqB(b[1], true), lemma("band_r", b[0], b[1], h));
          }
          return split(lemma("band_f", b[0], b[1], h), eqB(b[0], false), eqB(b[1], false));
        }
        if (e.name === "Bool.not" && b.length === 1) return hypothesis(eqB(b[0], !truth2), lemma(truth2 ? "bnot_t" : "bnot_f", b[0], h));
        if (e.name === "Bool.or" && b.length === 2) {
          const A = eqB(b[0], truth2), B = eqB(b[1], truth2);
          if (truth2) return split(apps(E2.const("Eq.mp", [L.zero]), P, apps(c02("Or"), A, B), apps(c02("Bool.or_eq_true"), b[0], b[1]), h), A, B);
          const both = apps(c02("And"), A, B);
          return hypothesis(both, apps(c02("Iff.mp"), P, both, apps(c02("Bool.or_eq_false_iff"), b[0], b[1]), h));
        }
        if (e.name === "Nat.blt" && b.length === 2) return hypothesis(truth2 ? ltN(b[0], b[1]) : leN(b[1], b[0]), lemma(truth2 ? "nat_blt_t" : "nat_blt_f", b[0], b[1], h));
        if (e.name === "Nat.ble" && b.length === 2) return hypothesis(truth2 ? leN(b[0], b[1]) : ltN(b[1], b[0]), lemma(truth2 ? "nat_ble_t" : "nat_ble_f", b[0], b[1], h));
        if (e.name === "Nat.beq" && b.length === 2) {
          if (truth2) return hypothesis(eqN(b[0], b[1]), apps(c02("Nat.eq_of_beq_eq_true"), b[0], b[1], h));
          return split(lemma("nat_beq_f", b[0], b[1], h), ltN(b[0], b[1]), ltN(b[1], b[0]));
        }
        return;
      }
      fail2("unsupported: this form of hypothesis");
    }
    function guard(P, h) {
      let dep = false;
      map(P.body, (n, d) => {
        if (n.k === "bvar" && n.i === d) dep = true;
        return null;
      });
      if (dep) return null;
      let A = P.type;
      const B = P.body;
      for (let u = unfoldHead(A); u; u = unfoldHead(A)) A = u;
      const [g, a] = spine(A), gives = (pf) => (hc) => [[B, E2.app(h, pf(hc))]], none = () => [];
      if (g.k !== "const") return null;
      if (g.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && (a[2] === c02("Bool.true") || a[2] === c02("Bool.false"))) {
        const t = a[2] === c02("Bool.true");
        return [lemma("bool_cases", a[1]), eqB(a[1], true), eqB(a[1], false), t ? gives((x2) => x2) : none, t ? none : gives((x2) => x2)];
      }
      const test = g.name === "LT.lt" && a.length === 4 && isType(a[0], "Nat") ? ["Nat.blt", "nat_blt_t"] : g.name === "LE.le" && a.length === 4 && isType(a[0], "Nat") ? ["Nat.ble", "nat_ble_t"] : g.name === "Eq" && a.length === 3 && isType(a[0], "Nat") ? ["Nat.beq", "nat_beq_t"] : null;
      if (!test) return null;
      const [x, y] = a.length === 4 ? [a[2], a[3]] : [a[1], a[2]], c = apps(c02(test[0]), x, y);
      return [lemma("bool_cases", c), eqB(c, true), eqB(c, false), gives((hc) => lemma(test[1], x, y, hc)), none];
    }
    const plan2 = (P) => {
      try {
        return Object.assign(plan0(P), { P });
      } catch (e) {
        return { deferred: e, P };
      }
    };
    function plan0(P) {
      P = norm(P);
      const held = hyps.find((h) => h.type === P);
      if (held) return { closed: held };
      if (eqs.has(P)) return { closed: eqs.get(P) };
      {
        const [g2, a2] = spine(P), flipped = g2.k === "const" && g2.name === "Eq" && a2.length === 3 ? norm(apps(g2, a2[0], a2[2], a2[1])) : null;
        if (flipped && eqs.has(flipped)) return { closed: apps(E2.const("Eq.symm", g2.us), a2[0], a2[2], a2[1], eqs.get(flipped)) };
      }
      const unfolded = unfoldHead(P);
      if (unfolded) return plan0(unfolded);
      const [g, a] = spine(P);
      if (g.k === "const" && g.name === "True") return { closed: c02("True.intro") };
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && a[1] === a[2]) return { closed: apps(E2.const("Eq.refl", g.us), a[0], a[1]) };
      if (g.k === "const" && g.name === "And" && a.length === 2) return { and: [plan2(a[0]), plan2(a[1])], args: a };
      const c = comparison(P);
      if (c) return { cores: [c.pair], wrap: (p) => c.mpr ? lemma(c.mpr, ...c.args, p[0]) : p[0] };
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && g.us.length === 1 && g.us[0].key === u1.key && !hasFVar(P) && !isType(a[0], "Int") && !isType(a[0], "Nat"))
        return { closed: apps(E2.const("Eq.refl", [u1]), a[0], a[2]) };
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && (isType(a[0], "Int") || isType(a[0], "Nat"))) {
        const ty = a[0].name, A = intR(views[ty](a[1])), B = intR(views[ty](a[2]));
        return { cores: [[A, B], [B, A]], wrap: (p) => lemma(ty === "Int" ? "eq_of_le_le" : "nat_eq_of", a[1], a[2], p[0], p[1]) };
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && pairOf(a[0])) {
        const ty = pairOf(a[0]);
        return { parts: [plan2(eqAt(ty[0], part("Prod.fst", ty, a[1]), part("Prod.fst", ty, a[2]))), plan2(eqAt(ty[1], part("Prod.snd", ty, a[1]), part("Prod.snd", ty, a[2])))], join: (x, y) => lemma("pair_ext", ty[0], ty[1], a[1], a[2], x, y) };
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && a[2] === c02("Bool.true")) {
        const [e, b] = spine(a[1]);
        if (e.k === "const" && e.name === "Nat.ble" && b.length === 2) return { map: plan2(leN(b[0], b[1])), f: (p) => apps(c02("Nat.ble_eq_true_of_le"), b[0], b[1], p) };
        if (e.k === "const" && e.name === "Nat.blt" && b.length === 2) return { map: plan2(ltN(b[0], b[1])), f: (p) => apps(c02("Nat.ble_eq_true_of_le"), natAdd(b[0], natLit(1n)), b[1], p) };
        if (e.k === "const" && e.name === "Nat.beq" && b.length === 2) {
          const z2 = E2.fvar("z", NatC()), motive = lambda([z2], E2.lam("h", eqN(b[0], z2), lift1(eqB(apps(c02("Nat.beq"), b[0], z2), true))));
          return { map: plan2(eqN(b[0], b[1])), f: (p) => apps(E2.const("Eq.rec", [L.zero, u1]), NatC(), b[0], motive, apps(c02("Nat.beq_refl"), b[0]), b[1], p) };
        }
        if (e.k === "const" && e.name === "Bool.or" && b.length === 2) {
          const A = eqB(b[0], true), N = eqB(b[0], false), B = eqB(b[1], true), or = apps(c02("Or"), A, B), viaOr = (q) => apps(E2.const("Eq.mpr", [L.zero]), P, or, apps(c02("Bool.or_eq_true"), b[0], b[1]), q);
          return { closed: apps(
            c02("Or.elim"),
            A,
            N,
            P,
            lemma("bool_cases", b[0]),
            E2.lam("h", A, viaOr(apps(c02("Or.inl"), A, B, E2.bvar(0)))),
            E2.lam("h", N, viaOr(apps(c02("Or.inr"), A, B, E2.app(lift1(sub(E2.pi("h", N, B))), E2.bvar(0)))))
          ) };
        }
        if (e.k === "const" && e.name === "Bool.not" && b.length === 1) {
          const z2 = E2.fvar("z", BoolT()), motive = lambda([z2], E2.lam("h", apps(E2.const("Eq", [u1]), BoolT(), c02("Bool.false"), z2), lift1(eqB(apps(c02("Bool.not"), z2), true))));
          return { map: plan2(eqB(b[0], false)), f: (p) => apps(E2.const("Eq.rec", [L.zero, u1]), BoolT(), c02("Bool.false"), motive, yes2(), b[0], apps(E2.const("Eq.symm", [u1]), BoolT(), b[0], c02("Bool.false"), p)) };
        }
        if (e.k === "const" && e.name === "Bool.and" && b.length === 2) {
          const A = eqB(b[0], true), B = eqB(b[1], true), both = apps(c02("And"), A, B);
          return { parts: [plan2(A), plan2(B)], join: (x, y) => apps(E2.const("Eq.mpr", [L.zero]), P, both, apps(c02("Bool.and_eq_true"), b[0], b[1]), apps(c02("And.intro"), A, B, x, y)) };
        }
      }
      if (g.k === "const" && g.name === "Eq" && a.length === 3 && isType(a[0], "Bool") && a[2] === c02("Bool.false")) return { boolFalse: a[1] };
      fail2("unsupported: this form of goal");
    }
    const hyps = [];
    const eqs = /* @__PURE__ */ new Map();
    const propHeads = ["Eq", "LE.le", "LT.lt", "And", "Or", "Not", "Iff"];
    for (const fv of fvs) if (!dataType(fv.type)) {
      const head = spine(fv.type)[0];
      if (!(head.k === "const" && (propHeads.includes(head.name) || unfoldHead(fv.type)))) continue;
      hyps.push(fv);
      hypothesis(fv.type, fv);
    }
    const goalPlan = plan2(body);
    const signSites = [...sites.values()].filter((s) => !s.nat);
    const addTo = (m, k, x) => {
      const y = (m.get(k) || 0n) + x;
      if (y === 0n) m.delete(k);
      else m.set(k, y);
    };
    const lin = (e, scale = 1n, into = /* @__PURE__ */ new Map()) => {
      if (e.op === "var") addTo(into, e.i, scale);
      else if (e.op === "lit") addTo(into, -1, scale * e.n);
      else if (e.op === "ite") fail2("unsupported: a conditional inside a hypothesis");
      else if (e.op === "mul") lin(e.b, scale * e.k, into);
      else if (e.op === "mulr") lin(e.a, scale * e.k, into);
      else if (e.op === "neg") lin(e.a, -scale, into);
      else {
        lin(e.a, scale, into);
        lin(e.b, e.op === "add" ? scale : -scale, into);
      }
      return into;
    };
    const gap = ([a, b]) => lin(a, -1n, lin(b));
    const combine = (p, a, q, b) => {
      const m = /* @__PURE__ */ new Map();
      for (const [k, x] of p) addTo(m, k, a * x);
      for (const [k, x] of q) addTo(m, k, b * x);
      return m;
    };
    function leaf(hs, g) {
      if (th.cert) return th.cert;
      const H = hs.length, steps = [];
      const tighten = (row) => {
        let d = 0n;
        for (const [x, c] of row.v) if (x >= 0) d = gcd(d, abs(c));
        if (d <= 1n) return row;
        const v = /* @__PURE__ */ new Map();
        for (const [x, c] of row.v) {
          const y = x >= 0 ? c / d : floorDiv(c, d);
          if (y !== 0n) v.set(x, y);
        }
        steps.push({ mult: row.mult, g: d });
        return { v, mult: /* @__PURE__ */ new Map([[H + steps.length, 1n]]) };
      };
      const deny = combine(gap(g), -1n, /* @__PURE__ */ new Map(), 0n);
      addTo(deny, -1, -1n);
      let rows = [{ v: deny, mult: /* @__PURE__ */ new Map([[0, 1n]]) }, ...hs.map((h, i) => ({ v: gap(h), mult: /* @__PURE__ */ new Map([[i + 1, 1n]]) }))].map(tighten);
      const refuted = (r) => [...r.v.keys()].every((x) => x < 0) && (r.v.get(-1) || 0n) < 0n;
      const hasVar = (r) => [...r.v.keys()].some((x) => x >= 0);
      const sig = (v, sign) => [...v].map(([x, c]) => x + ":" + sign * c).sort().join(",");
      for (let again = true; again; ) {
        again = false;
        const seen = new Map(rows.map((r, i) => [sig(r.v, 1n), i]));
        for (let i = 0; i < rows.length && !again; i++) {
          const j = seen.get(sig(rows[i].v, -1n));
          if (j === void 0 || j === i) continue;
          const unit = [...rows[i].v].find(([x2, c2]) => x2 >= 0 && abs(c2) === 1n);
          if (!unit) continue;
          const [x, c] = unit, plus = c === 1n ? rows[i] : rows[j], minus = c === 1n ? rows[j] : rows[i];
          rows = rows.filter((r, n) => n !== i && n !== j).map((r) => {
            const d = r.v.get(x) || 0n;
            return d === 0n ? r : tighten({ v: combine(r.v, 1n, d > 0n ? minus.v : plus.v, abs(d)), mult: combine(r.mult, 1n, d > 0n ? minus.mult : plus.mult, abs(d)) });
          });
          again = true;
        }
      }
      let hit = rows.find(refuted);
      rows = rows.filter(hasVar);
      while (!hit) {
        const count = /* @__PURE__ */ new Map();
        for (const r of rows) for (const [x2, c] of r.v) if (x2 >= 0) {
          const e = count.get(x2) || [0, 0, true, true];
          e[c > 0n ? 0 : 1]++;
          if (c > 1n) e[2] = false;
          if (c < -1n) e[3] = false;
          count.set(x2, e);
        }
        if (!count.size) break;
        let x = -1, best = Infinity;
        for (const [y, [p, q, unitUp, unitDown]] of count) {
          const cost = p * q - p - q + (unitUp || unitDown ? 0 : 1e6);
          if (cost < best) {
            best = cost;
            x = y;
          }
        }
        const pos2 = [], neg = [], next = [];
        for (const r of rows) {
          const c = r.v.get(x) || 0n;
          (c > 0n ? pos2 : c < 0n ? neg : next).push(r);
        }
        for (const p of pos2) for (const q of neg) {
          const a = p.v.get(x), b = -q.v.get(x);
          const row = tighten({ v: combine(p.v, b, q.v, a), mult: combine(p.mult, b, q.mult, a) });
          if (refuted(row)) hit = hit || row;
          else if ([...row.v.keys()].some((y) => y >= 0)) next.push(row);
        }
        rows = next;
        if (rows.length > 2e4) fail2("the search grew too large");
      }
      if (!hit && envFlag("TRACE")) console.error("TRACE no certificate:", th.name, "facts", hs.length, "goal", JSON.stringify(g, (k, v) => typeof v === "bigint" ? String(v) : v).slice(0, 200), "atoms", atoms.map((t) => show(t)).join(" | ").slice(0, 1500));
      if (!hit) fail2("no certificate found");
      const used = /* @__PURE__ */ new Set(), mark = (mult) => {
        for (const id of mult.keys()) if (id > H && !used.has(id)) {
          used.add(id);
          mark(steps[id - H - 1].mult);
        }
      };
      mark(hit.mult);
      const kept = steps.map((s, j) => ({ ...s, id: H + 1 + j })).filter((s) => used.has(s.id)), rank = new Map(kept.map((s, j) => [s.id, j]));
      const dense = (mult, t) => {
        const out2 = [];
        for (const [id, k] of mult) {
          const pos2 = id > H ? t - 1 - rank.get(id) : t + id;
          while (out2.length <= pos2) out2.push(0n);
          out2[pos2] = k;
        }
        return out2;
      };
      const usedRows = /* @__PURE__ */ new Set();
      for (const m of [hit.mult, ...kept.map((s) => s.mult)]) for (const id of m.keys()) if (id >= 1 && id <= H) usedRows.add(hs[id - 1]);
      return { steps: kept.map((s, j) => ({ ks: dense(s.mult, j), g: s.g })), fin: dense(hit.mult, kept.length), usedRows };
    }
    function search(hs, g) {
      const c = pairFirst(g);
      if (!c) return { leaf: leaf(hs, g) };
      return { t: search([[R.add(c[0], R.k(1n)), c[1]], ...hs], pairResolve(true, g)), f: search([[c[1], c[0]], ...hs], pairResolve(false, g)) };
    }
    const pairT = apps(E2.const("Prod", [L.zero, L.zero]), ExprT(), ExprT()), natList = E2.app(E2.const("List", [L.zero]), NatT()), stepT = apps(E2.const("Prod", [L.zero, L.zero]), natList, NatT());
    const nats = (ks) => list(NatT(), ks.map((k) => E2.nat(k)));
    const quoteCert = (c) => c.leaf ? apps(c02(RX + "Cert.leaf"), list(stepT, c.leaf.steps.map((s) => apps(E2.const("Prod.mk", [L.zero, L.zero]), natList, NatT(), nats(s.ks), E2.nat(s.g)))), nats(c.leaf.fin)) : apps(c02(RX + "Cert.split"), quoteCert(c.t), quoteCert(c.f));
    const tree = (xs) => {
      if (!xs.length) return c02(RX + "Env.leaf");
      const rest = xs.slice(1);
      return apps(c02(RX + "Env.node"), tree(rest.filter((_, i) => i % 2 === 0)), xs[0], tree(rest.filter((_, i) => i % 2 === 1)));
    };
    const rho = E2.fvar("\u03C1", c02(RX + "Env"));
    const denote = (e) => apps(c02(RX + "Expr.denote"), rho, quote(e));
    function core(pair, known, unsplit, taken = /* @__PURE__ */ new Set()) {
      known = [...known, ...intrinsic.filter((f) => !known.includes(f))];
      let cert;
      try {
        cert = search(known.map((f) => f.pair), pair);
        if (!th.cert) {
          const used = /* @__PURE__ */ new Set(), walk2 = (c) => c.leaf ? c.leaf.usedRows.forEach((p) => used.add(p)) : (walk2(c.t), walk2(c.f));
          walk2(cert);
          const fewer = known.filter((f) => used.has(f.pair));
          if (fewer.length < known.length) {
            known = fewer;
            cert = search(known.map((f) => f.pair), pair);
          }
        }
      } catch (e) {
        if (!unsplit.length || th.cert) throw e;
        if (unsplit[0].kind === "or") {
          const [s2, ...rest2] = unsplit, hp2 = E2.fvar("h", s2.P), hn2 = E2.fvar("h", s2.N);
          const side = (P2, hv, also) => {
            const f0 = facts.length, s0 = splits.length;
            hypothesis(P2, hv);
            for (const [Q, q] of also(hv)) hypothesis(Q, q);
            const more = facts.splice(f0), next = splits.splice(s0), path = /* @__PURE__ */ new Set([...taken, s2]);
            const queue = [...next, ...rest2];
            for (const t of intrinsicSplits) if (!path.has(t) && !queue.includes(t)) queue.push(t);
            return core(pair, [...known, ...more], queue, path);
          };
          const pos3 = side(s2.P, hp2, s2.alsoP), neg2 = side(s2.N, hn2, s2.alsoN);
          return apps(c02("Or.elim"), s2.P, s2.N, T.le(denote(pair[0]), denote(pair[1])), s2.or, E2.lam("h", s2.P, abstract(pos3, hp2)), E2.lam("h", s2.N, abstract(neg2, hn2)));
        }
        const [s, ...rest] = unsplit, zero = T.lit(0n), P = T.le(zero, s.e), N = T.le(s.e, zero), hp = E2.fvar("h", P), hn = E2.fvar("h", N);
        const pos2 = core(pair, [...known, { pair: [R.k(0n), s.E], proof: hp }, { pair: [R.k(0n), s.r], proof: lemma("rem_nonneg", s.e, s.kTerm, hp) }], rest);
        const neg = core(pair, [...known, { pair: [s.E, R.k(0n)], proof: hn }, { pair: [s.r, R.k(0n)], proof: lemma("rem_nonpos", s.e, s.kTerm, hn) }], rest);
        return apps(c02("Or.elim"), P, N, T.le(denote(pair[0]), denote(pair[1])), lemma("sign_cases", s.e), E2.lam("h", P, abstract(pos2, hp)), E2.lam("h", N, abstract(neg, hn)));
      }
      return apps(c02(RX + "soundT"), quoteCert(cert), list(pairT, known.map((f) => quotePair(f.pair))), quotePair(pair), rho, yes2(), ...known.map((f) => f.proof));
    }
    function fusion(P, why) {
      const found = /* @__PURE__ */ new Map(), lens = /* @__PURE__ */ new Map();
      map(P, (n2, d) => {
        if (d > 0 || n2.k !== "app") return null;
        const fo = asFold(n2);
        if (fo && fo.xs.k === "fvar") {
          if (!found.has(fo.xs)) found.set(fo.xs, /* @__PURE__ */ new Map());
          found.get(fo.xs).set(n2, fo);
          return n2;
        }
        const [h, a] = spine(n2);
        if (h.k === "const" && h.name === "List.length" && a.length === 2 && a[1].k === "fvar") {
          lens.set(a[1], n2);
          return n2;
        }
        return null;
      });
      const best = [...found].sort((x2, y) => y[1].size - x2[1].size)[0];
      if (!best) throw why;
      const [list2, sitesHere] = best, terms = [...sitesHere.keys()], fos = [...sitesHere.values()], len = lens.get(list2), n = terms.length;
      const name = { "1": "fold_rel1", "2": "fold_rel2", "3": "fold_rel3", "1n": "fold_rel1_len", "2n": "fold_rel2_len" }[n + (len ? "n" : "")];
      if (!name) throw why;
      const svs = fos.map((fo, i) => E2.fvar("s" + (i + 1), fo.acc)), nv = E2.fvar("n", NatC()), x = E2.fvar("x", fos[0].elem);
      const put = (accs, count) => map(P, (node, d) => {
        if (d > 0) return null;
        const i = terms.indexOf(node);
        return i >= 0 ? accs[i] : len && node === len ? count : null;
      });
      const vars = len ? [...svs, nv] : svs;
      const step = sub(forall([...vars, x], E2.pi("h", put(svs, nv), put(fos.map((fo, i) => apps(fo.f, svs[i], x)), natAdd(nv, natLit(1n))))));
      const init = sub(put(fos.map((fo) => fo.z), natLit(0n)));
      return lemma(name, fos[0].elem, ...fos.map((fo) => fo.acc), ...fos.map((fo) => fo.f), lambda(vars, put(svs, nv)), step, list2, ...fos.map((fo) => fo.z), init);
    }
    const build = (p) => {
      if (p.closed) return p.closed;
      if (p.boolFalse) {
        const P = eqB(p.boolFalse, true), hv = E2.fvar("h", P);
        const f0 = facts.length, s0 = splits.length;
        hypothesis(P, hv);
        const mine = facts.splice(f0), more = splits.splice(s0);
        const absurd = lemma("one_le_zero_false", core([R.k(1n), R.k(0n)], [...facts, ...mine], [...more, ...splits, ...signSites]));
        return lemma("bfalse_of", p.boolFalse, E2.lam("h", P, abstract(absurd, hv)));
      }
      if (p.map) return p.f(build(p.map));
      if (p.and) return apps(c02("And.intro"), p.args[0], p.args[1], build(p.and[0]), build(p.and[1]));
      if (p.deferred) return fusion(p.P, p.deferred);
      if (p.parts) return p.join(build(p.parts[0]), build(p.parts[1]));
      try {
        return p.wrap(p.cores.map((c) => core(c, facts, envFlag("NOSPLIT") ? signSites : [...splits, ...signSites])));
      } catch (e) {
        if (th.cert) throw e;
        return fusion(p.P, e);
      }
    };
    const proof = map(build(goalPlan), (n) => n === rho ? tree(atoms) : null);
    let value = under(proof, fvs.length);
    for (let i = fvs.length - 1; i >= 0; i--) value = E2.lam(fvs[i].name, under(fvs[i].type, i), value);
    if (!th.sub) lib.decls.set(th.name, { levelParams: [], type: S });
    return { name: th.name, type: S, value };
  }
  function decompose(th, S) {
    const project = th.name.split(".")[0] + ".";
    let body = S;
    const fvs = [];
    for (; ; ) {
      while (body.k === "pi") {
        const fv = E2.fvar(body.name, body.type);
        fvs.push(fv);
        body = instantiate(body.body, fv);
      }
      const [g2, a2] = spine(body);
      const d = g2.k === "const" && g2.name.startsWith(project) ? lib.decls.get(g2.name) : null;
      if (d && d.value && d.levelParams.length === 0) {
        body = beta(apps(d.value, ...a2));
        continue;
      }
      break;
    }
    const [g, a] = spine(body);
    const isAnd = g.k === "const" && g.name === "And" && a.length === 2, isIff = g.k === "const" && g.name === "Iff" && a.length === 2;
    if (!isAnd && !isIff) return null;
    const close = (e) => fvs.reduceRight((acc, fv) => E2.pi(fv.name, fv.type, abstract(acc, fv)), e);
    const lamOver = (e) => fvs.reduceRight((acc, fv) => E2.lam(fv.name, fv.type, abstract(acc, fv)), e);
    const part = (P, tag) => {
      const sub = { ...th, name: `${th.name}.${tag}`, sub: true }, S2 = close(P);
      const r = decompose(sub, S2) ?? compile(sub, S2);
      write({ name: sub.name, type: S2, value: r.value });
      lib.decls.set(sub.name, { levelParams: [], type: S2 });
      return apps(c02(sub.name), ...fvs);
    };
    const arrow = (p, q) => E2.pi("h", p, q);
    const value = isAnd ? lamOver(apps(c02("And.intro"), a[0], a[1], part(a[0], "left"), part(a[1], "right"))) : lamOver(apps(c02("Iff.intro"), a[0], a[1], part(arrow(a[0], a[1]), "mp"), part(arrow(a[1], a[0]), "mpr")));
    if (!th.sub) lib.decls.set(th.name, { levelParams: [], type: S });
    return { name: th.name, type: S, value };
  }
  function linear(th) {
    const given = lib.decls.get("LexStmt." + th.name);
    const S = given && given.value ? given.value : statementFromText(th);
    const [g, a] = spine(S);
    if (g.k === "const" && g.name === "Eq" && a.length === 3 && !hasFVar(S)) {
      lib.decls.set(th.name, { levelParams: [], type: S });
      return { name: th.name, type: S, value: apps(E2.const("Eq.refl", g.us), a[0], a[2]) };
    }
    if (th.script && th.script.length === 1 && th.script[0].kind === "rfl") {
      let body = S;
      const fvs = [];
      while (body.k === "pi") {
        const fv = E2.fvar(body.name, body.type);
        fvs.push(fv);
        body = instantiate(body.body, fv);
      }
      const [h, xs] = spine(body);
      const proof = h.k === "const" && h.name === "Eq" && xs.length === 3 ? apps(E2.const("Eq.refl", h.us), xs[0], xs[1]) : h.k === "const" && h.name === "Iff" && xs.length === 2 ? apps(c02("Iff.refl"), xs[0]) : null;
      if (proof) {
        const value = fvs.reduceRight((v, fv) => E2.lam(fv.name, fv.type, abstract(v, fv)), proof);
        lib.decls.set(th.name, { levelParams: [], type: S });
        return { name: th.name, type: S, value };
      }
    }
    {
      const r = substitute(th.name, S);
      if (r) {
        lib.decls.set(th.name, { levelParams: [], type: S });
        return { name: th.name, type: S, value: r.value };
      }
    }
    {
      const parts = decompose(th, S);
      if (parts) return parts;
    }
    return compile(th, S);
  }
  function closeOver(th, locals, type, value) {
    const fvs = th.binders.map(([x]) => locals.get(x)), pos = new Map(fvs.map((fv, i) => [fv, i]));
    const under = (e, count) => map(e, (n, d) => n.k === "fvar" && pos.has(n) && pos.get(n) < count ? E2.bvar(d + count - 1 - pos.get(n)) : null);
    type = under(type, fvs.length);
    value = under(value, fvs.length);
    for (let i = fvs.length - 1; i >= 0; i--) {
      const ty = under(fvs[i].type, i);
      type = E2.pi(fvs[i].name, ty, type);
      value = E2.lam(fvs[i].name, ty, value);
    }
    lib.decls.set(th.name, { levelParams: [], type });
    return { name: th.name, type, value };
  }
  function theorem(th) {
    const last = th.script[th.script.length - 1];
    if (lib.decls.has("LexStmt." + th.name) || last && (last.kind === "linear_arithmetic" || last.kind === "all_goals" || last.kind === "decide")) return linear(th);
    const locals = /* @__PURE__ */ new Map();
    for (const [x, ty] of th.binders) locals.set(x, E2.fvar(x, inst(elab(ty, locals))));
    const statement = inst(elab(th.type, locals));
    const root = E2.mvar(statement);
    const goals = [root];
    const close = (g, proof) => eassign.set(g.id, proof);
    for (const tac of th.script) {
      const g = goals.shift() || fail2("no goal left");
      const G = inst(g.type);
      if (tac.kind === "rfl") {
        const eq = asEq(G) || fail2("rfl: the goal is not an equation");
        close(g, full("Eq.refl", [eq.T, eq.a]));
      } else if (tac.kind === "exact") {
        const p = elab(tac.term, locals);
        try {
          unify(infer(p), G);
        } catch {
        }
        close(g, p);
      } else if (tac.kind === "constructor") {
        const A = G.fn && G.fn.arg, B = G.arg, c = G.fn && G.fn.fn;
        if (!c || c.name !== "And") fail2("unsupported: constructor on a goal that is not And");
        const ga = E2.mvar(A), gb = E2.mvar(B);
        close(g, full("And.intro", [A, B, ga, gb]));
        goals.unshift(ga, gb);
      } else if (tac.kind === "rw") {
        let cur = g, curG = G;
        for (const rule of tac.rules) {
          let h = inst(elab(rule.term, locals));
          let { T: T2, a: l, b: r } = asEq(beta(inst(infer(h)))) || fail2("rw: the rule is not an equation");
          if (rule.rev) {
            h = inst(full("Eq.symm", [T2, l, r, h]));
            [l, r] = [r, l];
          }
          const body = abstract(curG, l);
          if (body === curG) fail2("rw: the pattern does not occur");
          const next = instantiate(body, r), ng = E2.mvar(next);
          const step = full("congrArg", [T2, Prop(), l, r, E2.lam("_a", T2, body), h]);
          close(cur, full("Eq.mpr", [curG, next, step, ng]));
          cur = ng;
          curG = next;
        }
        const eq = asEq(curG);
        if (eq && eq.a === eq.b) close(cur, full("Eq.refl", [eq.T, eq.a]));
        else goals.unshift(cur);
      } else fail2(`unsupported proof form: ${tac.kind}`);
    }
    if (goals.length) fail2("goals remain");
    return closeOver(th, locals, statement, inst(root));
  }
  const out = [];
  let nIn = lib.maxIn, nIl = lib.maxIl, nIe = lib.maxIe;
  const newName = /* @__PURE__ */ new Map(), newLevel = /* @__PURE__ */ new Map(), newExpr = /* @__PURE__ */ new Map();
  function nameIx(full2) {
    if (lib.nameIx.has(full2)) return lib.nameIx.get(full2);
    if (newName.has(full2)) return newName.get(full2);
    const cut = full2.lastIndexOf("."), pre = cut < 0 ? 0 : nameIx(full2.slice(0, cut)), ix = ++nIn;
    out.push(JSON.stringify({ in: ix, str: { pre, str: full2.slice(cut + 1) } }));
    newName.set(full2, ix);
    return ix;
  }
  function levelIx(l) {
    if (lib.levelIx.has(l.key)) return lib.levelIx.get(l.key);
    if (newLevel.has(l.key)) return newLevel.get(l.key);
    if (l.k === "lmvar") fail2("an unsolved universe level");
    const o = l.k === "succ" ? { succ: levelIx(l.l) } : l.k === "max" ? { max: [levelIx(l.a), levelIx(l.b)] } : l.k === "imax" ? { imax: [levelIx(l.a), levelIx(l.b)] } : { param: nameIx(l.name) };
    const ix = ++nIl;
    out.push(JSON.stringify({ il: ix, ...o }));
    newLevel.set(l.key, ix);
    return ix;
  }
  function exprIx(e) {
    if (lib.exprIx.has(e.key)) return lib.exprIx.get(e.key);
    if (newExpr.has(e)) return newExpr.get(e);
    let o;
    switch (e.k) {
      case "bvar":
        o = { bvar: e.i };
        break;
      case "sort":
        o = { sort: levelIx(e.l) };
        break;
      case "const":
        o = { const: { name: nameIx(e.name), us: e.us.map(levelIx) } };
        break;
      case "app":
        o = { app: { fn: exprIx(e.fn), arg: exprIx(e.arg) } };
        break;
      case "lam":
        o = { lam: { name: nameIx(e.name), type: exprIx(e.type), body: exprIx(e.body), binderInfo: e.bi } };
        break;
      case "pi":
        o = { forallE: { name: nameIx(e.name), type: exprIx(e.type), body: exprIx(e.body), binderInfo: e.bi } };
        break;
      case "nat":
        o = { natVal: String(e.n) };
        break;
      case "str":
        o = { strVal: e.s };
        break;
      case "let":
        o = { letE: { name: nameIx(e.name), type: exprIx(e.type), value: exprIx(e.value), body: exprIx(e.body), nondep: false } };
        break;
      case "proj":
        o = { proj: { typeName: nameIx(e.typeName), idx: e.idx, struct: exprIx(e.struct) } };
        break;
      default:
        fail2(`cannot write ${e.k}: an unsolved goal or a local escaped`);
    }
    const ix = ++nIe;
    out.push(JSON.stringify({ ie: ix, ...o }));
    newExpr.set(e, ix);
    return ix;
  }
  function write(t) {
    const name = nameIx(t.name), type = exprIx(t.type), value = exprIx(t.value);
    out.push(JSON.stringify({ thm: { all: [name], levelParams: [], name, type, value } }));
  }
  function writeDef(t) {
    const name = nameIx(t.name), type = exprIx(t.type), value = exprIx(t.value);
    const levels = t.levelParams ?? [];
    out.push(JSON.stringify({ def: { all: [name], hints: t.hints ?? "abbrev", levelParams: levels.map(nameIx), name, safety: "safe", type, value } }));
    lib.decls.set(t.name, { levelParams: levels, type: t.type, value: t.value });
  }
  function writeInductive(t) {
    const name = nameIx(t.name);
    const ctors = t.ctors.map((c, i) => ({ cidx: i, induct: name, isUnsafe: false, levelParams: [], name: nameIx(c.name), numFields: c.numFields, numParams: t.numParams, type: exprIx(c.type) }));
    out.push(JSON.stringify({ inductive: { ctors, recs: [], types: [{ all: [name], ctors: ctors.map((c) => c.name), isRec: !!t.isRec, isReflexive: false, isUnsafe: false, levelParams: [], name, numIndices: 0, numNested: 0, numParams: t.numParams, type: exprIx(t.type) }] } }));
    lib.decls.set(t.name, { levelParams: [], type: t.type });
    for (const c of t.ctors) lib.decls.set(c.name, { levelParams: [], type: c.type });
    lib.ctors.set(t.name, t.ctors.map((c) => c.name));
  }
  function canon(t) {
    const local = /* @__PURE__ */ new Map(), nodes = [];
    const go = (e) => {
      const li = lib.exprIx.get(e.key);
      if (li !== void 0) return "L" + li;
      if (local.has(e)) return local.get(e);
      let r;
      switch (e.k) {
        case "bvar":
          r = ["b", e.i];
          break;
        case "sort":
          r = ["s", e.l.key];
          break;
        case "const":
          r = ["c", e.name, e.us.map((u) => u.key)];
          break;
        case "app":
          r = ["a", go(e.fn), go(e.arg)];
          break;
        case "lam":
          r = ["l", e.bi, go(e.type), go(e.body)];
          break;
        case "pi":
          r = ["p", e.bi, go(e.type), go(e.body)];
          break;
        case "nat":
          r = ["n", e.n];
          break;
        case "str":
          r = ["z", e.s];
          break;
        case "proj":
          r = ["j", e.typeName, e.idx, go(e.struct)];
          break;
        case "let":
          r = ["t", go(e.type), go(e.value), go(e.body)];
          break;
        default:
          fail2("cannot address " + e.k);
      }
      nodes.push(r);
      local.set(e, nodes.length - 1);
      return nodes.length - 1;
    };
    return { type: go(t.type), value: go(t.value), nodes };
  }
  function bind(name) {
    if (!lib.decls.has(name)) fail2(`${name} is not in the pack`);
    if (!lib.decls.has("LexStmt." + name)) fail2(`no statement is known for ${name}`);
    return { name: "LexBind." + name, type: E2.const("LexStmt." + name, []), value: E2.const(name, []) };
  }
  function checkpoint() {
    return { out: out.length, nIn, nIl, nIe, own: new Set(lib.decls.own.keys()) };
  }
  function since(c) {
    return out.slice(c.out);
  }
  function rollback(c) {
    out.length = c.out;
    for (const [m, top] of [[newName, c.nIn], [newLevel, c.nIl], [newExpr, c.nIe]]) for (const [k, ix] of m) if (ix > top) m.delete(k);
    nIn = c.nIn;
    nIl = c.nIl;
    nIe = c.nIe;
    for (const k of [...lib.decls.own.keys()]) if (!c.own.has(k)) lib.decls.own.delete(k);
  }
  const STRUCTURED = /* @__PURE__ */ new Set(["cases", "induction", "nested_induction", "apply", "decide", "constructor", "simplify", "region_check", "law", "congruence", "boolean_reflection"]);
  const unfoldOnce = (P) => {
    const [g, a] = spine(P);
    const d = g.k === "const" && g.name !== "And" ? lib.decls.get(g.name) : null;
    return d && d.value && d.levelParams.length === 0 ? beta(apps(d.value, ...a)) : null;
  };
  const piOpen = (S) => {
    const fvs = [];
    let b = S;
    while (b.k === "pi") {
      const fv = E2.fvar(b.name, b.type);
      fvs.push(fv);
      b = instantiate(b.body, fv);
    }
    return [fvs, b];
  };
  const piClose = (fvs, e) => fvs.reduceRight((acc, fv) => E2.pi(fv.name, fv.type, abstract(acc, fv)), e);
  const lamClose = (fvs, e) => fvs.reduceRight((acc, fv) => E2.lam(fv.name, fv.type, abstract(acc, fv)), e);
  function decidable(P, depth = 0) {
    if (depth > 64) fail2("decide: too deep");
    P = beta(P);
    if (P.k === "pi") {
      let dep = false;
      map(P.body, (n, d2) => {
        if (n.k === "bvar" && n.i === d2) dep = true;
        return null;
      });
      if (dep) fail2("decide: a quantifier");
      return apps(c02("instDecidableForall"), P.type, P.body, decidable(P.type, depth + 1), decidable(P.body, depth + 1));
    }
    const [g, a] = spine(P);
    if (g.k !== "const") fail2("decide: an open proposition");
    const two = (inst2) => apps(c02(inst2), a[0], a[1], decidable(a[0], depth + 1), decidable(a[1], depth + 1));
    switch (g.name) {
      case "True":
        return c02("instDecidableTrue");
      case "False":
        return c02("instDecidableFalse");
      case "And":
        if (a.length === 2) return two("instDecidableAnd");
        break;
      case "Or":
        if (a.length === 2) return two("instDecidableOr");
        break;
      case "Iff":
        if (a.length === 2) return two("instDecidableIff");
        break;
      case "Not":
        if (a.length === 1) return apps(c02("instDecidableNot"), a[0], decidable(a[0], depth + 1));
        break;
      case "Eq":
        if (a.length === 3) {
          const T2 = a[0].k === "const" ? a[0].name : null;
          const inst2 = { Nat: "Nat.decEq", Bool: "instDecidableEqBool", Int: "Int.decEq" }[T2];
          if (inst2) return apps(c02(inst2), a[1], a[2]);
        }
        break;
      case "LE.le":
      case "LT.lt":
        if (a.length === 4 && a[0].k === "const" && (a[0].name === "Nat" || a[0].name === "Int"))
          return apps(c02(`${a[0].name}.dec${g.name === "LE.le" ? "Le" : "Lt"}`), a[2], a[3]);
        break;
    }
    const d = lib.decls.get(g.name);
    if (d && d.value && d.levelParams.length === 0) return decidable(apps(d.value, ...a), depth + 1);
    fail2(`decide: ${g.name}`);
  }
  const truth = () => apps(E2.const("Eq.refl", [u1]), c02("Bool"), c02("Bool.true"));
  const hasFree = (t) => {
    let f = false;
    map(t, (n) => {
      if (n.k === "fvar") f = true;
      return null;
    });
    return f;
  };
  const ownerOf = /* @__PURE__ */ new Map();
  const ctorOwner = (name) => {
    if (!ownerOf.size) for (const [T2, cs] of lib.ctors) for (const c of cs) ownerOf.set(c, T2);
    return ownerOf.get(name);
  };
  const ctorHead = (t) => {
    const [h, a] = spine(t);
    return h.k === "const" && ctorOwner(h.name) ? { h, a, T: ctorOwner(h.name) } : null;
  };
  function whnfH(t, project, fuel = { n: 4e3 }) {
    for (; ; ) {
      if (--fuel.n < 0) return t;
      t = beta(t);
      if (t.k === "let") {
        t = instantiate(t.body, t.value);
        continue;
      }
      const [h, a] = spine(t);
      if (h.k !== "const") return t;
      if (h.name === "ite" && a.length >= 5) {
        const [eq, ea] = spine(a[1]);
        if (eq.k === "const" && eq.name === "Eq" && ea.length === 3 && ea[0] === c02("Bool") && ea[2] === c02("Bool.true")) {
          const b = whnfH(ea[1], project, fuel);
          if (b === c02("Bool.true")) {
            t = apps(a[3], ...a.slice(5));
            continue;
          }
          if (b === c02("Bool.false")) {
            t = apps(a[4], ...a.slice(5));
            continue;
          }
        }
        return t;
      }
      if ((h.name === "Prod.fst" || h.name === "Prod.snd") && a.length >= 3) {
        const p = whnfH(a[2], project, fuel), [ph, pa] = spine(p);
        if (ph.k === "const" && ph.name === "Prod.mk" && pa.length === 4) {
          t = apps(pa[h.name === "Prod.fst" ? 2 : 3], ...a.slice(3));
          continue;
        }
        return apps(h, a[0], a[1], p, ...a.slice(3));
      }
      if (h.name.endsWith(".casesOn")) {
        const T2 = h.name.slice(0, -8), ctors = lib.ctorsOf(T2);
        if (ctors && lib.decls.has(T2)) {
          const np = numParamsOf(T2), at = np + 1;
          if (a.length >= at + 1 + ctors.length) {
            const m = whnfH(a[at], project, fuel), [ch, ca] = spine(m), i = ch.k === "const" ? ctors.indexOf(ch.name) : -1;
            if (i >= 0) {
              t = apps(a[at + 1 + i], ...ca.slice(np), ...a.slice(at + 1 + ctors.length));
              continue;
            }
            return apps(h, ...a.slice(0, at), m, ...a.slice(at + 1));
          }
        }
      }
      const d = lib.decls.get(h.name);
      if (d && d.value && d.levelParams.length === 0 && h.name.startsWith(project)) {
        t = apps(d.value, ...a);
        continue;
      }
      return t;
    }
  }
  const sortLevelOf = (ty) => ty.k === "sort" ? ty.l : u1;
  function caseHyp(name, S, deps) {
    if ((name.match(/\.case\d/g) || []).length > 8) return null;
    const project = name.split(".")[0] + ".";
    let [fvs, G] = piOpen(S);
    for (let g = whnfH(G, project); g !== G && g.k === "pi"; g = whnfH(G, project)) {
      const [more, body] = piOpen(g);
      fvs = [...fvs, ...more];
      G = body;
    }
    const own = (fv) => fv.name.startsWith("split");
    for (const h of [...fvs.filter((fv) => !own(fv)), ...fvs.filter(own)]) {
      const [g, a] = spine(h.type);
      if (!(g.k === "const" && g.name === "Eq" && a.length === 3)) continue;
      const [T2, Lraw, Kraw] = a, K2 = whnfH(Kraw, project), kc = ctorHead(K2);
      if (!kc) continue;
      const Lhs = whnfH(Lraw, project), lc = ctorHead(Lhs), rest = fvs.filter((fv) => fv !== h);
      const [TH, Targs] = spine(T2);
      if (TH.k !== "const" || TH.name !== kc.T) continue;
      const np = numParamsOf(kc.T), ctors = lib.ctorsOf(kc.T);
      const ctorFields = (cname, us, params) => {
        const cd = lib.decls.get(cname);
        let cty = substLevels(cd.type, new Map(cd.levelParams.map((p, i) => [p, us[i]])));
        for (const p of params) cty = instantiate(cty.body, p);
        const out2 = [];
        while (cty.k === "pi") {
          const f = E2.fvar("a" + out2.length, cty.type);
          out2.push(f);
          cty = instantiate(cty.body, f);
        }
        return out2;
      };
      const casesOn = (level, motive2, major, minors2) => apps(E2.const(`${kc.T}.casesOn`, [level, ...TH.us]), ...Targs, motive2, major, ...minors2);
      if (lc && lc.T === kc.T) {
        if (lc.h.name !== kc.h.name) {
          const e = E2.fvar("e", T2);
          const P = E2.lam("e", T2, abstract(casesOn(u1, E2.lam("_", T2, E2.sort(L.zero)), e, ctors.map((cn) => lamClose(ctorFields(cn, TH.us, Targs), c02(cn === lc.h.name ? "True" : "False")))), e));
          const along = apps(E2.const("congrArg", [sortLevelOf(infer(T2)), u1]), T2, E2.sort(L.zero), Lraw, Kraw, P, h);
          const no = apps(E2.const("Eq.mp", [L.zero]), E2.app(P, Lraw), E2.app(P, Kraw), along, c02("True.intro"));
          return { value: lamClose(fvs, apps(E2.const("False.elim", [L.zero]), G, no)) };
        }
        const lf = lc.a.slice(np), kf = kc.a.slice(np), eqs = [], proofs = [];
        const fieldTys = ctorFields(kc.h.name, TH.us, Targs).map((f) => f.type);
        lf.forEach((x, j) => {
          if (x === kf[j]) return;
          const e = E2.fvar("e", T2), ty = fieldTys[j];
          const pick = E2.lam("e", T2, abstract(casesOn(sortLevelOf(infer(ty)), E2.lam("_", T2, ty), e, ctors.map((cn) => {
            const fs = ctorFields(cn, TH.us, Targs);
            return lamClose(fs, cn === kc.h.name ? fs[j] : kf[j]);
          })), e));
          eqs.push(E2.fvar(`split_inj${j}`, apps(E2.const("Eq", [sortLevelOf(infer(ty))]), ty, x, kf[j])));
          proofs.push(apps(E2.const("congrArg", [sortLevelOf(infer(T2)), sortLevelOf(infer(ty))]), T2, ty, Lraw, Kraw, pick, h));
        });
        if (!eqs.length) continue;
        const c = partTheorem(`${name}.inj`, piClose([...rest, ...eqs], G), null, deps);
        return { value: lamClose(fvs, apps(c, ...rest, ...proofs)) };
      }
      const [lh, la] = spine(Lhs);
      if (lh.k !== "const") continue;
      if (own(h) && lh.name !== "ite" && lh.name !== "Bool.casesOn") continue;
      let s, sT, sOwner, sUs, sArgs;
      if (lh.name === "ite" && la.length >= 5) {
        const [, ea] = spine(la[1]);
        if (ea.length !== 3) continue;
        s = ea[1];
        sT = c02("Bool");
        sOwner = "Bool";
        sUs = [];
        sArgs = [];
      } else if (lh.name.endsWith(".casesOn") && lib.ctorsOf(lh.name.slice(0, -8))) {
        sOwner = lh.name.slice(0, -8);
        const snp = numParamsOf(sOwner);
        s = la[snp + 1];
        sUs = lh.us.slice(1);
        sArgs = la.slice(0, snp);
        sT = apps(E2.const(sOwner, sUs), ...sArgs);
      } else continue;
      if (ctorHead(s)) continue;
      const z2 = E2.fvar("z", sT), occurs = (x) => (n) => n === x ? z2 : null;
      const Lz = map(Lhs, occurs(s));
      if (Lz === Lhs) continue;
      const eqS = (rhs) => apps(E2.const("Eq", [sortLevelOf(infer(sT))]), sT, s, rhs), eqL = (lhs) => apps(E2.const("Eq", g.us), T2, lhs, Kraw);
      const motive = E2.lam("z", sT, abstract(E2.pi("split", eqS(z2), E2.pi("h", eqL(Lz), G)), z2));
      const k = (name.match(/\.case\d/g) || []).length;
      const minors = lib.ctorsOf(sOwner).map((cn, i) => {
        const fs = ctorFields(cn, sUs, sArgs), built = apps(E2.const(cn, sUs), ...sArgs, ...fs);
        const hs = E2.fvar("split", eqS(built)), hi = E2.fvar("h", eqL(map(Lz, (n) => n === z2 ? built : null)));
        const c = partTheorem(`${name}.case${k}_${i}`, piClose([...rest, ...fs, hs, hi], G), null, deps);
        return lamClose([...fs, hs, hi], apps(c, ...rest, ...fs, hs, hi));
      });
      const split = apps(E2.const(`${sOwner}.casesOn`, [L.zero, ...sUs]), ...sArgs, motive, s, ...minors);
      return { value: lamClose(fvs, apps(split, apps(E2.const("Eq.refl", [sortLevelOf(infer(sT))]), sT, s), h)) };
    }
    return null;
  }
  function partTheorem(name, S, proof, deps) {
    const r = prove(name, S, proof, deps);
    write({ name, type: S, value: r.value });
    lib.decls.set(name, { levelParams: [], type: S });
    return c02(name);
  }
  function prove(name, S, proof, deps) {
    const kind = proof?.kind;
    const viaFinder = () => {
      const th = { name, sub: true };
      return substitute(name, S) ?? caseHyp(name, S, deps) ?? decompose(th, S) ?? compile(th, S);
    };
    if (kind === "decide" && !hasFree(S)) {
      const [fvs, body] = piOpen(S);
      if (!fvs.length) {
        try {
          return { value: apps(c02("of_decide_eq_true"), S, decidable(S), truth()) };
        } catch {
        }
      } else {
        try {
          return { value: apps(c02("of_decide_eq_true"), S, decidable(S), truth()) };
        } catch {
          void body;
        }
      }
      return viaFinder();
    }
    if (kind === "reflexivity") {
      const [fvs, body] = piOpen(S), [g, a] = spine(body);
      if (g.k === "const" && g.name === "Eq" && a.length === 3) return { value: lamClose(fvs, apps(E2.const("Eq.refl", g.us), a[0], a[1])) };
      return viaFinder();
    }
    if (kind === "simplify") {
      try {
        return simplify(S);
      } catch {
        return viaFinder();
      }
    }
    if (kind === "apply" && proof.arguments.some((x) => !["var", "first", "second"].includes(x.kind))) return viaFinder();
    if (kind === "apply") {
      const [fvs] = piOpen(S), parts = name.split(".");
      const stmt = (n) => lib.decls.get(n)?.type ?? lib.decls.get("LexStmt." + n)?.value;
      let target = `${parts[0]}.${proof.theorem.module}.${proof.theorem.name}`;
      if (!proof.theorem.module) for (let k = parts.length - 1; k > 0; k--) {
        target = `${parts.slice(0, k).join(".")}.${proof.theorem.name}`;
        if (stmt(target)) break;
      }
      const stated = lib.decls.get(target)?.type ?? lib.decls.get("LexStmt." + target)?.value;
      if (!stated) return viaFinder();
      deps.add(target);
      const byName = new Map(fvs.map((fv) => [fv.name, fv])), used = /* @__PURE__ */ new Set();
      const arg = (x) => {
        if (x.kind === "var") {
          const fv = byName.get(x.name) ?? fail2(`apply: no variable ${x.name}`);
          used.add(fv);
          return fv;
        }
        if (x.kind === "first" || x.kind === "second") {
          const v = arg(x.value), [h, ab] = spine(v.k === "fvar" ? v.type : fail2("apply: a projection of a term"));
          if (h.k !== "const" || h.name !== "Prod") fail2("apply: a projection of a non-pair");
          return apps(E2.const(x.kind === "first" ? "Prod.fst" : "Prod.snd", h.us), ab[0], ab[1], v);
        }
        return fail2(`apply: an argument of kind ${x.kind}`);
      };
      const args = proof.arguments.map(arg);
      let t = apps(c02(target), ...args), ty = stated;
      for (const arg2 of args) ty = ty.k === "pi" ? instantiate(ty.body, arg2) : fail2("apply: too many arguments");
      const rest = fvs.filter((fv) => !used.has(fv));
      while (ty.k === "pi") {
        const h = rest.shift() ?? fail2("apply: a premise with no hypothesis");
        t = E2.app(t, h);
        ty = instantiate(ty.body, h);
      }
      return { value: lamClose(fvs, t) };
    }
    if (kind === "constructor") {
      const [fvs, body0] = piOpen(S);
      let body = body0;
      for (let u = unfoldOnce(body); u; u = unfoldOnce(body)) {
        const [g2] = spine(body);
        if (g2.k === "const" && g2.name === "And") break;
        body = u;
      }
      const [g, a] = spine(body);
      if (!(g.k === "const" && g.name === "And" && a.length === 2) || proof.branches.length !== 2) return viaFinder();
      const sides = a.map((P, i) => apps(partTheorem(`${name}.${i ? "right" : "left"}`, piClose(fvs, P), proof.branches[i], deps), ...fvs));
      return { value: lamClose(fvs, apps(c02("And.intro"), a[0], a[1], ...sides)) };
    }
    if (kind === "cases" || kind === "induction") {
      const before = [];
      let rest = S;
      while (rest.k === "pi" && rest.name !== proof.scrutinee) {
        const fv = E2.fvar(rest.name, rest.type);
        before.push(fv);
        rest = instantiate(rest.body, fv);
      }
      if (rest.k !== "pi") fail2(`${kind}: no binder ${proof.scrutinee}`);
      const [T2, params] = spine(rest.type);
      if (T2.k !== "const") fail2(`${kind}: the scrutinee's type is not an inductive`);
      const x = E2.fvar(rest.name, rest.type), motive = E2.lam(rest.name, rest.type, rest.body);
      const ctors = lib.ctorsOf(T2.name) ?? fail2(`${kind}: ${T2.name} is not a known inductive`);
      const minors = ctors.map((cname) => {
        const short = cname.slice(T2.name.length + 1), branch = proof.branches.find((b) => b.constructor === short) ?? fail2(`${kind}: no branch for ${short}`);
        const cd = lib.decls.get(cname);
        let cty = substLevels(cd.type, new Map(cd.levelParams.map((p, i) => [p, T2.us[i]])));
        for (const p of params) cty = instantiate(cty.body, p);
        const fields = [], recs = [];
        while (cty.k === "pi") {
          const f = E2.fvar(branch.binders[fields.length] ?? "a" + fields.length, cty.type);
          fields.push(f);
          if (spine(cty.type)[0].k === "const" && spine(cty.type)[0].name === T2.name) recs.push(f);
          cty = instantiate(cty.body, f);
        }
        const built = apps(E2.const(cname, T2.us), ...params, ...fields);
        const ihs = kind === "induction" ? recs.map((f, i) => E2.fvar(branch.binders[fields.length + i] ?? "ih", beta(E2.app(motive, f)))) : [];
        const Si = piClose([...before, ...fields, ...ihs], beta(E2.app(motive, built)));
        const c = partTheorem(`${name}.${short}`, Si, branch.proof, deps);
        return lamClose([...fields, ...ihs], apps(c, ...before, ...fields, ...ihs));
      });
      const elim = E2.const(`${T2.name}.${kind === "cases" ? "casesOn" : "rec"}`, [L.zero, ...T2.us]);
      const body = kind === "cases" ? apps(elim, ...params, motive, x, ...minors) : apps(elim, ...params, motive, ...minors, x);
      return { value: lamClose([...before, x], body) };
    }
    if (kind === "nested_induction") {
      const before = [];
      let rest = S;
      while (rest.k === "pi" && rest.name !== proof.scrutinee) {
        const fv = E2.fvar(rest.name, rest.type);
        before.push(fv);
        rest = instantiate(rest.body, fv);
      }
      if (rest.k !== "pi") fail2(`nested_induction: no binder ${proof.scrutinee}`);
      const [T2, params] = spine(rest.type);
      if (T2.k !== "const") fail2("nested_induction: the scrutinee's type is not an inductive");
      const x = E2.fvar(rest.name, rest.type), motives = [E2.lam(rest.name, rest.type, rest.body)], memberTys = [rest.type];
      for (const m of proof.members) {
        let t = lib.decls.get(`LexStmt.${name}.${m.binder}`)?.value ?? fail2(`nested_induction: no statement for member ${m.binder}`);
        for (const b of before) t = t.k === "pi" ? instantiate(t.body, b) : fail2("nested_induction: a member statement's parameters");
        if (t.k !== "pi") fail2("nested_induction: a member statement without its binder");
        motives.push(E2.lam(t.name, t.type, t.body));
        memberTys.push(t.type);
      }
      const branchesOf = [proof.branches, ...proof.members.map((m) => m.branches)], minors = [];
      memberTys.forEach((mty, mi) => {
        const [MT, mparams] = spine(mty);
        const ctors = MT.k === "const" && lib.ctorsOf(MT.name) || fail2("nested_induction: a member that is not an inductive");
        for (const cname of ctors) {
          const short = cname.slice(MT.name.length + 1), branch = branchesOf[mi].find((b) => b.constructor === short) ?? fail2(`nested_induction: no branch for ${short}`);
          const cd = lib.decls.get(cname);
          let cty = substLevels(cd.type, new Map(cd.levelParams.map((p, i) => [p, MT.us[i]])));
          for (const p of mparams) cty = instantiate(cty.body, p);
          const fields = [], recs = [];
          while (cty.k === "pi") {
            const f = E2.fvar(branch.binders[fields.length] ?? "a" + fields.length, cty.type);
            fields.push(f);
            const k = memberTys.indexOf(cty.type);
            if (k >= 0) recs.push([f, k]);
            cty = instantiate(cty.body, f);
          }
          const built = apps(E2.const(cname, MT.us), ...mparams, ...fields);
          const ihs = recs.map(([f, k], i) => E2.fvar(branch.binders[fields.length + i] ?? "ih" + i, beta(E2.app(motives[k], f))));
          const Si = piClose([...before, ...fields, ...ihs], beta(E2.app(motives[mi], built)));
          const c = partTheorem(`${name}.m${mi}.${short}`, Si, branch.proof, deps);
          minors.push(lamClose([...fields, ...ihs], apps(c, ...before, ...fields, ...ihs)));
        }
      });
      return { value: lamClose([...before, x], apps(E2.const(`${T2.name}.rec`, [L.zero, ...T2.us]), ...params, ...motives, ...minors, x)) };
    }
    return viaFinder();
  }
  function substitute(name, S) {
    const [fvs, body] = piOpen(S);
    for (const h of fvs) {
      const [g, a] = spine(h.type);
      if (!(g.k === "const" && g.name === "Eq" && a.length === 3 && a[0].k === "const" && !["Nat", "Int", "Bool"].includes(a[0].name) && lib.ctorsOf(a[0].name))) continue;
      const occurs = (x2, e) => {
        let f = false;
        map(e, (n) => {
          if (n === x2) f = true;
          return null;
        });
        return f;
      };
      let x, t, heq;
      if (a[1].k === "fvar" && fvs.includes(a[1]) && !occurs(a[1], a[2])) {
        x = a[1];
        t = a[2];
        heq = h;
      } else if (a[2].k === "fvar" && fvs.includes(a[2]) && !occurs(a[2], a[1])) {
        x = a[2];
        t = a[1];
        heq = apps(E2.const("Eq.symm", g.us), a[0], a[1], a[2], h);
      } else continue;
      const T2 = a[0], put = (e) => map(e, (n) => n === x ? t : null);
      const along = (P) => apps(E2.const("congrArg", [u1, u1]), T2, E2.sort(L.zero), x, t, E2.lam("z", T2, abstract(P, x)), heq);
      const kept = fvs.filter((fv) => fv !== h), moved = kept.map((fv) => fv !== x && occurs(x, fv.type) ? E2.fvar(fv.name, put(fv.type)) : fv);
      const S2 = piClose(moved, put(body));
      const c = partTheorem(`${name}.subst`, S2, null, /* @__PURE__ */ new Set());
      const args = kept.map((fv, i) => moved[i] === fv ? fv : apps(E2.const("Eq.mp", [L.zero]), fv.type, moved[i].type, along(fv.type), fv));
      return { value: lamClose(fvs, apps(E2.const("Eq.mpr", [L.zero]), body, put(body), along(body), apps(c, ...args))) };
    }
    return null;
  }
  const numParamsOf = (T2) => {
    const d = lib.decls.get(T2);
    let n = 0;
    for (let t = d?.type; t && t.k === "pi"; t = t.body) n++;
    return n;
  };
  function reduce(t, fuel = { n: 2e4 }) {
    if (--fuel.n < 0) fail2("simplify: the reduction does not end");
    t = beta(t);
    if (t.k === "proj") {
      const s = reduce(t.struct, fuel), [h, a] = spine(s), np = numParamsOf(t.typeName);
      if (h.k === "const" && lib.ctorsOf(t.typeName)?.includes(h.name) && a.length > np + t.idx) return reduce(a[np + t.idx], fuel);
      return E2.proj(t.typeName, t.idx, s);
    }
    if (t.k === "app" || t.k === "const") {
      const [h, a] = spine(t);
      if (h.k === "const") {
        if (/\.rec(_\d+)?$/.test(h.name)) {
          const r = familyIota(h, a, (x) => reduce(x, fuel));
          if (r) return reduce(r, fuel);
        }
        if (h.name.endsWith(".rec")) {
          const T2 = h.name.slice(0, -4), ctors = lib.ctorsOf(T2);
          if (ctors) {
            const np = numParamsOf(T2), mi = np + 1, major = mi + ctors.length;
            if (a.length > major) {
              const m = reduce(a[major], fuel), [ch, ca] = spine(m), i = ch.k === "const" ? ctors.indexOf(ch.name) : -1;
              if (i >= 0) {
                const cd = lib.decls.get(ch.name);
                let cty = substLevels(cd.type, new Map(cd.levelParams.map((p, j) => [p, h.us[j + 1] ?? L.zero])));
                const fields = ca.slice(np), recs = [];
                for (const p of ca.slice(0, np)) cty = instantiate(cty.body, p);
                for (const f of fields) {
                  const [fh] = spine(cty.type);
                  if (fh.k === "const" && fh.name === T2) recs.push(apps(h, ...a.slice(0, major), f));
                  cty = instantiate(cty.body, f);
                }
                return reduce(apps(a[mi + i], ...fields, ...recs, ...a.slice(major + 1)), fuel);
              }
            }
          }
        }
        const d = lib.decls.get(h.name);
        const own = d && d.value && (h.name.startsWith(lib.project ?? "\0") || h.name.startsWith("LexLeanRuntime.") || h.name.startsWith("LexLeanCollections."));
        if (own) return reduce(apps(substLevels(d.value, new Map(d.levelParams.map((p, j) => [p, h.us[j]]))), ...a), fuel);
        return apps(h, ...a.map((x) => reduce(x, fuel)));
      }
      return apps(reduce(h, fuel), ...a.map((x) => reduce(x, fuel)));
    }
    return t;
  }
  const replaceAll = (e, from, to) => map(e, (n) => n === from ? to : null);
  function simplify(S) {
    const [fvs, body] = piOpen(S), [g, a] = spine(body);
    if (!(g.k === "const" && g.name === "Eq" && a.length === 3)) fail2("simplify: the goal is not an equation");
    const eqs = fvs.map((h) => [h, spine(h.type)]).filter(([, [hg, ha]]) => hg.k === "const" && hg.name === "Eq" && ha.length === 3).map(([h, [, ha]]) => ({ h, T: ha[0], l: reduce(ha[1]), r: reduce(ha[2]), lRaw: ha[1], rRaw: ha[2] }));
    let L0 = reduce(a[1]), R0 = reduce(a[2]);
    const steps = [];
    for (let changed = true; changed && L0 !== R0; ) {
      changed = false;
      for (const q of eqs) {
        let hit = false;
        map(E2.app(L0, R0), (n) => {
          if (n === q.l) hit = true;
          return null;
        });
        if (!hit) continue;
        const z2 = E2.fvar("z", q.T), G = (x, y) => apps(E2.const("Eq", g.us), a[0], x, y);
        steps.push({ q, motive: E2.lam("z", q.T, abstract(G(replaceAll(L0, q.l, z2), replaceAll(R0, q.l, z2)), z2)), before: G(L0, R0) });
        L0 = replaceAll(L0, q.l, q.r);
        R0 = replaceAll(R0, q.l, q.r);
        changed = true;
      }
    }
    if (L0 !== R0) fail2("simplify: the sides differ after rewriting");
    let proof = apps(E2.const("Eq.refl", g.us), a[0], L0);
    for (let i = steps.length - 1; i >= 0; i--) {
      const { q, motive, before } = steps[i], after = beta(E2.app(motive, q.r));
      const along = apps(E2.const("congrArg", [u1, u1]), q.T, E2.sort(L.zero), q.lRaw, q.rRaw, motive, q.h);
      proof = apps(E2.const("Eq.mpr", [L.zero]), before, after, along, proof);
    }
    return { value: lamClose(fvs, proof) };
  }
  function structured(name, proof) {
    const given = lib.decls.get("LexStmt." + name);
    if (!given || !given.value) fail2(`no statement for ${name}`);
    lib.project = name.split(".")[0] + ".";
    const S = given.value, deps = /* @__PURE__ */ new Set(), r = prove(name, S, proof, deps);
    lib.decls.set(name, { levelParams: [], type: S });
    return { name, type: S, value: r.value, deps: [...deps] };
  }
  return { theorem, structured, STRUCTURED, write, writeDef, writeInductive, canon, bind, lib, checkpoint, since, rollback, lines: () => out.join("\n") + "\n" };
}

// vendor/prism-code/src/vendor/kernel-path/lower.mjs
var z = L.zero;
var one = L.succ(L.zero);
var c0 = (n) => E2.const(n, []);
var fail3 = (m) => {
  throw new Error("lower: " + m);
};
function lower(snap, em, { hash = null } = {}) {
  if (snap.spec !== "lexlean/semantic-snapshot/2") fail3(`not a lexlean/semantic-snapshot/2: ${snap.spec}`);
  const mods = new Map(snap.modules.map((m) => [m.name, m]));
  const full = (mod, name) => `${mods.get(mod).lean_module}.${name}`;
  const declares = new Map(snap.modules.map((m) => [m.name, new Set(m.semantic.declarations.flatMap((d) => [d.name, ...(d.constructors ?? []).map((c) => `${d.name}.${c.name}`)]))]));
  const ref = (here, member) => {
    if (member.abs) return member.name;
    if (member.module) return full(member.module, member.name);
    const seen = /* @__PURE__ */ new Set(), queue = [here];
    while (queue.length) {
      const m = queue.shift();
      if (seen.has(m) || !mods.has(m)) continue;
      seen.add(m);
      if (declares.get(m).has(member.name)) return full(m, member.name);
      queue.push(...mods.get(m).imports ?? []);
    }
    return fail3(`${member.name} is not declared in ${here} or what it imports`);
  };
  const isBuiltin = (c) => !c.module && /^(List|Nat|Option|Bool)\./.test(c.name);
  const ctorName = (here, c) => c.module ? full(c.module, c.name) : ref(here, c);
  const order = [], byName = /* @__PURE__ */ new Map();
  for (const m of snap.modules) for (const d of m.semantic.declarations) {
    const n = full(m.name, d.name);
    order.push(n);
    byName.set(n, { mod: m.name, d });
  }
  const declOf = (n) => byName.get(n) ?? fail3(`no declaration ${n}`);
  const absType = (here, t) => {
    if (!t || typeof t !== "object") return t;
    const o = { ...t };
    if (t.kind === "named") o.member = { name: ref(here, t.member), abs: true };
    for (const k of ["element", "value", "argument"]) if (t[k] && typeof t[k] === "object") o[k] = absType(here, t[k]);
    if (t.arguments) o.arguments = t.arguments.map((a) => absType(here, a));
    return o;
  };
  const prim = { nat: "Nat", bool: "Bool", int: "Int", string: "String", bytes: "ByteArray", uint8: "UInt8", uint32: "UInt32", uint64: "UInt64", ordering: "Ordering" };
  const type = (here, t) => {
    if (prim[t.kind]) return c0(prim[t.kind]);
    switch (t.kind) {
      case "prop":
        return E2.sort(z);
      case "named":
        return apps(c0(ref(here, t.member)), ...(t.arguments ?? []).map((a) => type(here, a)));
      case "option":
        return E2.app(E2.const("Option", [z]), type(here, t.element ?? t.value ?? t.argument));
      case "list":
        return E2.app(E2.const("List", [z]), type(here, t.element));
      default:
        return fail3(`type ${t.kind} is not covered yet`);
    }
  };
  const shapeOf = (here, sem) => {
    switch (sem.kind) {
      case "list":
        return { rec: "List.rec", params: [type(here, sem.element)], levels: [one, z], ctors: [
          { name: "List.nil", fields: [] },
          { name: "List.cons", fields: [{ sem: sem.element }, { sem, recursive: true }] }
        ] };
      case "nat":
        return { rec: "Nat.rec", params: [], levels: [one], ctors: [
          { name: "Nat.zero", fields: [] },
          { name: "Nat.succ", fields: [{ sem, recursive: true }] }
        ] };
      case "bool":
        return { rec: "Bool.rec", params: [], levels: [one], ctors: [{ name: "Bool.false", fields: [] }, { name: "Bool.true", fields: [] }] };
      case "option": {
        const v = sem.element ?? sem.value ?? sem.argument;
        return { rec: "Option.rec", params: [type(here, v)], levels: [one, z], ctors: [
          { name: "Option.none", fields: [] },
          { name: "Option.some", fields: [{ sem: v }] }
        ] };
      }
      case "named": {
        const n = ref(here, sem.member), { mod, d } = declOf(n);
        if (d.kind !== "inductive") fail3(`a match on the ${d.kind} ${n} is not covered yet`);
        return { rec: n + ".rec", params: [], levels: [one], user: true, ctors: d.constructors.map((c) => ({
          name: `${n}.${c.name}`,
          fields: (c.fields ?? []).map((f) => {
            const fs = absType(mod, f.type ?? f);
            return { sem: fs, recursive: fs.kind === "named" && fs.member.name === n };
          })
        })) };
      }
      default:
        return fail3(`a match on a ${sem.kind} is not covered yet`);
    }
  };
  const sameCtor = (here, shape, branch, c) => shape.user ? ctorName(here, branch.constructor) === c.name : branch.constructor.name === c.name;
  const bindSem = (ctx, name, sem) => new Map(ctx).set(name, { sem, fv: null });
  const typeOf = (here, ctx, t) => {
    switch (t.kind) {
      case "var":
        return (ctx.get(t.name) ?? fail3(`unknown variable ${t.name}`)).sem;
      case "nat":
      case "add":
        return { kind: "nat" };
      case "string":
        return { kind: "string" };
      case "bytes":
        return { kind: "bytes" };
      case "integer":
        return { kind: t.representation };
      case "bool":
      case "and":
      case "or":
      case "not":
      case "beq":
      case "ble":
      case "blt":
        return { kind: "bool" };
      case "eq":
      case "le":
      case "lt":
      case "iff":
      case "prop_and":
      case "prop_or":
        return { kind: "prop" };
      case "if":
        return typeOf(here, ctx, t.then_value);
      case "let":
        return typeOf(here, bindSem(ctx, t.binder.name, absType(here, t.binder.type)), t.body);
      case "record":
        return { kind: "named", member: { name: ref(here, t.type), abs: true }, arguments: [] };
      case "primitive":
        return absType(here, t.result);
      case "nil":
        return { kind: "list", element: absType(here, t.element) };
      case "cons":
        return { kind: "list", element: typeOf(here, ctx, t.head) };
      case "constructor": {
        if (isBuiltin(t.constructor)) return { kind: "option", element: absType(here, t.type_arguments[0]) };
        const n = ctorName(here, t.constructor);
        return { kind: "named", member: { name: n.slice(0, n.lastIndexOf(".")), abs: true }, arguments: [] };
      }
      case "call": {
        const n = ref(here, t.function), { mod, d } = declOf(n);
        return absType(mod, d.result ?? fail3(`${t.function.name} has no result type`));
      }
      case "project": {
        const s = typeOf(here, ctx, t.value);
        if (s.kind !== "named") fail3(`a field of a ${s.kind}`);
        const { mod, d } = declOf(ref(here, s.member));
        return absType(mod, (d.fields.find((f) => f.name === t.field) ?? fail3(`no field ${t.field}`)).type);
      }
      case "match": {
        const sem = typeOf(here, ctx, t.scrutinee), shape = shapeOf(here, sem), b = t.branches[0];
        const c = shape.ctors.find((c2) => sameCtor(here, shape, b, c2)) ?? fail3(`no constructor ${b.constructor.name}`);
        let inner = ctx;
        b.binders.forEach((x, i) => {
          inner = bindSem(inner, x, c.fields[i].sem);
        });
        return typeOf(here, inner, b.body);
      }
      default:
        return fail3(`the type of ${t.kind} is not covered yet`);
    }
  };
  const structOf = (here, sem) => sem.kind === "named" ? ref(here, sem.member) : fail3(`a field of a ${sem.kind}`);
  const natLit = (v) => apps(E2.const("OfNat.ofNat", [z]), c0("Nat"), E2.nat(v), E2.app(c0("instOfNatNat"), E2.nat(v)));
  const eqAt = (ty, a, b) => apps(E2.const("Eq", [one]), ty, a, b);
  const N = c0("Nat"), BA = c0("ByteArray");
  const prims = {
    subtract: { nat: () => [N, c0("instSubNat")] },
    multiply: { nat: () => [N, c0("instMulNat")] },
    quotient: { nat: () => [N, c0("LexLeanRuntime.instQuotientNat")] },
    remainder: { nat: () => [N, c0("LexLeanRuntime.instQuotientNat")] },
    equal: Object.fromEntries(["string", "uint8", "uint32", "uint64"].map((k) => [k, () => [c0(prim[k]), apps(E2.const("instBEqOfDecidableEq", [z]), c0(prim[k]), c0("instDecidableEq" + prim[k]))]])),
    length: { bytes: () => [BA, c0("LexLeanRuntime.instLengthableByteArray")] },
    index: { bytes: () => [BA, c0("UInt8"), c0("LexLeanRuntime.instIndexableByteArrayUInt8")] }
  };
  const listOf = (ty, xs) => xs.reduceRight((acc, x) => apps(E2.const("List.cons", [z]), ty, x, acc), E2.app(E2.const("List.nil", [z]), ty));
  const lamOver = (fvs, body) => fvs.reduceRight((acc, fv) => E2.lam(fv.name, fv.type, abstract(acc, fv)), body);
  const piOver = (fvs, body) => fvs.reduceRight((acc, fv) => E2.pi(fv.name, fv.type, abstract(acc, fv)), body);
  const term = (here, ctx, t, rec) => {
    const go = (x) => term(here, ctx, x, rec);
    switch (t.kind) {
      case "var": {
        const v = ctx.get(t.name) ?? fail3(`unknown variable ${t.name}`);
        return v.fv ?? fail3(`${t.name} is used where it has no value`);
      }
      case "nat":
        return natLit(t.value);
      case "bool":
        return c0(t.value ? "Bool.true" : "Bool.false");
      case "string":
        return E2.str(t.value);
      case "integer": {
        const ty = prim[t.representation];
        if (!ty || ty === "Int" || ty === "Nat") fail3(`integer ${t.representation} is not covered yet`);
        return apps(E2.const("OfNat.ofNat", [z]), c0(ty), E2.nat(t.value), E2.app(c0(`${ty}.instOfNat`), E2.nat(t.value)));
      }
      case "bytes": {
        const hex4 = t.hex ?? fail3("bytes without hex");
        const xs = [];
        for (let i = 0; i < hex4.length; i += 2) xs.push(E2.app(c0("UInt8.ofNat"), E2.nat(parseInt(hex4.slice(i, i + 2), 16))));
        return E2.app(c0("ByteArray.mk"), apps(E2.const("List.toArray", [z]), c0("UInt8"), listOf(c0("UInt8"), xs)));
      }
      case "call": {
        const n = ref(here, t.function), args = t.arguments ?? [];
        if (rec && n === rec.name) {
          const on = args[rec.index], ih = on && on.kind === "var" ? rec.ih.get(on.name) : null;
          if (!ih) fail3(`${n}: a recursive call that is not on a structurally smaller argument`);
          return apps(ih, ...args.filter((_, i) => i !== rec.index).map(go));
        }
        return apps(c0(n), ...args.map(go));
      }
      case "constructor": {
        if (isBuiltin(t.constructor)) {
          if (!/^Option\.(some|none)$/.test(t.constructor.name)) fail3(`constructor ${t.constructor.name} is not covered yet`);
          return apps(E2.const(t.constructor.name, [z]), type(here, absType(here, t.type_arguments[0])), ...(t.arguments ?? []).map(go));
        }
        return apps(c0(ctorName(here, t.constructor)), ...(t.arguments ?? []).map(go));
      }
      case "project":
        return E2.app(c0(`${structOf(here, typeOf(here, ctx, t.value))}.${t.field}`), go(t.value));
      case "record": {
        const n = ref(here, t.type), { d } = declOf(n);
        const given = new Map(t.fields.map((f) => [f.field, f.value]));
        return apps(c0(n + ".mk"), ...d.fields.map((f) => go(given.get(f.name) ?? fail3(`${n}: field ${f.name} not given`))));
      }
      case "nil":
        return E2.app(E2.const("List.nil", [z]), type(here, absType(here, t.element)));
      case "cons":
        return apps(E2.const("List.cons", [z]), type(here, typeOf(here, ctx, t.head)), go(t.head), go(t.tail));
      case "and":
        return apps(c0("Bool.and"), go(t.left), go(t.right));
      case "or":
        return apps(c0("Bool.or"), go(t.left), go(t.right));
      case "not":
        return E2.app(c0("Bool.not"), go(t.value));
      case "beq":
        return apps(c0("Nat.beq"), go(t.left), go(t.right));
      case "ble":
        return apps(c0("Nat.ble"), go(t.left), go(t.right));
      case "blt":
        return apps(c0("Nat.blt"), go(t.left), go(t.right));
      case "add":
        return apps(E2.const("HAdd.hAdd", [z, z, z]), c0("Nat"), c0("Nat"), c0("Nat"), apps(E2.const("instHAdd", [z]), c0("Nat"), c0("instAddNat")), go(t.left), go(t.right));
      case "primitive": {
        const on = typeOf(here, ctx, t.arguments[0]).kind, inst2 = (prims[t.operation] ?? {})[on];
        if (!inst2) fail3(`primitive ${t.operation} over ${on} is not covered yet`);
        return apps(c0("LexLeanRuntime." + t.operation), ...inst2(), ...t.arguments.map(go));
      }
      case "if": {
        const c = go(t.condition), ty = type(here, typeOf(here, ctx, t.then_value));
        return apps(E2.const("ite", [one]), ty, eqAt(c0("Bool"), c, c0("Bool.true")), apps(c0("instDecidableEqBool"), c, c0("Bool.true")), go(t.then_value), go(t.else_value));
      }
      case "let": {
        if (!t.value) fail3("a let without a value is not covered yet");
        const sem = absType(here, t.binder.type), ty = type(here, sem), fv = E2.fvar(t.binder.name, ty);
        const body = term(here, new Map(ctx).set(t.binder.name, { fv, sem }), t.body, rec);
        return E2.let(t.binder.name, ty, go(t.value), abstract(body, fv));
      }
      case "eq":
        return eqAt(type(here, typeOf(here, ctx, t.left)), go(t.left), go(t.right));
      case "iff":
        return apps(c0("Iff"), go(t.left), go(t.right));
      case "prop_and":
        return apps(c0("And"), go(t.left), go(t.right));
      case "prop_or":
        return apps(c0("Or"), go(t.left), go(t.right));
      case "le":
      case "lt": {
        const s = typeOf(here, ctx, t.left);
        if (s.kind !== "nat") fail3(`${t.kind} over ${s.kind} is not covered yet`);
        return apps(E2.const(t.kind === "le" ? "LE.le" : "LT.lt", [z]), c0("Nat"), c0(t.kind === "le" ? "instLENat" : "instLTNat"), go(t.left), go(t.right));
      }
      case "match":
        return match(here, ctx, t, rec);
      default:
        return fail3(`${t.kind} is not covered yet`);
    }
  };
  const match = (here, ctx, t, rec) => {
    const sem = typeOf(here, ctx, t.scrutinee), shape = shapeOf(here, sem), R = type(here, typeOf(here, ctx, t)), T = type(here, sem);
    const minors = shape.ctors.map((c) => {
      const b = t.branches.find((b2) => sameCtor(here, shape, b2, c)) ?? fail3(`a match with no branch for ${c.name}`);
      const inner = new Map(ctx), fvs = c.fields.map((f, i) => E2.fvar(b.binders[i] ?? `x${i}`, type(here, f.sem)));
      c.fields.forEach((f, i) => {
        if (b.binders[i]) inner.set(b.binders[i], { fv: fvs[i], sem: f.sem });
      });
      const ihs = c.fields.filter((f) => f.recursive).map(() => E2.fvar("ih", R));
      return lamOver([...fvs, ...ihs], term(here, inner, b.body, rec));
    });
    return apps(E2.const(shape.rec, shape.levels), ...shape.params, E2.lam("x", T, R), ...minors, term(here, ctx, t.scrutinee, rec));
  };
  const recursive = (n, mod, d) => {
    const params = d.parameters ?? [], k = params.findIndex((p) => p.name === d.recursive_argument);
    if (k < 0) fail3(`${n}: recursive argument ${d.recursive_argument} is not a parameter`);
    if (d.body.kind !== "match" || d.body.scrutinee.kind !== "var" || d.body.scrutinee.name !== d.recursive_argument) fail3(`${n}: recursion whose body is not a match on its argument`);
    const sems = params.map((p) => absType(mod, p.type)), tys = sems.map((s) => type(mod, s));
    const outer = params.map((p, i) => E2.fvar(p.name, tys[i]));
    const others = params.map((_, i) => i).filter((i) => i !== k);
    const R = type(mod, absType(mod, d.result));
    const motiveBody = piOver(others.map((i) => E2.fvar(params[i].name, tys[i])), R);
    const shape = shapeOf(mod, sems[k]);
    const minors = shape.ctors.map((c) => {
      const b = d.body.branches.find((b2) => sameCtor(mod, shape, b2, c)) ?? fail3(`${n}: no branch for ${c.name}`);
      const fvs = c.fields.map((f, i) => E2.fvar(b.binders[i] ?? `x${i}`, type(mod, f.sem)));
      const ihs = [], ih = /* @__PURE__ */ new Map();
      c.fields.forEach((f, i) => {
        if (f.recursive) {
          const h = E2.fvar((b.binders[i] ?? "x") + "_ih", motiveBody);
          ihs.push(h);
          if (b.binders[i]) ih.set(b.binders[i], h);
        }
      });
      const inner = /* @__PURE__ */ new Map(), mine = others.map((i) => E2.fvar(params[i].name, tys[i]));
      others.forEach((i, j) => inner.set(params[i].name, { fv: mine[j], sem: sems[i] }));
      c.fields.forEach((f, i) => {
        if (b.binders[i]) inner.set(b.binders[i], { fv: fvs[i], sem: f.sem });
      });
      return lamOver([...fvs, ...ihs], lamOver(mine, term(mod, inner, b.body, { name: n, index: k, ih })));
    });
    const value = apps(E2.const(shape.rec, shape.levels), ...shape.params, E2.lam(params[k].name, tys[k], motiveBody), ...minors, outer[k], ...others.map((i) => outer[i]));
    return { value: lamOver(outer, value), ty: piOver(outer, R) };
  };
  const withParams = (here, params, body) => {
    const ctx = /* @__PURE__ */ new Map(), fvs = [];
    for (const p of params) {
      const sem = absType(here, p.type), fv = E2.fvar(p.name, type(here, sem));
      fvs.push(fv);
      ctx.set(p.name, { fv, sem });
    }
    return body(ctx, (e) => lamOver(fvs, e), (e) => piOver(fvs, e));
  };
  const names = (here, t, into) => {
    if (!t || typeof t !== "object") return into;
    if (Array.isArray(t)) {
      t.forEach((x) => names(here, x, into));
      return into;
    }
    const owner = (c) => {
      const n = ctorName(here, c);
      return n.slice(0, n.lastIndexOf("."));
    };
    if (t.kind === "named" && t.member) into.add(ref(here, t.member));
    if (t.kind === "call" && t.function) into.add(ref(here, t.function));
    if (t.kind === "record" && t.type) into.add(ref(here, t.type));
    if (t.kind === "constructor" && !isBuiltin(t.constructor)) into.add(owner(t.constructor));
    if (t.kind === "match") {
      for (const b of t.branches) if (!isBuiltin(b.constructor)) into.add(owner(b.constructor));
    }
    for (const v of Object.values(t)) if (v && typeof v === "object") names(here, v, into);
    return into;
  };
  const deps = /* @__PURE__ */ new Map();
  const depsOf = (n) => {
    if (!deps.has(n)) {
      const { mod, d } = declOf(n);
      const s = names(mod, d, /* @__PURE__ */ new Set());
      s.delete(n);
      deps.set(n, s);
    }
    return deps.get(n);
  };
  const needed = /* @__PURE__ */ new Set();
  const reach = (n) => {
    if (needed.has(n)) return;
    needed.add(n);
    for (const m of depsOf(n)) reach(m);
  };
  for (const n of order) if (byName.get(n).d.kind === "theorem") for (const m of depsOf(n)) reach(m);
  const declared = [], recursiveNames = [], done = /* @__PURE__ */ new Set(), visiting = /* @__PURE__ */ new Set();
  const claim = (...names2) => {
    for (const x of names2) if (em.lib.decls.base?.has(x)) fail3(`${x} is already a constant of the base library`);
  };
  const emit = (n) => {
    if (done.has(n)) return;
    if (visiting.has(n)) fail3(`${n}: mutual recursion is not covered yet`);
    visiting.add(n);
    for (const m of depsOf(n)) emit(m);
    visiting.delete(n);
    done.add(n);
    const { mod, d } = declOf(n);
    if (d.kind === "structure") {
      if ((d.type_parameters ?? []).length || (d.parameters ?? []).length) fail3(`${n}: a structure with parameters is not covered yet`);
      const T = c0(n), fields = d.fields.map((f) => ({ name: f.name, ty: type(mod, absType(mod, f.type)) }));
      claim(n, `${n}.mk`, `${n}.rec`, ...fields.map((f) => `${n}.${f.name}`));
      em.writeInductive({ name: n, type: E2.sort(one), numParams: 0, ctors: [{ name: `${n}.mk`, type: fields.reduceRight((acc, f) => E2.pi(f.name, f.ty, acc), T), numFields: fields.length }] });
      fields.forEach((f, i) => em.writeDef({ name: `${n}.${f.name}`, type: E2.pi("self", T, f.ty), value: E2.lam("self", T, E2.proj(n, i, E2.bvar(0))) }));
    } else if (d.kind === "inductive") {
      if ((d.type_parameters ?? []).length || (d.parameters ?? []).length) fail3(`${n}: an inductive with parameters is not covered yet`);
      const T = c0(n);
      let isRec = false;
      const ctors = d.constructors.map((c) => {
        const fs = (c.fields ?? []).map((f, i) => {
          const s = absType(mod, f.type ?? f), self2 = s.kind === "named" && s.member.name === n;
          isRec ||= self2;
          return { name: f.name ?? `a${i}`, ty: self2 ? T : type(mod, s) };
        });
        return { name: `${n}.${c.name}`, type: fs.reduceRight((acc, f) => E2.pi(f.name, f.ty, acc), T), numFields: fs.length };
      });
      claim(n, `${n}.rec`, ...ctors.map((c) => c.name));
      em.writeInductive({ name: n, type: E2.sort(one), numParams: 0, isRec, ctors });
    } else if (d.kind === "definition") {
      if (d.termination) fail3(`${n}: well-founded recursion is not covered yet`);
      const { value, ty } = d.recursive_argument ? recursive(n, mod, d) : withParams(mod, d.parameters ?? [], (ctx, lam, pi) => ({ value: lam(term(mod, ctx, d.body)), ty: pi(type(mod, absType(mod, d.result))) }));
      if (d.recursive_argument) recursiveNames.push(n);
      claim(n);
      em.writeDef({ name: n, type: ty, value, hints: { regular: 1 } });
    } else fail3(`${n}: a ${d.kind} is not covered yet`);
    declared.push(n);
  };
  for (const n of order) if (needed.has(n)) emit(n);
  const rel = (n) => {
    const { mod, d } = declOf(n);
    return `${mod}/${d.name}`;
  };
  const labels = /* @__PURE__ */ new Map(), labelling = /* @__PURE__ */ new Set();
  const labelOf3 = (n) => {
    if (labels.has(n)) return labels.get(n);
    if (labelling.has(n)) fail3(`${n}: mutual recursion is not covered yet`);
    labelling.add(n);
    const { mod, d } = declOf(n);
    const l = hash(JSON.stringify(["lexlean-kernel-path/declaration/2", rel(n), mod, d, [...depsOf(n)].map((m) => [rel(m), labelOf3(m)]).sort()]));
    labelling.delete(n);
    labels.set(n, l);
    return l;
  };
  const theorems = [];
  for (const n of order) {
    const { mod, d } = byName.get(n);
    if (d.kind !== "theorem") continue;
    const statement = withParams(mod, d.parameters ?? [], (ctx, lam, pi) => pi(term(mod, ctx, d.statement)));
    claim(n, "LexStmt." + n);
    em.writeDef({ name: "LexStmt." + n, type: E2.sort(z), value: statement });
    const key = hash ? hash(JSON.stringify(["lexlean-kernel-path/theorem/2", rel(n), mod, d, [...depsOf(n)].map((m) => [rel(m), labelOf3(m)]).sort()])) : null;
    const seen = /* @__PURE__ */ new Set(), stack = [...depsOf(n)];
    while (stack.length) {
      const m = stack.pop();
      if (!seen.has(m)) {
        seen.add(m);
        stack.push(...depsOf(m));
      }
    }
    theorems.push({ name: n, statement, axioms: d.axioms ?? [], proof: d.proof?.kind ?? null, parameters: (d.parameters ?? []).map((p) => p.name), key, weight: seen.size });
  }
  return { theorems, declared, recursive: recursiveNames };
}

// vendor/prism-code/src/vendor/kernel-path/plan.mjs
var COVERED = Object.freeze({ linear_arithmetic: "linear_arithmetic", decide: "decide", reflexivity: "rfl", simplify: "simplify" });
function plan(snapshot, library, { hash = null } = {}) {
  const em = emitter(library);
  const lowered = lower(snapshot, em, { hash });
  const declarations = em.lines(), mark = em.checkpoint();
  const byName = new Map(lowered.theorems.map((th) => [th.name, th]));
  const theorems = lowered.theorems.map((th) => ({
    name: th.name,
    key: th.key,
    proof: th.proof,
    declared: [...th.axioms].sort(),
    status: COVERED[th.proof] ? null : `not proved: the proof kind ${th.proof} is not covered here yet`
  }));
  for (const t of theorems) {
    if (t.status) continue;
    try {
      em.theorem(script(byName.get(t.name)));
    } catch (e) {
      t.status = `not proved: no proof found (${e.message})`;
    }
    em.rollback(mark);
  }
  return {
    theorems,
    declarations: lowered.declared.length,
    recursive: lowered.recursive.length,
    bytes: declarations.length,
    // Slowest first into the lightest group: within 4/3 of the best split. `cost(key)` is a theorem's last judging time
    // in milliseconds; without one, a theorem counts a millisecond for each declaration it reaches.
    batches(names, n, cost = () => null) {
      const costOf = (name) => cost(byName.get(name).key) ?? byName.get(name).weight;
      const sorted = [...names].sort((a, b) => costOf(b) - costOf(a));
      const groups = Array.from({ length: Math.max(1, Math.min(n, sorted.length)) }, () => ({ names: [], load: 0 }));
      for (const name of sorted) {
        const g = groups.reduce((a, b) => b.load < a.load ? b : a);
        g.names.push(name);
        g.load += costOf(name);
      }
      return groups.filter((g) => g.names.length).map((g) => g.names);
    },
    file(names) {
      for (const n of names) em.write(em.theorem(script(byName.get(n))));
      const proofs = em.since(mark), text = declarations + (proofs.length ? proofs.join("\n") + "\n" : "");
      em.rollback(mark);
      return text;
    }
  };
}
var script = (th) => ({ name: th.name, ns: th.name.slice(0, th.name.lastIndexOf(".")), script: [{ kind: COVERED[th.proof] }], binders: [], raw: "", text: "" });

// vendor/prism-code/src/journey/toolchain.mjs
init_errors();
init_hash();
var joined = (chunks, size) => {
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return all;
};
var encodingOf = (pin) => pin.encoding ?? (/\.gz$/.test(pin.url ?? "") ? "gzip" : "identity");
async function admitBytes(pin, { store = null, fetch: fetch2 = null, what = "the file", refuse: refuse12 = (message) => new PrismCodeError("lexlean.wasm-unavailable", message) } = {}) {
  const kept = store ? await store.get(pin.kappa) : null;
  if (kept && kappa(kept) === pin.kappa) return kept;
  if (!fetch2 || !pin.url) throw refuse12(`${what} is not in the store, and there is nowhere to fetch it from`);
  let response;
  try {
    response = await fetch2(pin.url);
  } catch (error) {
    if (error.code === "build.host-not-allowed") throw error;
    throw refuse12(`${pin.url} did not answer: ${error.cause?.code ?? error.message}`);
  }
  if (!response.ok) throw refuse12(`${pin.url} answered HTTP ${response.status}`);
  const hasher = new Blake3();
  const chunks = [];
  let size = 0;
  try {
    const reader = (encodingOf(pin) === "gzip" ? response.body.pipeThrough(new DecompressionStream("gzip")) : response.body).getReader();
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      hasher.update(value);
      chunks.push(value);
      size += value.length;
    }
  } catch (error) {
    throw refuse12(`${what} did not decode (${error.message}), so it is not the pinned ${pin.kappa}`);
  }
  const got = `blake3:${toHex(hasher.digest())}`;
  if (got !== pin.kappa) throw refuse12(`${what} decodes to ${got}, not the pinned ${pin.kappa}`);
  const bytes = joined(chunks, size);
  if (store) await store.put(bytes);
  return bytes;
}

// vendor/prism-code/src/journey/prove-core.mjs
var STANDARD_AXIOMS = Object.freeze(["Classical.choice", "Quot.sound", "propext"]);
var ModelKernelMissing = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ModelKernelMissing";
    this.code = "kernel.unavailable";
  }
};
var enc8 = new TextEncoder();
async function openKernel({ factory, wasm: wasm2, baseText, image = null, keepImage = null, resettable = false, labels = null }) {
  const said = [];
  const start = async () => {
    let memory = null;
    const made = await factory({
      instantiateWasm: (imports, done) => {
        WebAssembly.instantiate(wasm2, imports).then((r) => {
          memory = Object.values(r.instance.exports).find((x) => x instanceof WebAssembly.Memory) ?? null;
          done(r.instance, r.module);
        });
        return {};
      },
      print: (line) => said.push(line),
      printErr: (line) => said.push(line)
    });
    if (made.ccall("checker_ready", "number", [], []) !== 0) throw new Error("the kernel did not start");
    return { made, heap: () => memory ? new Uint8Array(memory.buffer) : made.HEAPU8 };
  };
  let { made: module, heap } = await start();
  const run = (entry, text) => {
    said.length = 0;
    module.FS.writeFile("/in.ndjson", text);
    let exit;
    try {
      exit = module.ccall(entry, "number", ["string"], ["/in.ndjson"]);
    } catch (error) {
      exit = 3;
      said.push(`trap: ${error?.message ?? error}`);
    }
    module.FS.unlink("/in.ndjson");
    const axioms = {}, rest = [];
    for (const line of said) {
      const a = /^axioms (\S+): ?(.*)$/.exec(line);
      if (a) axioms[a[1]] = a[2] ? a[2].split(", ").sort() : [];
      else rest.push(line);
    }
    return { exit, axioms: exit === 0 ? axioms : {}, output: rest.join("\n").slice(-600) };
  };
  let resumed = false, setAside = null;
  if (image) {
    try {
      if (image.length > heap().length && !module._malloc(image.length)) throw new Error("the kernel could not grow to its image");
      const now = heap();
      if (now.length < image.length) throw new Error(`the kernel grew to ${now.length} bytes, not its image's ${image.length}`);
      now.set(image);
      if (now.length > image.length) now.fill(0, image.length);
      const probe = run("check_suffix", "");
      if (probe.exit !== 0) throw new Error(`the resumed kernel did not answer (${probe.output.slice(0, 120)})`);
      resumed = true;
    } catch (error) {
      setAside = String(error?.message ?? error);
      ({ made: module, heap } = await start());
    }
  }
  if (!resumed) {
    const loaded2 = run("load_library", baseText);
    if (loaded2.exit !== 0) throw new Error(`the kernel refused its base library: ${loaded2.output}`);
    if (keepImage) await keepImage(heap().slice());
  }
  const loaded = resettable ? heap().slice() : null;
  const reset = () => {
    if (!loaded) throw new Error("this kernel was not opened resettable");
    const now = heap();
    now.set(loaded);
    if (now.length > loaded.length) now.fill(0, loaded.length);
  };
  return { library: loadLibrary(baseText), baseText, check: (text) => run("check_suffix", text), memory: () => heap().slice(), reset, resettable, resumed, ...labels ? { labels } : {}, ...setAside ? { setAside } : {} };
}
function verdictOf(th) {
  const got = th.axioms;
  return got === null ? "not proved: the kernel reported nothing for it" : got.some((a) => !STANDARD_AXIOMS.includes(a)) ? `not proved: it rests on ${got.filter((a) => !STANDARD_AXIOMS.includes(a)).join(", ")}, outside Lean's standard axioms` : got.some((a) => !th.declared.includes(a)) ? `not proved: it rests on ${got.filter((a) => !th.declared.includes(a)).join(", ")}, which it does not declare` : got.length < th.declared.length ? "proved, on fewer axioms than declared" : "proved";
}
async function proveSnapshot(snapshot, k, { known = /* @__PURE__ */ new Map(), keep = null } = {}) {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  let p;
  try {
    p = plan(snapshot, k.library, { hash: (s) => kappa(enc8.encode(s)) });
  } catch (error) {
    return { ok: false, theorems: [], declarations: 0, judged: 0, remembered: 0, ms: elapsed(), refusal: error.message.replace(/^lower: /, "") };
  }
  const theorems = p.theorems.map((th) => {
    const v = th.status ? null : known.get(th.key);
    return { name: th.name, key: th.key, proof: th.proof, declared: th.declared, axioms: v?.axioms ?? null, status: th.status, remembered: !!v, ms: v?.ms ?? null };
  });
  let todo = theorems.filter((t) => !t.status && !t.remembered).map((t) => t.name);
  const judged2 = todo.length;
  while (todo.length) {
    const t0 = performance.now(), r = k.check(p.file(todo)), ms = Math.round((performance.now() - t0) / todo.length);
    if (r.exit === 0) {
      for (const n of todo) {
        const t = theorems.find((x) => x.name === n);
        t.axioms = r.axioms[n] ?? null;
        t.ms = ms;
        if (t.axioms) known.set(t.key, { axioms: t.axioms, ms });
      }
      break;
    }
    const named = /declaration '([^']+)'/.exec(r.output)?.[1];
    const culprit = theorems.find((t) => t.name === named && todo.includes(t.name));
    if (!culprit) return { ok: false, theorems, declarations: p.declarations, judged: judged2, remembered: theorems.filter((t) => t.remembered).length, ms: elapsed(), refusal: `Lean's kernel refused the lowered model: ${r.output}` };
    culprit.status = `not proved: Lean's kernel refused the proof found (${r.output.split("\n").slice(-1)[0].slice(0, 200)})`;
    todo = todo.filter((n) => n !== culprit.name);
  }
  if (judged2 && keep) await keep(known);
  for (const th of theorems) if (!th.status) th.status = verdictOf(th);
  const ok = theorems.length > 0 && theorems.every((t) => t.status.startsWith("proved"));
  return { ok, theorems, declarations: p.declarations, judged: judged2, remembered: theorems.filter((t) => t.remembered).length, resumed: !!k.resumed, ms: elapsed() };
}
var LOWERING_LABEL = "blake3:8685f6726fc10a26b9df2374edf62a2812c4e02f02415641ed90f783c4291857";
var recordedStatus = (status) => status.startsWith("proved") ? "proved" : /is not covered here yet|no proof found/.test(status) ? "unsupported" : "refused";
async function kernelRecord(snapshot, k) {
  if (k.resettable) k.reset();
  const result = await proveSnapshot(snapshot, k);
  const theorems = result.theorems.map((t) => {
    const status = recordedStatus(t.status);
    return { name: t.name, status, axioms: status === "proved" ? [...new Set(t.axioms ?? [])].sort() : [] };
  }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  return { semantic_id: snapshot.semantic_id ?? null, kernel: k.labels?.kernel ?? null, library: k.labels?.library ?? null, lowering: LOWERING_LABEL, theorems, refusal: result.refusal ?? null };
}
async function loaderFromBlob(glue) {
  const url = URL.createObjectURL(new Blob([glue], { type: "text/javascript" }));
  try {
    return (await import(
      /* webpackIgnore: true */
      url
    )).default;
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function openKernelFrom(pins, { store = null, fetch: fetch2 = null, load: load3 = loaderFromBlob, image = null, keepImage = null, resettable = false } = {}) {
  const refuse12 = (message) => new ModelKernelMissing(message);
  const [glue, wasm2, base] = await Promise.all([
    admitBytes(pins.loader, { store, fetch: fetch2, refuse: refuse12, what: "the kernel's loader" }),
    admitBytes(pins.kernel, { store, fetch: fetch2, refuse: refuse12, what: "Lean's kernel" }),
    admitBytes(pins.library, { store, fetch: fetch2, refuse: refuse12, what: "the kernel's base library" })
  ]);
  return openKernel({ factory: await load3(glue), wasm: wasm2, baseText: new TextDecoder().decode(base), image, keepImage, resettable, labels: { kernel: pins.kernel.kappa, library: pins.library.kappa } });
}

// vendor/prism-code/src/journey/proof-record.mjs
var KERNEL_PROOF_PREDICATE_TYPE = ASSURANCE2.CLAIM_PREDICATES.reproved;
var enc9 = new TextEncoder();
var dec7 = new TextDecoder("utf-8", { fatal: true });
var ID = /^[0-9a-f]{64}$/;
var STATUSES = ["proved", "refused", "unsupported"];
var objectOf = (parsed, role) => parsed.sections.find((section) => section.kind === role)?.body ?? null;
var digestOf = (bytes) => ({ blake3: blake3Hex(bytes), sha256: sha256HexSync2(bytes) });
var sameDigest = (a, b) => a?.blake3 === b.blake3 && a?.sha256 === b.sha256;
function opened(holoBytes) {
  let parsed;
  let resolved;
  try {
    parsed = parseArchive(asBytes(holoBytes));
    if (parsed.format !== 6) return { problem: `The holo is a holo v${parsed.format}; only a holo v6 carries its snapshot and sources.` };
    resolved = resolveArchive(parsed);
  } catch (error) {
    return { problem: `The holo does not read: ${error?.message ?? error}.` };
  }
  if (!resolved.identities.verified) {
    return { problem: parsed.optionalProblem ? `The holo does not verify: ${parsed.optionalProblem}.` : "The holo does not verify: its seal, or the labels its manifest and provenance give its objects, do not match its bytes." };
  }
  return { parsed, resolved };
}
async function reprove(holoBytes, { kernel } = {}) {
  const refused2 = (reason, more2 = {}) => ({ passed: false, theorems: [], semantic_id: null, kernel: null, library: null, reason, ...more2 });
  if (!kernel || typeof kernel !== "function" && typeof kernel.check !== "function") return refused2("No kernel was given: reprove(holo, { kernel }) takes Lean's kernel, opened.");
  const holo = opened(holoBytes);
  if (holo.problem) return refused2(holo.problem);
  const { parsed, resolved } = holo;
  const snapshotBytes2 = objectOf(parsed, "snapshot");
  if (!snapshotBytes2) return refused2("The holo carries no semantic snapshot, so there is nothing to prove again.");
  let statements;
  try {
    statements = readAttestations(parsed).filter((a) => a.predicateType === KERNEL_PROOF_PREDICATE_TYPE);
  } catch (error) {
    return refused2(`The holo's statements do not read: ${error?.message ?? error}.`);
  }
  if (statements.length === 0) return refused2("The holo carries no kernel-proof statement.");
  if (statements.length > 1) return refused2(`The holo carries ${statements.length} kernel-proof statements; a build writes one.`);
  const [{ statement, subjects }] = statements;
  for (const role of ["model", "snapshot", "sources"]) {
    const bytes = objectOf(parsed, role);
    if (bytes && !subjects.some((subject) => sameDigest(subject.digest, digestOf(bytes)))) return refused2(`The kernel-proof statement does not name this holo's ${role === "model" ? "model document" : role}: it is the record of another.`);
  }
  const predicate = statement.predicate;
  if (!predicate || typeof predicate !== "object" || !Array.isArray(predicate.theorems) || predicate.theorems.some((t) => typeof t?.name !== "string" || !STATUSES.includes(t.status))) {
    return refused2("The kernel-proof statement does not have the shape of its predicate.");
  }
  let snapshot;
  try {
    snapshot = JSON.parse(dec7.decode(snapshotBytes2));
  } catch {
    return refused2("The snapshot the holo carries is not JSON.");
  }
  const semanticId = typeof snapshot?.semantic_id === "string" && ID.test(snapshot.semantic_id) ? snapshot.semantic_id : null;
  if (!semanticId) return refused2("The snapshot the holo carries names no semantic_id.");
  const more = { semantic_id: semanticId };
  if (predicate.semantic_id !== semanticId) return refused2(`The kernel-proof statement is of the model ${predicate.semantic_id}, and the snapshot is of ${semanticId}.`, more);
  const built = resolved.modelDocument?.provenance ?? {};
  if (built.semantic_id !== semanticId) return refused2(`The model document is of the model ${built.semantic_id}, and the snapshot is of ${semanticId}.`, more);
  if (built.snapshot_id !== void 0 && built.snapshot_id !== sha256HexSync2(snapshotBytes2)) return refused2("The model document names another snapshot than the one the holo carries.", more);
  let record;
  try {
    record = await kernelRecord(snapshot, typeof kernel === "function" ? await kernel() : kernel);
  } catch (error) {
    return refused2(`Lean's kernel did not finish: ${error?.message ?? error}.`, more);
  }
  if (record.refusal) return refused2(`The snapshot could not be put to Lean's kernel: ${record.refusal}.`, more);
  const { theorems } = record;
  const answer = (reason) => ({ passed: reason === null, theorems, semantic_id: semanticId, kernel: record.kernel, library: record.library, reason });
  if (theorems.length === 0) return answer("The snapshot states no theorem, so nothing was proved.");
  const claimed = new Map(predicate.theorems.map((t) => [t.name, t.status]));
  const missing = theorems.filter((t) => !claimed.has(t.name));
  if (missing.length) return answer(`The kernel-proof statement leaves out ${missing.length} of the ${theorems.length} theorems the snapshot states: ${missing.slice(0, 3).map((t) => t.name).join(", ")}.`);
  const stated = new Set(theorems.map((t) => t.name));
  const extra = predicate.theorems.filter((t) => !stated.has(t.name));
  if (extra.length) return answer(`The kernel-proof statement lists ${extra.length} theorems the snapshot does not state: ${extra.slice(0, 3).map((t) => t.name).join(", ")}.`);
  const unproved = theorems.filter((t) => t.status !== "proved");
  if (unproved.length) {
    const overclaimed = unproved.filter((t) => claimed.get(t.name) === "proved");
    const names = (list) => list.slice(0, 3).map((t) => `${t.name} (${t.status})`).join(", ");
    return answer(
      overclaimed.length ? `The kernel-proof statement claims ${overclaimed.length} theorems proved that Lean's kernel does not accept now: ${names(overclaimed)}.` : `Lean's kernel did not accept a proof of ${unproved.length} of the ${theorems.length} theorems: ${names(unproved)}.`
    );
  }
  return answer(null);
}

// vendor/prism-code/src/journey/model-kernel-pins.mjs
var MODEL_KERNEL_FILES = Object.freeze({
  "lean-kernel.mjs": { path: "sdk/npm/lean-prover/kernel-path/kernel/lean-kernel.mjs", kappa: "blake3:ec13d669b62c9a0223a937e04c3df18235fa67878ca53ba926f75904fe9c4610", encoding: "identity", bytes: 62389 },
  "lean-kernel.wasm.gz": { path: "sdk/npm/lean-prover/kernel-path/kernel/lean-kernel.wasm.gz", kappa: "blake3:2f254140590074724ca1a8033080e0ae0834a018e06481ad7ccf7de9b80f175a", encoding: "gzip", bytes: 2235146 },
  "base.ndjson.gz": { path: "sdk/npm/lean-prover/kernel-path/library/base.ndjson.gz", kappa: "blake3:f5502e3d8e4fd563f8bd352b427883149abd5dca0e6c47002fe686a5ddeae995", encoding: "gzip", bytes: 20413230 }
});

// reprove.mjs
function kernelPins(base = new URL("./lean-kernel/", import.meta.url)) {
  const at = typeof base === "string" ? new URL(base, globalThis.location?.href) : base;
  const pin = (name) => Object.freeze({ kappa: MODEL_KERNEL_FILES[name].kappa, url: new URL(name, at).href, encoding: MODEL_KERNEL_FILES[name].encoding });
  return Object.freeze({ loader: pin("lean-kernel.mjs"), kernel: pin("lean-kernel.wasm.gz"), library: pin("base.ndjson.gz") });
}
function pinnedReprover({ base, store = null, fetch: fetch2 = (url) => globalThis.fetch(url), load: load3 = loaderFromBlob } = {}) {
  const pins = kernelPins(base);
  let kernel = null;
  let queue = Promise.resolve();
  const prove = (holoBytes) => {
    const turn = queue.then(async () => {
      try {
        kernel ??= openKernelFrom(pins, { store, fetch: fetch2, load: load3, resettable: true });
        const opened2 = await kernel;
        opened2.reset?.();
        return await reprove(holoBytes, { kernel: opened2 });
      } catch (error) {
        kernel = null;
        return { passed: false, theorems: [], semantic_id: null, kernel: null, library: null, reason: `Lean's kernel could not be opened here: ${error?.message ?? error}` };
      }
    });
    queue = turn.catch(() => {
    });
    return turn;
  };
  return Object.assign(prove, { pins });
}

// workspace-store.mjs
var WORKSPACE_TYPE = "application/vnd.holospace.workspace.v1";
var FILE_TYPE = "application/vnd.holospace.file.v1";
var FOLDER_TYPE = "application/vnd.holospace.folder.v1";
var TITLE = "org.opencontainers.image.title";
var enc10 = new TextEncoder();
var dec8 = new TextDecoder();
var refuse8 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var repositoryOf = (name) => {
  if (!/^[a-z0-9][a-z0-9._-]{0,62}$/.test(name)) refuse8("fs.workspace", `${JSON.stringify(name)} is not a workspace name`);
  return `workspace/${name}`;
};
function storeFolder(store, name) {
  const repository = repositoryOf(name);
  let nodes = null;
  let at = null;
  let queue = Promise.resolve();
  const inTurn = (work) => {
    const next = queue.then(work, work);
    queue = next.catch(() => {
    });
    return next;
  };
  async function load3() {
    const label2 = await store.getTag(repository, "current");
    if (nodes !== null && label2 === at) return;
    nodes = /* @__PURE__ */ new Map();
    at = label2;
    if (label2 === null) return;
    const manifest = JSON.parse(dec8.decode(await store.getBlob(label2)));
    if (manifest?.schemaVersion !== 2 || manifest.artifactType !== WORKSPACE_TYPE || !Array.isArray(manifest.layers)) refuse8("fs.workspace", `${repository} does not name a workspace`);
    for (const layer of manifest.layers) {
      const path = layer.annotations?.[TITLE];
      if (typeof path !== "string" || path === "") refuse8("fs.workspace", "a workspace entry has no path");
      nodes.set(path, layer.mediaType === FOLDER_TYPE ? null : { label: layer.digest, size: layer.size });
    }
  }
  async function save() {
    const empty = await store.putBlob(new Uint8Array());
    const config = await store.putBlob(enc10.encode("{}"));
    const layers = [...nodes.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([path, node]) => node === null ? { mediaType: FOLDER_TYPE, digest: empty.label, size: 0, annotations: { [TITLE]: path } } : { mediaType: FILE_TYPE, digest: node.label, size: node.size, annotations: { [TITLE]: path } });
    const manifest = enc10.encode(JSON.stringify({ schemaVersion: 2, mediaType: MANIFEST_TYPE, artifactType: WORKSPACE_TYPE, config: { mediaType: CONFIG_TYPE, digest: config.label, size: 2 }, layers }));
    const { label: label2 } = await store.putBlob(manifest);
    try {
      await store.setTag(repository, "current", label2, { expect: at });
    } catch (error) {
      nodes = null;
      if (error?.code === "store.conflict") refuse8("fs.conflict", "the workspace was changed elsewhere since it was read; nothing was saved");
      throw error;
    }
    at = label2;
  }
  const isFolder = (path) => path === "" || nodes.get(path) === null || [...nodes.keys()].some((key) => key.startsWith(`${path}/`));
  const under = (path) => [...nodes.keys()].filter((key) => key === path || key.startsWith(`${path}/`));
  const parents = (path) => path.split("/").slice(0, -1).map((_, i, parts) => parts.slice(0, i + 1).join("/"));
  const call = (kind, { op, path, to, data, files }) => inTurn(async () => {
    if (kind !== "fs") refuse8("fs.request", `unknown request ${kind}`);
    await load3();
    if (op === "stat") return nodes.get(path) ? { dir: false, size: nodes.get(path).size, label: nodes.get(path).label } : isFolder(path) ? { dir: true, size: 0 } : null;
    if (op === "list") {
      if (!isFolder(path)) return null;
      const prefix = path === "" ? "" : `${path}/`;
      const names = /* @__PURE__ */ new Map();
      for (const [key, node] of nodes) {
        if (!key.startsWith(prefix)) continue;
        const rest = key.slice(prefix.length);
        const name2 = rest.split("/")[0];
        const nested = rest.includes("/");
        if (nested || node === null) names.set(name2, { name: name2, dir: true, size: 0 });
        else names.set(name2, { name: name2, dir: false, size: node.size, label: node.label });
      }
      return [...names.values()].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    }
    if (op === "read") {
      const node = nodes.get(path);
      return node ? { bytes: (await store.getBlob(node.label)).slice().buffer } : null;
    }
    if (op === "mkdir") {
      if (nodes.get(path)) refuse8("fs.exists", `${path} is a file`);
      for (const parent of parents(path)) if (nodes.get(parent)) refuse8("fs.exists", `${parent} is a file`);
      if (isFolder(path)) return true;
      nodes.set(path, null);
    } else if (op === "write") {
      for (const parent of parents(path)) if (nodes.get(parent)) refuse8("fs.exists", `${parent} is a file`);
      const bytes = new Uint8Array(data);
      const put = await store.putBlob(bytes);
      nodes.set(path, { label: put.label, size: bytes.length });
    } else if (op === "writeAll") {
      const next = new Map(nodes);
      for (const [at2, content] of files) {
        for (const parent of parents(at2)) if (next.get(parent)) refuse8("fs.exists", `${parent} is a file`);
        if ([...next.keys()].some((key) => key.startsWith(`${at2}/`))) refuse8("fs.is-folder", `${at2} is a folder`);
        const bytes = new Uint8Array(content);
        next.set(at2, { label: (await store.putBlob(bytes)).label, size: bytes.length });
      }
      nodes = next;
    } else if (op === "delete") {
      const found = under(path);
      if (found.length === 0) return false;
      for (const key of found) nodes.delete(key);
    } else if (op === "rename") {
      const found = under(path);
      if (found.length === 0) return false;
      if (to === path || to.startsWith(`${path}/`)) refuse8("fs.path", "a folder is not moved into itself");
      for (const key of under(to)) nodes.delete(key);
      for (const key of found) {
        nodes.set(to + key.slice(path.length), nodes.get(key));
        nodes.delete(key);
      }
    } else {
      refuse8("fs.request", `unknown file request ${op}`);
    }
    for (const key of [...nodes.keys()]) if (nodes.get(key) === null && [...nodes.keys()].some((other) => other.startsWith(`${key}/`))) nodes.delete(key);
    await save();
    return true;
  });
  call.label = async () => {
    await inTurn(load3);
    return at;
  };
  return call;
}

// workbench.mjs
var FileType = Object.freeze({ Unknown: 0, File: 1, Directory: 2 });
var FileChangeType = Object.freeze({ UPDATED: 0, ADDED: 1, DELETED: 2 });
var CAPABILITIES = 2 | 1024;
var READONLY = 2048;
var NAMES = Object.freeze({ "fs.absent": "EntryNotFound", "fs.exists": "EntryExists", "fs.is-folder": "EntryIsADirectory", "fs.path": "NoPermissions", "fs.denied": "NoPermissions", "fs.quota": "EntryExceedsStorageQuota", "fs.conflict": "Unavailable", "store.locked": "Unavailable", "store.busy": "Unavailable", "machine.not-running": "Unavailable" });
function asWorkbenchError(error) {
  const code = NAMES[error?.code] ?? "Unknown";
  const out = new Error(error?.message ?? String(error));
  out.name = `${code} (FileSystemError)`;
  out.code = code;
  out.cause = error;
  return out;
}
var CHANGE = Object.freeze({ added: FileChangeType.ADDED, updated: FileChangeType.UPDATED, deleted: FileChangeType.DELETED });
function workbenchProvider(provider, { root = "/workspace", clock = () => Date.now(), every = 1e3, digest = null, timer = { set: (work, ms) => setInterval(work, ms), clear: (id) => clearInterval(id) }, readonly = null, onReadonly = null } = {}) {
  const listeners = /* @__PURE__ */ new Set();
  const born = clock();
  const touched = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Map();
  let pattern = null;
  let baseline = null;
  let watchers = 0;
  let ticking = null;
  let turn = Promise.resolve();
  const check = (own = []) => {
    const mine = (path) => own.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
    turn = turn.then(async () => {
      if (watchers === 0) return [];
      const now = await snapshotOf(provider, { digest });
      if (baseline === null) {
        baseline = now;
        return [];
      }
      const changes = changesBetween(baseline, now).filter((change) => !mine(change.path));
      baseline = now;
      for (const change of changes) touched.set(change.path, clock());
      if (changes.length > 0 && pattern) emit(changes.map((change) => ({ type: CHANGE[change.type], resource: uriOf(pattern, change.path) })));
      return changes;
    }).catch(() => []);
    return turn;
  };
  const inside = (resource) => {
    pattern ??= resource;
    const path = String(resource?.path ?? "");
    if (path !== root && !path.startsWith(`${root}/`)) throw asWorkbenchError(Object.assign(new Error(`${path} is outside ${root}`), { code: "fs.absent" }));
    return checkPath(path.slice(root.length));
  };
  const uriOf = (resource, path) => typeof resource?.with === "function" ? resource.with({ path: path === "" ? root : `${root}/${path}` }) : { ...resource, path: path === "" ? root : `${root}/${path}` };
  const emit = (changes) => {
    for (const listener of [...listeners]) listener(changes);
  };
  const guard = (work) => async (...args) => {
    try {
      return await work(...args);
    } catch (error) {
      throw error?.name?.endsWith("(FileSystemError)") ? error : asWorkbenchError(error);
    }
  };
  return {
    get capabilities() {
      return CAPABILITIES | (readonly?.() ? READONLY : 0);
    },
    onDidChangeCapabilities(listener) {
      const remove = onReadonly ? onReadonly(() => listener()) : () => {
      };
      return { dispose: () => remove() };
    },
    // The workbench's overlay of providers drops that event, and an open file keeps the read-only mark
    // of the stat it was opened with. So when the folder becomes writable (or stops being), every file
    // the workbench has asked about is also announced as changed: it asks again, finds the same
    // content, and takes the new mark. Unsaved edits in an editor are not touched by that.
    announceReadonly() {
      if (pattern === null) return 0;
      const files = [...seen].filter(([, version]) => version !== "dir").map(([path]) => path);
      if (files.length > 0) emit(files.map((path) => ({ type: FileChangeType.UPDATED, resource: uriOf(pattern, path) })));
      return files.length;
    },
    onDidChangeFile(listener) {
      listeners.add(listener);
      return { dispose: () => listeners.delete(listener) };
    },
    watch(resource) {
      pattern ??= resource;
      watchers += 1;
      if (watchers === 1) {
        check();
        ticking = timer.set(() => {
          check();
        }, every);
      }
      let live = true;
      return { dispose() {
        if (!live) return;
        live = false;
        watchers -= 1;
        if (watchers === 0) {
          timer.clear(ticking);
          ticking = null;
          baseline = null;
        }
      } };
    },
    /** Compare the watched folder now, without waiting for the timer. Gives the changes it announced. */
    poll: () => check(),
    stat: guard(async (resource) => {
      const path = inside(resource);
      const found = await provider.stat(path);
      const version = found.dir ? "dir" : `${found.size}:${found.label ?? ""}`;
      if (seen.has(path) && seen.get(path) !== version) touched.set(path, clock());
      seen.set(path, version);
      return { type: found.dir ? FileType.Directory : FileType.File, ctime: born, mtime: touched.get(path) ?? born, size: found.size, ...readonly?.() ? { permissions: 1 } : {} };
    }),
    readdir: guard(async (resource) => (await provider.readDirectory(inside(resource))).map((entry) => [entry.name, entry.dir ? FileType.Directory : FileType.File])),
    readFile: guard(async (resource) => provider.readFile(inside(resource))),
    writeFile: guard(async (resource, content, options = {}) => {
      const path = inside(resource);
      const existed = await provider.stat(path).then(() => true, () => false);
      await provider.writeFile(path, content, { create: options.create !== false, overwrite: options.overwrite !== false });
      touched.set(path, clock());
      emit([{ type: existed ? FileChangeType.UPDATED : FileChangeType.ADDED, resource }]);
      check([path]);
    }),
    mkdir: guard(async (resource) => {
      const path = inside(resource);
      await provider.createDirectory(path);
      emit([{ type: FileChangeType.ADDED, resource }]);
      check([path]);
    }),
    delete: guard(async (resource) => {
      const path = inside(resource);
      await provider.delete(path);
      for (const map2 of [touched, seen]) for (const key of [...map2.keys()]) if (key === path || key.startsWith(`${path}/`)) map2.delete(key);
      emit([{ type: FileChangeType.DELETED, resource }]);
      check([path]);
    }),
    rename: guard(async (from, to, options = {}) => {
      const source = inside(from);
      const target = inside(to);
      await provider.rename(source, target, { overwrite: options.overwrite === true });
      touched.set(target, clock());
      emit([{ type: FileChangeType.DELETED, resource: from }, { type: FileChangeType.ADDED, resource: to }]);
      check([source, target]);
    }),
    /**
     * Tell the workbench that a file changed underneath it, for a caller that knows without waiting
     * for the watch. `resource` is any URI of the workbench's, used as the pattern for the new one.
     */
    refresh(resource, path, type = FileChangeType.UPDATED) {
      const at = checkPath(path);
      touched.set(at, clock());
      emit([{ type, resource: uriOf(resource, at) }]);
    }
  };
}

// kappa.mjs
init_hash();
var refuse9 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var LABEL4 = /^blake3:[0-9a-f]{64}$/;
var PINS = "kappa/pins";
var axisOf = (label2) => typeof label2 === "string" && label2.includes(":") ? label2.slice(0, label2.indexOf(":")) : "";
var AXES = Object.freeze(["blake3"]);
function kappaStore(store) {
  const known = (axis) => AXES.includes(axis) ? axis : refuse9("kappa.axis", `${JSON.stringify(axis)} is not an axis of this store; it has ${AXES.join(", ")}`);
  const labelled = (label2) => {
    known(axisOf(label2));
    return LABEL4.test(label2) ? label2 : refuse9("kappa.axis", `${JSON.stringify(label2)} is not a blake3 label`);
  };
  const put = async (axis, bytes) => {
    known(axis);
    return (await store.putBlob(bytes)).label;
  };
  const get = async (label2) => store.getBlob(labelled(label2));
  const contains = async (label2) => store.hasBlob(labelled(label2));
  return Object.freeze({
    axes: AXES,
    put,
    get,
    contains,
    putAxis: put,
    getAxis: get,
    containsAxis: contains,
    /** A pin is a tag: it keeps a label named, so nothing that clears unnamed content would take it. */
    async pin(label2) {
      await store.setTag(PINS, labelled(label2).slice(7), label2);
    },
    async unpin(label2) {
      const tag = labelled(label2).slice(7);
      if (await store.getTag(PINS, tag) === null) refuse9("kappa.not-pinned", `${label2} is not pinned`);
      await store.deleteTag(PINS, tag);
    },
    pinnedRoots: async () => (await store.tagsOf(PINS)).map((tag) => `blake3:${tag}`),
    /** Every label held. */
    iterate: () => store.labels(),
    count: async () => (await store.labels()).length,
    /** The length of a label's content, or null when it is not held. */
    async contentLen(label2) {
      const bytes = await get(label2);
      return bytes === null ? null : bytes.length;
    },
    /** `length` bytes from `offset`, or null when the label is not held. A range that passes the end is refused. */
    async getRange(label2, offset, length) {
      const bytes = await get(label2);
      if (bytes === null) return null;
      const [from, count] = [BigInt(offset), BigInt(length)];
      if (from < 0n || count < 0n || from + count > BigInt(bytes.length)) refuse9("kappa.out-of-range", `${count} bytes from ${from} pass the end of ${bytes.length}`);
      return bytes.slice(Number(from), Number(from + count));
    },
    /**
     * A write in parts, held to the label it was told to expect. Nothing is stored until finish(),
     * and finish() stores nothing unless the parts together are that label. abandon() stores nothing.
     */
    putWriter(expected) {
      labelled(expected);
      const parts = [];
      const hasher = new Blake3();
      let open = true;
      const closed = () => refuse9("kappa.writer", "this write is finished or abandoned");
      return Object.freeze({
        write(part) {
          if (!open) closed();
          const copy = Uint8Array.from(part);
          parts.push(copy);
          hasher.update(copy);
        },
        async finish() {
          if (!open) closed();
          open = false;
          const label2 = `blake3:${toHex(hasher.digest(32))}`;
          if (label2 !== expected) {
            parts.length = 0;
            refuse9("kappa.mismatch", `the bytes written are ${label2}, not the ${expected} expected`);
          }
          const whole = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
          let at = 0;
          for (const part of parts) {
            whole.set(part, at);
            at += part.length;
          }
          parts.length = 0;
          const put2 = await store.putBlob(whole);
          if (put2.label !== expected) refuse9("kappa.mismatch", `the store named the bytes ${put2.label}, not ${expected}`);
          return put2.label;
        },
        abandon() {
          open = false;
          parts.length = 0;
        }
      });
    }
  });
}

// holospace.mjs
init_hash();

// receipt.mjs
var enc11 = new TextEncoder();
var dec9 = new TextDecoder();
var LABEL5 = /^blake3:[0-9a-f]{64}$/;
var HEX643 = /^[0-9a-f]{64}$/;
var RECEIPT_SCHEMA = "holospace/receipt/1";
var RECEIPTS = "holospace/receipts";
var FACTS = ["seal", "members", "provenance", "vectors", "signature"];
var LIBRARY_BUILD = LABEL5.test("blake3:2c4a0e7cb95cc763b0684842ede15fd8e58c2e22040b15d3eaa1d485ff275b0d") ? "blake3:2c4a0e7cb95cc763b0684842ede15fd8e58c2e22040b15d3eaa1d485ff275b0d" : null;
var hex3 = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
var unhex = (text) => Uint8Array.from(text.match(/../g), (pair) => parseInt(pair, 16));
var newReceiptKey = () => crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
async function receiptKey({ indexedDB = globalThis.indexedDB, name = "holospace-receipts" } = {}) {
  if (!indexedDB || !globalThis.crypto?.subtle) return null;
  const request = (r) => new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  try {
    const opening = indexedDB.open(name, 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("keys");
    const db = await request(opening);
    try {
      const read = async () => request(db.transaction("keys", "readonly").objectStore("keys").get("hmac"));
      const held = await read();
      if (held instanceof CryptoKey && held.extractable === false && held.algorithm?.name === "HMAC") return held;
      const made = await newReceiptKey();
      await request(db.transaction("keys", "readwrite").objectStore("keys").add(made, "hmac")).catch(() => {
      });
      const kept = await read();
      return kept instanceof CryptoKey && kept.extractable === false ? kept : null;
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}
function recordOf({ app, kernel, build, facts, replay: replay2 }) {
  return {
    schema: RECEIPT_SCHEMA,
    app,
    kernel,
    build,
    facts: Object.fromEntries(FACTS.map((name) => [name, facts[name]])),
    replay: { total: replay2.total, passed: replay2.passed }
  };
}
var wellFormed = (record) => LABEL5.test(record?.app ?? "") && LABEL5.test(record?.kernel ?? "") && LABEL5.test(record?.build ?? "") && FACTS.every((name) => typeof record.facts?.[name] === "string") && Number.isSafeInteger(record.replay?.total) && Number.isSafeInteger(record.replay?.passed);
function receiptBook({ store, key, kernel, build, labelOf: labelOf3 }) {
  if (!LABEL5.test(kernel ?? "") || !LABEL5.test(build ?? "")) throw Object.assign(new Error("a receipt needs the kernel's and the build's labels"), { code: "receipt.labels" });
  const tagOf = (app) => labelOf3(enc11.encode(`${RECEIPT_SCHEMA}
${app}
${kernel}
${build}`)).slice(7);
  const sign = async (record) => hex3(await crypto.subtle.sign("HMAC", key, enc11.encode(JSON.stringify(record))));
  return Object.freeze({
    kernel,
    build,
    async read(app) {
      if (!LABEL5.test(app ?? "")) return { receipt: null, status: "absent" };
      let label2;
      try {
        label2 = await store.getTag(RECEIPTS, tagOf(app));
      } catch (error) {
        if (error?.code === "store.busy") throw error;
        return { receipt: null, status: "absent" };
      }
      if (label2 === null) return { receipt: null, status: "absent" };
      let kept;
      try {
        kept = JSON.parse(dec9.decode(await store.getBlob(label2) ?? new Uint8Array()));
      } catch {
        return { receipt: null, status: "refused" };
      }
      if (!wellFormed(kept) || kept.schema !== RECEIPT_SCHEMA || kept.app !== app || kept.kernel !== kernel || kept.build !== build || !HEX643.test(kept.seal ?? "")) return { receipt: null, status: "refused" };
      const record = recordOf(kept);
      let sound = false;
      try {
        sound = await crypto.subtle.verify("HMAC", key, unhex(kept.seal), enc11.encode(JSON.stringify(record)));
      } catch {
        sound = false;
      }
      return sound ? { receipt: record, status: "found" } : { receipt: null, status: "refused" };
    },
    async write(app, { facts, replay: replay2 }) {
      if (!LABEL5.test(app ?? "") || replay2 === null || replay2 === void 0) return false;
      const record = recordOf({ app, kernel, build, facts, replay: replay2 });
      const sealed = enc11.encode(JSON.stringify({ ...record, seal: await sign(record) }));
      try {
        const { label: label2 } = await store.putBlob(sealed);
        await store.setTag(RECEIPTS, tagOf(app), label2);
        return true;
      } catch (error) {
        if (error?.code === "store.locked") return false;
        throw error;
      }
    }
  });
}

// view.mjs
var VIEW_POLICY = "default-src 'none'; script-src 'unsafe-inline' data:; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'";
var INTENT = "application.invoke";
var SHIM = `(() => {
  const waiting = new Map();
  let next = 0;
  addEventListener("message", (event) => {
    if (event.source !== parent || typeof event.data !== "object" || event.data === null) return;
    const done = waiting.get(event.data.holospaceIntent);
    if (!done) return;
    waiting.delete(event.data.holospaceIntent);
    done(event.data);
  });
  globalThis.fetch = (input, init = {}) => {
    const url = String(typeof input === "string" ? input : input && input.url);
    if (!/(^|\\/)_hologram\\/intent$/.test(url.split(/[?#]/)[0]) || String(init.method).toUpperCase() !== "POST") {
      return Promise.reject(new TypeError("a View has no network"));
    }
    return new Promise((resolve) => {
      const id = ++next;
      waiting.set(id, (reply) => {
        const body = new TextEncoder().encode(JSON.stringify(reply.ok ? { version: 1, outputs: [reply.output] } : { version: 1, error: reply.error }));
        resolve(new Response(body, { status: reply.ok ? 200 : 400, headers: { "content-type": "application/json", "content-length": String(body.length) } }));
      });
      parent.postMessage({ holospaceIntent: id, body: typeof init.body === "string" ? init.body : "" }, "*");
    });
  };
  // The frame's theme. The page is asked for nothing: it is told { holospaceTheme: "light" | "dark" | "immersive" },
  // once it asks here and again on every change, and a page that takes it marks its own root with those words. The
  // shell is told which one the page shows, so a photo is let through only behind a page that drew itself for it.
  addEventListener("message", (event) => {
    if (event.source !== parent || typeof event.data !== "object" || event.data === null || typeof event.data.holospaceTheme !== "string") return;
    setTimeout(() => {
      const marks = document.documentElement.classList;
      parent.postMessage({ holospaceThemed: marks.contains("immersive") ? "immersive" : marks.contains("dark") ? "dark" : marks.contains("light") ? "light" : "" }, "*");
    }, 0);
  });
  parent.postMessage({ holospaceAsks: "theme" }, "*");
  // How tall the page is, so the frame can be as tall and the View never scrolls inside it. A number, nothing else.
  const tell = () => parent.postMessage({ holospaceHeight: Math.ceil(document.documentElement.scrollHeight) }, "*");
  addEventListener("load", () => { tell(); if (typeof ResizeObserver === "function") new ResizeObserver(tell).observe(document.documentElement); });
})();`;
var IMAGE_TYPES = Object.freeze({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", avif: "image/avif", svg: "image/svg+xml", ico: "image/x-icon" });
var VIEW_MAXIMUM = 4 * 1024 * 1024;
var refuse10 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var base64 = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
};
var strictText = new TextDecoder("utf-8", { fatal: true });
function viewFiles(view) {
  if (!view || typeof view.entry !== "string" || !(view.files instanceof Map)) return null;
  const files = {};
  let total = 0;
  for (const [name, value] of view.files) {
    const bytes = value?.content ?? value;
    if (!(bytes instanceof Uint8Array)) continue;
    total += bytes.length;
    if (total > VIEW_MAXIMUM) refuse10("view.size", `the View is larger than ${VIEW_MAXIMUM} bytes`);
    const type = IMAGE_TYPES[(/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? "").toLowerCase()];
    if (type !== void 0) {
      files[name] = { image: `data:${type};base64,${base64(bytes)}` };
      continue;
    }
    try {
      files[name] = strictText.decode(bytes);
    } catch {
    }
  }
  return { entry: view.entry, files };
}
var localName = (reference) => {
  const name = String(reference ?? "").trim().replace(/^\.\//, "");
  return name === "" || /^[a-z][a-z0-9+.-]*:|^\/|[?#]|(^|\/)\.\.(\/|$)/i.test(name) ? null : name;
};
var escapeIn = (tag, text) => text.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1");
var attribute = (tagText, name) => (new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tagText) ?? []).slice(1).find((v) => v !== void 0) ?? null;
function viewDocument({ entry, files }) {
  const get = (name) => files instanceof Map ? files.get(name) : Object.hasOwn(files, name) ? files[name] : void 0;
  const imageOf = (reference) => {
    const name = localName(reference);
    const file = name === null ? void 0 : get(name);
    return typeof file?.image === "string" ? file.image : null;
  };
  const withImages = (css) => css.replace(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"\s]+))\s*\)/gi, (whole, a, b, c) => {
    const image = imageOf(a ?? b ?? c);
    return image === null ? whole : `url("${image}")`;
  });
  let html = get(entry);
  if (typeof html !== "string") throw Object.assign(new Error(`the View has no ${entry}`), { code: "view.entry" });
  html = html.replace(/<link\b[^>]*>/gi, (tag) => {
    if (!/\bstylesheet\b/i.test(attribute(tag, "rel") ?? "")) return "";
    const sheet = get(localName(attribute(tag, "href")) ?? "");
    return typeof sheet === "string" ? `<style>${escapeIn("style", withImages(sheet))}</style>` : "";
  });
  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, (whole, attributes, css) => css.includes("data:image/") ? whole : `<style${attributes}>${withImages(css)}</style>`);
  html = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const image = imageOf(attribute(tag, "src"));
    return image === null ? tag : tag.replace(/\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `src="${image}"`);
  });
  const linked = /* @__PURE__ */ new Map();
  const link = (code, from, path = []) => code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"'\n]+)\2/g, (whole, lead, quote, specifier) => {
    const name = localName(specifier.startsWith("./") || specifier.startsWith("../") ? new URL(specifier, `https://view/${from}`).pathname.slice(1) : specifier);
    if (name === null || !/\.m?js$/i.test(name) || path.includes(name) || typeof get(name) !== "string") return whole;
    if (!linked.has(name)) linked.set(name, `data:text/javascript;base64,${base64(new TextEncoder().encode(link(get(name), name, [...path, name])))}`);
    return `${lead}${quote}${linked.get(name)}${quote}`;
  });
  html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (whole, attributes, inline) => {
    const src = attribute(attributes, "src");
    const type = attribute(attributes, "type");
    const module = /^module$/i.test(type ?? "");
    if (src === null) return `<script${attributes}>${module ? link(inline, entry) : inline}<\/script>`;
    const name = localName(src) ?? "";
    const code = get(name);
    if (typeof code !== "string") return "";
    return `<script${type ? ` type="${type}"` : ""}>${escapeIn("script", module ? link(code, name, [name]) : code)}<\/script>`;
  });
  const head = `<meta http-equiv="Content-Security-Policy" content="${VIEW_POLICY}"><script>${SHIM}<\/script>`;
  return /<head\b[^>]*>/i.test(html) ? html.replace(/<head\b[^>]*>/i, (tag) => tag + head) : head + html;
}
function serveHeight(frame, { least = 240, most = 4e3 } = {}) {
  const onMessage = (event) => {
    if (event.source !== frame.contentWindow || typeof event.data !== "object" || event.data === null) return;
    const height = event.data.holospaceHeight;
    if (!Number.isFinite(height)) return;
    frame.style.height = `${Math.min(most, Math.max(least, Math.ceil(height)))}px`;
  };
  addEventListener("message", onMessage);
  return () => removeEventListener("message", onMessage);
}
var THEMES = Object.freeze(["light", "dark", "immersive"]);
var themeOf = (marks) => marks.contains("immersive") ? "immersive" : marks.contains("dark") ? "dark" : "light";
function serveTheme(frame, { root = document.documentElement } = {}) {
  const tell = () => {
    if (root.classList.contains("framed")) frame.contentWindow?.postMessage({ holospaceTheme: themeOf(root.classList) }, "*");
  };
  const onMessage = (event) => {
    if (event.source !== frame.contentWindow || typeof event.data !== "object" || event.data === null) return;
    if (event.data.holospaceAsks === "theme") return tell();
    const shown = event.data.holospaceThemed;
    if (typeof shown !== "string") return;
    if (THEMES.includes(shown)) frame.dataset.themed = shown;
    else delete frame.dataset.themed;
  };
  const watch = new MutationObserver(tell);
  watch.observe(root, { attributes: true, attributeFilter: ["class"] });
  const onLoad = () => {
    delete frame.dataset.themed;
    tell();
  };
  frame.addEventListener("load", onLoad);
  addEventListener("message", onMessage);
  return () => {
    watch.disconnect();
    frame.removeEventListener("load", onLoad);
    removeEventListener("message", onMessage);
  };
}
function serveIntents(frame, invoke, { maximum = 4096 } = {}) {
  const onMessage = async (event) => {
    if (event.source !== frame.contentWindow || typeof event.data !== "object" || event.data === null) return;
    const id = event.data.holospaceIntent;
    if (!Number.isSafeInteger(id)) return;
    const reply = (message) => frame.contentWindow?.postMessage({ holospaceIntent: id, ...message }, "*");
    try {
      const body = event.data.body;
      if (typeof body !== "string" || body.length > maximum) throw new Error("intent size");
      const intent = JSON.parse(body);
      if (intent === null || intent.version !== 1 || intent.name !== INTENT || typeof intent.payload !== "string") throw new Error("intent envelope");
      reply({ ok: true, output: await invoke(intent.payload) });
    } catch (error) {
      reply({ ok: false, error: error?.code ?? error?.message ?? "refused" });
    }
  };
  addEventListener("message", onMessage);
  return () => removeEventListener("message", onMessage);
}

// holospace.mjs
var refuse11 = (code, message) => {
  throw Object.assign(new Error(message), { code });
};
var HERE = new URL("./", import.meta.url);
var LOCK_NAME = "holospace-store";
var STORED = Symbol.for("holospace.stored");
var PERMISSION_FIELDS = Object.freeze({
  resource: ["show", "read", "write", "network", "secrets", "exec"],
  declared: ["no", "yes"],
  denied: ["no", "yes"],
  trusted: ["no", "yes"],
  inscope: ["no", "yes"],
  granted: ["no", "yes"],
  route: ["tab", "extension", "node"],
  own: ["no", "yes"]
});
function permissionLine(fields) {
  return Object.entries(PERMISSION_FIELDS).map(([name, words]) => {
    const word = typeof fields?.[name] === "boolean" ? fields[name] ? "yes" : "no" : fields?.[name];
    if (!words.includes(word)) refuse11("permission.field", `${name} is ${JSON.stringify(fields?.[name])}; it is one of ${words.join(", ")}`);
    return word;
  }).join(" ");
}
var segmentsOf = (path) => {
  if (typeof path !== "string" || !path.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(path)) return null;
  const parts = path.replace(/\/+$/, "").split("/").slice(1);
  return parts.some((part) => part === "" || part === "." || part === "..") ? path === "/" ? [] : null : parts;
};
function placeOf(target, { workspace, storage = [] } = {}) {
  const rootOf = (name, value) => {
    const parts = segmentsOf(value);
    if (parts === null || parts.length === 0) refuse11("permission.field", `${name} is ${JSON.stringify(value)}; it is an absolute path of a folder`);
    return parts;
  };
  const own = (Array.isArray(storage) ? storage : [storage]).map((value) => rootOf("a storage root", value));
  const shared = workspace === void 0 || workspace === null ? null : rootOf("the workspace root", workspace);
  const at = segmentsOf(target);
  if (at === null) return "outside";
  const under = (parts) => parts.length <= at.length && parts.every((part, i) => part === at[i]);
  if (own.some(under)) return "storage";
  return shared !== null && under(shared) ? "workspace" : "outside";
}
function extensionLine({ resource, declared, denied, trusted, granted, target, workspace, storage, route = "tab" } = {}) {
  const place = placeOf(target, { workspace, storage });
  const has = Array.isArray(declared) ? declared.includes(resource) : declared;
  return { place, line: permissionLine({ resource, declared: has, denied, trusted, inscope: place !== "outside", granted, route, own: place === "storage" }) };
}
var PROJECT_FILE = "prism.project";
function projectIdOf(text) {
  if (typeof text !== "string") return null;
  let id = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\r$/, "").trim();
    if (line === "" || line.startsWith("#")) continue;
    const match = /^id\s*=\s*"([0-9a-f]{64})"$/.exec(line);
    if (!match || id !== null) return null;
    id = match[1];
  }
  return id;
}
async function openHolospace({ base = HERE, fetchBytes: fetchBytes2, backing, grants, locks = globalThis.navigator?.locks ?? null, reprove: reprove2 = null, requireProof = false, kernelBase, receipt = false } = {}) {
  const at = (path) => new URL(path, base).href;
  const get = fetchBytes2 ?? (async (url) => {
    const response = await fetch(url);
    if (!response.ok) refuse11("load.fetch", `${url} answered ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  });
  const backed = backing ? Promise.resolve(backing) : bestBacking();
  backed.catch(() => {
  });
  const pinned2 = JSON.parse(new TextDecoder().decode(await get(at("./kernels/kernel.json"))));
  const kernelBytes = await get(at(`./${pinned2.holo}`));
  const build = receipt === false || receipt === null || receipt === void 0 ? null : receipt?.build ?? LIBRARY_BUILD;
  const keyed = build === null ? Promise.resolve(null) : receipt?.key ? Promise.resolve(receipt.key) : receiptKey();
  await ready;
  const loaded = await loadKernels({ holoBytes: kernelBytes, pin: pinned2.blake3, sha256: pinned2.sha256 ?? null });
  let kernels = loaded.withVectors(null);
  const inner = openStore(await backed, kernels, { discards: () => lock.writable !== false });
  const lock = { writable: locks ? false : "unknown", listeners: /* @__PURE__ */ new Set() };
  if (locks) {
    const hold = () => new Promise(() => {
    });
    const taken = () => {
      lock.writable = true;
      for (const listener of [...lock.listeners]) {
        try {
          listener(true);
        } catch {
        }
      }
      return hold();
    };
    const ask = (options, callback) => {
      try {
        return Promise.resolve(locks.request(LOCK_NAME, options, callback));
      } catch (error) {
        return Promise.reject(error);
      }
    };
    await new Promise((settled) => {
      ask({ mode: "exclusive", ifAvailable: true }, (held) => {
        settled();
        if (held) return taken();
        ask({ mode: "exclusive" }, taken).catch(() => {
        });
        return void 0;
      }).catch(() => {
        lock.writable = "unknown";
        settled();
      });
    });
  }
  const writing = (work) => (...args) => lock.writable === false ? Promise.reject(Object.assign(new Error("the store is open for writing in another tab; this one reads only until that tab closes"), { code: "store.locked" })) : work(...args);
  const storage = globalThis.navigator?.storage;
  const store = Object.freeze({
    ...inner,
    putBlob: writing(inner.putBlob),
    putObject: writing(inner.putObject),
    setTag: writing(inner.setTag),
    deleteTag: writing(inner.deleteTag),
    /** true, false (another tab writes), or "unknown" where the browser has no locks. */
    get writable() {
      return lock.writable;
    },
    /** Told with true when this tab becomes the one that writes. Returns the remover. */
    onWritable(listener) {
      lock.listeners.add(listener);
      return () => lock.listeners.delete(listener);
    },
    /** Whether the browser has promised not to clear this storage on its own: "granted", "refused" or "unknown". */
    async persisted() {
      try {
        return storage?.persisted ? await storage.persisted() ? "granted" : "refused" : "unknown";
      } catch {
        return "unknown";
      }
    },
    /** Ask the browser to keep this storage. It may put a question to the user, so call it from the user's own action. */
    async persist() {
      try {
        return storage?.persist ? await storage.persist() ? "granted" : "refused" : "unknown";
      } catch {
        return "unknown";
      }
    },
    /** How much this origin's storage holds and may hold, in bytes, or null where the browser does not say. */
    async estimate() {
      try {
        const e = await storage?.estimate?.();
        return e ? { usage: e.usage ?? null, quota: e.quota ?? null } : null;
      } catch {
        return null;
      }
    }
  });
  const key = await keyed.catch(() => null);
  const receipts = key === null || build === null ? null : receiptBook({ store, key, kernel: kernels.address, build, labelOf: labelOf2 });
  const KERNEL_FACTS = { seal: "intact", members: "match", provenance: "consistent", vectors: "passed", signature: "unjudged" };
  let kernelReceipt = null;
  const kernelReceipts = receipts !== null && receipt?.kernel === true ? receipts : null;
  const heldForKernel = kernelReceipts === null ? null : await kernelReceipts.read(kernels.address).catch(() => ({ receipt: null, status: "absent" }));
  const forKernel = heldForKernel?.receipt ?? null;
  if (forKernel && Object.entries(KERNEL_FACTS).every(([name, word]) => forKernel.facts[name] === word) && forKernel.replay.total > 0 && forKernel.replay.passed === forKernel.replay.total) {
    kernels = loaded.withVectors(forKernel.replay.total);
    kernelReceipt = "used";
  } else {
    const total = await loaded.replay();
    kernels = loaded.withVectors(total);
    if (kernelReceipts !== null) kernelReceipt = await kernelReceipts.write(kernels.address, { facts: KERNEL_FACTS, replay: { total, passed: total } }).catch(() => false) ? "written" : heldForKernel?.status === "refused" ? "refused" : "absent";
  }
  const given = grants ?? { granted: () => false, denied: () => false };
  const book = /* @__PURE__ */ new Map();
  const inBook = (id, kind, resource, target) => (book.get(id)?.[kind] ?? []).some(([r, prefix]) => r === resource && String(target).startsWith(prefix));
  const host = createHost(kernels, { store, grants: {
    granted: (id, resource, target) => given.granted(id, resource, target) || inBook(id, "granted", resource, target),
    denied: (id, resource, target) => given.denied(id, resource, target) || inBook(id, "denied", resource, target)
  } });
  const form = { asBytes: asBytes2, asText };
  if (reprove2 === "pinned") reprove2 = pinnedReprover({ base: kernelBase ?? new URL("./lean-kernel/", base), store: { get: (label2) => store.getBlob(label2), put: (bytes) => store.writable === false ? null : store.putBlob(bytes) } });
  const open = async (bytes, { prove = true, receipt: wanted = false } = {}) => {
    let receiptStatus = null;
    let opened2;
    if (wanted && receipts !== null) {
      const label2 = labelOf2(bytes);
      const reading = receipts.read(label2).catch(() => ({ receipt: null, status: "absent" }));
      opened2 = await openApp(bytes, kernels, { receipt: reading.then((read) => read.receipt) });
      const held = await reading;
      if (opened2.replayedFrom === "receipt") receiptStatus = "used";
      else {
        const verified = opened2.verdict === "verified" && opened2.facts.vectors === "passed" && opened2.replay !== null;
        const written = verified && await receipts.write(label2, { facts: opened2.facts, replay: opened2.replay }).catch(() => false);
        receiptStatus = written ? "written" : held.status === "refused" ? "refused" : "absent";
      }
    } else {
      opened2 = await openApp(bytes, kernels);
      if (wanted) receiptStatus = "unavailable";
    }
    opened2 = Object.freeze({ ...opened2, receipt: receiptStatus });
    if (!reprove2 || !prove) return Object.freeze({ ...opened2, reproved: null, proved: false });
    let reproved;
    try {
      reproved = await reprove2(bytes.slice());
    } catch (error) {
      reproved = { passed: false, theorems: [], reason: error?.code ?? error?.message ?? "the proof could not be re-checked" };
    }
    const proved = opened2.verdict === "verified" && reproved?.passed === true;
    if (requireProof && opened2.verdict === "verified" && !proved) return Object.freeze({ ...opened2, verdict: "blocked", error: "proof.refused", dispatch: null, view: null, open: null, name: null, vectors: [], reproved, proved: false });
    return Object.freeze({ ...opened2, reproved, proved });
  };
  function run(opened2, { journal = [] } = {}) {
    if (opened2?.verdict !== "verified" || !opened2.dispatch && !opened2.open) refuse11("shell.not-verified", "only a verified app runs");
    const kept = [...journal];
    let session = null;
    return Object.freeze({
      stateful: opened2.stateful,
      journal: () => [...kept],
      async step(request) {
        if (!opened2.open) return [asText(await opened2.dispatch(asBytes2(request)))];
        roomIn(kept);
        session ??= await sessionAt(opened2.open, kept, form);
        const entry = await stepOf(session, request, form);
        kept.push(entry);
        if (entry.error !== void 0) refuse11(entry.error, "the step failed, which ended the session");
        return entry.answers;
      },
      close() {
        if (session) session.close();
        session = null;
      }
    });
  }
  async function holospaceOf(definition, kind, named, { arch, capabilities: capabilities2, trusted }) {
    const space = await host.provision(definition, arch, { capabilities: capabilities2, scopes: {}, trusted });
    const hex4 = space.id.slice(space.id.indexOf(":") + 1);
    const repository = `holospace/${hex4}`;
    const kept = await store.getTag(repository, "grants").then((label2) => label2 ? store.getObject(label2) : null).catch((error) => {
      if (error?.code === "store.busy") throw error;
      return null;
    });
    const mine = kept?.config?.schema === "holospace/grants/1" && kept.config.identity === space.id ? kept.config : { granted: [], denied: [] };
    const page = { granted: [...mine.granted ?? []], denied: [...mine.denied ?? []] };
    book.set(space.id, page);
    const save = async () => {
      const put = await store.putObject(new Uint8Array(), { artifactType: "application/vnd.holospace.grants.v1+json", config: { schema: "holospace/grants/1", identity: space.id, granted: page.granted, denied: page.denied } });
      await store.setTag(repository, "grants", put.manifest);
    };
    const without = (list, resource, prefix) => list.filter(([r, p]) => !(r === resource && p === prefix));
    const answer = (kind2, other) => async (resource, prefix = "") => {
      if (!PERMISSION_FIELDS.resource.includes(resource) || typeof prefix !== "string") refuse11("permission.field", `${JSON.stringify(resource)} of ${JSON.stringify(prefix)} is not a resource and a target`);
      const before = { granted: page.granted, denied: page.denied };
      page[kind2] = [...without(page[kind2], resource, prefix), [resource, prefix]];
      page[other] = without(page[other], resource, prefix);
      try {
        await save();
      } catch (error) {
        Object.assign(page, before);
        throw error;
      }
    };
    const folder = storeFolder(store, `${kind}-${hex4.slice(0, 62 - kind.length)}`);
    const workspace = Object.assign(/* @__PURE__ */ Object.create(null), workspaceProvider(folder), { label: folder.label, [STORED]: true });
    return Object.freeze({
      id: space.id,
      arch: space.arch,
      ...named,
      space,
      workspace,
      storage: ownStorage(space),
      grants: Object.freeze({
        list: () => ({ granted: page.granted.map((row) => [...row]), denied: page.denied.map((row) => [...row]) }),
        allow: answer("granted", "denied"),
        refuse: answer("denied", "granted"),
        async forget(resource, prefix = "") {
          const before = { granted: page.granted, denied: page.denied };
          page.granted = without(page.granted, resource, prefix);
          page.denied = without(page.denied, resource, prefix);
          try {
            await save();
          } catch (error) {
            Object.assign(page, before);
            throw error;
          }
        }
      })
    });
  }
  function builds(space) {
    let container = null;
    let queue = Promise.resolve();
    const replace = (holoBytes) => {
      const turn = queue.then(async () => {
        const bytes = new Uint8Array(holoBytes);
        const judgedApp = await open(bytes);
        const judged2 = { sealed: judgedApp.facts.seal === "intact" && judgedApp.facts.members === "match", vectors: judgedApp.replay ? { passed: judgedApp.replay.passed, total: judgedApp.replay.total } : null, reproved: judgedApp.reproved, sources: null };
        if (judgedApp.verdict !== "verified") return { replaced: false, reason: `holo.${judgedApp.verdict}`, judged: judged2 };
        if (judgedApp.proved !== true) return { replaced: false, reason: judgedApp.reproved ? "proof.refused" : "proof.unjudged", judged: judged2, ...judgedApp.reproved?.reason ? { why: judgedApp.reproved.reason } : {} };
        try {
          if (container === null) {
            container = await contain({ bytes, opened: judgedApp, space });
            return { replaced: true, started: true, label: container.label, carried: 0, judged: judged2 };
          }
          const swapped = await container.replace(bytes, judgedApp);
          return { replaced: true, started: false, label: swapped.label, carried: swapped.carried, judged: judged2, ...swapped.reset ? { reason: "state.reset", why: swapped.reset } : {} };
        } catch (error) {
          return { replaced: false, reason: error?.code ?? "replace.failed", judged: judged2, why: String(error?.message ?? error) };
        }
      });
      queue = turn.catch(() => {
      });
      return turn;
    };
    return {
      replace,
      async step(request) {
        if (container === null) refuse11("container.none", "no build runs here yet: a build runs once it is proved here");
        return container.step(request);
      },
      running: () => container === null ? null : { label: container.label, stateful: container.stateful, phase: container.phase, limits: container.limits }
    };
  }
  const kappa4 = kappaStore(store);
  const JOURNALS = "holospace/containers";
  const names = Object.freeze({
    get: (name) => store.getTag(JOURNALS, name).catch(() => null),
    set: (name, value) => store.setTag(JOURNALS, name, value)
  });
  const runtime2 = containerRuntime({ store: kappa4, engine: prismEngine(), names });
  let sessions = null;
  const guestOf = async (bytes, label2) => {
    for (const object of layout(bytes).objects) {
      const data = object.bytes;
      if (!(data instanceof Uint8Array) || data.length < 8 || data[0] !== 0 || data[1] !== 97 || data[2] !== 115 || data[3] !== 109) continue;
      const named = String(label2).startsWith("sha256:") ? await sha2562(data) : labelOf2(data);
      if (named === label2) return data;
    }
    return refuse11("container.guest", `the archive holds no WebAssembly module named ${label2}`);
  };
  async function contain({ bytes, opened: opened2, space } = {}) {
    const grant = bounded({});
    const storage2 = ownStorage(space, { quota: grant.storageQuotaBytes });
    const base2 = space.id.slice(space.id.indexOf(":") + 1);
    async function build2(holoBytes, judged2, suffix) {
      if (judged2?.verdict !== "verified") refuse11("shell.not-verified", "only a verified app runs");
      const stateful = judged2.stateful === true;
      if (stateful ? typeof judged2.open !== "function" : !judged2.dispatch) refuse11("container.kind", "the app neither answers each request alone nor opens a session");
      if (!stateful && typeof judged2.guest !== "string") refuse11("container.guest", "the archive does not name its guest");
      const name = `${base2}${stateful ? "-session" : ""}${suffix}`;
      const at2 = stateful ? sessions ??= containerRuntime({ store: kappa4, engine: sessionEngine(), names }) : runtime2;
      const held = !stateful && /^blake3:[0-9a-f]{64}$/.test(judged2.guest) && await kappa4.contains(judged2.guest).catch(() => false);
      const id = await at2.provision({ code: stateful ? holoBytes : held ? judged2.guest : await guestOf(holoBytes, judged2.guest) });
      const caps = await at2.grant(grant);
      const life = lifeOf(kernels);
      return { at: at2, id, caps, life, name, stateful, label: labelOf2(holoBytes), handle: null, snapshot: null };
    }
    const decide = async (run2, action, wanted) => {
      const answer = await run2.life.step(action);
      if (answer !== wanted) refuse11("lifecycle.refused", `the lifecycle kernel answered ${JSON.stringify(answer)} to ${action} while ${run2.life.state.phase}`);
    };
    let current = await build2(bytes, opened2, "");
    await decide(current, "start", "started");
    let lost = null;
    if (await names.get(current.name) !== null) {
      try {
        current.handle = await current.at.recover(current.name, current.id, current.caps, { storage: storage2 });
      } catch (error) {
        lost = error?.code ?? "container.history";
      }
    }
    const recovered = current.handle !== null;
    current.handle ??= await current.at.spawn(current.id, current.caps, { name: current.name, storage: storage2 });
    const running = () => {
      if (current.life.state.phase !== "running") refuse11("runtime.phase", `the container is ${current.life.state.phase}`);
    };
    const stepsOf = async (run2) => {
      await run2.at.flush(run2.handle);
      return journalFrom(kappa4, await run2.at.stateOf(run2.handle), { containerId: run2.id });
    };
    let swapping = Promise.resolve();
    return Object.freeze({
      get id() {
        return current.id;
      },
      get label() {
        return current.label;
      },
      limits: Object.freeze({ memoryMaxBytes: Number(grant.memoryMaxBytes), cpuTimePerEventMs: Number(grant.cpuTimePerEventMs), storageQuotaBytes: Number(grant.storageQuotaBytes) }),
      recovered,
      lost,
      get stateful() {
        return current.stateful;
      },
      get phase() {
        return current.life.state.phase;
      },
      /** One request in, its answer out, as run() gives it: text, or "hex:…" for bytes that are not text. */
      async step(request) {
        await swapping;
        running();
        const answer = await current.at.event(current.handle, asBytes2(request));
        return current.stateful ? answer.map(asText) : [asText(answer)];
      },
      /** How far the steps are saved: { steps, saved, failed }. */
      saved: () => current.at.saved(current.handle),
      /** Wait until every answered step is saved. A page calls this when it is hidden. */
      flush: () => current.at.flush(current.handle),
      /** Suspend to a snapshot's κ, on the kernel's word. */
      async suspend() {
        running();
        await current.at.flush(current.handle);
        await decide(current, "suspend", "paused");
        current.snapshot = await current.at.suspend(current.handle);
        return current.snapshot;
      },
      /** Resume from the snapshot the last suspend made, on the kernel's word. */
      async resume() {
        if (current.snapshot === null) refuse11("runtime.phase", "nothing was suspended here");
        await decide(current, "resume", "resumed");
        current.handle = await current.at.resume(current.snapshot, current.caps, { storage: storage2, name: current.name });
      },
      async terminate() {
        await decide(current, "terminate", "ended");
        await current.at.terminate(current.handle);
      },
      /** The steps so far, oldest first: [[request κ, answer κ]]. */
      journal: async () => (await stepsOf(current)).map((step) => step.labels),
      /**
       * Replace the running build with another the caller has judged (`judged` is what open() said of
       * `holoBytes`; the caller decides whether that is enough). The new build starts on the kernel's
       * word in a container of its own. An app that keeps a session has its session carried: every
       * request the old build was given goes to the new one, in order, and its answers are the new
       * build's, since its rules may have changed. If the new build ends the session on one of them, it
       * starts clean instead and says why (state.reset). The old build is ended on the kernel's word.
       * Answers { label, carried, reset }.
       */
      replace(holoBytes, judged2) {
        const turn = swapping.then(async () => {
          running();
          const next = await build2(holoBytes, judged2, `-build-${labelOf2(holoBytes).slice(7, 23)}`);
          await decide(next, "start", "started");
          next.handle = await next.at.spawn(next.id, next.caps, { name: next.name, storage: storage2 });
          let carried = 0;
          let reset = null;
          if (next.stateful && current.stateful) {
            for (const step of await stepsOf(current)) {
              try {
                await next.at.event(next.handle, step.request);
                carried += 1;
              } catch (error) {
                reset = `step ${carried + 1} of the session does not run on the new build (${error?.code ?? "error"}); it starts clean`;
                await next.at.terminate(next.handle);
                next.handle = await next.at.spawn(next.id, next.caps, { name: `${next.name}-reset`, storage: storage2 });
                carried = 0;
                break;
              }
            }
          }
          await decide(current, "terminate", "ended");
          await current.at.terminate(current.handle);
          current = next;
          return { label: next.label, carried, reset };
        });
        swapping = turn.catch(() => {
        });
        return turn;
      }
    });
  }
  const ownStorage = (space, { quota = HOLOSPACE_LIMITS.storageQuotaBytes } = {}) => {
    const prefix = ownStorageOf(space);
    const folder = storeFolder(store, `own-${prefix.slice(4, 62)}`);
    const most = BigInt(quota) === 0n || BigInt(quota) > HOLOSPACE_LIMITS.storageQuotaBytes ? HOLOSPACE_LIMITS.storageQuotaBytes : BigInt(quota);
    const files = workspaceProvider(folder);
    const held = quotaProvider(files, { quota: most });
    const gated = gatedProvider(held, (resource, path) => host.gate(space, resource, `${prefix}${path}`));
    return Object.assign(/* @__PURE__ */ Object.create(null), gated, { label: folder.label, used: held.used, quota: most, [STORED]: true });
  };
  return Object.freeze({
    // `receipt`: how the kernel's vectors were settled, in open()'s words for an app ("used", "written", ...); null without receipts.
    kernel: Object.freeze({ address: kernels.address, sha256: kernels.sha256, fingerprint: kernels.fingerprint, vectors: kernels.vectors, commit: pinned2.commit ?? null, repository: pinned2.repository ?? null, receipt: kernelReceipt }),
    /** The build label receipts are bound to (null: no receipts), and how labels are taken: hashing() is "wasm" or "js" (hash.mjs). */
    build: receipts === null ? null : build,
    hashing: engine,
    kernels,
    store,
    host,
    open,
    run,
    /** The store by Hologram's KappaStore contract (kappa.mjs): put by axis, get, pin, iterate, a range, a streaming write. */
    kappa: kappa4,
    contain,
    /**
     * A workspace kept in the store, by name, as a file system provider. `label()` names its current version.
     * With `space`, a holospace of this host (an extension, an app), every request first asks the gate
     * kernel for "read" or "write" on `workspace/<name>/<path>`, with that holospace's declared
     * capabilities, scopes, trust and the user's grants; anything but "allow" is refused as fs.denied.
     * Without one the caller is the page itself, which owns the store, and nothing is asked.
     */
    workspace(name, { space = null } = {}) {
      const folder = storeFolder(store, name);
      const files = workspaceProvider(folder);
      const provider = space === null ? files : gatedProvider(files, (resource, path) => host.gate(space, resource, `workspace/${name}/${path}`));
      return Object.assign(/* @__PURE__ */ Object.create(null), provider, { label: folder.label, [STORED]: true });
    },
    /**
     * An app's own holospace. `address` is the BLAKE3 label of the app as published: the holo the visitor
     * opened. It stays the app's while its model is edited and rebuilt, so the identity, and everything
     * kept under it, is the same on every visit and for every build of that app, and another app's is
     * another. Gives { id, arch, space, workspace, storage, grants }:
     *   workspace   the app's files, kept in the store under its identity, for the page that edits them
     *   storage     the app's own storage, behind the gate
     *   grants      the user's standing answers for this app, kept in the store: list(), allow(resource,
     *               prefix), refuse(resource, prefix), forget(resource, prefix)
     */
    async app({ address, arch = ARCHITECTURES[0], capabilities: capabilities2 = ["read", "write"], trusted = false } = {}) {
      if (typeof address !== "string" || !/^blake3:[0-9a-f]{64}$/.test(address)) refuse11("app.address", `${JSON.stringify(address)} is not the BLAKE3 label of a published app`);
      return holospaceOf({ app: address }, "app", { address }, { arch, capabilities: capabilities2, trusted });
    },
    /**
     * A project's own holospace, for an app that is being written: named by the project's ID, which
     * `prism-code init` writes into the file prism.project at the project's root (comment lines starting
     * with "#", then exactly one line id = "<64 lowercase hex>", from 32 random bytes) and never
     * rewrites. No build reads that file, so the ID is in no holo. `files` are the project's files as
     * they were read, path to bytes, prism.project among them. The ID is read here, not by the caller,
     * and only from the project's own file: a holo is opened by its address (app()), never by an ID.
     *
     * The project's files are written into the holospace's workspace, and that workspace is given back
     * for the editor to open. Gives { id, project, arch, space, workspace, storage, grants }. A folder
     * with no prism.project, or one whose ID is not well formed, is refused (project.id): init writes one.
     */
    async project({ files, arch = ARCHITECTURES[0], capabilities: capabilities2 = ["read", "write"], trusted = false } = {}) {
      const entries = files instanceof Map ? [...files] : Object.entries(files ?? {});
      const marker = entries.find(([path]) => path.replace(/^\/+/, "") === PROJECT_FILE);
      if (!marker || !isBytes2(marker[1])) refuse11("project.id", `the folder has no ${PROJECT_FILE}; run \`npx prism-code@latest init\` in it, which writes one with the project's ID and changes nothing else`);
      let text;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(marker[1]);
      } catch {
        refuse11("project.id", `${PROJECT_FILE} is not text`);
      }
      const id = projectIdOf(text);
      if (id === null) refuse11("project.id", `${PROJECT_FILE} does not hold exactly one line id = "<64 lowercase hex>"; run \`npx prism-code@latest init\` in the folder to report it`);
      const held = await holospaceOf({ project: id }, "proj", { project: id }, { arch, capabilities: capabilities2, trusted });
      await held.workspace.writeFiles(entries.map(([path, bytes]) => [path.replace(/^\/+/, ""), bytes]));
      return Object.freeze({ ...held, ...builds(held.space) });
    },
    /**
     * A holospace's own storage: a folder kept in the store under its identity, behind the gate. The
     * kernel allows a holospace to read and write there with no grant, when it declares read and write
     * and the user has not refused it; nothing else of the store is reached through it.
     */
    storage: (space, options) => ownStorage(space, options),
    /** Any provider behind the gate, for a holospace: `target(path)` is what the gate's scope is matched against. */
    gated: (provider, space, target = (path) => path) => gatedProvider(provider, (resource, path) => host.gate(space, resource, target(path))),
    /**
     * A provider in the shape the IDE's workbench mounts with registerFileSystemOverlay. While the
     * workbench watches, changes made behind it are found by comparing the folder, and announced.
     */
    // A folder kept in the store is read-only in a tab that does not hold the store's lock, and the
    // workbench is told so, and told when that changes; a machine's folder is not the store's.
    workbench(provider, options) {
      const bench = workbenchProvider(provider, { digest: labelOf2, ...provider?.[STORED] ? { readonly: () => lock.writable === false, onReadonly: (listener) => store.onWritable(() => listener()) } : {}, ...options });
      if (provider?.[STORED]) store.onWritable(() => bench.announceReadonly());
      return bench;
    },
    /**
     * The gate's answer for an editor extension's request (see extensionLine): { answer, place, line }.
     * The answer is the kernel's word and is handed back as it is: on "ask" nothing has been decided,
     * and the editor, which owns the question to the user, asks and comes back with `granted` or `denied`.
     */
    async extensionGate(facts) {
      const { place, line } = extensionLine(facts);
      return { answer: await kernels.capabilityGate.decide(line), place, line };
    },
    /** One request line to the gate kernel: allow, relayed, ask, deny, or invalid for a line it does not admit. */
    permission: (line) => kernels.capabilityGate.decide(typeof line === "string" ? line : permissionLine(line)),
    /** Fetch bytes by `blake3:` or `sha256:` name from sources; admission decides what happens to each response. */
    fetchByName: (name, sources, { stage = "import" } = {}) => fetchByName(name, sources, kernels, { stage, fetchBytes: get }),
    sha256: sha2562
  });
}
export {
  ARCHITECTURES,
  FILE_RESOURCE,
  HOLOSPACE_LIMITS,
  LIBRARY_BUILD,
  PERMISSION_FIELDS,
  PROJECT_FILE,
  RECEIPTS,
  STEPS_MAXIMUM,
  VIEW_POLICY,
  asBytes2 as asBytes,
  asText,
  buildOf2 as buildOf,
  changesBetween,
  checkPath,
  createHost,
  extensionLine,
  fetchByName,
  gatedProvider,
  engine as hashEngine,
  identityOf,
  kappaStore,
  kernelPins,
  kindOf,
  labelOf2 as labelOf,
  memoryBacking,
  nameOf,
  openApp,
  openHolospace,
  openKernels,
  openStore,
  ownStorageOf,
  permissionLine,
  pinnedReprover,
  placeOf,
  projectIdOf,
  serveHeight,
  serveIntents,
  serveTheme,
  sessionAt,
  snapshotOf,
  stepOf,
  storeFolder,
  viewDocument,
  viewFiles,
  walk,
  workbenchProvider,
  workspaceProvider
};
