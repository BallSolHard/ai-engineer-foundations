// Brightway's rules: which delivery is yours, and what we tell you about it.

import { readFileSync } from "node:fs";

type Delivery = {
  customer: string;
  status: string;
  day: string;
  from: number;
  to: number;
};

// Look through the data and find this customer's delivery.
export function findDelivery(customer: string) {
  const file = new URL("deliveries.json", import.meta.url);
  const deliveries: Delivery[] = JSON.parse(readFileSync(file, "utf8"));
  return deliveries.find((delivery) => delivery.customer === customer);
}

// Turn an hour like 14 into words like "2pm".
export function formatHour(hour: number) {
  if (hour === 12) {
    return "noon";
  }
  if (hour > 12) {
    return `${hour - 12}pm`;
  }
  return `${hour}am`;
}

// Decide what the customer reads.
export function describeDelivery(delivery: Delivery) {
  if (delivery.status === "delivered") {
    return "Your package has been delivered.";
  }
  if (delivery.status === "missed") {
    return "Sorry we missed you. Your package is back at the depot.";
  }
  return `Your package arrives on ${delivery.day} between ${formatHour(delivery.from)} and ${formatHour(delivery.to)}.`;
}
