import { cn } from "@/lib/utils";

type FormCheckboxProps = {
  name: string;
  value?: string;
  defaultChecked?: boolean;
  className?: string;
};

export function FormCheckbox({
  name,
  value,
  defaultChecked,
  className,
}: FormCheckboxProps) {
  return (
    <input
      type="checkbox"
      name={name}
      value={value}
      defaultChecked={defaultChecked}
      className={cn(
        "size-4 shrink-0 rounded border border-input accent-primary",
        className,
      )}
    />
  );
}