import { createHash } from "node:crypto";

/**
 * HCS-14 universal agent id (AID target).
 * The hash is SHA-384 of canonical JSON of the six stable fields.
 * Routing parameters are not part of the hash.
 * Spec: https://hol.org/docs/standards/hcs-14/
 */

const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export type AgentIdentityInput = {
  registry: string;
  name: string;
  version: string;
  protocol: string;
  nativeId: string;
  skills: number[];
  uid: string;
};

export function canonicalAgentJson(input: Pick<AgentIdentityInput, "name" | "nativeId" | "protocol" | "registry" | "skills" | "version">): string {
  const skills = [...input.skills].sort((a, b) => a - b);
  if (skills.some((skill) => !Number.isInteger(skill) || skill < 0)) {
    throw new Error("HCS-14 skills must be non-negative integers.");
  }
  const body = {
    name: input.name.trim(),
    nativeId: input.nativeId.trim(),
    protocol: input.protocol.trim().toLowerCase(),
    registry: input.registry.trim().toLowerCase(),
    skills,
    version: input.version.trim(),
  };
  if (!body.name || !body.nativeId || !body.protocol || !body.registry || !body.version) {
    throw new Error("HCS-14 requires registry, name, version, protocol and nativeId.");
  }
  return JSON.stringify(body);
}

export function base58Encode(bytes: Uint8Array): string {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros += 1;
  let value = 0n;
  for (const byte of bytes) value = (value << 8n) + BigInt(byte);
  let encoded = "";
  while (value > 0n) {
    const remainder = value % 58n;
    value /= 58n;
    encoded = ALPHABET[Number(remainder)] + encoded;
  }
  return "1".repeat(zeros) + encoded;
}

export function createUaid(input: AgentIdentityInput): { uaid: string; canonical: string } {
  const canonical = canonicalAgentJson(input);
  const digest = createHash("sha384").update(canonical).digest();
  const hash = base58Encode(digest);
  const registry = input.registry.trim().toLowerCase();
  const nativeId = input.nativeId.trim();
  const uid = input.uid.trim();
  if (!uid) throw new Error("HCS-14 routing needs a uid.");
  const uaid = `uaid:aid:${hash};uid=${uid};registry=${registry};nativeId=${nativeId}`;
  return { uaid, canonical };
}

export function deskIdentity(role: "quote" | "treasury" | "comps", parent = "cubiczan-licence.eth"): { uaid: string; canonical: string } {
  const nativeId = role === "quote" || role === "treasury" || role === "comps" ? `${role}.${parent}` : parent;
  return createUaid({
    registry: "licencedesk",
    name: nativeId,
    version: "1.0.0",
    protocol: "a2a",
    nativeId,
    skills: [0],
    uid: role,
  });
}
