import type { SecurityService } from "./types";

export const securityServices: SecurityService[] = [
  {
    slug: "armed-guards",
    name: "Private Armed Guards",
    description:
      "Licensed, uniformed armed guards for residences, events and commercial premises across Lahore. Deployed in shifts with a supervisor on call.",
    points: [
      "Licensed and background-verified personnel",
      "8, 12 or 24-hour shift patterns",
      "Supervisor check-ins and daily reporting",
      "Uniformed or plain-clothes on request",
    ],
    image: "/images/security/armed-guards.jpg",
  },
  {
    slug: "event-bouncers",
    name: "Event Bouncers",
    description:
      "Crowd control and door management for weddings, launches and private functions — trained to de-escalate first.",
    points: [
      "Guest list and door management",
      "Crowd control for 50 to 5,000 guests",
      "Coordinated with your event team",
      "Same-day deployment available",
    ],
    image: "/images/security/bouncers.jpg",
  },
  {
    slug: "close-protection",
    name: "Close Protection",
    description:
      "Personal security detail for visiting executives, families and public figures, with or without a chauffeured vehicle.",
    points: [
      "Single officer or full detail",
      "Route planning and advance checks",
      "Pairs with our chauffeured car service",
      "Discreet, plain-clothes operation",
    ],
    image: "/images/security/close-protection.jpg",
  },
];
