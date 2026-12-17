"use client";

import * as RadixSlider from "@radix-ui/react-slider";

interface SliderProps {
  value?: number;
  max?: number;
  step?: number;
  onChange?: (value: number) => void;
  className?: string;
  trackClassName?: string;
  rangeClassName?: string;
}

const Slider: React.FC<SliderProps> = ({
  value = 1,
  max = 1,
  step = 0.1,
  onChange,
  className = "",
  trackClassName = "h-[3px]",
  rangeClassName = "bg-white",
}) => {
  const handleChange = (newValue: number[]) => {
    onChange?.(newValue[0]);
  };

  return (
    <RadixSlider.Root
      className={`relative flex items-center select-none touch-none w-full cursor-pointer ${className}`}
      defaultValue={[1]}
      value={[value]}
      onValueChange={handleChange}
      max={max}
      step={step}
      aria-label="Slider"
    >
      <RadixSlider.Track
        className={`bg-neutral-600 relative grow rounded-full overflow-hidden ${trackClassName}`}
      >
        <RadixSlider.Range className={`absolute h-full ${rangeClassName}`} />
      </RadixSlider.Track>
      <RadixSlider.Thumb className="block w-2.5 h-2.5 bg-white rounded-full focus:outline-none" />
    </RadixSlider.Root>
  );
};

export default Slider;