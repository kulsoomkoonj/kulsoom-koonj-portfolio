"use client";

import { useEffect, useState } from "react";

const ROLES = ["Full-Stack Software Engineer", "Backend engineer", "Generative AI", "Agentic AI"];

export function RoleCycle() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % ROLES.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="role-cycle" aria-live="polite">
      {ROLES[index]}
    </span>
  );
}
