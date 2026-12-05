import assert from "node:assert/strict";
import { test } from "node:test";
import { canTransitionApplication, APPLICATION_STATUS, type BusinessDetails } from "../types/application.types.js";
import { compareBusinessFields } from "./compareBusinessFields.js";

test("business status transitions allow submission, review, and final human decisions only", () => {
  assert.equal(canTransitionApplication(APPLICATION_STATUS.DRAFT, APPLICATION_STATUS.SUBMITTED), true);
  assert.equal(canTransitionApplication(APPLICATION_STATUS.AI_REVIEWED, APPLICATION_STATUS.APPROVED), true);
  assert.equal(canTransitionApplication(APPLICATION_STATUS.AI_REVIEWED, APPLICATION_STATUS.REJECTED), true);
  assert.equal(canTransitionApplication(APPLICATION_STATUS.DRAFT, APPLICATION_STATUS.APPROVED), false);
  assert.equal(canTransitionApplication(APPLICATION_STATUS.APPROVED, APPLICATION_STATUS.REJECTED), false);
});

test("comparison normalizes names, registration IDs, emails, and day-first dates", () => {
  const submitted: BusinessDetails = {
    businessName: "  ABC   Technologies Pvt Ltd ",
    registrationNumber: "U12345 KL 2020 PTC123456",
    registrationExpiry: "2027-12-31",
    ownerName: "Rahul",
    contactEmail: "ABC@example.com",
  };
  const comparisons = compareBusinessFields(submitted, {
    businessName: "abc technologies pvt ltd",
    registrationNumber: "U12345KL2020PTC123456",
    registrationExpiry: "31-12-2027",
    ownerName: "Rahul",
    contactEmail: "abc@example.com",
  });
  assert.deepEqual(comparisons.map(({ result }) => result), ["MATCH", "MATCH", "MATCH", "MATCH", "MATCH"]);
});
