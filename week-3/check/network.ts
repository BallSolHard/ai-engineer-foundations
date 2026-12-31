// A small practice version of how AWS decides whether one thing can reach another.
// It checks two things: is there a route, and does the security group let it in?
//
// Real networks have more: network ACLs, DNS, and TLS. You'll look at a real one in your own account.

export type Network = {
  vpc: string;
  subnets: Record<string, { zone: string; range: string; routeTable: string }>;
  routeTables: Record<string, Record<string, string>>;
  securityGroups: Record<string, { port: number; from: string }[]>;
  parts: Record<string, { subnets: string[]; securityGroup?: string }>;
};

const everyone = "0.0.0.0/0";

// A subnet is public when its route table sends the internet's traffic to an internet gateway. The name means nothing.
export function isPublic(net: Network, subnet: string): boolean {
  const table = net.routeTables[net.subnets[subnet]?.routeTable] ?? {};
  return /internet.?gateway|^igw/i.test(table[everyone] ?? "");
}

export function internetCanReach(net: Network, part: string, port: number): boolean {
  const { subnets, securityGroup } = net.parts[part];
  const letsIn = (net.securityGroups[securityGroup ?? ""] ?? []).some((rule) => rule.port === port && rule.from === everyone);
  return letsIn && subnets.some((subnet) => isPublic(net, subnet));
}

export function partCanReach(net: Network, from: string, to: string, port: number): boolean {
  const group = net.parts[from].securityGroup;
  return (net.securityGroups[net.parts[to].securityGroup ?? ""] ?? []).some((rule) => rule.port === port && (rule.from === group || rule.from === everyone));
}

// Can this part start a conversation with the internet, without the internet being able to start one with it?
export function canGetOutPrivately(net: Network, part: string): boolean {
  return net.parts[part].subnets.every((subnet) => {
    const table = net.routeTables[net.subnets[subnet]?.routeTable] ?? {};
    return /nat/i.test(table[everyone] ?? "") && !isPublic(net, subnet);
  });
}

export function overlapping(net: Network): [string, string][] {
  const pairs: [string, string][] = [];
  const names = Object.keys(net.subnets);
  names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
    const [startA, endA] = span(net.subnets[a].range), [startB, endB] = span(net.subnets[b].range);
    if (startA <= endB && startB <= endA) pairs.push([a, b]);
  }));
  return pairs;
}

export function insideVpc(net: Network, subnet: string): boolean {
  const [start, end] = span(net.subnets[subnet].range), [vpcStart, vpcEnd] = span(net.vpc);
  return start >= vpcStart && end <= vpcEnd;
}

// "10.0.1.0/24" becomes the first and last address, as plain numbers.
function span(range: string): [number, number] {
  const [address, size] = range.split("/");
  const start = address.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);
  return [start, start + 2 ** (32 - Number(size)) - 1];
}
