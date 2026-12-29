'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/** Carrega a playlist assim que a data é escolhida. */
export default function PlaylistDateInput({ date }: { date: string }) {
  const router = useRouter();
  const [value, setValue] = useState(date);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => setValue(date), [date]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function go(next: string) {
    window.clearTimeout(timer.current);
    // Ano incompleto ("0002") é digitação em andamento.
    if (next !== date && next >= '2000') router.push(`/playlist?data=${next}`);
  }

  return (
    <input
      id="playlist-data"
      className="input setlist-date__input"
      type="date"
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        setValue(next);
        window.clearTimeout(timer.current);
        // Espera um instante: quem digita o dia ou o mês passa por datas válidas no meio.
        timer.current = window.setTimeout(() => go(next), 600);
      }}
      onBlur={() => go(value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') go(value);
      }}
    />
  );
}
