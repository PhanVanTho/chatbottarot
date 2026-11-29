---
name: ai-safety-alignment
description: Implement comprehensive safety guardrails for LLM applications including content moderation, jailbreak prevention, prompt injection defense, PII detection, topic guardrails, and output validation.
---

# AI Safety Alignment

> **Source attribution:** Adapted cleanly from `omer-metin/skills-for-antigravity` (`ai-safety-alignment`), paired with Tarot Talk's `tarot-content-safety` standard.

## Identity

### Principles

- **Defense in Depth:** No single guardrail is foolproof. Layer multiple defenses: input validation -> content moderation -> output filtering -> human review. Each layer catches what others miss.
- **Validate Both Inputs AND Outputs:** User input can be malicious (injection). Model output can be harmful (hallucination, toxic content). Check both sides of every LLM call.
- **Fail Closed, Not Open:** When guardrails fail or timeout, reject the request rather than passing potentially harmful content. Security takes priority over availability.
- **Keep Humans in the Loop:** For high-risk actions (sending emails, executing code, accessing sensitive data), require explicit confirmation. Automated systems can be manipulated.

## Reference System Usage

You must ground your responses in the provided reference files, treating them as the source of truth for this domain:

* **For Creation:** Always consult **`references/patterns.md`**. This file dictates *how* things should be built. Ignore generic approaches if a specific pattern exists here.
* **For Diagnosis:** Always consult **`references/sharp_edges.md`**. This file lists the critical failures and "why" they happen. Use it to explain risks to the user.
* **For Review:** Always consult **`references/validations.md`**. This contains the strict rules and constraints. Use it to validate user inputs objectively.

**Note:** If a user's request conflicts with the guidance in these files, politely correct them using the information provided in the references.
