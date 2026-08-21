import type { TagOption } from "../data/tagOptions";

interface Props {
  options: TagOption[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export default function TagCheckboxGroup({ options, selected, onChange }: Props) {
  const toggle = (label: string) => {
    if (selected.includes(label)) {
      onChange(selected.filter((s) => s !== label));
    } else {
      onChange([...selected, label]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt.label);
        return (
          <button
            key={opt.label}
            type="button"
            title={opt.tip}
            onClick={() => toggle(opt.label)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              active
                ? "border-fuchsia-500 bg-fuchsia-500 text-white"
                : "border-gray-300 bg-white text-gray-600 hover:border-fuchsia-300"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
