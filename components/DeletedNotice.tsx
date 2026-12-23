"use client";
import { useEffect, useState } from "react";

/** Shown once after someone deletes their account (/?deleted=1). */
export function DeletedNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(new URLSearchParams(location.search).get("deleted") === "1"), []);
  if (!show) return null;
  return (
    <div className="narrow" role="status">
      <div className="callout green"><strong>Account deleted.</strong> Your email, name, notes, tips and progress have been permanently removed. Good luck on the end term! 🌶️</div>
    </div>
  );
}
