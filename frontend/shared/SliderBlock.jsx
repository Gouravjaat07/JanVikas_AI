import { Slider } from '@/components/ui/slider'

export function SliderBlock({ label, value, onChange, min, max, step, format }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-bold text-navy">{format(value[0])}</span>
      </div>
      <Slider value={value} onValueChange={onChange} min={min} max={max} step={step} />
    </div>
  )
}
