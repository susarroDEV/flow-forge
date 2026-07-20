import { useEffect, useRef, useState } from "react";

export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  className = "",
  confirmClassName = "",
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  className?: string;
  confirmClassName?: string;
}) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = () => {
    if (armed) {
      clearTimeout(timer.current);
      setArmed(false);
      onConfirm();
    } else {
      setArmed(true);
      timer.current = setTimeout(() => setArmed(false), 3000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={armed ? `anim-wiggle ${confirmClassName}` : `press ${className}`}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}
