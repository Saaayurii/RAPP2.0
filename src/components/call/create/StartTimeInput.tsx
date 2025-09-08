
'use client'
import { useState } from "react";

interface StartTimeInputProps {
  value: string;
  onChange: (value: string) => void;
}

var StartTimeInput = ({ value, onChange }: StartTimeInputProps) => {
  var activeState = useState(false);
  var active = activeState[0];
  var setActive = activeState[1];

  var dateTimeLocalNow = new Date(
    new Date().getTime() - new Date().getTimezoneOffset() * 60_000,
  )
    .toISOString()
    .slice(0, 16);

  return (
    <div className="space-y-2">
      <div className="font-medium">Начало встречи:</div>
      <label className="flex items-center gap-1.5">
        <input
          type="radio"
          checked={!active}
          onChange={() => {
            setActive(false);
            onChange("");
          }}
        />
        Начать встречу немедленно
      </label>
      <label className="flex items-center gap-1.5">
        <input
          type="radio"
          checked={active}
          onChange={() => {
            setActive(true);
            onChange(dateTimeLocalNow);
          }}
        />
        Начать встречу в указанное время
      </label>
      {active && (
        <label className="block space-y-1">
          <span className="font-medium">Время начала</span>
          <input
            type="datetime-local"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            min={dateTimeLocalNow}
            className="w-full rounded-md border border-gray-300 p-2"
          />
        </label>
      )}
    </div>
  );
};

export default StartTimeInput;
