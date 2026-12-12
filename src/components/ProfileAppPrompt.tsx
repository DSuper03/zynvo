'use client';

import { useRef } from 'react';
import { PLAY_STORE_URL } from '@/lib/playstore';

export default function ProfileAppPrompt({ team = false }: { team?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const label = team ? 'Team' : 'Change name';
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}
        className={team ? 'app-tab shrink-0' : 'mb-4 text-sm font-medium text-yellow-400 hover:underline'}>
        {label}
      </button>
      <dialog ref={dialog} aria-label={label} className="m-auto w-[min(90vw,24rem)] rounded-2xl border border-zinc-700 bg-zinc-950 p-6 text-white backdrop:bg-black/70">
        <h2 className="text-xl font-semibold">{team ? 'Find your team' : 'Change your name'}</h2>
        <p className="my-4 text-sm leading-6 text-zinc-300">{team
          ? 'Open this event in the Zynvo app and tap Team to create a team or join with a code after registration.'
          : 'In the Zynvo app, open Profile, tap Edit profile and update your name.'}</p>
        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-yellow-400 p-3 text-center font-semibold text-black">Get the Android app</a>
        <button type="button" className="mt-2 w-full p-3 text-sm text-zinc-300" onClick={() => dialog.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
