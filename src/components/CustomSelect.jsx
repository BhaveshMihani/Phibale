import React, { useEffect, useRef, useState } from "react";

export default function CustomSelect({ id, name, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className={`cselect${open ? " open" : ""}`} ref={wrapRef}>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cselect-native"
        tabIndex={-1}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="cselect-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {value}
      </button>
      <ul className="cselect-menu" role="listbox">
        {options.map((opt) => (
          <li
            key={opt}
            className={`cselect-opt${opt === value ? " active" : ""}`}
            role="option"
            aria-selected={opt === value}
            onClick={() => {
              onChange(opt);
              setOpen(false);
            }}
          >
            {opt}
          </li>
        ))}
      </ul>
    </div>
  );
}

