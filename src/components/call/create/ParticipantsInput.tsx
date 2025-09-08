
'use client'
import { useState } from "react";

interface ParticipantsInputProps {
  value: string;
  onChange: (value: string) => void;
}

var ParticipantsInput = ({ value, onChange }: ParticipantsInputProps) => {
  var activeState = useState(false);
  var active = activeState[0];
  var setActive = activeState[1];

  return (
    <div className="space-y-2">
      <div className="font-medium">Участники:</div>
      <label className="flex items-center gap-1.5">
        <input
          type="radio"
          checked={!active}
          onChange={() => {
            setActive(false);
            onChange("");
          }}
        />
        Все, у кого есть ссылка, могут присоединиться
      </label>
      <label className="flex items-center gap-1.5">
        <input type="radio" checked={active} onChange={() => setActive(true)} />
        Приватная встреча
      </label>
      {active && (
        <label className="block space-y-1">
          <span className="font-medium">Email-адреса участников</span>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Введите email-адреса участников через запятую"
            className="w-full rounded-md border border-gray-300 p-2"
          />
        </label>
      )}
    </div>
  );
};

export default ParticipantsInput;
