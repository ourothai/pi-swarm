// The model line under the tray: model, route, turn limit, tokens and spend.
import type { SwarmPolicy } from "../policy.ts";
import { fullModelId, type HostedModel, promptTokens, type SwarmSnapshot, totals } from "../types.ts";
import { clip, type Th, tokens, usd } from "./format.ts";

/** The route, and for the HF router whether it is pinned to one provider. */
export function routeLabel(m: HostedModel): string {
	if (m.pin) return `${m.route} · pinned to ${m.pin}`;
	return m.provider === "huggingface" ? `${m.route} · unpinned` : m.route;
}

/** e.g. `qwen3.5-9b · llamacpp · members: llama-qwen3.5 · ≤2 turns at once · ↑151k ↓11k · $0` */
export function modelLine(t: Th, snap: SwarmSnapshot, policy: SwarmPolicy, width: number): string {
	const m = snap.plan.model;
	const u = totals(snap.members);
	const spend = policy.budgetUsd ? `${usd(u.costUsd)} of ${usd(policy.budgetUsd)}` : usd(u.costUsd);
	const parts = [
		fullModelId(m),
		routeLabel(m),
		...memberModelPart(snap, policy),
		`≤${policy.maxActiveTurns} turns at once`,
		`↑${tokens(promptTokens(u))} ↓${tokens(u.output)}`,
		spend,
	];
	return clip(t.fg("dim", parts.join(" · ")), width);
}

/** `members: <model>` when the members run on a different model than the session's. */
function memberModelPart(snap: SwarmSnapshot, policy: SwarmPolicy): string[] {
	const mm = snap.plan.memberModel ?? policy.memberModel;
	return mm ? [`members: ${mm}`] : [];
}

/** Short form for title bars: model id, route, member model and spend. */
export function modelSummary(snap: SwarmSnapshot, policy: SwarmPolicy): string {
	const u = totals(snap.members);
	const spend = policy.budgetUsd ? `${usd(u.costUsd)} of ${usd(policy.budgetUsd)}` : usd(u.costUsd);
	return [fullModelId(snap.plan.model), snap.plan.model.route, ...memberModelPart(snap, policy), spend].join(" · ");
}
