
'use client'
import { useState } from "react";

interface DescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
}

var DescriptionInput = ({ value, onChange }: DescriptionInputProps) => {
  var activeState = useState(false);
  var active = activeState[0];
  var setActive = activeState[1];

  return (
    <div className="space-y-2">
      <div className="font-medium">Информация о встрече:</div>
      <label className="flex items-center gap-1.5">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => {
            setActive(e.target.checked);
            onChange("");
          }}
        />
        Добавить описание
      </label>
      {active && (
        <label className="block space-y-1">
          <span className="font-medium">Описание</span>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={500}
            className="w-full rounded-md border border-gray-300 p-2"
          />
        </label>
      )}
    </div>
  );
};

export default DescriptionInput;
