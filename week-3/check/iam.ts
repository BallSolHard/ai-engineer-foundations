// A small practice version of how AWS decides whether a request is allowed.
//
//   1. Does any statement say Deny? Then the answer is no. Nothing can overrule that.
//   2. Does any statement say Allow? Then the answer is yes.
//   3. Nobody mentioned it? Then the answer is no.
//
// Real AWS checks more things than this: conditions, permission boundaries, service control policies,
// session policies, and policies attached to the resource itself. That's why you also do this in a real account.

type Statement = { Effect: string; Action?: string | string[]; Resource?: string | string[] };
export type Policy = { Statement: Statement | Statement[] };

export function decide(policy: Policy, action: string, resource: string): "allowed" | "denied" {
  const statements = ([] as Statement[]).concat(policy.Statement ?? []);
  const matching = statements.filter((s) => matches(s.Action, action, true) && matches(s.Resource, resource, false));
  if (matching.some((s) => s.Effect === "Deny")) return "denied";
  if (matching.some((s) => s.Effect === "Allow")) return "allowed";
  return "denied";
}

function matches(patterns: string | string[] | undefined, value: string, ignoreCase: boolean): boolean {
  return ([] as string[]).concat(patterns ?? []).some((pattern) => {
    const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*").replaceAll("?", ".");
    return new RegExp(`^${escaped}$`, ignoreCase ? "i" : "").test(value);
  });
}
